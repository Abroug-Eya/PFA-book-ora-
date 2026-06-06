const express = require("express");
const router = express.Router();
const {
    createPost,
    getPosts,
    addReply,
    clearAllPosts,
    getStats,
    getLeaderboard,
} = require("./Post");

// Public routes (no auth needed)
router.get("/posts", getPosts);
router.get("/stats", getStats);
router.get("/leaderboard", getLeaderboard);

// Protected routes (require login)
router.post("/posts", createPost);
router.post("/posts/:postId/replies", addReply);

// Admin-only route
router.delete("/posts", clearAllPosts);

module.exports = router;