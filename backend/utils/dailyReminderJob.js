const CounsellingBooking = require("../models/CounsellingBooking");
const Settings = require("../models/Settings");
const sendMail = require("./sendMail");
const { buildEmailTemplate, CLIENT_URL } = require("./emailTemplate");

const ADMIN_EMAILS = ["pmvatvecha@yahoo.in"];

const getAdminRecipients = () => {
    const set = new Set(
        [process.env.EMAIL_USER, ...ADMIN_EMAILS]
            .map((e) => (typeof e === "string" ? e.trim().toLowerCase() : ""))
            .filter(Boolean)
    );
    return Array.from(set);
};

const getISTDateKey = (dateInput = new Date()) => {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return "";
    // en-CA formats as YYYY-MM-DD
    return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
};

const formatISTTime = (dateInput) => {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const runDailyMeetingReminders = async () => {
    try {
        const todayIST = getISTDateKey(new Date());

        // Fetch all Approved bookings that have a scheduledDateTime
        const approvedBookings = await CounsellingBooking.find({
            status: "Approved",
            scheduledDateTime: { $exists: true, $ne: null },
        }).populate("user", "name email mobileNumber");

        const todaysMeetings = approvedBookings.filter(
            (b) => getISTDateKey(b.scheduledDateTime) === todayIST
        );

        if (todaysMeetings.length === 0) {
            return;
        }

        // 1. Send individual reminder email to each client not yet reminded today
        for (const booking of todaysMeetings) {
            if (booking.dailyReminderSentDate === todayIST || !booking.user?.email) {
                continue;
            }

            const timeStr = formatISTTime(booking.scheduledDateTime);
            const html = buildEmailTemplate({
                badge: "SESSION TODAY",
                badgeBg: "#FEF3C7",
                badgeColor: "#B45309",
                heading: "Reminder: Your Counselling Session is Today",
                greeting: `Dear <strong>${booking.user.name}</strong>,`,
                introHtml: `<p style="margin: 0;">This is a gentle reminder that your Sarthi counselling session is scheduled for <strong>today at ${timeStr} IST</strong>.</p>`,
                details: [
                    { label: "Issue Category", value: booking.issueType },
                    { label: "Mode", value: booking.counsellingMode },
                    { label: "Today's Time (IST)", value: timeStr },
                    ...(booking.counsellingMode === "Online" && booking.meetingLink
                        ? [
                              {
                                  label: "Meeting Link",
                                  value: `<a href="${booking.meetingLink}" style="color: #0D9488; word-break: break-all;">${booking.meetingLink}</a>`,
                              },
                          ]
                        : []),
                ],
                ctaLabel:
                    booking.counsellingMode === "Online" && booking.meetingLink
                        ? "Join Google Meet Session"
                        : "View Session on Dashboard",
                ctaUrl:
                    booking.counsellingMode === "Online" && booking.meetingLink
                        ? booking.meetingLink
                        : `${CLIENT_URL}/user/dashboard`,
                noteHtml:
                    booking.counsellingMode === "Offline"
                        ? `Please arrive 10 minutes early at our Navsari office.`
                        : `Please join 5 minutes early from a quiet, private space.`,
            });

            try {
                await sendMail(
                    booking.user.email,
                    `Reminder: Your Sarthi Counselling Session Today at ${timeStr} IST`,
                    html
                );
                booking.dailyReminderSentDate = todayIST;
                await booking.save();
            } catch (err) {
                console.error(`Failed client reminder for booking ${booking._id}:`, err.message);
            }
        }

        // 2. Send consolidated daily digest to Admins once per day
        const settings = await Settings.getSettings();
        if (settings.lastAdminDailyDigestDate !== todayIST) {
            const adminRecipients = getAdminRecipients();
            if (adminRecipients.length > 0) {
                const sorted = [...todaysMeetings].sort(
                    (a, b) => new Date(a.scheduledDateTime) - new Date(b.scheduledDateTime)
                );

                const rowsHtml = sorted
                    .map((b) => {
                        const t = formatISTTime(b.scheduledDateTime);
                        return `
                        <tr>
                            <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; font-size: 13px;"><strong>${t}</strong></td>
                            <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; font-size: 13px;">${b.user?.name || "Client"}<br/><span style="color:#64748B;font-size:11px;">${b.user?.mobileNumber || ""}</span></td>
                            <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; font-size: 13px;">${b.counsellingMode} (${b.issueType})</td>
                            <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; font-size: 12px;">${
                                b.meetingLink
                                    ? `<a href="${b.meetingLink}" style="color:#0D9488;font-weight:700;">Join Meet</a>`
                                    : "Office / Dashboard"
                            }</td>
                        </tr>`;
                    })
                    .join("");

                const adminHtml = buildEmailTemplate({
                    badge: `TODAY'S SCHEDULE (${sorted.length})`,
                    badgeBg: "#CCFBF1",
                    badgeColor: "#0F766E",
                    heading: `You Have ${sorted.length} Counselling Session${sorted.length > 1 ? "s" : ""} Today`,
                    introHtml: `<p style="margin: 0;">Here is today's (${todayIST}) scheduled session summary for Sarthi:</p>`,
                    highlightBoxHtml: `
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 18px 0; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden;">
                            <thead>
                                <tr style="background-color: #F1F5F9; text-align: left;">
                                    <th style="padding: 10px; font-size: 12px; color: #475569;">Time</th>
                                    <th style="padding: 10px; font-size: 12px; color: #475569;">Client</th>
                                    <th style="padding: 10px; font-size: 12px; color: #475569;">Mode & Issue</th>
                                    <th style="padding: 10px; font-size: 12px; color: #475569;">Link</th>
                                </tr>
                            </thead>
                            <tbody>${rowsHtml}</tbody>
                        </table>
                    `,
                    ctaLabel: "Open Admin Panel",
                    ctaUrl: `${CLIENT_URL}/admin/dashboard`,
                });

                try {
                    await Promise.all(
                        adminRecipients.map((recipient) =>
                            sendMail(
                                recipient,
                                `Sarthi Daily Schedule: ${sorted.length} Meeting${sorted.length > 1 ? "s" : ""} Today`,
                                adminHtml
                            )
                        )
                    );
                    settings.lastAdminDailyDigestDate = todayIST;
                    await settings.save();
                } catch (err) {
                    console.error("Failed admin daily digest email:", err.message);
                }
            }
        }
    } catch (err) {
        console.error("Daily reminder job error:", err.message);
    }
};

const startDailyReminderScheduler = () => {
    // Run shortly after server boot, then every 15 minutes
    setTimeout(runDailyMeetingReminders, 10 * 1000);
    setInterval(runDailyMeetingReminders, 15 * 60 * 1000);
};

module.exports = {
    getAdminRecipients,
    getISTDateKey,
    runDailyMeetingReminders,
    startDailyReminderScheduler,
};
