const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  category: { type: String, required: true },
  year: Number,
  pages: Number,
  description: String,
  coverImage: String,
  pdfFile: String,
  available: { type: Boolean, default: true },
  addedAt: { type: Date, default: Date.now },
  seenByAdmin: { type: Boolean, default: false },
  // Email of the user who uploaded this book
  uploadedBy: { type: String, default: null },
  // "pending" = awaiting admin approval, "approved" = visible in library, "rejected" = denied
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
});

module.exports = mongoose.model("Book", bookSchema);