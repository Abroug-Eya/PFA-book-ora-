// ── Utils.js ─────────────────────────────────────
const API_BASE = "http://localhost:3000";

function escapeHtml(str = "") {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showNotification(message) {
  document.querySelector(".notification")?.remove();
  const el = document.createElement("div");
  el.className = "notification";
  el.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
  document.body.appendChild(el);
  setTimeout(() => {
    el.style.animation = "slideOut 0.3s ease";
    setTimeout(() => el.remove(), 300);
  }, 2000);
}

function getBookKey(card) {
  if (card.dataset.bookId) return `book_${card.dataset.bookId}`;
  const title = card.querySelector(".book-title")?.textContent?.trim() || "";
  const author = card.querySelector("h5")?.textContent?.trim() || "";
  return `book_${title}_${author}`.replace(/\s+/g, "_").toLowerCase();
}

function loadBookData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}

function saveBookData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {}
}
