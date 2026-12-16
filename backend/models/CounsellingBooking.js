const mongoose = require("mongoose");

const counsellingBookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        religion: { type: String, required: true },
        caste: { type: String, required: true },

        identityProofType: {
            type: String,
            enum: ["Aadhar", "PAN", "Passport", "Voter ID", "Driving License"],
            required: true,
        },

        identityProofNumber: { type: String, required: true },

        identityProofImage: { type: String, required: false },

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

        partnerDetails: {
            name: String,
            age: Number,
            relation: String,
            occupation: String,
        },

        issueSince: { type: String, required: true },
        additionalNote: { type: String },

        payment: {
            transactionId: { type: String, required: false },
            paymentDateTime: { type: Date, required: false },
            paymentScreenshot: { type: String, required: false },
            amount: { type: Number, required: false },
        },

        status: {
            type: String,
            enum: ["Pending", "Approved", "Rejected", "Completed"],
            default: "Pending",
        },

        counsellingMode: {
            type: String,
            enum: ["Online", "Offline"],
            required: true,
        },

        scheduledDateTime: { type: Date },

        adminComment: { type: String },

        sessionNotes: { type: String },

        meetingLink: { type: String },

        calendlyEventUri: { type: String },

        calendlyInviteeUri: { type: String },

        dailyReminderSentDate: { type: String },

        feedback: {
            rating: { type: Number, min: 1, max: 5 },
            comment: { type: String, trim: true },
            submittedAt: { type: Date },
        },

        isFree: {
            type: Boolean,
            default: false,
        },

    },
    { timestamps: true }
);

module.exports = mongoose.model(
    "CounsellingBooking",
    counsellingBookingSchema
);