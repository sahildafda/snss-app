const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/db");
const { sanitizeInputs, apiLimiter } = require("./middleware/securityMiddleware");
const { startDailyReminderScheduler } = require("./utils/dailyReminderJob");

dotenv.config();
connectDB();
startDailyReminderScheduler();

const app = express();

// Trust reverse proxy headers (Render / Vercel / Nginx) for accurate rate limiting
app.set("trust proxy", 1);

// Security HTTP headers
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" },
    })
);

// CORS allowlist
const allowedOrigins = new Set(
    [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        process.env.FRONTEND_URL,
        ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(",") : []),
    ]
        .map((o) => o && o.trim().replace(/\/+$/, ""))
        .filter(Boolean)
);

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow non-browser clients (webhooks, health checks) or allowed origins
            if (!origin || allowedOrigins.has(origin.replace(/\/+$/, ""))) {
                return callback(null, true);
            }
            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true,
    })
);

app.use(
    express.json({
        limit: "1mb",
        verify: (req, res, buf) => {
            req.rawBody = buf.toString();
        },
    })
);

// Rate limiting & NoSQL operator sanitization on API routes
app.use("/api", apiLimiter, sanitizeInputs);

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/settings", require("./routes/settingsRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

// Note: Uploaded ID proofs & payment screenshots are NOT publicly static-served.
// They are served privately via GET /api/bookings/:id/file/:type with JWT auth.

app.get("/", (req, res) => {
    res.send("Sarthi API is running");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// =========================
// Self-ping to prevent idling
// =========================
const SERVER_URL = process.env.SERVER_URL || `http://localhost:${PORT}`;

const pingServer = async () => {
    try {
        const res = await fetch(SERVER_URL);
        console.log(`✅ Pinged server at ${new Date().toLocaleTimeString()}. Status: ${res.status}`);
    } catch (err) {
        console.error("❌ Error pinging server:", err);
    }
};

// Initial ping
pingServer();

// Ping every 5 minutes
setInterval(pingServer, 5 * 60 * 1000);
