const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure folders exist
const createFolder = (folderPath) => {
    if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
    }
};

createFolder("uploads/payments");
createFolder("uploads/identity");

// Storage config
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (file.fieldname === "paymentScreenshot") {
            cb(null, "uploads/payments");
        } else if (file.fieldname === "identityProofImage") {
            cb(null, "uploads/identity");
        } else {
            cb(null, "uploads");
        }
    },
    filename: function (req, file, cb) {
        const uniqueName =
            file.fieldname +
            "-" +
            Date.now() +
            path.extname(file.originalname);

        cb(null, uniqueName);
    },
});

// File filter (only images)
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const ext = allowedTypes.test(
        path.extname(file.originalname).toLowerCase()
    );
    const mime = allowedTypes.test(file.mimetype);

    if (ext && mime) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed (jpeg, jpg, png)"));
    }
};

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter,
});

module.exports = upload;