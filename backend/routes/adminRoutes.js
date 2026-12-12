const express = require("express");
const router = express.Router();
const {
    getAdminOverview,
    getAdminUsers,
    toggleUserActive,
} = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.get("/overview", protect, adminOnly, getAdminOverview);
router.get("/users", protect, adminOnly, getAdminUsers);
router.patch("/users/:id/toggle-active", protect, adminOnly, toggleUserActive);

module.exports = router;
