const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER
exports.register = async (req, res) => {
    try {
        const {
            name,
            email,
            mobileNumber,
            gender,
            dob,
            address,
            landmark,
            pincode,
            city,
            state,
            password,
            confirmPassword,
        } = req.body;

        // 1. Validate required fields
        if (
            !name ||
            !email ||
            !mobileNumber ||
            !gender ||
            !dob ||
            !address ||
            !pincode ||
            !city ||
            !state ||
            !password ||
            !confirmPassword
        ) {
            return res.status(400).json({
                message: "All required fields must be filled",
            });
        }

        // 2. Password match check
        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Password and confirm password do not match",
            });
        }

        // 3. Check if user already exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                message: "User already exists",
            });
        }

        // 4. Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 5. Create user
        await User.create({
            name,
            email,
            mobileNumber,
            gender,
            dob,
            address,
            landmark,
            pincode,
            city,
            state,
            password: hashedPassword,
        });

        res.status(201).json({
            message: "User registered successfully",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// LOGIN
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "All fields are required",
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: "Invalid credentials",
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid credentials",
            });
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