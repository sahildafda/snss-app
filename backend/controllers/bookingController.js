const CounsellingBooking = require("../models/CounsellingBooking");
const sendMail = require("../utils/sendMail");
const User = require("../models/User");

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

        amount = Number(req.body.amount);
        /* ================= FREE SLOT LOGIC ================= */

        const totalFreeBookings = await CounsellingBooking.countDocuments({
            isFree: true,
        });

        const userExistingFreeBooking = await CounsellingBooking.findOne({
            user: req.user.id,
            isFree: true,
        });

        const isFreeEligible =
            totalFreeBookings < 10 && !userExistingFreeBooking;
        /* ================= VALIDATIONS ================= */

        if (!religion ||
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

        // Payment validation ONLY if not free
        if (!isFreeEligible) {

            if (!req.files?.paymentScreenshot) {
                return res.status(400).json({
                    message: "Payment screenshot is required",
                });
            }

            if (!transactionId || !paymentDateTime || !amount) {
                return res.status(400).json({
                    message: "Payment details are required",
                });
            }
        }

        /* ================= CREATE BOOKING ================= */

        const booking = await CounsellingBooking.create({
            user: req.user.id,
            religion,
            caste,
            identityProofType,
            identityProofNumber,
            identityProofImage: `/uploads/identity/${req.files.identityProofImage[0].filename}`,
            issueType,
            partnerDetails: partnerDetails
                ? JSON.parse(partnerDetails)
                : null,
            issueSince,
            additionalNote,
            counsellingMode,
            isFree: isFreeEligible,

            payment: isFreeEligible
                ? undefined
                : {
                    transactionId,
                    paymentDateTime,
                    amount,
                    paymentScreenshot: `/uploads/payments/${req.files.paymentScreenshot[0].filename}`,
                },
        });

        /* ================= EMAIL ================= */

        const user = await User.findById(req.user.id);

        await sendMail(
            user.email,
            "Counselling Booking Confirmation",
            `
            <h2>Thank You for Booking a Counselling Session 💛</h2>
            <p>Dear ${user.name},</p>

            ${isFreeEligible
                ? `<p>🎉 Congratulations! You have received a <strong>FREE counselling session</strong>.</p>`
                : `<p>We have successfully received your counselling request.</p>`
            }

            <p>Our team will carefully review your request and contact you shortly.</p>

            <br/>
            <p><strong>Booking Details:</strong></p>
            <ul>
                <li>Issue Type: ${issueType}</li>
                <li>Counselling Mode: ${counsellingMode}</li>
                ${!isFreeEligible ? `<li>Transaction ID: ${transactionId}</li>` : ""}
            </ul>

            <br/>
            <p>Thank you for trusting us.</p>
            <p><strong>Team Sarthi</strong></p>
            `
        );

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

// GET ALL BOOKINGS (Admin)
exports.getAllBookings = async (req, res) => {
    try {
        const { status } = req.query;

        const filter = {};
        if (status) {
            filter.status = status;
        }

        const bookings = await CounsellingBooking.find(filter)
            .populate("user", "name email mobileNumber address city pincode")
            .sort({ createdAt: -1 });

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
        const { status, scheduledDateTime, adminComment } = req.body;

        const booking = await CounsellingBooking.findById(id).populate("user");

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found",
            });
        }

        booking.status = status;

        if (status === "Approved" && scheduledDateTime) {
            booking.scheduledDateTime = scheduledDateTime;
        }

        if (adminComment) {
            booking.adminComment = adminComment;
        }

        await booking.save();

        /* ================= EMAIL ================= */

        let subject = "";
        let html = "";

        if (status === "Approved") {

            let formattedDate = "";
            const date = new Date(booking.scheduledDateTime);

            if (booking.scheduledDateTime) {
                formattedDate = date.toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                    dateStyle: "full",
                    timeStyle: "short",
                });
            }

            subject = "Your Counselling Session Has Been Approved";

            html = `
                <div style="font-family: Arial; padding:20px;">
                    <h2>Session Approved ✅</h2>
                    <p>Dear ${booking.user.name},</p>
                    <p>Your counselling session has been approved.</p>

                    ${formattedDate
                    ? `<p><strong>Scheduled Date & Time:</strong> ${formattedDate}</p>`
                    : ""
                }
                    
                    ${booking.counsellingMode === "Online"
                    ? `<p>Our team will connect with you online at the scheduled time.</p>`
                    : `<p>Please visit our office at the scheduled time.</p>`
                }

                    ${adminComment
                    ? `<p><strong>Admin Comment:</strong> ${adminComment}</p>`
                    : ""
                }

                    <br/>
                    <p>Thank you for trusting us.</p>
                    <p><strong>Sambandho na Sangharsh no Sarthi</strong></p>
                </div>
            `;
        }

        if (status === "Rejected") {

            subject = "Update Regarding Your Counselling Booking";

            html = `
                <div style="font-family: Arial; padding:20px;">
                    <h2>Booking Update</h2>
                    <p>Dear ${booking.user.name},</p>
                    <p>We regret to inform you that your counselling session request has been rejected.</p>

                    ${adminComment
                    ? `<p><strong>Reason:</strong> ${adminComment}</p>`
                    : ""
                }

                    <br/>
                    <p>You may reapply anytime.</p>
                    <p><strong>Sambandho na Sangharsh no Sarthi</strong></p>
                </div>
            `;
        }

        if (subject && html) {
            await sendMail(
                booking.user.email,
                subject,
                html
            );
        }

        res.status(200).json({
            success: true,
            message: "Status updated and email sent",
            booking,
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: error.message,
        });
    }
};

exports.checkFreeEligibility = async (req, res) => {
    try {
        const userId = req.user.id;

        // Has user already booked ANY session?
        const existingBooking = await CounsellingBooking.findOne({
            user: userId,
        });

        if (existingBooking) {
            return res.json({ isFreeEligible: false });
        }

        // Count total free bookings
        const totalFreeBookings = await CounsellingBooking.countDocuments({
            isFree: true,
        });

        if (totalFreeBookings >= 10) {
            return res.json({ isFreeEligible: false });
        }

        // Eligible
        return res.json({ isFreeEligible: true });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};