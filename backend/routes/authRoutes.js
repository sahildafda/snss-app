const express = require("express");
const {
    initiateRegister,
    verifyRegisterOtp,
    login,
} = require("../controllers/authController");

const router = express.Router();

router.post("/register/initiate", initiateRegister);
router.post("/register/verify", verifyRegisterOtp);
router.post("/login", login);

module.exports = router;