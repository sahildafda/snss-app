const CLIENT_URL = process.env.FRONTEND_URL || "http://localhost:5173";

const buildEmailTemplate = ({
    badge = "SARTHI UPDATE",
    badgeBg = "#CCFBF1",
    badgeColor = "#0F766E",
    heading = "Notification from Sarthi",
    greeting = "",
    introHtml = "",
    highlightBoxHtml = "",
    details = [],
    ctaLabel = "",
    ctaUrl = CLIENT_URL,
    ctaBg = "#0D9488",
    noteHtml = "",
}) => {
    const detailsRows = details
        .filter((d) => d && d.value)
        .map(
            (d) => `
            <tr>
                <td style="padding: 10px 14px; font-size: 13px; color: #64748B; font-weight: 600; border-bottom: 1px solid #E2E8F0; width: 38%; vertical-align: top;">
                    ${d.label}
                </td>
                <td style="padding: 10px 14px; font-size: 14px; color: #0F172A; font-weight: 500; border-bottom: 1px solid #E2E8F0; vertical-align: top;">
                    ${d.value}
                </td>
            </tr>
        `
        )
        .join("");

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${heading}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #F1F5F9; font-family: 'Segoe UI', Arial, sans-serif; color: #1E293B;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #F1F5F9; padding: 28px 12px;">
            <tr>
                <td align="center">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #FFFFFF; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08); border: 1px solid #E2E8F0;">

                        <!-- HEADER BANNER -->
                        <tr>
                            <td style="background: linear-gradient(135deg, #0D9488 0%, #115E59 100%); background-color: #0F766E; padding: 28px 28px 24px; text-align: center;">
                                <div style="font-family: Georgia, 'Times New Roman', serif; font-size: 28px; font-weight: 700; color: #FFFFFF; letter-spacing: 0.5px; margin: 0;">
                                    Sarthi
                                </div>
                                <div style="font-size: 12px; color: #CCFBF1; margin-top: 6px; letter-spacing: 0.4px;">
                                    સંબંધોમાં સમજૂતી, સંવાદ અને સહારો
                                </div>
                            </td>
                        </tr>

                        <!-- MAIN BODY -->
                        <tr>
                            <td style="padding: 32px 28px 24px;">
                                <!-- BADGE -->
                                <div style="margin-bottom: 14px;">
                                    <span style="display: inline-block; background-color: ${badgeBg}; color: ${badgeColor}; font-size: 11px; font-weight: 700; padding: 5px 12px; border-radius: 999px; letter-spacing: 0.6px; text-transform: uppercase;">
                                        ${badge}
                                    </span>
                                </div>

                                <!-- HEADING -->
                                <h1 style="margin: 0 0 14px; font-size: 22px; line-height: 1.3; color: #0F172A; font-weight: 700;">
                                    ${heading}
                                </h1>

                                ${
                                    greeting
                                        ? `<p style="margin: 0 0 12px; font-size: 15px; line-height: 1.6; color: #334155;">${greeting}</p>`
                                        : ""
                                }

                                ${
                                    introHtml
                                        ? `<div style="margin: 0 0 18px; font-size: 15px; line-height: 1.65; color: #475569;">${introHtml}</div>`
                                        : ""
                                }

                                ${highlightBoxHtml || ""}

                                ${
                                    detailsRows
                                        ? `
                                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 20px 0; background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden;">
                                            ${detailsRows}
                                        </table>
                                        `
                                        : ""
                                }

                                ${
                                    ctaLabel && ctaUrl
                                        ? `
                                        <div style="text-align: center; margin: 26px 0 18px;">
                                            <a href="${ctaUrl}" target="_blank" style="display: inline-block; background-color: ${ctaBg}; color: #FFFFFF; text-decoration: none; font-size: 15px; font-weight: 700; padding: 14px 30px; border-radius: 999px; box-shadow: 0 6px 16px rgba(13, 148, 136, 0.25);">
                                                ${ctaLabel}
                                            </a>
                                        </div>
                                        `
                                        : ""
                                }

                                ${
                                    noteHtml
                                        ? `
                                        <div style="margin-top: 18px; padding: 14px 16px; background-color: #F0FDFA; border-left: 4px solid #0D9488; border-radius: 8px; font-size: 13px; line-height: 1.6; color: #134E4A;">
                                            ${noteHtml}
                                        </div>
                                        `
                                        : ""
                                }
                            </td>
                        </tr>

                        <!-- FOOTER -->
                        <tr>
                            <td style="background-color: #0F172A; padding: 22px 28px; text-align: center; color: #94A3B8;">
                                <div style="font-size: 13px; font-weight: 700; color: #FFFFFF; margin-bottom: 6px;">
                                    Sambandho na Sangharsh no Sarthi
                                </div>
                                <div style="font-size: 12px; line-height: 1.6; color: #CBD5E1;">
                                    Need help? WhatsApp or Call: <a href="https://wa.me/919898537396" style="color: #5EEAD4; text-decoration: none; font-weight: 600;">+91 98985 37396</a>
                                </div>
                                <div style="font-size: 11px; color: #64748B; margin-top: 8px; line-height: 1.5;">
                                    32, Sundarvan Shopping Centre, Mafatlaal Mill Road, near Railway Station, Navsari, Gujarat
                                </div>
                            </td>
                        </tr>

                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
};

module.exports = { buildEmailTemplate, CLIENT_URL };
