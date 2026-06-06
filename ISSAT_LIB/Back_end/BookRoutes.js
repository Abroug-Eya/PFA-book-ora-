const express = require("express");
const Book = require("./bookSchema");
const upload = require("./uploads");
const router = express.Router();

// ── GET /books  — approved books only (used by user-facing library) ──────────
router.get("/", async (req, res) => {
  try {
    const filter = { status: "approved" };
    if (req.query.category) filter.category = req.query.category;
    res.json(await Book.find(filter).sort({ addedAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /books/all — ALL books regardless of status (admin panel) ────────────
router.get("/all", async (req, res) => {
  try {
    res.json(await Book.find().sort({ addedAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /books/my/:email — books uploaded by a specific user ─────────────────
router.get("/my/:email", async (req, res) => {
  try {
    const books = await Book.find({
      uploadedBy: decodeURIComponent(req.params.email),
    }).sort({ addedAt: -1 });
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /books — submit a new book (starts as pending) ──────────────────────
router.post("/", upload.fields([
  { name: "cover", maxCount: 1 },
  { name: "pdf", maxCount: 1 },
]), async (req, res) => {
  try {
    const { title, author, category, year, pages, description, uploadedBy } = req.body;

    if (!title || !author || !category) {
      return res.status(400).json({
        message: "Title, author, and category are required.",
      });
    }

    const book = await new Book({
      title,
      author,
      category,
      year: year ? +year : undefined,
      pages: pages ? +pages : undefined,
      description: description || undefined,
      uploadedBy: uploadedBy || null,

      coverImage: req.files.cover?.[0]
        ? `/uploads/${req.files.cover[0].filename}`
        : null,

      pdfFile: req.files.pdf?.[0]
        ? `/uploads/${req.files.pdf[0].filename}`
        : null,
    }).save();

    res.json({ message: "Book submitted", book });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── DELETE /books/:id ────────────────────────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: "Book deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;