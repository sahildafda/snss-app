const wrapTextLines = (ctx, text, maxWidth, maxLines) => {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];

    const lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i += 1) {
        const testLine = `${currentLine} ${words[i]}`;
        if (ctx.measureText(testLine).width <= maxWidth) {
            currentLine = testLine;
        } else {
            lines.push(currentLine);
            currentLine = words[i];
            if (maxLines && lines.length >= maxLines) {
                break;
            }
        }
    }

    if (!maxLines || lines.length < maxLines) {
        lines.push(currentLine);
    } else if (lines.length === maxLines) {
        const last = lines[maxLines - 1];
        if (ctx.measureText(`${last}...`).width <= maxWidth) {
            lines[maxLines - 1] = `${last}...`;
        } else {
            lines[maxLines - 1] = `${last.slice(0, Math.max(0, last.length - 4))}...`;
        }
    }

    return lines;
};

const drawRoundedRect = (ctx, x, y, width, height, radius) => {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
};

const loadImageSafe = (src) =>
    new Promise((resolve) => {
        if (!src) return resolve(null);
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });

/**
 * Generates a high-resolution PNG Blob & DataURL for a blog post.
 * format: "post" (1080x1080) | "story" (1080x1920)
 */
export const generateBlogShareImage = async (blog, format = "post") => {
    const isStory = format === "story";
    const width = 1080;
    const height = isStory ? 1920 : 1080;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    // 1. Rich Teal Brand Gradient Background
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, "#0D9488");
    bgGrad.addColorStop(0.5, "#0F766E");
    bgGrad.addColorStop(1, "#0F172A");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Optional subtle cover image overlay if CORS allows
    const [logoImg, coverImg] = await Promise.all([
        loadImageSafe("/sarthi-logo-new.jpeg"),
        loadImageSafe(blog.coverImage),
    ]);

    if (coverImg) {
        ctx.save();
        ctx.globalAlpha = 0.16;
        const scale = Math.max(width / coverImg.width, height / coverImg.height);
        const drawW = coverImg.width * scale;
        const drawH = coverImg.height * scale;
        ctx.drawImage(coverImg, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
        ctx.restore();
    }

    // Decorative glowing circles
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#5EEAD4";
    ctx.beginPath();
    ctx.arc(width - 90, 120, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(100, height - 120, 220, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const padX = 84;
    const headerY = isStory ? 130 : 76;

    // 2. Top Brand Header (Logo + Sarthi + Tagline)
    if (logoImg) {
        ctx.save();
        drawRoundedRect(ctx, padX, headerY, 84, 84, 22);
        ctx.clip();
        ctx.drawImage(logoImg, padX, headerY, 84, 84);
        ctx.restore();

        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, padX, headerY, 84, 84, 22);
        ctx.stroke();
    }

    const brandTextX = logoImg ? padX + 106 : padX;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 46px Georgia, serif";
    ctx.fillText("Sarthi", brandTextX, headerY + 42);

    ctx.fillStyle = "#CCFBF1";
    ctx.font = "500 22px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("સંબંધોમાં સમજૂતી, સંવાદ અને સહારો", brandTextX, headerY + 76);

    // 3. Main White / Glass Quote Card
    const cardTop = isStory ? 310 : 210;
    const cardHeight = isStory ? 1180 : 650;
    const cardWidth = width - padX * 2;

    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.35)";
    ctx.shadowBlur = 45;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = "#FFFFFF";
    drawRoundedRect(ctx, padX, cardTop, cardWidth, cardHeight, 44);
    ctx.fill();
    ctx.restore();

    // Accent Top Strip inside Card
    ctx.save();
    drawRoundedRect(ctx, padX, cardTop, cardWidth, cardHeight, 44);
    ctx.clip();
    const stripGrad = ctx.createLinearGradient(padX, cardTop, padX + cardWidth, cardTop);
    stripGrad.addColorStop(0, "#14B8A6");
    stripGrad.addColorStop(1, "#0F766E");
    ctx.fillStyle = stripGrad;
    ctx.fillRect(padX, cardTop, cardWidth, 14);
    ctx.restore();

    const innerX = padX + 64;
    const innerWidth = cardWidth - 128;
    let cursorY = cardTop + (isStory ? 95 : 78);

    // Category Pill
    const categoryText = String(blog.category || "Relationship").toUpperCase();
    ctx.font = "bold 22px 'Segoe UI', Arial, sans-serif";
    const pillWidth = ctx.measureText(categoryText).width + 52;
    ctx.fillStyle = "#CCFBF1";
    drawRoundedRect(ctx, innerX, cursorY - 30, pillWidth, 46, 23);
    ctx.fill();
    ctx.fillStyle = "#0F766E";
    ctx.fillText(categoryText, innerX + 26, cursorY);

    cursorY += isStory ? 86 : 68;

    // Blog Title
    ctx.fillStyle = "#0F172A";
    ctx.font = `bold ${isStory ? 56 : 46}px 'Segoe UI', Arial, sans-serif`;
    const titleLines = wrapTextLines(ctx, blog.title, innerWidth, isStory ? 4 : 3);
    const titleLineHeight = isStory ? 72 : 60;
    titleLines.forEach((line) => {
        ctx.fillText(line, innerX, cursorY);
        cursorY += titleLineHeight;
    });

    cursorY += isStory ? 28 : 16;

    // Subtle Divider
    ctx.fillStyle = "#14B8A6";
    drawRoundedRect(ctx, innerX, cursorY, 110, 6, 3);
    ctx.fill();

    cursorY += isStory ? 66 : 52;

    // Excerpt / Quote Body
    ctx.fillStyle = "#334155";
    ctx.font = `500 ${isStory ? 34 : 29}px 'Segoe UI', Arial, sans-serif`;
    const excerptText = `"${blog.excerpt || ""}"`;
    const excerptLines = wrapTextLines(ctx, excerptText, innerWidth, isStory ? 8 : 5);
    const excerptLineHeight = isStory ? 52 : 43;
    excerptLines.forEach((line) => {
        ctx.fillText(line, innerX, cursorY);
        cursorY += excerptLineHeight;
    });

    // Author Footer inside Card
    const authorY = cardTop + cardHeight - (isStory ? 72 : 54);
    ctx.fillStyle = "#0F766E";
    ctx.font = "bold 26px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(`— ${blog.authorName || "Adv. Pareshkumar Vatvecha"}`, innerX, authorY);

    ctx.fillStyle = "#64748B";
    ctx.font = "500 22px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(
        "Relationship Counselling",
        padX + cardWidth - 64,
        authorY,
        280
    );
    // Align right cleanly
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(padX + cardWidth - 340, authorY - 26, 280, 34);
    ctx.save();
    ctx.textAlign = "right";
    ctx.fillStyle = "#64748B";
    ctx.font = "500 22px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("Sarthi Counselling", padX + cardWidth - 64, authorY);
    ctx.restore();

    // 4. Bottom Promotional Banner
    const footerY = isStory ? cardTop + cardHeight + 100 : cardTop + cardHeight + 62;
    const hostDisplay =
        typeof window !== "undefined" ? window.location.host : "snssarthi";

    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    drawRoundedRect(ctx, padX, footerY, cardWidth, isStory ? 180 : 120, 28);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `bold ${isStory ? 30 : 25}px 'Segoe UI', Arial, sans-serif`;
    ctx.fillText(
        "Read the full article & book confidential counselling",
        padX + 42,
        footerY + (isStory ? 72 : 52)
    );

    ctx.fillStyle = "#5EEAD4";
    ctx.font = `bold ${isStory ? 28 : 24}px 'Segoe UI', Arial, sans-serif`;
    ctx.fillText(
        `${hostDisplay}/blogs  •  WhatsApp: +91 98985 37396`,
        padX + 42,
        footerY + (isStory ? 124 : 92)
    );

    return new Promise((resolve) => {
        canvas.toBlob(
            (blob) => {
                resolve({
                    blob,
                    dataUrl: canvas.toDataURL("image/png"),
                    fileName: `sarthi-${blog.slug || "article"}-${format}.png`,
                });
            },
            "image/png",
            1.0
        );
    });
};
