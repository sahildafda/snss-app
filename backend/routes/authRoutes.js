const express = require("express");
const {
    initiateRegister,
    verifyRegisterOtp,
    login,
    initiateForgotPassword,
    resetPasswordWithOtp,
} = require("../controllers/authController");
const {
    loginLimiter,
    otpSendLimiter,
    otpVerifyLimiter,
} = require("../middleware/securityMiddleware");

const router = express.Router();

router.post("/register/initiate", otpSendLimiter, initiateRegister);
router.post("/register/verify", otpVerifyLimiter, verifyRegisterOtp);
router.post("/login", loginLimiter, login);
router.post("/forgot-password/initiate", otpSendLimiter, initiateForgotPassword);
router.post("/forgot-password/reset", otpVerifyLimiter, resetPasswordWithOtp);

module.exports = router;
