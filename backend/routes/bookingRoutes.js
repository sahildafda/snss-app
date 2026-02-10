const express = require("express");
const router = express.Router();
const { createBooking, getAllBookings, updateBookingStatus } = require("../controllers/bookingController");
const { protect } = require("../middleware/authMiddleware");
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
router.put("/:id/status", protect, updateBookingStatus);

module.exports = router;