const express = require("express");
const router = express.Router();
const {
    getPublicSettings,
    updateSettings,
    submitInquiry,
} = require("../controllers/settingsController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { inquiryLimiter } = require("../middleware/securityMiddleware");

router.get("/public", getPublicSettings);
router.put("/", protect, adminOnly, updateSettings);
router.post("/inquiry", inquiryLimiter, submitInquiry);

module.exports = router;
