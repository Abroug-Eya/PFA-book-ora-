const express = require("express");
const Book = require("./bookSchema");
const Borrow = require("./BorrowSchema");

const router = express.Router();

// ── Get all borrow records ─────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const borrows = await Borrow.find().sort({ borrowedAt: -1 });
    res.json(borrows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Get active borrow status for a specific book ───────────
// Returns { borrowed: bool, borrowId, borrowedBy, borrowedAt }
router.get("/status/:bookId", async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);
    if (!book) return res.status(404).json({ message: "Book not found." });

    const activeBorrow = await Borrow.findOne({
      book: req.params.bookId,
      status: "borrowed",
    });

    res.json({
      available: book.available,
      borrowed: !!activeBorrow,
      borrowId: activeBorrow?._id || null,
      borrowedBy: activeBorrow?.userName || null,
      borrowedAt: activeBorrow?.borrowedAt || null,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Get borrow history for a specific user ─────────────────
router.get("/user/:userId", async (req, res) => {
  try {
    const borrows = await Borrow.find({
      userId: req.params.userId,
    }).sort({ borrowedAt: -1 });
    res.json(borrows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Borrow a book ──────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const { bookId, userName, userId } = req.body;
    if (!bookId || !userName)
      return res
        .status(400)
        .json({ message: "bookId and userName are required." });

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found." });
    if (!book.available)
      return res.status(400).json({ message: "Book is already borrowed." });

    book.available = false;
    await book.save();

    const borrow = await Borrow.create({
      book: book._id,
      bookTitle: book.title,
      bookAuthor: book.author,
      userName,
      userId,
    });

    res.status(201).json({ message: "Book borrowed successfully.", borrow });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Return a book ──────────────────────────────────────────
router.post("/return/:id", async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow)
      return res.status(404).json({ message: "Borrow record not found." });
    if (borrow.status === "returned")
      return res.status(400).json({ message: "Already returned." });

    borrow.status = "returned";
    borrow.returnedAt = new Date();
    await borrow.save();

    await Book.findByIdAndUpdate(borrow.book, { available: true });

    res.json({ message: "Book returned successfully.", borrow });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
