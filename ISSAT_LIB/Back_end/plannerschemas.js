const mongoose = require("mongoose");

// ── Task ──────────────────────────────────────────────────────────────────────
const taskSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  label: { type: String, required: true },
  completed: { type: Boolean, default: false },
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium",
  },
  dueDate: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
});

// ── Note ──────────────────────────────────────────────────────────────────────
const noteSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

// ── Study Session ─────────────────────────────────────────────────────────────
// Records a block of study time (in minutes) for a given day.
const studySessionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  minutes: { type: Number, required: true, min: 1 },
  subject: { type: String, default: "" },
  date: { type: Date, default: Date.now }, // day the session belongs to
  weekGoal: { type: Number, default: 1200 }, // weekly goal in minutes (default 20h)
  createdAt: { type: Date, default: Date.now },
});

// ── Reading Goal / Book Progress ──────────────────────────────────────────────
const readingGoalSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  author: { type: String, default: "" },
  totalPages: { type: Number, default: 0 },
  readPages: { type: Number, default: 0 }, // drives progress %
  emoji: { type: String, default: "📖" },
  color: { type: String, default: "#ede9fe" }, // cover gradient hint
  createdAt: { type: Date, default: Date.now },
});

// Virtual: percentage read (0-100, rounded)
readingGoalSchema.virtual("percent").get(function () {
  if (!this.totalPages) return 0;
  return Math.round((this.readPages / this.totalPages) * 100);
});
readingGoalSchema.set("toJSON", { virtuals: true });

// ── Calendar Event ────────────────────────────────────────────────────────────
const calEventSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  date: { type: String, required: true }, // "YYYY-MM-DD"
  type: {
    type: String,
    enum: ["study", "reading", "review", "practice", "group"],
    default: "study",
  },
  label: { type: String, required: true },
  time: { type: String, default: "" }, // e.g. "09:00 – 10:30"
  createdAt: { type: Date, default: Date.now },
});

module.exports = {
  Task: mongoose.model("Task", taskSchema),
  Note: mongoose.model("Note", noteSchema),
  StudySession: mongoose.model("StudySession", studySessionSchema),
  ReadingGoal: mongoose.model("ReadingGoal", readingGoalSchema),
  CalEvent: mongoose.model("CalEvent", calEventSchema),
};
