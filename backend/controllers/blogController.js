const mongoose = require("mongoose");
const Blog = require("../models/Blog");

const makeSlug = (title) => {
    const base = String(title || "article")
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 70);
    return base || `article-${Date.now()}`;
};

// Public: List published blogs
exports.getPublicBlogs = async (req, res) => {
    try {
        const { category, limit } = req.query;
        const filter = { isPublished: true };
        if (category && category !== "All") {
            filter.category = category;
        }

        let query = Blog.find(filter).sort({ createdAt: -1 });
        if (limit && Number(limit) > 0) {
            query = query.limit(Number(limit));
        }

        const blogs = await query;
        res.json({ success: true, total: blogs.length, blogs });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to load blogs" });
    }
};

// Public: Get single published blog by slug or ID
exports.getPublicBlogBySlug = async (req, res) => {
    try {
        const { slugOrId } = req.params;
        const query = mongoose.Types.ObjectId.isValid(slugOrId)
            ? { $or: [{ slug: slugOrId }, { _id: slugOrId }], isPublished: true }
            : { slug: slugOrId, isPublished: true };

        const blog = await Blog.findOneAndUpdate(
            query,
            { $inc: { views: 1 } },
            { new: true }
        );

        if (!blog) {
            return res.status(404).json({ message: "Blog post not found" });
        }

        res.json({ success: true, blog });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to load blog post" });
    }
};

// Admin: Get all blogs (published + drafts)
exports.getAdminBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find().sort({ createdAt: -1 });
        res.json({ success: true, total: blogs.length, blogs });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to fetch blogs" });
    }
};

// Admin: Create blog
exports.createBlog = async (req, res) => {
    try {
        const { title, excerpt, content, category, coverImage, authorName, isPublished } = req.body;

        if (!title?.trim() || !excerpt?.trim() || !content?.trim()) {
            return res.status(400).json({
                message: "Title, short summary, and article content are required",
            });
        }

        let slug = makeSlug(title);
        const existingSlug = await Blog.findOne({ slug });
        if (existingSlug) {
            slug = `${slug}-${Date.now().toString().slice(-4)}`;
        }

        const blog = await Blog.create({
            title: title.trim(),
            slug,
            excerpt: excerpt.trim(),
            content: content.trim(),
            category: category || "Relationship",
            coverImage: typeof coverImage === "string" ? coverImage.trim() : "",
            authorName: authorName?.trim() || "Adv. Pareshkumar Vatvecha",
            isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
            createdBy: req.user.id,
        });

        res.status(201).json({
            success: true,
            message: "Blog published successfully",
            blog,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message || "Failed to create blog" });
    }
};

// Admin: Update blog
exports.updateBlog = async (req, res) => {
    try {
        const { title, excerpt, content, category, coverImage, authorName, isPublished } = req.body;

        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return res.status(404).json({ message: "Blog not found" });
        }

        if (title !== undefined) blog.title = String(title).trim();
        if (excerpt !== undefined) blog.excerpt = String(excerpt).trim();
        if (content !== undefined) blog.content = String(content).trim();
        if (category !== undefined) blog.category = category;
        if (coverImage !== undefined) blog.coverImage = String(coverImage).trim();
        if (authorName !== undefined) blog.authorName = String(authorName).trim() || "Adv. Pareshkumar Vatvecha";
        if (isPublished !== undefined) blog.isPublished = Boolean(isPublished);

        await blog.save();

        res.json({
            success: true,
            message: "Blog updated successfully",
            blog,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to update blog" });
    }
};

// Admin: Delete blog
exports.deleteBlog = async (req, res) => {
    try {
        const deleted = await Blog.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: "Blog not found" });
        }
        res.json({ success: true, message: "Blog deleted" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to delete blog" });
    }
};
