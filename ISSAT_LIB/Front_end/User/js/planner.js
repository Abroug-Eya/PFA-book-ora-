// ══════════════════════════════════════════════════════════════════════
//  planner.js  —  BOOK-ORA Study Planner
//  Works with a REST API at localhost:3000 AND falls back to localStorage
//  when the API is unreachable (offline / no backend running).
// ══════════════════════════════════════════════════════════════════════

const API = "http://localhost:3000";

// ── Auth ──────────────────────────────────────────────────────────────
const _u = JSON.parse(
  localStorage.getItem("user") || sessionStorage.getItem("user") || "null",
);
const USER_ID = _u?._id || _u?.id || _u?.email || null; // use email as fallback key

// Populate sidebar
if (_u) {
  document.getElementById("sidebarAvatar").textContent = (
    _u.firstName?.[0] || "?"
  ).toUpperCase();
  document.getElementById("sidebarName").textContent =
    `${_u.firstName || ""} ${_u.lastName || ""}`.trim();
  document.getElementById("sidebarRole").textContent =
    _u.department || _u.userRole || "Student";
}

document.getElementById("logoutBtn").addEventListener("click", (e) => {
  e.preventDefault();
  ["user", "isLoggedIn"].forEach((k) => {
    localStorage.removeItem(k);
    sessionStorage.removeItem(k);
  });
  window.location.href = "login.html";
});

// ── Tiny helpers ──────────────────────────────────────────────────────
function fmtMins(m) {
  const h = Math.floor(m / 60),
    mm = m % 60;
  return h > 0 ? `${h}h ${mm}m` : `${mm}m`;
}
function pad(n) {
  return String(n).padStart(2, "0");
}
function isoDate(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function showMsg(el, text, type) {
  el.className = `msg ${type}`;
  el.textContent = text;
  setTimeout(() => {
    el.textContent = "";
    el.className = "";
  }, 3000);
}
function uid() {
  return "_" + Math.random().toString(36).slice(2, 10);
}

// ── localStorage store helpers ────────────────────────────────────────
// All data is namespaced under the user ID so multiple users can share
// the same browser.
function lsKey(section) {
  return `planner_${USER_ID}_${section}`;
}
function lsGet(section) {
  try {
    return JSON.parse(localStorage.getItem(lsKey(section))) || null;
  } catch {
    return null;
  }
}
function lsSet(section, data) {
  localStorage.setItem(lsKey(section), JSON.stringify(data));
}

// ── API wrapper with localStorage fallback ────────────────────────────
async function apiGet(path) {
  try {
    const res = await fetch(`${API}${path}`);
    if (!res.ok) throw new Error("not ok");
    return await res.json();
  } catch {
    return null; // signal caller to use localStorage
  }
}
async function apiPost(path, body) {
  try {
    const res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("not ok");
    return await res.json();
  } catch {
    return null;
  }
}
async function apiPatch(path, body) {
  try {
    const res = await fetch(`${API}${path}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("not ok");
    return await res.json();
  } catch {
    return null;
  }
}
async function apiDelete(path) {
  try {
    const res = await fetch(`${API}${path}`, { method: "DELETE" });
    if (!res.ok) throw new Error("not ok");
    return true;
  } catch {
    return false;
  }
}

// ══════════════════════════════════════════════════════════════════════
//  CALENDAR
// ══════════════════════════════════════════════════════════════════════
let viewYear = new Date().getFullYear(),
  viewMonth = new Date().getMonth();
let calEvents = {}; // keyed by "YYYY-MM-DD" → array of event objects

async function loadCalEvents() {
  if (!USER_ID) return;
  const month = `${viewYear}-${pad(viewMonth + 1)}`;

  // Try API first
  const data = await apiGet(`/planner/events?userId=${USER_ID}&month=${month}`);
  if (data) {
    calEvents = {};
    (data.events || []).forEach((ev) => {
      calEvents[ev.date] = calEvents[ev.date] || [];
      calEvents[ev.date].push(ev);
    });
    return;
  }

  // Fallback: localStorage
  const stored = lsGet("events") || [];
  calEvents = {};
  stored
    .filter((ev) => ev.date && ev.date.startsWith(month))
    .forEach((ev) => {
      calEvents[ev.date] = calEvents[ev.date] || [];
      calEvents[ev.date].push(ev);
    });
}

function renderCalendar() {
  const body = document.getElementById("calBody");
  const label = document.getElementById("calMonth");
  const date = new Date(viewYear, viewMonth, 1);
  label.textContent =
    date.toLocaleString("default", { month: "long" }) + " " + viewYear;

  const today = new Date();
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();

  let html = "",
    dayCount = 1,
    nextDay = 1;
  for (let row = 0; row < 6; row++) {
    html += "<tr>";
    for (let col = 0; col < 7; col++) {
      const ci = row * 7 + col;
      let dayNum,
        mOff = 0;
      if (ci < firstDay) {
        dayNum = daysInPrev - firstDay + ci + 1;
        mOff = -1;
      } else if (dayCount > daysInMonth) {
        dayNum = nextDay++;
        mOff = 1;
      } else {
        dayNum = dayCount++;
      }
      const isToday =
        mOff === 0 &&
        dayNum === today.getDate() &&
        viewMonth === today.getMonth() &&
        viewYear === today.getFullYear();

      const m = viewMonth + 1 + mOff;
      const y = viewYear + (m > 12 ? 1 : m < 1 ? -1 : 0);
      const mm = ((m - 1 + 12) % 12) + 1;
      const key = `${y}-${pad(mm)}-${pad(dayNum)}`;
      const evs = calEvents[key] || [];
      const muted = mOff !== 0 ? "opacity:.3;" : "";
      const numCls = isToday ? "day-num today" : "day-num";
      const evHtml = evs
        .map(
          (ev) => `
          <div class="cal-event ${ev.type}">
            <div>
              <div>${ev.label}</div>
              ${ev.time ? `<div style="font-weight:500;opacity:.75">${ev.time}</div>` : ""}
            </div>
            <span class="del-ev" data-id="${ev._id || ev.id}" title="Delete">✕</span>
          </div>`,
        )
        .join("");
      html += `<td style="${muted}">
        <span class="${numCls}" data-date="${key}">${dayNum}</span>
        ${evHtml}
      </td>`;
    }
    html += "</tr>";
    if (dayCount > daysInMonth && row >= 3) break;
  }
  body.innerHTML = html;

  body.querySelectorAll(".day-num").forEach((el) => {
    el.addEventListener("click", () => {
      document.getElementById("evDate").value = el.dataset.date;
      document.getElementById("eventModal").classList.add("open");
    });
  });

  body.querySelectorAll(".del-ev").forEach((el) => {
    el.addEventListener("click", async (e) => {
      e.stopPropagation();
      const id = el.dataset.id;
      const deleted = await apiDelete(`/planner/events/${id}`);
      if (!deleted) {
        // Fallback: remove from localStorage
        const stored = lsGet("events") || [];
        lsSet(
          "events",
          stored.filter((ev) => (ev._id || ev.id) !== id),
        );
      }
      await loadCalEvents();
      renderCalendar();
    });
  });
}

document.getElementById("prevMonth").addEventListener("click", async () => {
  viewMonth--;
  if (viewMonth < 0) {
    viewMonth = 11;
    viewYear--;
  }
  await loadCalEvents();
  renderCalendar();
});
document.getElementById("nextMonth").addEventListener("click", async () => {
  viewMonth++;
  if (viewMonth > 11) {
    viewMonth = 0;
    viewYear++;
  }
  await loadCalEvents();
  renderCalendar();
});
document.getElementById("todayBtn").addEventListener("click", async () => {
  const t = new Date();
  viewYear = t.getFullYear();
  viewMonth = t.getMonth();
  await loadCalEvents();
  renderCalendar();
});

// Event modal
document.getElementById("openEventBtn").addEventListener("click", () => {
  document.getElementById("evDate").value = isoDate(new Date());
  document.getElementById("eventModal").classList.add("open");
});
document
  .getElementById("closeEventModal")
  .addEventListener("click", () =>
    document.getElementById("eventModal").classList.remove("open"),
  );
document.getElementById("saveEventBtn").addEventListener("click", async () => {
  const msg = document.getElementById("eventMsg");
  const date = document.getElementById("evDate").value;
  const label = document.getElementById("evLabel").value.trim();
  const type = document.getElementById("evType").value;
  const time = document.getElementById("evTime").value.trim();
  if (!date || !label)
    return showMsg(msg, "Date and label are required.", "error");
  if (!USER_ID) return showMsg(msg, "Not logged in.", "error");

  const payload = { userId: USER_ID, date, label, type, time };
  const result = await apiPost("/planner/events", payload);

  if (!result) {
    // Fallback: save to localStorage
    const stored = lsGet("events") || [];
    stored.push({ ...payload, _id: uid() });
    lsSet("events", stored);
  }

  showMsg(msg, "Event saved!", "success");
  document.getElementById("evLabel").value = "";
  document.getElementById("evTime").value = "";
  await loadCalEvents();
  renderCalendar();
  setTimeout(
    () => document.getElementById("eventModal").classList.remove("open"),
    1200,
  );
});

// ══════════════════════════════════════════════════════════════════════
//  STATS
// ══════════════════════════════════════════════════════════════════════
async function loadStats() {
  if (!USER_ID) return;
  const data = await apiGet(`/planner/stats?userId=${USER_ID}`);

  let s;
  if (data) {
    s = data.stats;
  } else {
    // Build stats from localStorage
    const tasks = lsGet("tasks") || [];
    const study = lsGet("study") || [];
    const goals = lsGet("reading") || [];
    const weekMins = study
      .filter((se) => {
        const d = new Date(se.date);
        const now = new Date();
        const monday = new Date(now);
        monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
        monday.setHours(0, 0, 0, 0);
        return d >= monday;
      })
      .reduce((acc, se) => acc + (se.minutes || 0), 0);
    const weekGoal = 1200;
    const completed = tasks.filter((t) => t.completed).length;
    // streak
    const studyDays = new Set(study.map((se) => se.date?.slice(0, 10)));
    let streak = 0,
      bestStreak = 0,
      cur = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      if (studyDays.has(isoDate(d))) {
        cur++;
        if (i === streak) streak = cur;
      } else {
        bestStreak = Math.max(bestStreak, cur);
        cur = 0;
      }
    }
    bestStreak = Math.max(bestStreak, cur);
    s = {
      studyTime: {
        totalMinutes: weekMins,
        weekGoal,
        percent: Math.round((weekMins / weekGoal) * 100),
      },
      tasks: { completed, total: tasks.length },
      streak,
      bestStreak,
      books: { total: goals.length },
      readingGoals: {
        met: goals.filter((g) => g.totalPages && g.readPages >= g.totalPages)
          .length,
        total: goals.length,
      },
    };
  }

  const { totalMinutes, weekGoal, percent } = s.studyTime;
  document.getElementById("statStudyTime").textContent = fmtMins(totalMinutes);
  document.getElementById("statStudyPct").textContent =
    `${percent}% of ${fmtMins(weekGoal)} goal`;
  document.getElementById("statTasks").textContent =
    `${s.tasks.completed} / ${s.tasks.total}`;
  document.getElementById("statTasksPct").textContent = s.tasks.total
    ? `${Math.round((s.tasks.completed / s.tasks.total) * 100)}% completed`
    : "No tasks yet";
  document.getElementById("statStreak").textContent = `${s.streak} days`;
  document.getElementById("statBooks").textContent = s.books.total;
  document.getElementById("statGoals").textContent =
    `${s.readingGoals.met} / ${s.readingGoals.total}`;
  document.getElementById("streakVal").textContent = `${s.streak} days`;
  document.getElementById("streakBest").textContent =
    `Best: ${s.bestStreak ?? s.streak} days`;
  document.getElementById("streakMsg").textContent =
    s.streak >= 7
      ? "You're on fire! 🔥"
      : s.streak > 0
        ? "You're doing great!"
        : "Start your streak today!";
}

// ══════════════════════════════════════════════════════════════════════
//  STREAK DAYS
// ══════════════════════════════════════════════════════════════════════
async function loadStreakDays() {
  if (!USER_ID) return;
  let sessions = [];
  const data = await apiGet(`/planner/study?userId=${USER_ID}`);
  if (data) {
    sessions = data.sessions || [];
  } else {
    sessions = lsGet("study") || [];
  }
  const daysWithStudy = new Set(
    sessions.map((s) => new Date(s.date).toISOString().slice(0, 10)),
  );
  const el = document.getElementById("streakDays");
  const today = new Date();
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  el.innerHTML = days
    .map((d, i) => {
      const dt = new Date(monday);
      dt.setDate(monday.getDate() + i);
      const key = isoDate(dt);
      const done = daysWithStudy.has(key);
      return `<div class="streak-day">
        <div class="day-label">${d}</div>
        <div class="day-check ${done ? "done" : "empty"}">
          ${done ? '<i class="fa-solid fa-check" style="font-size:10px"></i>' : ""}
        </div>
      </div>`;
    })
    .join("");
}

// ══════════════════════════════════════════════════════════════════════
//  STUDY TIME
// ══════════════════════════════════════════════════════════════════════
async function loadStudyTime() {
  if (!USER_ID) return;
  let totalMinutes = 0,
    weekGoal = 1200,
    percent = 0;

  const data = await apiGet(`/planner/study?userId=${USER_ID}`);
  if (data) {
    ({ totalMinutes, weekGoal, percent } = data.stats);
  } else {
    const sessions = lsGet("study") || [];
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    monday.setHours(0, 0, 0, 0);
    totalMinutes = sessions
      .filter((s) => new Date(s.date) >= monday)
      .reduce((acc, s) => acc + (s.minutes || 0), 0);
    percent = Math.round((totalMinutes / weekGoal) * 100);
  }

  document.getElementById("studyTimeBig").innerHTML =
    `${fmtMins(totalMinutes)} <span id="studyGoalLabel">/ ${fmtMins(weekGoal)} goal</span>`;
  document.getElementById("studyFill").style.width =
    `${Math.min(percent, 100)}%`;
  document.getElementById("studyPct").textContent = `${percent}% of your goal`;
}

document.getElementById("logTimeBtn").addEventListener("click", async () => {
  const mins = parseInt(document.getElementById("logMinutes").value);
  const subject = document.getElementById("logSubject").value.trim();
  if (!mins || mins < 1) return;
  if (!USER_ID) return;
  const payload = {
    userId: USER_ID,
    minutes: mins,
    subject,
    date: new Date().toISOString(),
  };
  const result = await apiPost("/planner/study", payload);
  if (!result) {
    const sessions = lsGet("study") || [];
    sessions.push({ ...payload, _id: uid() });
    lsSet("study", sessions);
  }
  document.getElementById("logMinutes").value = "";
  document.getElementById("logSubject").value = "";
  await loadStudyTime();
  await loadStats();
  await loadStreakDays();
});

// ══════════════════════════════════════════════════════════════════════
//  TASKS
// ══════════════════════════════════════════════════════════════════════
async function loadTasks() {
  if (!USER_ID) return;
  let tasks = [];
  const data = await apiGet(`/planner/tasks?userId=${USER_ID}`);
  if (data) {
    tasks = data.tasks || [];
  } else {
    tasks = lsGet("tasks") || [];
  }

  const list = document.getElementById("taskList");
  list.innerHTML = "";
  tasks.forEach((task) => {
    const el = document.createElement("div");
    el.className = "task-item";
    el.innerHTML = `
      <div class="task-cb ${task.completed ? "checked" : ""}" data-id="${task._id || task.id}">
        ${task.completed ? '<i class="fa-solid fa-check"></i>' : ""}
      </div>
      <span class="task-label ${task.completed ? "done" : ""}">${task.label}</span>
      <span class="task-tag ${task.completed ? "done" : task.priority}">
        ${task.completed ? "Done" : task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
      </span>
      <span class="task-del" data-id="${task._id || task.id}"><i class="fa-solid fa-xmark"></i></span>`;

    el.querySelector(".task-cb").addEventListener("click", async (e) => {
      const id = e.currentTarget.dataset.id;
      const result = await apiPatch(`/planner/tasks/${id}`, {
        completed: !task.completed,
      });
      if (!result) {
        const stored = lsGet("tasks") || [];
        const t = stored.find((x) => (x._id || x.id) === id);
        if (t) t.completed = !task.completed;
        lsSet("tasks", stored);
      }
      await loadTasks();
      await loadStats();
    });
    el.querySelector(".task-del").addEventListener("click", async (e) => {
      const id = e.currentTarget.dataset.id;
      const deleted = await apiDelete(`/planner/tasks/${id}`);
      if (!deleted) {
        const stored = lsGet("tasks") || [];
        lsSet(
          "tasks",
          stored.filter((x) => (x._id || x.id) !== id),
        );
      }
      await loadTasks();
      await loadStats();
    });
    list.appendChild(el);
  });
}

document.getElementById("addTaskBtn").addEventListener("click", async () => {
  const label = document.getElementById("taskInput").value.trim();
  const priority = document.getElementById("taskPriority").value;
  if (!label || !USER_ID) return;
  const payload = { userId: USER_ID, label, priority, completed: false };
  const result = await apiPost("/planner/tasks", payload);
  if (!result) {
    const stored = lsGet("tasks") || [];
    stored.push({ ...payload, _id: uid() });
    lsSet("tasks", stored);
  }
  document.getElementById("taskInput").value = "";
  await loadTasks();
  await loadStats();
});
document.getElementById("taskInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") document.getElementById("addTaskBtn").click();
});

// ══════════════════════════════════════════════════════════════════════
//  NOTES
// ══════════════════════════════════════════════════════════════════════
async function loadNotes() {
  if (!USER_ID) return;
  let notes = [];
  const data = await apiGet(`/planner/notes?userId=${USER_ID}`);
  if (data) {
    notes = data.notes || [];
  } else {
    notes = lsGet("notes") || [];
  }

  const el = document.getElementById("savedNotes");
  el.innerHTML = "";
  notes.forEach((note) => {
    const chip = document.createElement("div");
    chip.className = "note-chip";
    chip.innerHTML = `
      <span>${note.content}</span>
      <span class="note-del" data-id="${note._id || note.id}">✕</span>`;
    chip.querySelector(".note-del").addEventListener("click", async (e) => {
      const id = e.currentTarget.dataset.id;
      const deleted = await apiDelete(`/planner/notes/${id}`);
      if (!deleted) {
        const stored = lsGet("notes") || [];
        lsSet(
          "notes",
          stored.filter((n) => (n._id || n.id) !== id),
        );
      }
      await loadNotes();
    });
    el.appendChild(chip);
  });
}

document.getElementById("addNoteBtn").addEventListener("click", async () => {
  const content = document.getElementById("noteInput").value.trim();
  if (!content || !USER_ID) return;
  const payload = { userId: USER_ID, content };
  const result = await apiPost("/planner/notes", payload);
  if (!result) {
    const stored = lsGet("notes") || [];
    stored.push({ ...payload, _id: uid() });
    lsSet("notes", stored);
  }
  document.getElementById("noteInput").value = "";
  await loadNotes();
});

// ══════════════════════════════════════════════════════════════════════
//  READING GOALS & BOOKS
// ══════════════════════════════════════════════════════════════════════
async function loadReadingGoals() {
  if (!USER_ID) return;
  let goals = [];
  const data = await apiGet(`/planner/reading?userId=${USER_ID}`);
  if (data) {
    goals = data.goals || [];
  } else {
    goals = lsGet("reading") || [];
  }

  // Right-column progress bars
  const rgList = document.getElementById("readingGoalsList");
  rgList.innerHTML =
    goals.length === 0
      ? `<p style="color:var(--muted);font-size:12px">No reading goals yet.</p>`
      : goals
          .map((g) => {
            const pct = g.totalPages
              ? Math.round((g.readPages / g.totalPages) * 100)
              : 0;
            return `<div class="reading-goal-item">
          <div class="rg-label">${g.title} <span>${pct}%</span></div>
          <div class="rg-bar"><div class="rg-fill" style="width:${pct}%"></div></div>
        </div>`;
          })
          .join("");

  // Books grid (left column)
  const grid = document.getElementById("booksGrid");
  grid.innerHTML = "";
  goals.forEach((g) => {
    const pct = g.totalPages
      ? Math.round((g.readPages / g.totalPages) * 100)
      : 0;
    const item = document.createElement("div");
    item.className = "book-item";
    item.innerHTML = `
      <div class="book-cover" style="background:${g.color || "#ede9fe"}">
        <span class="book-cover-placeholder">${g.emoji || "📖"}</span>
      </div>
      <div class="book-title-sm">${g.title}</div>
      <div class="book-author-sm">${g.author || ""}</div>
      <div class="book-progress-bar"><div class="book-progress-fill" style="width:${pct}%"></div></div>
      <div class="book-progress-pct">${pct}%</div>`;
    grid.appendChild(item);
  });

  // Add-book button
  const addBtn = document.createElement("div");
  addBtn.style.display = "flex";
  addBtn.style.alignItems = "center";
  addBtn.innerHTML = `<button class="add-book-btn" id="addBookBtn2">
    <i class="fa-solid fa-plus"></i><span>Add Book</span></button>`;
  grid.appendChild(addBtn);
  addBtn
    .querySelector("#addBookBtn2")
    ?.addEventListener("click", () =>
      document.getElementById("readingModal").classList.add("open"),
    );
}

// Reading modal wiring
["openReadingBtn", "openReadingBtn2", "addBookBtn"].forEach((id) => {
  document.getElementById(id)?.addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("readingModal").classList.add("open");
  });
});
document
  .getElementById("closeReadingModal")
  .addEventListener("click", () =>
    document.getElementById("readingModal").classList.remove("open"),
  );
document
  .getElementById("saveReadingBtn")
  .addEventListener("click", async () => {
    const msg = document.getElementById("readingMsg");
    const title = document.getElementById("rgTitle").value.trim();
    const author = document.getElementById("rgAuthor").value.trim();
    const total = document.getElementById("rgTotal").value;
    const read = document.getElementById("rgRead").value;
    const emoji = document.getElementById("rgEmoji").value.trim() || "📖";
    if (!title) return showMsg(msg, "Title is required.", "error");
    if (!USER_ID) return showMsg(msg, "Not logged in.", "error");

    const payload = {
      userId: USER_ID,
      title,
      author,
      totalPages: +total || 0,
      readPages: +read || 0,
      emoji,
    };
    const result = await apiPost("/planner/reading", payload);
    if (!result) {
      const stored = lsGet("reading") || [];
      stored.push({ ...payload, _id: uid() });
      lsSet("reading", stored);
    }

    showMsg(msg, "Book added!", "success");
    ["rgTitle", "rgAuthor", "rgTotal", "rgRead", "rgEmoji"].forEach(
      (id) => (document.getElementById(id).value = ""),
    );
    await loadReadingGoals();
    await loadStats();
    setTimeout(
      () => document.getElementById("readingModal").classList.remove("open"),
      1200,
    );
  });

// ══════════════════════════════════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════════════════════════════════
async function init() {
  await loadCalEvents();
  renderCalendar();
  await Promise.all([
    loadStats(),
    loadStreakDays(),
    loadStudyTime(),
    loadTasks(),
    loadNotes(),
    loadReadingGoals(),
  ]);
}
init();

// Close modals on overlay click / Escape
document.querySelectorAll(".modal-overlay").forEach((overlay) => {
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.classList.remove("open");
  });
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape")
    document
      .querySelectorAll(".modal-overlay.open")
      .forEach((o) => o.classList.remove("open"));
});
