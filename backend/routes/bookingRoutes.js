const express = require("express");
const router = express.Router();
const { createBooking } = require("../controllers/bookingController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.post(
    "/create",
    protect,
    upload.single("paymentScreenshot"),
    createBooking
);

module.exports = router;