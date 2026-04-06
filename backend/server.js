const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const path = require("path");

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// =========================
// Self-ping to prevent idling
// =========================
const SERVER_URL = process.env.SERVER_URL || `http://localhost:${PORT}`; // set Render URL in .env

const pingServer = async () => {
    try {
        const res = await fetch(SERVER_URL);
        console.log(`✅ Pinged server at ${new Date().toLocaleTimeString()}. Status: ${res.status}`);
    } catch (err) {
        console.error('❌ Error pinging server:', err);
    }
};

// Initial ping
pingServer();

// Ping every 5 minutes
setInterval(pingServer, 5 * 60 * 1000);