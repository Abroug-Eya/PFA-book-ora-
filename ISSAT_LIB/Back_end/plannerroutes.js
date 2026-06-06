const express = require("express");
const router = express.Router();
const {
  Task,
  Note,
  StudySession,
  ReadingGoal,
  CalEvent,
} = require("./plannerschemas");

// ── Helper: require userId query/body param ───────────────────────────────────
function requireUser(req, res) {
  const userId = req.query.userId || req.body.userId;
  if (!userId) {
    res.status(400).json({ success: false, message: "userId is required." });
    return null;
  }
  return userId;
}

// ── Helper: compute current + best streak from all study sessions ─────────────
async function computeStreak(userId) {
  const allSessions = await StudySession.find({ userId }).sort({ date: -1 });
  const daysWithStudy = new Set(
    allSessions.map((s) => new Date(s.date).toISOString().slice(0, 10)),
  );

  // Current streak (backwards from today)
  let streak = 0;
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (daysWithStudy.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }

  // Best streak (longest consecutive run across all history)
  let bestStreak = 0;
  let run = 0;
  const sortedDays = Array.from(daysWithStudy).sort();
  for (let i = 0; i < sortedDays.length; i++) {
    if (i === 0) {
      run = 1;
    } else {
      const diff =
        (new Date(sortedDays[i]) - new Date(sortedDays[i - 1])) /
        (1000 * 60 * 60 * 24);
      run = diff === 1 ? run + 1 : 1;
    }
    if (run > bestStreak) bestStreak = run;
  }
  bestStreak = Math.max(bestStreak, streak);

  return { streak, bestStreak };
}

/* ════════════════════════════  TASKS  ══════════════════════════════════════ */

// GET /planner/tasks?userId=xxx
router.get("/tasks", async (req, res) => {
  const userId = requireUser(req, res);
  if (!userId) return;
  try {
    const tasks = await Task.find({ userId }).sort({ createdAt: -1 });
    res.json({ success: true, tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /planner/tasks
router.post("/tasks", async (req, res) => {
  const userId = requireUser(req, res);
  if (!userId) return;
  try {
    const { label, priority, dueDate } = req.body;
    if (!label)
      return res
        .status(400)
        .json({ success: false, message: "label is required." });
    const task = await Task.create({
      userId,
      label,
      priority,
      dueDate: dueDate || null,
    });
    res.status(201).json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /planner/tasks/:id — toggle completed, update label/priority/dueDate
router.patch("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!task)
      return res
        .status(404)
        .json({ success: false, message: "Task not found." });
    res.json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /planner/tasks/:id
router.delete("/tasks/:id", async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Task deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ════════════════════════════  NOTES  ══════════════════════════════════════ */

// GET /planner/notes?userId=xxx
router.get("/notes", async (req, res) => {
  const userId = requireUser(req, res);
  if (!userId) return;
  try {
    const notes = await Note.find({ userId }).sort({ createdAt: -1 });
    res.json({ success: true, notes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /planner/notes
router.post("/notes", async (req, res) => {
  const userId = requireUser(req, res);
  if (!userId) return;
  try {
    const { content } = req.body;
    if (!content)
      return res
        .status(400)
        .json({ success: false, message: "content is required." });
    const note = await Note.create({ userId, content });
    res.status(201).json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /planner/notes/:id
router.delete("/notes/:id", async (req, res) => {
  try {
    await Note.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Note deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ══════════════════════════  STUDY SESSIONS  ═══════════════════════════════ */

// GET /planner/study
// Returns all sessions + aggregated stats for the current (or specified) ISO week
router.get("/study", async (req, res) => {
  const userId = requireUser(req, res);
  if (!userId) return;
  try {
    // Determine week boundaries (Mon–Sun)
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    monday.setHours(0, 0, 0, 0);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    const sessions = await StudySession.find({
      userId,
      date: { $gte: monday, $lte: sunday },
    }).sort({ date: -1 });

    const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
    const weekGoal = sessions[0]?.weekGoal ?? 1200;

    const { streak, bestStreak } = await computeStreak(userId);

    res.json({
      success: true,
      sessions,
      stats: {
        totalMinutes,
        weekGoal,
        percent: weekGoal ? Math.round((totalMinutes / weekGoal) * 100) : 0,
        streak,
        bestStreak,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /planner/study — log a session
router.post("/study", async (req, res) => {
  const userId = requireUser(req, res);
  if (!userId) return;
  try {
    const { minutes, subject, date, weekGoal } = req.body;
    if (!minutes || minutes < 1)
      return res
        .status(400)
        .json({ success: false, message: "minutes must be ≥ 1." });
    const session = await StudySession.create({
      userId,
      minutes: +minutes,
      subject: subject || "",
      date: date ? new Date(date) : new Date(),
      weekGoal: weekGoal ? +weekGoal : 1200,
    });
    res.status(201).json({ success: true, session });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /planner/study/:id
router.delete("/study/:id", async (req, res) => {
  try {
    await StudySession.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Session deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ══════════════════════════  READING GOALS  ════════════════════════════════ */

// GET /planner
router.get("/reading", async (req, res) => {
  const userId = requireUser(req, res);
  if (!userId) return;
  try {
    const goals = await ReadingGoal.find({ userId }).sort({ createdAt: -1 });
    res.json({ success: true, goals });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /planner/reading — add a book / reading goal
router.post("/reading", async (req, res) => {
  const userId = requireUser(req, res);
  if (!userId) return;
  try {
    const { title, author, totalPages, readPages, emoji, color } = req.body;
    if (!title)
      return res
        .status(400)
        .json({ success: false, message: "title is required." });
    const goal = await ReadingGoal.create({
      userId,
      title,
      author,
      totalPages: +totalPages || 0,
      readPages: +readPages || 0,
      emoji: emoji || "📖",
      color: color || "#ede9fe",
    });
    res.status(201).json({ success: true, goal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /planner/reading/:id — update progress (readPages, totalPages, etc.)
router.patch("/reading/:id", async (req, res) => {
  try {
    const goal = await ReadingGoal.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!goal)
      return res
        .status(404)
        .json({ success: false, message: "Reading goal not found." });
    res.json({ success: true, goal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /planner/reading/:id
router.delete("/reading/:id", async (req, res) => {
  try {
    await ReadingGoal.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Reading goal deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ══════════════════════════  CALENDAR EVENTS  ══════════════════════════════ */

// GET /planner/events?userId=xxx[&month=YYYY-MM]
router.get("/events", async (req, res) => {
  const userId = requireUser(req, res);
  if (!userId) return;
  try {
    const filter = { userId };
    if (req.query.month) {
      // e.g. month=2026-05  → dates from 2026-05-01 to 2026-05-31
      const [y, m] = req.query.month.split("-").map(Number);
      const start = `${y}-${String(m).padStart(2, "0")}-01`;
      const nextMonth =
        m === 12
          ? `${y + 1}-01-01`
          : `${y}-${String(m + 1).padStart(2, "0")}-01`;
      filter.date = { $gte: start, $lt: nextMonth };
    }
    const events = await CalEvent.find(filter).sort({ date: 1 });
    res.json({ success: true, events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /planner/events
router.post("/events", async (req, res) => {
  const userId = requireUser(req, res);
  if (!userId) return;
  try {
    const { date, type, label, time } = req.body;
    if (!date || !label)
      return res
        .status(400)
        .json({ success: false, message: "date and label are required." });
    const event = await CalEvent.create({
      userId,
      date,
      type,
      label,
      time: time || "",
    });
    res.status(201).json({ success: true, event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /planner/events/:id
router.patch("/events/:id", async (req, res) => {
  try {
    const event = await CalEvent.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!event)
      return res
        .status(404)
        .json({ success: false, message: "Event not found." });
    res.json({ success: true, event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /planner/events/:id
router.delete("/events/:id", async (req, res) => {
  try {
    await CalEvent.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Event deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ═══════════════════════════  DASHBOARD STATS  ═════════════════════════════ */

// GET /planner/stats?userId=xxx
// Returns all numbers the stats-row cards need in one request
router.get("/stats", async (req, res) => {
  const userId = requireUser(req, res);
  if (!userId) return;
  try {
    // Week boundaries
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    monday.setHours(0, 0, 0, 0);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    // Study time this week
    const sessions = await StudySession.find({
      userId,
      date: { $gte: monday, $lte: sunday },
    });
    const totalMinutes = sessions.reduce((s, x) => s + x.minutes, 0);
    const weekGoal = sessions[0]?.weekGoal ?? 1200;

    // Streak
    const { streak, bestStreak } = await computeStreak(userId);

    // Tasks
    const allTasks = await Task.find({ userId });
    const completedTasks = allTasks.filter((t) => t.completed).length;

    // Books / reading goals
    const goals = await ReadingGoal.find({ userId });
    const activeBooks = goals.filter(
      (g) => g.readPages < g.totalPages || g.totalPages === 0,
    ).length;

    // Reading goals met (100%)
    const goalsMet = goals.filter(
      (g) => g.totalPages > 0 && g.readPages >= g.totalPages,
    ).length;
    const goalsTotal = goals.length;

    res.json({
      success: true,
      stats: {
        studyTime: {
          totalMinutes,
          weekGoal,
          percent: weekGoal ? Math.round((totalMinutes / weekGoal) * 100) : 0,
        },
        tasks: { completed: completedTasks, total: allTasks.length },
        streak,
        bestStreak,
        books: { active: activeBooks, total: goals.length },
        readingGoals: { met: goalsMet, total: goalsTotal },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
