const User = require("../models/User");
const Otp = require("../models/Otp");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sendOtpEmail } = require("../utils/sendOtpEmail");

// helper
const generateOtp = () =>
    Math.floor(100000 + Math.random() * 900000).toString();

/* ======================================================
   SEND OTP (INITIATE REGISTER)
   POST /api/auth/register/initiate
====================================================== */
exports.initiateRegister = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already exists" });
        }

        // remove old OTPs
        await Otp.deleteMany({ email });

        const otp = generateOtp();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

        await Otp.create({ email, otp, expiresAt });
        await sendOtpEmail(email, otp);

        res.json({ message: "OTP sent to email" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to send OTP" });
    }
};

/* ======================================================
   VERIFY OTP & CREATE USER
   POST /api/auth/register/verify
====================================================== */
exports.verifyRegisterOtp = async (req, res) => {
    try {
        const { email, otp, userData } = req.body;

        const otpRecord = await Otp.findOne({ email });
        if (!otpRecord) {
            return res.status(400).json({ message: "OTP expired or not found" });
        }

        if (otpRecord.otp !== otp) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        if (otpRecord.expiresAt < new Date()) {
            await Otp.deleteOne({ email });
            return res.status(400).json({ message: "OTP expired" });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        userData.password = await bcrypt.hash(userData.password, salt);

        delete userData.confirmPassword;

        const user = await User.create(userData);

        await Otp.deleteOne({ email });

        res.status(201).json({
            message: "Registration successful",
            userId: user._id,
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "OTP verification failed" });
    }
};

/* ======================================================
   LOGIN (UNCHANGED)
====================================================== */
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};