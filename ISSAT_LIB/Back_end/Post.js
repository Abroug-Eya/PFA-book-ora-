const Post = require("./postShema");
const User = require("./User");

// CREATE POST (+10 score)
const createPost = async (req, res) => {
  try {
    const { content, userId: bodyUserId } = req.body;
    const userId = req.user?.id || bodyUserId;

    if (!content) {
      return res.status(400).json({ message: "Post content required" });
    }
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const post = await Post.create({ userId, content });
    await post.populate("userId", "firstName lastName email userRole");

    await User.findByIdAndUpdate(userId, { $inc: { score: 10 } });

    res.status(201).json({ message: "Post created", post });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET ALL POSTS
const getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("userId", "firstName lastName email userRole")
      .populate("replies.userId", "firstName lastName email userRole")
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ADD REPLY (supports nested replies via parentReplyId)
const addReply = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content, userId: bodyUserId, parentReplyId } = req.body;
    const userId = req.user?.id || bodyUserId;

    if (!content) {
      return res.status(400).json({ message: "Reply content required" });
    }
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    // Validate parent reply exists if provided
    if (parentReplyId) {
      const parentExists = post.replies.some(
        (r) => r._id.toString() === parentReplyId
      );
      if (!parentExists) {
        return res.status(404).json({ message: "Parent reply not found" });
      }
    }

    post.replies.push({
      userId,
      content,
      parentReplyId: parentReplyId || null,
    });
    await post.save();

    await post.populate("userId", "firstName lastName email userRole");
    await post.populate("replies.userId", "firstName lastName email userRole");

    res.json({ message: "Reply added", post });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// CLEAR ALL POSTS — admin only
const clearAllPosts = async (req, res) => {
  try {
    await Post.deleteMany({});
    await User.updateMany({}, { $set: { score: 0 } });
    res.json({ message: "All posts deleted and scores reset" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// COMMUNITY STATS
const getStats = async (req, res) => {
  try {
    const totalPosts = await Post.countDocuments();
    const totalMembers = await User.countDocuments();
    const posts = await Post.find({}, "replies");
    const totalReplies = posts.reduce((sum, p) => sum + p.replies.length, 0);

    res.json({ totalPosts, totalMembers, totalReplies });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// LEADERBOARD — top users by score
const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find(
      {},
      "firstName lastName email userRole score"
    )
      .sort({ score: -1 })
      .limit(20);

    const sanitized = users.map((u) => ({
      ...u.toObject(),
      score: typeof u.score === "number" ? u.score : 0,
    }));

    res.json(sanitized);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createPost,
  getPosts,
  addReply,
  clearAllPosts,
  getStats,
  getLeaderboard,
};