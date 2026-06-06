// ── BookInteraction.js ───────────────────────────
// Wires star ratings, Read Later, Read, and Borrow buttons onto every
// book card. The Borrow action is backed by the real /borrows API;
// the others remain local (localStorage) as before.

const API_BASE = window.API_BASE || "http://localhost:3000";

// ── Helpers ────────────────────────────────────────────────

function getBookKey(card) {
  const title =
    card.querySelector(".book-title")?.textContent?.trim().toLowerCase() || "";
  return "book_" + title.replace(/\s+/g, "_");
}

function loadBookData(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}

function saveBookData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function showNotification(msg) {
  let el = document.getElementById("bookNotification");
  if (!el) {
    el = document.createElement("div");
    el.id = "bookNotification";
    el.style.cssText = [
      "position:fixed", "bottom:24px", "right:24px", "z-index:9999",
      "background:#1a1410", "color:#e8d9b8", "padding:11px 18px",
      "border-radius:10px", "font-size:.88rem", "font-weight:600",
      "box-shadow:0 6px 24px rgba(0,0,0,.55)",
      "border:1px solid rgba(200,147,58,.3)",
      "transition:opacity .3s,transform .3s",
      "opacity:0", "transform:translateY(10px)",
    ].join(";");
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = "1";
  el.style.transform = "translateY(0)";
  clearTimeout(el._timer);
  el._timer = setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(10px)";
  }, 3200);
}

// ── Read current user from storage ────────────────────────

function getCurrentUser() {
  try {
    return JSON.parse(
      localStorage.getItem("user") || sessionStorage.getItem("user") || "{}"
    );
  } catch {
    return {};
  }
}

// ── Check if user is authenticated ────────────────────────

function isAuthenticated() {
  const user = getCurrentUser();
  return !!(user.email || user._id);
}

// ── Borrow API call ────────────────────────────────────────

async function borrowBook(bookId, bookTitle) {
  const user = getCurrentUser();
  const userName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.email ||
    "Anonymous";

  const res = await fetch(`${API_BASE}/borrows`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      bookId,
      userName,
      userId: user.email || user._id || undefined,
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Borrow failed");
  return data.borrow;
}

// ── Return book API call ──────────────────────────────────

async function returnBook(borrowId, bookTitle) {
  const res = await fetch(`${API_BASE}/borrows/return/${borrowId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Return failed");
  return data.borrow;
}

// ── Fetch current borrow status for a book ─────────────────

async function fetchBorrowStatus(bookId) {
  try {
    const res = await fetch(`${API_BASE}/borrows/status/${bookId}`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// ── Update borrow button UI ────────────────────────────────

function applyBorrowState(btn, { isBorrowed, isMine, borrowedBy }) {
  btn.classList.remove("active-action", "action-borrow-unavailable");

  if (isMine) {
    // Current user holds this borrow
    btn.classList.add("active-action");
    btn.innerHTML = '<i class="bx bx-book-open"></i><span>Return Book</span>';
    btn.disabled = false;
    btn.title = "Click to return this book";
  } else if (isBorrowed) {
    // Someone else borrowed it
    btn.classList.add("action-borrow-unavailable");
    btn.innerHTML = '<i class="bx bx-x-circle"></i><span>Unavailable</span>';
    btn.disabled = true;
    btn.title = borrowedBy ? `Borrowed by ${borrowedBy}` : "Currently borrowed";
  } else {
    // Available
    btn.innerHTML = '<i class="bx bx-book-open"></i><span>Borrow</span>';
    btn.disabled = false;
    btn.title = "Borrow this book";
  }
}

// ── Attach interactions to one card ───────────────────────

function attachBookInteractions(card) {
  if (card.querySelector(".book-actions")) return;
  const proDiv = card.querySelector(".pro");
  if (!proDiv) return;

  const key = getBookKey(card);
  const saved = loadBookData(key);
  const currentRating = saved.rating || 0;
  // bookId stored when card is rendered from API; falls back to null for static cards
  const bookId = card.dataset.bookId || null;

  // ── Star rating HTML ──
  const starsHTML = `
    <div class="star-rating" data-key="${key}">
      ${[1, 2, 3, 4, 5]
        .map(
          (n) =>
            `<span class="star ${n <= currentRating ? "filled" : ""}" data-value="${n}">&#9733;</span>`
        )
        .join("")}
    </div>`;

  // ── Action buttons HTML ──
  // Borrow starts neutral; state is loaded asynchronously below
  const actionsHTML = `
    <div class="book-actions" data-key="${key}" data-book-id="${bookId || ""}">
      <button class="book-action-btn action-borrow" data-action="borrow" title="Borrow">
        <i class="bx bx-book-open"></i><span>Borrow</span>
      </button>
      <button class="book-action-btn action-readlater ${saved.action === "readlater" ? "active-action" : ""}"
              data-action="readlater" title="Read Later">
        <i class="bx bx-bookmark"></i><span>Read Later</span>
      </button>
      <button class="book-action-btn action-read ${saved.action === "read" ? "active-action" : ""}"
              data-action="read" title="Read">
        <i class="bx bx-check-circle"></i><span>Read</span>
      </button>
    </div>`;

  proDiv.insertAdjacentHTML("beforeend", starsHTML + actionsHTML);

  // ── Star rating logic ──
  const starsEl = proDiv.querySelector(".star-rating");
  const starSpans = starsEl.querySelectorAll(".star");

  starsEl.addEventListener("mouseover", (e) => {
    const val = +e.target.dataset.value;
    if (!val) return;
    starSpans.forEach((s) =>
      s.classList.toggle("hovered", +s.dataset.value <= val)
    );
  });
  starsEl.addEventListener("mouseleave", () =>
    starSpans.forEach((s) => s.classList.remove("hovered"))
  );
  starsEl.addEventListener("click", (e) => {
    const val = +e.target.dataset.value;
    if (!val) return;
    const data = loadBookData(key);
    const newRating = data.rating === val ? 0 : val;
    data.rating = newRating;
    saveBookData(key, data);
    starSpans.forEach((s) =>
      s.classList.toggle("filled", +s.dataset.value <= newRating)
    );
    if (newRating)
      showNotification(
        `⭐ Rated "${proDiv.querySelector(".book-title")?.textContent}" ${newRating}/5`
      );
  });

  // ── Action buttons logic ──
  const actionsEl = proDiv.querySelector(".book-actions");
  const borrowBtn = actionsEl.querySelector(".action-borrow");
  const bookTitle = proDiv.querySelector(".book-title")?.textContent || "this book";

  // Load real borrow state from API when we have a bookId
  if (bookId) {
    fetchBorrowStatus(bookId).then((status) => {
      if (!status) return; // server unreachable — leave button in default state
      const user = getCurrentUser();
      const myId = user.email || user._id;
      // Check localStorage for a borrowId we obtained earlier in this session
      const localData = loadBookData(key);
      const isMine =
        status.borrowed &&
        (localData.borrowId
          ? localData.borrowId === status.borrowId?.toString()
          : status.borrowedBy &&
            [user.firstName, user.lastName].filter(Boolean).join(" ") ===
              status.borrowedBy);

      applyBorrowState(borrowBtn, {
        isBorrowed: status.borrowed,
        isMine,
        borrowedBy: status.borrowedBy,
      });
    });
  }

  // Borrow/Return button click
  borrowBtn.addEventListener("click", async () => {
    if (borrowBtn.disabled) return;

    // Check authentication
    if (!isAuthenticated()) {
      showNotification("🔒 Please log in to borrow books");
      // Optionally redirect to login
      // window.location.href = "login.html";
      return;
    }

    const data = loadBookData(key);

    // If already borrowed by current user, handle return
    if (data.borrowId) {
      borrowBtn.disabled = true;
      borrowBtn.innerHTML = '<i class="bx bx-loader-alt bx-spin"></i><span>Returning…</span>';

      try {
        await returnBook(data.borrowId, bookTitle);

        // Clear local borrow data
        data.borrowId = null;
        saveBookData(key, data);

        applyBorrowState(borrowBtn, { isBorrowed: false, isMine: false });
        showNotification(`↩️ Returned "${bookTitle}"`);
      } catch (err) {
        borrowBtn.disabled = false;
        showNotification(`❌ ${err.message}`);

        // Refresh status
        const status = await fetchBorrowStatus(bookId);
        if (status) {
          applyBorrowState(borrowBtn, {
            isBorrowed: status.borrowed,
            isMine: false,
            borrowedBy: status.borrowedBy,
          });
        }
      }
      return;
    }

    // Check if already borrowed by this user (optimistic local check)
    if (data.borrowId) {
      showNotification(`📚 You already have "${bookTitle}" borrowed.`);
      return;
    }

    if (!bookId) {
      // Static card — no DB entry; fall back to local toggle
      const isActive = borrowBtn.classList.toggle("active-action");
      showNotification(
        isActive
          ? `📚 Borrowed — "${bookTitle}"`
          : `↩️ Removed "${bookTitle}" from borrowed`
      );
      return;
    }

    // Real API borrow
    borrowBtn.disabled = true;
    borrowBtn.innerHTML = '<i class="bx bx-loader-alt bx-spin"></i><span>Borrowing…</span>';

    try {
      const borrow = await borrowBook(bookId, bookTitle);

      // Persist the borrowId locally so we can identify it later
      data.borrowId = borrow._id;
      saveBookData(key, data);

      applyBorrowState(borrowBtn, { isBorrowed: true, isMine: true });
      showNotification(`📚 Borrowed — "${bookTitle}"`);
    } catch (err) {
      borrowBtn.disabled = false;
      // Re-fetch real state and update UI
      const status = await fetchBorrowStatus(bookId);
      if (status) {
        applyBorrowState(borrowBtn, {
          isBorrowed: status.borrowed,
          isMine: false,
          borrowedBy: status.borrowedBy,
        });
      } else {
        borrowBtn.innerHTML = '<i class="bx bx-book-open"></i><span>Borrow</span>';
      }
      showNotification(`❌ ${err.message}`);
    }
  });

  // Read Later & Read buttons (local only)
  actionsEl.querySelectorAll(".action-readlater, .action-read").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.action;
      const data = loadBookData(key);

      if (data.action === action) {
        data.action = null;
        saveBookData(key, data);
        actionsEl
          .querySelectorAll(".action-readlater, .action-read")
          .forEach((b) => b.classList.remove("active-action"));
        showNotification(`↩️ Removed "${bookTitle}" from ${action}`);
      } else {
        data.action = action;
        saveBookData(key, data);
        actionsEl
          .querySelectorAll(".action-readlater, .action-read")
          .forEach((b) =>
            b.classList.toggle("active-action", b.dataset.action === action)
          );
        const labels = {
          readlater: "🔖 Added to Read Later",
          read: "✅ Marked as Read",
        };
        showNotification(`${labels[action]} — "${bookTitle}"`);
      }
    });
  });
}

// ── Attach to all existing cards ──────────────────────────

function attachAllBookInteractions() {
  document.querySelectorAll(".pro-container").forEach(attachBookInteractions);
}

// ── Watch for dynamically added cards ─────────────────────

function watchForNewCards() {
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations)
      for (const node of mutation.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.classList.contains("pro-container"))
          attachBookInteractions(node);
        node
          .querySelectorAll?.(".pro-container")
          .forEach(attachBookInteractions);
      }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

// ── Initialize on DOM ready ───────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  attachAllBookInteractions();
  watchForNewCards();
});
