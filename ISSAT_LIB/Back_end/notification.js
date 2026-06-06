const express = require("express");
const Book = require("./bookSchema");

const router = express.Router();

// ── Notification badge count ───────────────────────────────
router.get("/notifications/count", async (req, res) => {
  try {
    const count = await Book.countDocuments({
      status: "pending",
      seenByAdmin: false,
    });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Unseen pending books list ──────────────────────────────
router.get("/notifications", async (req, res) => {
  try {
    const books = await Book.find({
      status: "pending",
      seenByAdmin: false,
    }).sort({ addedAt: -1 });
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Mark all pending as seen ───────────────────────────────
router.post("/notifications/mark-seen", async (req, res) => {
  try {
    await Book.updateMany({ status: "pending" }, { seenByAdmin: true });
    res.json({ message: "All marked as seen" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── All pending books (for review table) ──────────────────
router.get("/pending", async (req, res) => {
  try {
    res.json(await Book.find({ status: "pending" }).sort({ addedAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Approve ────────────────────────────────────────────────
router.post("/approve/:id", async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { status: "approved", seenByAdmin: true },
      { new: true },
    );
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json({ message: "Book approved", book });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Reject ─────────────────────────────────────────────────
router.post("/reject/:id", async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { status: "rejected", seenByAdmin: true },
      { new: true },
    );
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json({ message: "Book rejected", book });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
