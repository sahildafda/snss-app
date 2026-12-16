const Settings = require("../models/Settings");
const CounsellingBooking = require("../models/CounsellingBooking");
const sendMail = require("../utils/sendMail");
const { buildEmailTemplate } = require("../utils/emailTemplate");
const { getAdminRecipients } = require("../utils/dailyReminderJob");

exports.getPublicSettings = async (req, res) => {
    try {
        const settings = await Settings.getSettings();
        const totalFreeBookings = await CounsellingBooking.countDocuments({ isFree: true });
        const remainingFreeSlots = settings.freeOfferEnabled
            ? Math.max(0, settings.freeSlotsLimit - totalFreeBookings)
            : 0;

        res.json({
            sessionFee: settings.sessionFee,
            freeSlotsLimit: settings.freeSlotsLimit,
            freeOfferEnabled: settings.freeOfferEnabled,
            remainingFreeSlots,
            calendlySchedulingUrl:
                settings.calendlySchedulingUrl || process.env.CALENDLY_SCHEDULING_URL || "",
            whatsappNumber: settings.whatsappNumber || "919898537396",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch settings" });
    }
};

exports.updateSettings = async (req, res) => {
    try {
        const {
            sessionFee,
            freeSlotsLimit,
            freeOfferEnabled,
            calendlySchedulingUrl,
            whatsappNumber,
        } = req.body;

        const settings = await Settings.getSettings();

        if (sessionFee !== undefined) settings.sessionFee = Number(sessionFee);
        if (freeSlotsLimit !== undefined) settings.freeSlotsLimit = Number(freeSlotsLimit);
        if (freeOfferEnabled !== undefined) settings.freeOfferEnabled = Boolean(freeOfferEnabled);
        if (calendlySchedulingUrl !== undefined) settings.calendlySchedulingUrl = calendlySchedulingUrl.trim();
        if (whatsappNumber !== undefined) settings.whatsappNumber = whatsappNumber.trim();

        await settings.save();

        res.json({
            message: "Settings updated successfully",
            settings,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to update settings" });
    }
};

exports.submitInquiry = async (req, res) => {
    try {
        const { name, phone, email, message } = req.body;

        if (!name?.trim() || !phone?.trim() || !message?.trim()) {
            return res.status(400).json({
                message: "Name, phone number, and message are required",
            });
        }

        const phoneDigits = phone.trim().replace(/\D/g, "");
        const waPhone = phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;

        const html = buildEmailTemplate({
            badge: "NEW WEBSITE INQUIRY",
            heading: `Callback Request from ${name.trim()}`,
            introHtml: `<p style="margin: 0;">A visitor submitted a callback inquiry from the Sarthi website.</p>`,
            details: [
                { label: "Name", value: name.trim() },
                { label: "Phone / WhatsApp", value: phone.trim() },
                { label: "Email", value: email?.trim() || "Not provided" },
                { label: "Message", value: message.trim() },
            ],
            ctaLabel: waPhone ? "Reply on WhatsApp" : "",
            ctaUrl: waPhone
                ? `https://wa.me/${waPhone}?text=${encodeURIComponent(`Namaste ${name.trim()}, thank you for reaching out to Sarthi!`)}`
                : "",
            ctaBg: "#25D366",
        });

        const adminRecipients = getAdminRecipients();
        await Promise.all(
            adminRecipients.map((recipient) =>
                sendMail(
                    recipient,
                    `New Callback Inquiry from ${name.trim()}`,
                    html
                )
            )
        );

        res.status(200).json({
            message: "Thank you! Our team will reach out to you shortly.",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to send inquiry. Please try WhatsApp instead." });
    }
};
