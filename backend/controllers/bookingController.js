const CounsellingBooking = require("../models/CounsellingBooking");
const sendMail = require("../utils/sendMail");

exports.createBooking = async (req, res) => {
    try {
        const {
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

        // Validate files
        if (!req.files?.paymentScreenshot) {
            return res.status(400).json({
                message: "Payment screenshot is required",
            });
        }

        if (!req.files?.identityProofImage) {
            return res.status(400).json({
                message: "Identity proof image is required",
            });
        }

        if (
            !religion ||
            !caste ||
            !identityProofType ||
            !identityProofNumber ||
            !issueType ||
            !issueSince ||
            !transactionId ||
            !paymentDateTime ||
            !amount ||
            !counsellingMode
        ) {
            return res.status(400).json({
                message: "All required fields must be filled",
            });
        }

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
            payment: {
                transactionId,
                paymentDateTime,
                amount,
                paymentScreenshot: `/uploads/payments/${req.files.paymentScreenshot[0].filename}`,
            },
        });

        res.status(201).json({
            message: "Counselling booking submitted successfully",
            booking,
        });

    } catch (error) {
        console.error(error);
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
            .populate("user", "name email mobileNumber")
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
        const { status, adminRemark, meetingLink } = req.body;

        const booking = await CounsellingBooking.findById(id).populate("user");

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found",
            });
        }

        // Update fields
        booking.status = status;

        if (adminRemark) {
            booking.adminRemark = adminRemark;
        }

        if (meetingLink) {
            booking.meetingLink = meetingLink;
        }

        await booking.save();

        // Dynamic Email Template
        let html = `
            <div style="font-family: Arial; padding:20px;">
                <h2>Booking Status Update</h2>
                <p>Dear ${booking.user.name},</p>
                <p>Your counselling booking status has been updated.</p>
                <p><strong>Status:</strong> ${status}</p>
        `;

        if (adminRemark) {
            html += `
                <p><strong>Admin Remark:</strong> ${adminRemark}</p>
            `;
        }

        if (meetingLink && booking.counsellingMode === "Online") {
            html += `
                <p><strong>Meeting Link:</strong> 
                <a href="${meetingLink}">${meetingLink}</a></p>
            `;
        }

        html += `
                <p>Thank you for trusting us.</p>
                <br/>
                <p><strong>Sambandho na Sangharsh no Sarthi</strong></p>
            </div>
        `;

        await sendMail(
            booking.user.email,
            "Your Counselling Booking Status Updated",
            html
        );

        res.status(200).json({
            success: true,
            message: "Status updated and email sent",
            booking,
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};