const CounsellingBooking = require("../models/CounsellingBooking");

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

        // Screenshot file
        if (!req.file) {
            return res.status(400).json({
                message: "Payment screenshot is required",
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
                paymentScreenshot: `/uploads/payments/${req.file.filename}`,
            },
        });

        res.status(201).json({
            message: "Counselling booking submitted successfully",
            booking,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message || "Server error" });
    }
};