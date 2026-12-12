const crypto = require("crypto");
const User = require("../models/User");
const Otp = require("../models/Otp");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sendOtpEmail } = require("../utils/sendOtpEmail");

const MAX_OTP_ATTEMPTS = 5;

const generateOtp = () => crypto.randomInt(100000, 1000000).toString();

const hashOtp = (email, purpose, otp) => {
    const secret = process.env.JWT_SECRET || "sarthi-otp-secret";
    return crypto
        .createHmac("sha256", secret)
        .update(`${email}:${purpose}:${otp}`)
        .digest("hex");
};

const verifyOtpHash = (email, purpose, otp, storedHash) => {
    const candidateHash = hashOtp(email, purpose, String(otp || "").trim());
    const bufA = Buffer.from(candidateHash, "hex");
    const bufB = Buffer.from(storedHash || "", "hex");
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
};

const normalizeEmail = (val) =>
    typeof val === "string" ? val.trim().toLowerCase() : "";

/* ======================================================
   SEND OTP (INITIATE REGISTER)
   POST /api/auth/register/initiate
====================================================== */
exports.initiateRegister = async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already exists" });
        }

        await Otp.deleteMany({ email, purpose: "register" });

        const otp = generateOtp();
        const otpHash = hashOtp(email, "register", otp);
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await Otp.create({ email, purpose: "register", otpHash, expiresAt });
        await sendOtpEmail(email, otp, "verification");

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
        const email = normalizeEmail(req.body.email);
        const { otp, userData } = req.body;

        if (!email || !otp || !userData) {
            return res.status(400).json({ message: "Missing verification data" });
        }

        const otpRecord = await Otp.findOne({ email, purpose: "register" });
        if (!otpRecord) {
            return res.status(400).json({ message: "OTP expired or not found" });
        }

        if (otpRecord.expiresAt < new Date()) {
            await Otp.deleteOne({ _id: otpRecord._id });
            return res.status(400).json({ message: "OTP expired" });
        }

        if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
            await Otp.deleteOne({ _id: otpRecord._id });
            return res.status(429).json({
                message: "Too many wrong OTP attempts. Please request a new OTP.",
            });
        }

        if (!verifyOtpHash(email, "register", otp, otpRecord.otpHash)) {
            otpRecord.attempts += 1;
            await otpRecord.save();
            const remaining = MAX_OTP_ATTEMPTS - otpRecord.attempts;
            if (remaining <= 0) {
                await Otp.deleteOne({ _id: otpRecord._id });
                return res.status(429).json({
                    message: "Too many wrong OTP attempts. Please request a new OTP.",
                });
            }
            return res.status(400).json({
                message: `Invalid OTP (${remaining} attempts left)`,
            });
        }

        if (!userData.password || String(userData.password).length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters",
            });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            await Otp.deleteOne({ _id: otpRecord._id });
            return res.status(400).json({ message: "Email already exists" });
        }

        // Hash password & whitelist allowed registration fields (prevents role escalation)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(String(userData.password), salt);

        const user = await User.create({
            name: String(userData.name || "").trim(),
            email,
            mobileNumber: String(userData.mobileNumber || "").trim(),
            gender: userData.gender,
            dob: userData.dob,
            address: String(userData.address || "").trim(),
            landmark: String(userData.landmark || "").trim(),
            pincode: String(userData.pincode || "").trim(),
            city: String(userData.city || "").trim(),
            state: String(userData.state || "").trim(),
            password: hashedPassword,
            role: "user",
            isActive: true,
        });

        await Otp.deleteOne({ _id: otpRecord._id });

        res.status(201).json({
            message: "Registration successful",
            userId: user._id,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message || "OTP verification failed" });
    }
};

/* ======================================================
   LOGIN
====================================================== */
exports.login = async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);
        const password = typeof req.body.password === "string" ? req.body.password : "";

        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        if (user.isActive === false) {
            return res.status(403).json({
                message: "Your account has been deactivated. Please contact support.",
            });
        }

        const isMatch = await bcrypt.compare(String(password), user.password);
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

/* ======================================================
   FORGOT PASSWORD - SEND OTP
   POST /api/auth/forgot-password/initiate
====================================================== */
exports.initiateForgotPassword = async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);
        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            // Generic response prevents email enumeration
            return res.json({
                message: "If an account exists with this email, a reset OTP has been sent.",
            });
        }

        await Otp.deleteMany({ email, purpose: "reset" });

        const otp = generateOtp();
        const otpHash = hashOtp(email, "reset", otp);
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await Otp.create({ email, purpose: "reset", otpHash, expiresAt });
        await sendOtpEmail(email, otp, "reset");

        res.json({
            message: "If an account exists with this email, a reset OTP has been sent.",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to send reset OTP" });
    }
};

/* ======================================================
   FORGOT PASSWORD - VERIFY OTP & RESET PASSWORD
   POST /api/auth/forgot-password/reset
====================================================== */
exports.resetPasswordWithOtp = async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);
        const { otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({ message: "Email, OTP, and new password are required" });
        }

        if (String(newPassword).length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const otpRecord = await Otp.findOne({ email, purpose: "reset" });
        if (!otpRecord) {
            return res.status(400).json({ message: "OTP expired or not found" });
        }

        if (otpRecord.expiresAt < new Date()) {
            await Otp.deleteOne({ _id: otpRecord._id });
            return res.status(400).json({ message: "OTP expired" });
        }

        if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
            await Otp.deleteOne({ _id: otpRecord._id });
            return res.status(429).json({
                message: "Too many wrong OTP attempts. Please request a new OTP.",
            });
        }

        if (!verifyOtpHash(email, "reset", otp, otpRecord.otpHash)) {
            otpRecord.attempts += 1;
            await otpRecord.save();
            const remaining = MAX_OTP_ATTEMPTS - otpRecord.attempts;
            if (remaining <= 0) {
                await Otp.deleteOne({ _id: otpRecord._id });
                return res.status(429).json({
                    message: "Too many wrong OTP attempts. Please request a new OTP.",
                });
            }
            return res.status(400).json({
                message: `Invalid OTP (${remaining} attempts left)`,
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(String(newPassword), salt);
        await user.save();

        await Otp.deleteOne({ _id: otpRecord._id });

        res.json({ message: "Password reset successful. Please login." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to reset password" });
    }
};
