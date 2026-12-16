const crypto = require("crypto");
const path = require("path");
const fs = require("fs");
const CounsellingBooking = require("../models/CounsellingBooking");
const Settings = require("../models/Settings");
const sendMail = require("../utils/sendMail");
const { buildEmailTemplate, CLIENT_URL } = require("../utils/emailTemplate");
const { getAdminRecipients } = require("../utils/dailyReminderJob");
const User = require("../models/User");

const formatIST = (dateValue) => {
    if (!dateValue) return "";
    const d = new Date(dateValue);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "full",
        timeStyle: "short",
    });
};

const fetchCalendlyEventDetails = async (eventUri) => {
    const token = process.env.CALENDLY_API_TOKEN;
    if (!token || !eventUri) {
        return { startTime: null, joinUrl: null };
    }

    try {
        const res = await fetch(eventUri, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });
        if (!res.ok) return { startTime: null, joinUrl: null };

        const data = await res.json();
        const resource = data?.resource;
        return {
            startTime: resource?.start_time || null,
            joinUrl: resource?.location?.join_url || null,
        };
    } catch (err) {
        console.error("Failed to fetch Calendly event details:", err.message);
        return { startTime: null, joinUrl: null };
    }
};

const sendSlotConfirmedEmail = async (booking) => {
    const formattedDate = formatIST(booking.scheduledDateTime);
    const html = buildEmailTemplate({
        badge: "SESSION SCHEDULED",
        badgeBg: "#DCFCE7",
        badgeColor: "#15803D",
        heading: "Your Counselling Session is Confirmed",
        greeting: `Dear <strong>${booking.user.name}</strong>,`,
        introHtml: `<p style="margin: 0;">Your online counselling slot has been reserved. Everything is ready for your session.</p>`,
        details: [
            { label: "Issue Category", value: booking.issueType },
            { label: "Mode", value: booking.counsellingMode },
            { label: "Date & Time (IST)", value: formattedDate || "Confirmed via Calendly" },
            {
                label: "Google Meet Link",
                value: booking.meetingLink
                    ? `<a href="${booking.meetingLink}" style="color: #0D9488; word-break: break-all;">${booking.meetingLink}</a>`
                    : "Available in your Dashboard",
            },
        ],
        ctaLabel: booking.meetingLink ? "Join Google Meet Session" : "Open My Dashboard",
        ctaUrl: booking.meetingLink || `${CLIENT_URL}/user/dashboard`,
        ctaBg: "#16A34A",
        noteHtml: `Please join 5 minutes early from a quiet, private space. Sessions are conducted in Hindi or Gujarati.`,
    });

    await sendMail(
        booking.user.email,
        "Your Counselling Session Slot is Confirmed - Sarthi",
        html
    );
};

exports.createBooking = async (req, res) => {
    try {
        let {
            religion,
            caste,
            identityProofType,
            identityProofNumber,
            issueType,
            partnerDetails,
            issueSince,
            additionalNote,
            transactionId,
            paymentDateTime,
            amount,
            counsellingMode,
        } = req.body;

        const settings = await Settings.getSettings();

        /* ================= FREE SLOT LOGIC ================= */
        const totalFreeBookings = await CounsellingBooking.countDocuments({
            isFree: true,
        });

        const userExistingAnyBooking = await CounsellingBooking.findOne({
            user: req.user.id,
        });

        const isFreeEligible =
            settings.freeOfferEnabled &&
            totalFreeBookings < settings.freeSlotsLimit &&
            !userExistingAnyBooking;

        // Enforce server-side session fee (never trust client-submitted amount)
        amount = isFreeEligible ? 0 : settings.sessionFee;

        /* ================= VALIDATIONS ================= */
        if (
            !religion ||
            !caste ||
            !identityProofType ||
            !identityProofNumber ||
            !issueType ||
            !issueSince ||
            !counsellingMode
        ) {
            return res.status(400).json({
                message: "All required fields must be filled",
            });
        }

        if (!req.files?.identityProofImage) {
            return res.status(400).json({
                message: "Identity proof image is required",
            });
        }

        if (!isFreeEligible) {
            if (!req.files?.paymentScreenshot) {
                return res.status(400).json({
                    message: "Payment screenshot is required",
                });
            }

            if (!transactionId?.trim() || !paymentDateTime || !amount) {
                return res.status(400).json({
                    message: "Payment details are required",
                });
            }

            const duplicateTx = await CounsellingBooking.findOne({
                "payment.transactionId": transactionId.trim(),
            });
            if (duplicateTx) {
                return res.status(400).json({
                    message: "This Transaction ID has already been used for another booking.",
                });
            }
        }

        let parsedPartnerDetails = null;
        if (partnerDetails) {
            try {
                parsedPartnerDetails =
                    typeof partnerDetails === "string"
                        ? JSON.parse(partnerDetails)
                        : partnerDetails;
            } catch {
                return res.status(400).json({
                    message: "Invalid partner details format",
                });
            }
        }

        /* ================= CREATE BOOKING ================= */
        const booking = await CounsellingBooking.create({
            user: req.user.id,
            religion: String(religion).trim(),
            caste: String(caste).trim(),
            identityProofType,
            identityProofNumber: String(identityProofNumber).trim(),
            identityProofImage: `/uploads/identity/${req.files.identityProofImage[0].filename}`,
            issueType,
            partnerDetails: parsedPartnerDetails,
            issueSince: String(issueSince).trim(),
            additionalNote: additionalNote ? String(additionalNote).trim() : "",
            counsellingMode,
            isFree: isFreeEligible,
            payment: isFreeEligible
                ? undefined
                : {
                      transactionId: transactionId.trim(),
                      paymentDateTime,
                      amount,
                      paymentScreenshot: `/uploads/payments/${req.files.paymentScreenshot[0].filename}`,
                  },
        });

        /* ================= EMAIL ================= */
        const user = await User.findById(req.user.id);

        const confirmHtml = buildEmailTemplate({
            badge: isFreeEligible ? "COMPLIMENTARY SESSION" : "BOOKING RECEIVED",
            badgeBg: isFreeEligible ? "#DCFCE7" : "#CCFBF1",
            badgeColor: isFreeEligible ? "#15803D" : "#0F766E",
            heading: "Thank You for Reaching Out to Sarthi",
            greeting: `Dear <strong>${user.name}</strong>,`,
            introHtml: isFreeEligible
                ? `<p style="margin: 0;">Congratulations! You qualified for our <strong>Free First Counselling Session</strong> offer. Our team is reviewing your request and will approve it shortly.</p>`
                : `<p style="margin: 0;">We have received your counselling request and payment details. Our team will verify your submission promptly.</p>`,
            details: [
                { label: "Issue Category", value: issueType },
                { label: "Counselling Mode", value: counsellingMode },
                { label: "Session Fee", value: isFreeEligible ? "Free Intro Offer" : `₹${amount}` },
                ...(!isFreeEligible ? [{ label: "Transaction ID", value: transactionId }] : []),
            ],
            ctaLabel: "Track Booking in Dashboard",
            ctaUrl: `${CLIENT_URL}/user/dashboard`,
            noteHtml: `Once approved, you will receive another email to pick your convenient time slot (for Online sessions) or confirm your Navsari appointment.`,
        });

        await sendMail(user.email, "Counselling Booking Confirmation - Sarthi", confirmHtml);

        // Notify Admin emails (EMAIL_USER + pmvatvecha@yahoo.in)
        const adminRecipients = getAdminRecipients();
        if (adminRecipients.length > 0) {
            const adminAlertHtml = buildEmailTemplate({
                badge: "NEW BOOKING REQUEST",
                badgeBg: "#FEF3C7",
                badgeColor: "#B45309",
                heading: `New Counselling Request from ${user.name}`,
                introHtml: `<p style="margin: 0;">A client has just submitted a new counselling booking on <strong>Sarthi</strong>. Please review and approve it in the Admin Panel.</p>`,
                details: [
                    { label: "Client Name", value: user.name },
                    { label: "Email", value: user.email },
                    { label: "Mobile", value: user.mobileNumber },
                    { label: "City", value: user.city },
                    { label: "Issue Category", value: issueType },
                    { label: "Mode", value: counsellingMode },
                    { label: "Fee", value: isFreeEligible ? "Free Intro Offer" : `₹${amount}` },
                    ...(!isFreeEligible ? [{ label: "Transaction ID", value: transactionId }] : []),
                ],
                ctaLabel: "Review in Admin Panel",
                ctaUrl: `${CLIENT_URL}/admin/dashboard`,
            });

            await Promise.allSettled(
                adminRecipients.map((recipient) =>
                    sendMail(
                        recipient,
                        `New Booking: ${user.name} (${issueType} - ${counsellingMode})`,
                        adminAlertHtml
                    )
                )
            );
        }

        res.status(201).json({
            message: isFreeEligible
                ? "Free counselling session booked successfully"
                : "Counselling booking submitted successfully",
            isFree: isFreeEligible,
            booking,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message || "Server error",
        });
    }
};

// GET BOOKINGS (Admin sees all; regular User sees only their own)
exports.getAllBookings = async (req, res) => {
    try {
        const { status } = req.query;

        const filter = {};
        if (req.user.role !== "admin") {
            filter.user = req.user.id;
        }
        if (status && status !== "All") {
            filter.status = status;
        }

        const bookings = await CounsellingBooking.find(filter)
            .populate("user", "name email mobileNumber address city pincode")
            .sort({ createdAt: -1 });

        // Backfill time & Meet link if Calendly token was added after booking
        if (process.env.CALENDLY_API_TOKEN) {
            await Promise.all(
                bookings.map(async (b) => {
                    if (b.calendlyEventUri && (!b.scheduledDateTime || !b.meetingLink)) {
                        const details = await fetchCalendlyEventDetails(b.calendlyEventUri);
                        let changed = false;
                        if (details.startTime && !b.scheduledDateTime) {
                            b.scheduledDateTime = details.startTime;
                            changed = true;
                        }
                        if (details.joinUrl && !b.meetingLink) {
                            b.meetingLink = details.joinUrl;
                            changed = true;
                        }
                        if (changed) await b.save();
                    }
                })
            );
        }

        res.status(200).json({
            success: true,
            total: bookings.length,
            bookings,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

exports.updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            status,
            scheduledDateTime,
            adminComment,
            counsellingMode,
            meetingLink,
            sessionNotes,
        } = req.body;

        const booking = await CounsellingBooking.findById(id).populate("user");

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found",
            });
        }

        if (status) {
            booking.status = status;
        }

        if (counsellingMode) {
            booking.counsellingMode = counsellingMode;
        }

        if (status === "Approved") {
            if (scheduledDateTime) {
                booking.scheduledDateTime = scheduledDateTime;
            }
            if (meetingLink !== undefined) {
                booking.meetingLink = meetingLink.trim();
            }
        }

        if (adminComment !== undefined) {
            booking.adminComment = adminComment;
        }

        if (sessionNotes !== undefined) {
            booking.sessionNotes = sessionNotes;
        }

        await booking.save();

        /* ================= EMAIL ================= */
        let subject = "";
        let html = "";

        if (status === "Approved") {
            const formattedDate = formatIST(booking.scheduledDateTime);
            const needsUserSlotSelection =
                booking.counsellingMode === "Online" && !booking.scheduledDateTime;

            subject = needsUserSlotSelection
                ? "Booking Approved! Please Pick Your Time Slot - Sarthi"
                : "Your Counselling Session Has Been Approved - Sarthi";

            html = buildEmailTemplate({
                badge: "REQUEST APPROVED",
                badgeBg: "#DCFCE7",
                badgeColor: "#15803D",
                heading: needsUserSlotSelection
                    ? "Approved! Choose Your Preferred Time Slot"
                    : "Your Counselling Session is Approved",
                greeting: `Dear <strong>${booking.user.name}</strong>,`,
                introHtml: needsUserSlotSelection
                    ? `<p style="margin: 0;">Great news! Your <strong>Online</strong> counselling request has been approved. Click the button below to open your dashboard and select a convenient date and time.</p>`
                    : `<p style="margin: 0;">Your <strong>${booking.counsellingMode}</strong> counselling session has been approved and scheduled.</p>`,
                details: [
                    { label: "Issue Category", value: booking.issueType },
                    { label: "Session Mode", value: booking.counsellingMode },
                    ...(!needsUserSlotSelection && formattedDate
                        ? [{ label: "Date & Time (IST)", value: formattedDate }]
                        : []),
                    ...(!needsUserSlotSelection && booking.counsellingMode === "Online" && booking.meetingLink
                        ? [
                              {
                                  label: "Meeting Link",
                                  value: `<a href="${booking.meetingLink}" style="color: #0D9488; word-break: break-all;">${booking.meetingLink}</a>`,
                              },
                          ]
                        : []),
                    ...(adminComment ? [{ label: "Admin Note", value: adminComment }] : []),
                ],
                ctaLabel: needsUserSlotSelection
                    ? "Pick Your Time Slot Now"
                    : booking.meetingLink
                    ? "Join Online Session"
                    : "View Session Details",
                ctaUrl:
                    !needsUserSlotSelection && booking.meetingLink
                        ? booking.meetingLink
                        : `${CLIENT_URL}/user/dashboard`,
                noteHtml: needsUserSlotSelection
                    ? `Once you pick your slot on the Calendly calendar, your Google Meet link will be generated and emailed automatically.`
                    : booking.counsellingMode === "Offline"
                    ? `Please arrive 10 minutes before your scheduled time at our Navsari office.`
                    : `Please join 5 minutes before your scheduled time from a quiet, private space.`,
            });
        } else if (status === "Rejected") {
            subject = "Update Regarding Your Counselling Booking - Sarthi";
            html = buildEmailTemplate({
                badge: "BOOKING UPDATE",
                badgeBg: "#FEE2E2",
                badgeColor: "#B91C1C",
                heading: "Action Needed on Your Booking Request",
                greeting: `Dear <strong>${booking.user.name}</strong>,`,
                introHtml: `<p style="margin: 0;">Unfortunately, we could not approve your current counselling booking request.</p>`,
                details: [
                    { label: "Issue Category", value: booking.issueType },
                    { label: "Mode", value: booking.counsellingMode },
                    ...(adminComment ? [{ label: "Reason", value: adminComment }] : []),
                ],
                ctaLabel: "Submit a New Request",
                ctaUrl: `${CLIENT_URL}/user/book-slot`,
                ctaBg: "#0F766E",
                noteHtml: `If you believe this was a mistake or need help with payment verification, message us directly on WhatsApp at <strong>+91 98985 37396</strong>.`,
            });
        } else if (status === "Completed") {
            subject = "Thank You for Completing Your Counselling Session - Sarthi";
            html = buildEmailTemplate({
                badge: "SESSION COMPLETED",
                badgeBg: "#F3E8FF",
                badgeColor: "#7E22CE",
                heading: "Wishing You Strength, Clarity & Peace",
                greeting: `Dear <strong>${booking.user.name}</strong>,`,
                introHtml: `<p style="margin: 0;">Thank you for attending your counselling session with <strong>Sarthi</strong>. We hope our conversation brought meaningful clarity and comfort.</p>`,
                details: [
                    { label: "Issue Category", value: booking.issueType },
                    { label: "Mode", value: booking.counsellingMode },
                ],
                ctaLabel: "Book a Follow-Up Session",
                ctaUrl: `${CLIENT_URL}/user/book-slot`,
                noteHtml: `Healing is a journey—whenever you feel ready for a follow-up session, we are always here to support you.`,
            });
        }

        if (subject && html && booking.user?.email) {
            await sendMail(booking.user.email, subject, html);
        }

        res.status(200).json({
            success: true,
            message: "Booking status updated",
            booking,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: error.message,
        });
    }
};

// Called by frontend right after Calendly inline embed fires `calendly.event_scheduled`
exports.recordCalendlyBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const { eventUri, inviteeUri, scheduledDateTime } = req.body;

        const booking = await CounsellingBooking.findById(id).populate("user");
        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }

        if (booking.user._id.toString() !== req.user.id && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized for this booking" });
        }

        if (booking.status !== "Approved") {
            return res.status(400).json({ message: "Booking must be approved first" });
        }

        const alreadyRecorded =
            booking.calendlyEventUri && booking.calendlyEventUri === eventUri;

        const { startTime, joinUrl } = await fetchCalendlyEventDetails(eventUri);

        if (eventUri) booking.calendlyEventUri = eventUri;
        if (inviteeUri) booking.calendlyInviteeUri = inviteeUri;
        if (startTime || scheduledDateTime) {
            booking.scheduledDateTime = startTime || scheduledDateTime;
        }
        if (joinUrl) {
            booking.meetingLink = joinUrl;
        }

        await booking.save();

        if (!alreadyRecorded && booking.user?.email) {
            await sendSlotConfirmedEmail(booking);
        }

        res.status(200).json({
            success: true,
            message: "Calendly slot saved",
            booking,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message || "Failed to record Calendly slot" });
    }
};

// Calendly Webhook handler (invitee.created & invitee.canceled)
exports.handleCalendlyWebhook = async (req, res) => {
    try {
        const signingKey = process.env.CALENDLY_WEBHOOK_SIGNING_KEY;

        if (signingKey) {
            const sigHeader = req.headers["calendly-webhook-signature"];
            if (!sigHeader) {
                return res.status(401).json({ message: "Missing webhook signature" });
            }

            const parts = Object.fromEntries(
                sigHeader.split(",").map((kv) => kv.split("="))
            );
            const timestamp = parts.t;
            const signature = parts.v1;

            if (!timestamp || !signature) {
                return res.status(401).json({ message: "Invalid webhook signature format" });
            }

            const rawBody = req.rawBody || JSON.stringify(req.body);
            const expected = crypto
                .createHmac("sha256", signingKey)
                .update(`${timestamp}.${rawBody}`)
                .digest("hex");

            if (signature !== expected) {
                return res.status(401).json({ message: "Webhook signature mismatch" });
            }
        }

        const { event, payload } = req.body;
        const bookingId = payload?.tracking?.utm_content;
        const inviteeUri = payload?.uri;
        const eventUri = payload?.scheduled_event?.uri || payload?.event;

        if (event === "invitee.created") {
            let booking = null;
            if (bookingId) {
                booking = await CounsellingBooking.findById(bookingId).populate("user");
            }
            if (!booking) {
                return res.status(200).json({ received: true, ignored: "No matching bookingId" });
            }

            const alreadyRecorded =
                booking.calendlyEventUri && booking.calendlyEventUri === eventUri;

            let startTime = payload?.scheduled_event?.start_time || null;
            let joinUrl = payload?.scheduled_event?.location?.join_url || null;

            if ((!startTime || !joinUrl) && eventUri) {
                const details = await fetchCalendlyEventDetails(eventUri);
                startTime = startTime || details.startTime;
                joinUrl = joinUrl || details.joinUrl;
            }

            if (eventUri) booking.calendlyEventUri = eventUri;
            if (inviteeUri) booking.calendlyInviteeUri = inviteeUri;
            if (startTime) booking.scheduledDateTime = startTime;
            if (joinUrl) booking.meetingLink = joinUrl;

            await booking.save();

            if (!alreadyRecorded && booking.user?.email && booking.scheduledDateTime) {
                await sendSlotConfirmedEmail(booking);
            }
        } else if (event === "invitee.canceled") {
            const booking = await CounsellingBooking.findOne(
                inviteeUri ? { calendlyInviteeUri: inviteeUri } : { _id: bookingId }
            );
            if (booking) {
                booking.scheduledDateTime = undefined;
                booking.meetingLink = undefined;
                booking.calendlyEventUri = undefined;
                booking.calendlyInviteeUri = undefined;
                await booking.save();
            }
        }

        res.status(200).json({ received: true });
    } catch (error) {
        console.error("Calendly webhook error:", error);
        res.status(500).json({ message: "Webhook processing failed" });
    }
};

exports.checkFreeEligibility = async (req, res) => {
    try {
        const userId = req.user.id;
        const settings = await Settings.getSettings();

        const existingBooking = await CounsellingBooking.findOne({
            user: userId,
        });

        const totalFreeBookings = await CounsellingBooking.countDocuments({
            isFree: true,
        });

        const remainingFreeSlots = settings.freeOfferEnabled
            ? Math.max(0, settings.freeSlotsLimit - totalFreeBookings)
            : 0;

        const isFreeEligible =
            settings.freeOfferEnabled &&
            !existingBooking &&
            totalFreeBookings < settings.freeSlotsLimit;

        return res.json({
            isFreeEligible,
            remainingFreeSlots,
            freeSlotsLimit: settings.freeSlotsLimit,
            freeOfferEnabled: settings.freeOfferEnabled,
            sessionFee: settings.sessionFee,
            hasExistingBooking: Boolean(existingBooking),
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// Protected file download/view for identity proof & payment screenshot
exports.getBookingDocument = async (req, res) => {
    try {
        const { id, type } = req.params;
        if (!["identity", "payment"].includes(type)) {
            return res.status(400).json({ message: "Invalid document type" });
        }

        const booking = await CounsellingBooking.findById(id).select(
            "user identityProofImage payment.paymentScreenshot"
        );
        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }

        if (req.user.role !== "admin" && booking.user.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized to view this document" });
        }

        const storedPath =
            type === "identity"
                ? booking.identityProofImage
                : booking.payment?.paymentScreenshot;

        if (!storedPath) {
            return res.status(404).json({ message: "Document not found" });
        }

        const folder = type === "identity" ? "identity" : "payments";
        const fileName = path.basename(storedPath);
        const baseDir = path.resolve(__dirname, "..", "uploads", folder);
        const fullPath = path.resolve(baseDir, fileName);

        if (!fullPath.startsWith(baseDir) || !fs.existsSync(fullPath)) {
            return res.status(404).json({ message: "Document file missing" });
        }

        res.sendFile(fullPath);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to load document" });
    }
};

exports.submitBookingFeedback = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, comment } = req.body;

        const numericRating = Number(rating);
        if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
            return res.status(400).json({ message: "Rating must be between 1 and 5 stars" });
        }

        const booking = await CounsellingBooking.findById(id);
        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }

        if (booking.user.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized to review this booking" });
        }

        const hasMeetingEnded =
            booking.status === "Completed" ||
            (booking.status === "Approved" &&
                booking.scheduledDateTime &&
                new Date(booking.scheduledDateTime).getTime() + 30 * 60 * 1000 <= Date.now());

        if (!hasMeetingEnded) {
            return res.status(400).json({
                message: "Feedback can be submitted after your counselling session has ended.",
            });
        }

        if (booking.feedback?.submittedAt) {
            return res.status(400).json({ message: "Feedback already submitted for this session" });
        }

        booking.feedback = {
            rating: numericRating,
            comment: typeof comment === "string" ? comment.trim() : "",
            submittedAt: new Date(),
        };

        await booking.save();

        res.status(200).json({
            success: true,
            message: "Thank you for sharing your feedback!",
            booking,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to submit feedback" });
    }
};
