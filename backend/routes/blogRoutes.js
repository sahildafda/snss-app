const express = require("express");
const router = express.Router();
const {
    getPublicBlogs,
    getPublicBlogBySlug,
    getAdminBlogs,
    createBlog,
    updateBlog,
    deleteBlog,
} = require("../controllers/blogController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.get("/", getPublicBlogs);
router.get("/admin/all", protect, adminOnly, getAdminBlogs);
router.get("/:slugOrId", getPublicBlogBySlug);
router.post("/", protect, adminOnly, createBlog);
router.put("/:id", protect, adminOnly, updateBlog);
router.delete("/:id", protect, adminOnly, deleteBlog);

module.exports = router;
