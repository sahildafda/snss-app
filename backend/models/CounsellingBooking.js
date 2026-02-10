const mongoose = require("mongoose");

const counsellingBookingSchema = new mongoose.Schema(
    {
        // Logged-in User
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // Personal / Social Info
        religion: {
            type: String,
            required: true,
        },
        caste: {
            type: String,
            required: true,
        },

        // Identity Proof
        identityProofType: {
            type: String,
            enum: ["Aadhar", "PAN", "Passport", "Driving License"],
            required: true,
        },
        identityProofNumber: {
            type: String,
            required: true,
        },

        // Issue Details
        issueType: {
            type: String,
            enum: [
                "Partner Issue",
                "Marriage Issue",
                "Family Issue",
                "Personal Stress",
                "Other",
            ],
            required: true,
        },

        // Partner Details (ONLY if Partner Issue)
        partnerDetails: {
            name: String,
            age: Number,
            relation: String,
            occupation: String,
        },

        issueSince: {
            type: String, // eg: "6 months", "2 years"
            required: true,
        },

        additionalNote: {
            type: String,
        },

        // Payment Info
        payment: {
            transactionId: {
                type: String,
                required: true,
            },
            paymentDateTime: {
                type: Date,
                required: true,
            },
            paymentScreenshot: {
                type: String, // URL or file path
                required: true,
            },
            amount: {
                type: Number,
                required: true,
            },
        },

        // Booking Status
        status: {
            type: String,
            enum: ["Pending", "Approved", "Rejected", "Completed"],
            default: "Pending",
        },

        // Counselling Mode
        counsellingMode: {
            type: String,
            enum: ["Online", "Offline"],
            required: true,
        },

        // If online (later Calendly/Meet link)
        meetingLink: {
            type: String,
        },

        // Admin Notes
        adminRemark: {
            type: String,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model(
    "CounsellingBooking",
    counsellingBookingSchema
);