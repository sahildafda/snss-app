const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
    {
        sessionFee: {
            type: Number,
            default: 2000,
            min: 0,
        },
        freeSlotsLimit: {
            type: Number,
            default: 10,
            min: 0,
        },
        freeOfferEnabled: {
            type: Boolean,
            default: true,
        },
        calendlySchedulingUrl: {
            type: String,
            default: "",
            trim: true,
        },
        whatsappNumber: {
            type: String,
            default: "919898537396",
            trim: true,
        },
        lastAdminDailyDigestDate: {
            type: String,
            default: "",
        },
    },
    { timestamps: true }
);

settingsSchema.statics.getSettings = async function () {
    let settings = await this.findOne();
    if (!settings) {
        settings = await this.create({});
    }
    return settings;
};

module.exports = mongoose.model("Settings", settingsSchema);
