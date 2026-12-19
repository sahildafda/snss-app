const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/db");
const Blog = require("./models/Blog");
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
app.use("/api/blogs", require("./routes/blogRoutes"));

// Note: Uploaded ID proofs & payment screenshots are NOT publicly static-served.
// They are served privately via GET /api/bookings/:id/file/:type with JWT auth.

// Dynamic XML Sitemap for Google Search Console & SEO
app.get("/sitemap.xml", async (req, res) => {
    try {
        const baseUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
        const publishedBlogs = await Blog.find({ isPublished: true })
            .select("slug updatedAt")
            .sort({ updatedAt: -1 });

        const urls = [
            { loc: `${baseUrl}/home`, changefreq: "weekly", priority: "1.0" },
            { loc: `${baseUrl}/blogs`, changefreq: "daily", priority: "0.9" },
            ...publishedBlogs.map((b) => ({
                loc: `${baseUrl}/blogs/${b.slug}`,
                lastmod: b.updatedAt ? new Date(b.updatedAt).toISOString() : undefined,
                changefreq: "weekly",
                priority: "0.8",
            })),
        ];

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
    .map(
        (u) => `  <url>
    <loc>${u.loc}</loc>
    ${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join("\n")}
</urlset>`;

        res.header("Content-Type", "application/xml");
        res.send(xml);
    } catch {
        res.status(500).send("Error generating sitemap");
    }
});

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
