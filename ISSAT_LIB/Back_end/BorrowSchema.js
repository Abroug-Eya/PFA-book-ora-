const mongoose = require("mongoose");

const borrowSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
  bookTitle: { type: String, required: true },
  bookAuthor: { type: String },
  userName: { type: String, required: true },
  userId: { type: String },
  borrowedAt: { type: Date, default: Date.now },
  returnedAt: { type: Date, default: null },
  status: { type: String, enum: ["borrowed", "returned"], default: "borrowed" },
});

module.exports = mongoose.model("Borrow", borrowSchema);
