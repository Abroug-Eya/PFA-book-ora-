let allBorrows = [];

async function loadBorrows() {
  const tbody = $("borrowsBody");
  tbody.innerHTML = `<tr><td colspan="8" class="tbl-msg">Loading...</td></tr>`;
  try {
    allBorrows = await api("/borrows");
    renderBorrows(allBorrows);
  } catch {
    tbody.innerHTML = `<tr><td colspan="8" class="tbl-msg" style="color:var(--danger)">❌ Server not reachable.</td></tr>`;
  }
}

function renderBorrows(borrows) {
  const tbody = $("borrowsBody");
  tbody.innerHTML = borrows.length
    ? borrows
        .map(
          (b) => `
        <tr id="br-${b._id}">
          <td>${esc(b.bookTitle)}</td>
          <td>${esc(b.bookAuthor || "—")}</td>
          <td>${esc(b.userName)}</td>
          <td>${esc(b.userId || "—")}</td>
          <td><small>${new Date(b.borrowedAt).toLocaleString()}</small></td>
          <td><small>${b.returnedAt ? new Date(b.returnedAt).toLocaleString() : "—"}</small></td>
          <td><span class="badge ${b.status === "borrowed" ? "out" : "available"}">${b.status === "borrowed" ? "Borrowed" : "Returned"}</span></td>
          <td>
            ${
              b.status === "borrowed"
                ? `<button class="btn-return" onclick="handleReturn('${b._id}')">↩ Return</button>`
                : ""
            }
          </td>
        </tr>`,
        )
        .join("")
    : `<tr><td colspan="8" class="tbl-msg">No borrow records found.</td></tr>`;
}

async function handleReturn(id) {
  if (!confirm("Mark this book as returned?")) return;
  try {
    await api(`/borrows/return/${id}`, { method: "POST" });
    await loadBorrows();
    // Re-apply current filter
    const active = document.querySelector(".filter-btn.active");
    if (active) applyFilter(active.dataset.filter);
    refreshStats();
  } catch (err) {
    alert("Failed to return book: " + (err.message || "Unknown error"));
  }
}

// ── Filter buttons ─────────────────────────────────────────
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".filter-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    applyFilter(btn.dataset.filter);
  });
});

function applyFilter(filter) {
  if (filter === "all") return renderBorrows(allBorrows);
  renderBorrows(allBorrows.filter((b) => b.status === filter));
}

loadBorrows();
