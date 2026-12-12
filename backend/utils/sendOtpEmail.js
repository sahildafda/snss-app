const nodemailer = require("nodemailer");
const { buildEmailTemplate } = require("./emailTemplate");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

exports.sendOtpEmail = async (email, otp, purpose = "verification") => {
    const isReset = purpose === "reset";

    const html = buildEmailTemplate({
        badge: isReset ? "PASSWORD RESET" : "EMAIL VERIFICATION",
        badgeBg: isReset ? "#FEF3C7" : "#CCFBF1",
        badgeColor: isReset ? "#B45309" : "#0F766E",
        heading: isReset ? "Reset Your Sarthi Password" : "Verify Your Email Address",
        introHtml: isReset
            ? `<p style="margin: 0;">We received a request to reset your Sarthi account password. Use the 6-digit verification code below to proceed.</p>`
            : `<p style="margin: 0;">Welcome to <strong>Sarthi</strong>! Please enter the 6-digit verification code below to complete your registration.</p>`,
        highlightBoxHtml: `
            <div style="margin: 22px 0; padding: 22px 16px; background: linear-gradient(135deg, #F0FDFA 0%, #ECFDF5 100%); background-color: #F0FDFA; border: 2px dashed #14B8A6; border-radius: 16px; text-align: center;">
                <div style="font-size: 11px; font-weight: 700; color: #0F766E; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 8px;">
                    Your One-Time Password
                </div>
                <div style="font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #115E59; font-family: 'Courier New', monospace;">
                    ${otp}
                </div>
                <div style="font-size: 12px; color: #64748B; margin-top: 10px;">
                    Valid for <strong>10 minutes</strong>
                </div>
            </div>
        `,
        noteHtml: `For your privacy and security, never share this OTP with anyone. If you did not request this, you can safely ignore this email.`,
    });

    await transporter.sendMail({
        from: `"Sarthi" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: isReset ? "Password Reset OTP - Sarthi" : "Email Verification OTP - Sarthi",
        html,
    });
};
