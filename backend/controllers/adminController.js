const User = require("../models/User");
const CounsellingBooking = require("../models/CounsellingBooking");

exports.getAdminOverview = async (req, res) => {
    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const [users, bookings] = await Promise.all([
            User.find({ role: "user" }).select("-password").sort({ createdAt: -1 }),
            CounsellingBooking.find()
                .populate("user", "name email mobileNumber city")
                .sort({ updatedAt: -1 }),
        ]);

        const totalUsers = users.length;
        const activeUsers = users.filter((u) => u.isActive !== false).length;
        const newUsersThisMonth = users.filter(
            (u) => new Date(u.createdAt) >= startOfMonth
        ).length;

        const usersByGender = { male: 0, female: 0, other: 0 };
        const cityMap = {};
        users.forEach((u) => {
            if (u.gender && usersByGender[u.gender] !== undefined) {
                usersByGender[u.gender] += 1;
            }
            const city = (u.city || "Unknown").trim();
            if (city) {
                cityMap[city] = (cityMap[city] || 0) + 1;
            }
        });

        const topCities = Object.entries(cityMap)
            .map(([city, count]) => ({ city, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        const totalBookings = bookings.length;
        const pendingCount = bookings.filter((b) => b.status === "Pending").length;
        const approvedCount = bookings.filter((b) => b.status === "Approved").length;
        const completedCount = bookings.filter((b) => b.status === "Completed").length;
        const rejectedCount = bookings.filter((b) => b.status === "Rejected").length;
        const freeCount = bookings.filter((b) => b.isFree).length;
        const paidCount = bookings.filter((b) => !b.isFree).length;

        const onlineCount = bookings.filter((b) => b.counsellingMode === "Online").length;
        const offlineCount = bookings.filter((b) => b.counsellingMode === "Offline").length;

        let totalRevenue = 0;
        let revenueThisMonth = 0;
        let ratingSum = 0;
        let feedbackCount = 0;
        const issueMap = {};

        bookings.forEach((b) => {
            const issue = b.issueType || "Other";
            issueMap[issue] = (issueMap[issue] || 0) + 1;

            if (b.feedback?.rating) {
                ratingSum += Number(b.feedback.rating);
                feedbackCount += 1;
            }

            if (b.status !== "Rejected" && !b.isFree && b.payment?.amount) {
                const amt = Number(b.payment.amount) || 0;
                totalRevenue += amt;
                if (new Date(b.createdAt) >= startOfMonth) {
                    revenueThisMonth += amt;
                }
            }
        });

        const bookingsByIssueType = Object.entries(issueMap)
            .map(([issueType, count]) => ({ issueType, count }))
            .sort((a, b) => b.count - a.count);

        // 6-month trend
        const monthlyTrend = [];
        for (let i = 5; i >= 0; i -= 1) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
            const label = d.toLocaleString("en-IN", { month: "short", year: "2-digit" });

            const monthBookings = bookings.filter((b) => {
                const created = new Date(b.createdAt);
                return created >= d && created < nextMonth;
            });

            const monthUsers = users.filter((u) => {
                const created = new Date(u.createdAt);
                return created >= d && created < nextMonth;
            });

            const monthRevenue = monthBookings.reduce((sum, b) => {
                if (b.status !== "Rejected" && !b.isFree && b.payment?.amount) {
                    return sum + (Number(b.payment.amount) || 0);
                }
                return sum;
            }, 0);

            monthlyTrend.push({
                label,
                bookings: monthBookings.length,
                users: monthUsers.length,
                revenue: monthRevenue,
            });
        }

        // Chronological Activities Feed
        const activityItems = [];

        users.slice(0, 25).forEach((u) => {
            activityItems.push({
                id: `user-${u._id}`,
                category: "registration",
                title: "New User Registered",
                description: `${u.name} joined from ${u.city || "India"}`,
                userName: u.name,
                userEmail: u.email,
                status: u.isActive !== false ? "Active" : "Inactive",
                timestamp: u.createdAt,
            });
        });

        bookings.slice(0, 40).forEach((b) => {
            const clientName = b.user?.name || "Client";
            activityItems.push({
                id: `booking-created-${b._id}`,
                category: "booking",
                title: "New Session Requested",
                description: `${clientName} booked ${b.issueType} (${b.counsellingMode}) — ${
                    b.isFree ? "Free" : `₹${b.payment?.amount || 0}`
                }`,
                userName: clientName,
                userEmail: b.user?.email,
                status: "Pending",
                timestamp: b.createdAt,
            });

            if (b.status !== "Pending") {
                activityItems.push({
                    id: `booking-status-${b._id}`,
                    category: b.status.toLowerCase(),
                    title: `Session ${b.status}`,
                    description:
                        b.status === "Approved" && b.scheduledDateTime
                            ? `${clientName}'s ${b.counsellingMode} session scheduled for ${new Date(
                                  b.scheduledDateTime
                              ).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`
                            : `${clientName}'s ${b.issueType} booking marked ${b.status}`,
                    userName: clientName,
                    userEmail: b.user?.email,
                    status: b.status,
                    timestamp: b.updatedAt,
                });
            }
        });

        activityItems.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        res.json({
            success: true,
            userStats: {
                totalUsers,
                activeUsers,
                inactiveUsers: totalUsers - activeUsers,
                newUsersThisMonth,
                usersByGender,
                topCities,
            },
            bookingStats: {
                totalBookings,
                pendingCount,
                approvedCount,
                completedCount,
                rejectedCount,
                freeCount,
                paidCount,
                onlineCount,
                offlineCount,
                totalRevenue,
                revenueThisMonth,
                feedbackCount,
                averageRating:
                    feedbackCount > 0 ? Number((ratingSum / feedbackCount).toFixed(1)) : 0,
                approvalRate:
                    totalBookings > 0
                        ? Math.round(((approvedCount + completedCount) / totalBookings) * 100)
                        : 0,
            },
            analytics: {
                bookingsByIssueType,
                monthlyTrend,
            },
            activities: activityItems.slice(0, 50),
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to load admin overview" });
    }
};

exports.getAdminUsers = async (req, res) => {
    try {
        const [users, bookings] = await Promise.all([
            User.find({ role: "user" }).select("-password").sort({ createdAt: -1 }),
            CounsellingBooking.find().sort({ createdAt: -1 }),
        ]);

        const bookingsByUser = {};
        bookings.forEach((b) => {
            const uid = b.user?.toString();
            if (!uid) return;
            if (!bookingsByUser[uid]) bookingsByUser[uid] = [];
            bookingsByUser[uid].push(b);
        });

        const enrichedUsers = users.map((u) => {
            const userBookings = bookingsByUser[u._id.toString()] || [];
            const completedCount = userBookings.filter((b) => b.status === "Completed").length;
            const totalSpent = userBookings.reduce((sum, b) => {
                if (b.status !== "Rejected" && !b.isFree && b.payment?.amount) {
                    return sum + (Number(b.payment.amount) || 0);
                }
                return sum;
            }, 0);

            return {
                ...u.toObject(),
                bookingsCount: userBookings.length,
                completedCount,
                totalSpent,
                lastBookingAt: userBookings[0]?.createdAt || null,
                bookings: userBookings,
            };
        });

        res.json({
            success: true,
            total: enrichedUsers.length,
            users: enrichedUsers,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to load users" });
    }
};

exports.toggleUserActive = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password");
        if (!user || user.role === "admin") {
            return res.status(404).json({ message: "User not found" });
        }

        user.isActive = !user.isActive;
        await user.save();

        res.json({
            success: true,
            message: `User ${user.isActive ? "activated" : "deactivated"}`,
            isActive: user.isActive,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to update user status" });
    }
};
