const express = require("express");
const router = express.Router();
const {
    createBooking,
    getAllBookings,
    updateBookingStatus,
    checkFreeEligibility,
    recordCalendlyBooking,
    handleCalendlyWebhook,
    getBookingDocument,
    submitBookingFeedback,
} = require("../controllers/bookingController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.post(
    "/create",
    protect,
    upload.fields([
        { name: "paymentScreenshot", maxCount: 1 },
        { name: "identityProofImage", maxCount: 1 },
    ]),
    createBooking
);

router.get("/", protect, getAllBookings);
router.get("/:id/file/:type", protect, getBookingDocument);
router.put("/:id/status", protect, adminOnly, updateBookingStatus);
router.get("/check-free", protect, checkFreeEligibility);
router.post("/:id/calendly-scheduled", protect, recordCalendlyBooking);
router.post("/:id/feedback", protect, submitBookingFeedback);
router.post("/webhook/calendly", handleCalendlyWebhook);

module.exports = router;
