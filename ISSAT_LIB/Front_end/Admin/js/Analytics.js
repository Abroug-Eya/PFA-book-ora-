// Admin — Analytics.js
// Fetches all available data endpoints and derives analytics client-side.

const RANK_CLASSES = ["gold", "silver", "bronze"];

async function loadAnalytics() {
  try {
    // Fetch everything in parallel
    const [allBooks, borrows, pendingBooks] = await Promise.all([
      api("/books/all"),
      api("/borrows"),
      api("/admin/pending"),
    ]);

    renderKPIs(allBooks, borrows, pendingBooks);
    renderCategoryChart(allBooks);
    renderDonut(allBooks);
    renderTopBorrowers(borrows);
    renderTopBooks(borrows);
    renderRecent(borrows);
  } catch (err) {
    console.error("Analytics load error:", err);
  }
}

// ── KPI cards ────────────────────────────────────────────────
function renderKPIs(books, borrows, pending) {
  const approved = books.filter((b) => b.status === "approved");
  const activeBorrows = borrows.filter((b) => b.status === "borrowed");
  const returned = borrows.filter((b) => b.status === "returned");

  $("kpiTotal").textContent = approved.length;
  $("kpiBorrowed").textContent = activeBorrows.length;
  $("kpiBorrowedSub").textContent =
    approved.length > 0
      ? `${Math.round((activeBorrows.length / approved.length) * 100)}% of approved`
      : "of total";
  $("kpiReturned").textContent = returned.length;
  $("kpiPending").textContent = pending.length;
}

// ── Category bar chart ───────────────────────────────────────
function renderCategoryChart(books) {
  const approved = books.filter((b) => b.status === "approved");

  // Count per category
  const counts = {};
  approved.forEach((b) => {
    counts[b.category] = (counts[b.category] || 0) + 1;
  });

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = sorted[0]?.[1] || 1;

  const COLORS = [
    "#3b82f6",
    "#8b5cf6",
    "#ec4899",
    "#f59e0b",
    "#22c55e",
    "#06b6d4",
    "#f43f5e",
    "#a78bfa",
    "#10b981",
    "#fbbf24",
    "#60a5fa",
    "#f97316",
  ];

  if (!sorted.length) {
    $("categoryChart").innerHTML =
      `<p style="color:var(--muted,#6b7280);font-size:.82rem">No approved books yet.</p>`;
    return;
  }

  $("categoryChart").innerHTML = sorted
    .map(
      ([cat, count], i) => `
    <div class="bar-row">
      <span class="bar-label" title="${esc(cat)}">${esc(cat)}</span>
      <div class="bar-track">
        <div class="bar-fill" data-pct="${(count / max) * 100}"
             style="background:${COLORS[i % COLORS.length]}"></div>
      </div>
      <span class="bar-count">${count}</span>
    </div>`,
    )
    .join("");

  // Animate bars after paint
  requestAnimationFrame(() => {
    document.querySelectorAll(".bar-fill").forEach((el) => {
      el.style.width = el.dataset.pct + "%";
    });
  });
}

// ── Availability donut ───────────────────────────────────────
function renderDonut(books) {
  const available = books.filter(
    (b) => b.status === "approved" && b.available,
  ).length;
  const borrowed = books.filter(
    (b) => b.status === "approved" && !b.available,
  ).length;
  const other = books.filter((b) => b.status !== "approved").length;
  const total = books.length || 1;
  const approved = available + borrowed || 1;

  const pct = Math.round((available / approved) * 100);
  const circumference = 2 * Math.PI * 50; // r=50

  $("donutPct").textContent = pct + "%";
  $("legendAvail").textContent = available;
  $("legendOut").textContent = borrowed;
  $("legendOther").textContent = other;

  // Animate arc
  const arc = document.getElementById("donutArc");
  // Start at 0, animate to value
  setTimeout(() => {
    const fill = (available / approved) * circumference;
    arc.setAttribute(
      "stroke-dasharray",
      `${fill.toFixed(2)} ${(circumference - fill).toFixed(2)}`,
    );

    arc.setAttribute("stroke", pct > 50 ? "#22c55e" : "#f59e0b");
  }, 100);
}

// ── Top borrowers ────────────────────────────────────────────
function renderTopBorrowers(borrows) {
  const counts = {};
  borrows.forEach((b) => {
    const key = b.userName;
    counts[key] = (counts[key] || 0) + 1;
  });

  const sorted = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const tbody = $("topBorrowersBody");
  if (!sorted.length) {
    tbody.innerHTML = `<tr><td colspan="3" class="tbl-msg">No borrow records yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = sorted
    .map(
      ([name, count], i) => `
    <tr>
      <td><span class="rank-badge ${RANK_CLASSES[i] || ""}">${i + 1}</span></td>
      <td>${esc(name)}</td>
      <td style="text-align:right;font-family:'DM Mono',monospace">${count}</td>
    </tr>`,
    )
    .join("");
}

// ── Most borrowed books ──────────────────────────────────────
function renderTopBooks(borrows) {
  const counts = {};
  borrows.forEach((b) => {
    const key = b.bookTitle;
    counts[key] = (counts[key] || 0) + 1;
  });

  const sorted = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const tbody = $("topBooksBody");
  if (!sorted.length) {
    tbody.innerHTML = `<tr><td colspan="3" class="tbl-msg">No borrow records yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = sorted
    .map(
      ([title, count], i) => `
    <tr>
      <td><span class="rank-badge ${RANK_CLASSES[i] || ""}">${i + 1}</span></td>
      <td title="${esc(title)}" style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(title)}</td>
      <td style="text-align:right;font-family:'DM Mono',monospace">${count}</td>
    </tr>`,
    )
    .join("");
}

// ── Recent activity ──────────────────────────────────────────
function renderRecent(borrows) {
  const recent = [...borrows]
    .sort((a, b) => new Date(b.borrowedAt) - new Date(a.borrowedAt))
    .slice(0, 10);

  const tbody = $("recentBody");
  if (!recent.length) {
    tbody.innerHTML = `<tr><td colspan="4" class="tbl-msg">No activity yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = recent
    .map(
      (b) => `
    <tr>
      <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(b.bookTitle)}</td>
      <td>${esc(b.userName)}${b.userId ? ` <small style="color:var(--muted,#6b7280)">(${esc(b.userId)})</small>` : ""}</td>
      <td><small>${new Date(b.borrowedAt).toLocaleString()}</small></td>
      <td>
        ${
          b.status === "borrowed"
            ? `<span class="pill-out">Borrowed</span>`
            : `<span class="pill-avail">Returned</span>`
        }
      </td>
    </tr>`,
    )
    .join("");
}

// ── Boot ─────────────────────────────────────────────────────
loadAnalytics();
