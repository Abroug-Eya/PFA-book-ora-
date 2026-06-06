// Admin — Books.js

let allBooks = [];

async function loadBooks() {
  const tbody = $("booksBody");
  tbody.innerHTML = `<tr><td colspan="7" class="tbl-msg">Loading...</td></tr>`;

  try {
    allBooks = await api("/books/all");

    if (!allBooks.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="tbl-msg">No books in the database yet.</td></tr>`;
      return;
    }

    renderBooks(allBooks);
  } catch {
    tbody.innerHTML = `<tr><td colspan="7" class="tbl-msg" style="color:var(--danger)">❌ Server not reachable.</td></tr>`;
  }
}

function renderBooks(books) {
  const tbody = $("booksBody");

  if (!books.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="tbl-msg">No books match this filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = books
    .map(
      (b) => `
      <tr id="bk-${b._id}">
        <td>${esc(b.title)}</td>
        <td>${esc(b.author)}</td>
        <td>${esc(b.category)}</td>
        <td>${b.year || "—"}</td>
        <td>
          <span class="badge ${
            b.status === "approved"
              ? "available"
              : b.status === "pending"
                ? "pending"
                : "out"
          }">
            ${b.status.charAt(0).toUpperCase() + b.status.slice(1)}
          </span>
        </td>
        <td>
          ${
            b.status === "approved"
              ? b.available
                ? `<button class="btn-borrow" onclick="openBorrowModal('${b._id}','${esc(b.title).replace(/'/g, "\\'")}')">📤 Borrow</button>`
                : `<button class="btn-borrow" disabled style="opacity:.4;cursor:not-allowed" title="Currently borrowed">📤 Borrowed</button>`
              : b.status === "pending"
                ? `<button class="btn-approve-sm" onclick="approveBook('${b._id}')">✔ Approve</button>`
                : ""
          }
        </td>
        <td>
          <button class="btn-del" onclick="deleteBook('${b._id}','${esc(b.title).replace(/'/g, "\\'")}')">🗑</button>
        </td>
      </tr>`,
    )
    .join("");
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
  if (filter === "all") return renderBooks(allBooks);
  renderBooks(allBooks.filter((b) => b.status === filter));
}

// ── Approve ────────────────────────────────────────────────
async function approveBook(id) {
  try {
    await api(`/admin/approve/${id}`, { method: "POST" });
    // Update local cache and re-render with current filter
    const book = allBooks.find((b) => b._id === id);
    if (book) book.status = "approved";
    const active = document.querySelector(".filter-btn.active");
    applyFilter(active ? active.dataset.filter : "all");
    refreshStats();
  } catch (err) {
    alert("Failed to approve: " + (err.message || "Unknown error"));
  }
}

// ── Delete ─────────────────────────────────────────────────
async function deleteBook(id, title) {
  if (!confirm(`Delete "${title}"?`)) return;
  try {
    await api(`/books/${id}`, { method: "DELETE" });
    allBooks = allBooks.filter((b) => b._id !== id);
    const active = document.querySelector(".filter-btn.active");
    applyFilter(active ? active.dataset.filter : "all");
    refreshStats();
  } catch (err) {
    alert("Failed to delete: " + (err.message || "Unknown error"));
  }
}

// ── Borrow Modal ───────────────────────────────────────────
function openBorrowModal(bookId, bookTitle) {
  $("modalBookTitle").textContent = bookTitle;
  $("borrowBookId").value = bookId;
  $("borrowUserName").value = "";
  $("borrowUserId").value = "";
  $("borrowMsg").textContent = "";
  $("borrowMsg").className = "form-msg";
  $("borrowModal").classList.add("open");
}

function closeBorrowModal() {
  $("borrowModal").classList.remove("open");
}

$("borrowModalClose").addEventListener("click", closeBorrowModal);
$("borrowCancel").addEventListener("click", closeBorrowModal);
$("borrowModal").addEventListener("click", (e) => {
  if (e.target === $("borrowModal")) closeBorrowModal();
});

$("borrowConfirm").addEventListener("click", async () => {
  const bookId = $("borrowBookId").value;
  const userName = $("borrowUserName").value.trim();
  const userId = $("borrowUserId").value.trim();
  const msgEl = $("borrowMsg");

  if (!userName) {
    msgEl.textContent = "⚠️ Borrower name is required.";
    msgEl.className = "form-msg error";
    return;
  }
  try {
    await api("/borrows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId, userName, userId }),
    });
    msgEl.textContent = "✅ Book borrowed successfully.";
    msgEl.className = "form-msg success";
    // Update local cache availability
    const book = allBooks.find((b) => b._id === bookId);
    if (book) book.available = false;
    setTimeout(() => {
      closeBorrowModal();
      const active = document.querySelector(".filter-btn.active");
      applyFilter(active ? active.dataset.filter : "all");
    }, 900);
  } catch (err) {
    msgEl.textContent = `❌ ${err.message || "Failed."}`;
    msgEl.className = "form-msg error";
  }
});

loadBooks();
