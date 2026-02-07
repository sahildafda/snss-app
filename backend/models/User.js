const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
        },
        mobileNumber: {
            type: String,
            required: true,
            minlength: 10,
            maxlength: 10,
        },
        gender: {
            type: String,
            enum: ["male", "female", "other"],
            required: true,
        },
        dob: {
            type: Date,
            required: true,
        },
        address: {
            type: String,
            required: true,
        },
        landmark: {
            type: String,
        },
        pincode: {
            type: String,
            required: true,
            minlength: 6,
            maxlength: 6,
        },
        city: {
            type: String,
            required: true,
        },
        state: {
            type: String,
            required: true,
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ["user", "admin", "counsellor"],
            default: "user",
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);