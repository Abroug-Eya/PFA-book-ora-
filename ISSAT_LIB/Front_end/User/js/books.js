// ── books.js ─────────────────────────────────────

const DB_BOOK_CLASS = "db-book";
const _renderedBookIds = new Set();

// Escape HTML to prevent XSS / broken rendering
function escapeHtml(text) {
  if (!text) return "";
  return text.toString().replace(/[&<>"']/g, (m) => {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    }[m];
  });
}

// Build unique key like your static books system
function makeBookKey(book) {
  const title = (book.title || "").toLowerCase().replace(/\s+/g, "_");
  const author = (book.author || "").toLowerCase().replace(/\s+/g, "_");
  return `book_${title}_${author}`;
}

// Fetch DB books and render them
async function fetchAndRenderBooks() {
  try {
    const res = await fetch(`${API_BASE}/books`);
    const books = await res.json();

    // Remove deleted/unapproved books
    document.querySelectorAll(`.${DB_BOOK_CLASS}`).forEach((el) => {
      const id = el.dataset.bookId;
      if (id && !books.find((b) => b._id === id)) {
        el.remove();
        _renderedBookIds.delete(id);
      }
    });

    // Render new books only
    books.forEach((book) => {
      if (!_renderedBookIds.has(book._id)) {
        renderBookCard(book);
        _renderedBookIds.add(book._id);
      }
    });

    cleanEmptyGrids();
  } catch (err) {
    console.warn("Could not load books:", err.message);
  }
}

// Auto refresh every 10s
function startApprovalPolling(intervalMs = 10000) {
  setInterval(fetchAndRenderBooks, intervalMs);
}

function renderBookCard(book) {
  const category = book.category || "Uncategorized";
  const noResults = document.getElementById("noResults");
  if (!noResults) return;

  let grid = document.querySelector(
    `.products-grid[data-category="${category}"]`
  );

  // Create grid if not exists
  if (!grid) {
    const titleEl = document.createElement("h1");
    titleEl.className = "title2 category-title";
    titleEl.dataset.category = category;
    titleEl.textContent = category;

    grid = document.createElement("div");
    grid.className = "products-grid";
    grid.dataset.category = category;

    noResults.before(titleEl);
    noResults.before(grid);
  }

  const coverSrc = book.coverImage
    ? `${API_BASE}${book.coverImage}`
    : "https://via.placeholder.com/200x280?text=No+Cover";

  const bookKey = makeBookKey(book);

  // Create SAME template as your static HTML books
  const card = document.createElement("div");
  card.className = `pro-container ${DB_BOOK_CLASS}`;
  card.dataset.bookId = book._id;
  card.style.cursor = "pointer";

  // Redirect like your static books
  card.onclick = () => {
    location.href = `produit.html?title=${encodeURIComponent(book.title)}`;
  };

  card.innerHTML = `
    <img src="${coverSrc}" alt="${escapeHtml(book.title)}">

    <div class="pro">
      <h5>${escapeHtml(book.author)}</h5>
      <h4 class="book-title">${escapeHtml(book.title)}</h4>

      <div class="star-rating" data-key="${bookKey}">
        <span class="star" data-value="1">★</span>
        <span class="star" data-value="2">★</span>
        <span class="star" data-value="3">★</span>
        <span class="star" data-value="4">★</span>
        <span class="star" data-value="5">★</span>
      </div>

      <div class="book-actions" data-key="${bookKey}">
        <button class="book-action-btn action-borrow" data-action="borrow" title="Borrow">
          <i class="bx bx-book-open"></i><span>Borrow</span>
        </button>

        <button class="book-action-btn action-readlater" data-action="readlater" title="Read Later">
          <i class="bx bx-bookmark"></i><span>Read Later</span>
        </button>

        <button class="book-action-btn action-read" data-action="read" title="Read">
          <i class="bx bx-check-circle"></i><span>Read</span>
        </button>
      </div>
    </div>
  `;

  grid.appendChild(card);

  // Stop click redirect when pressing buttons
  card.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
    });
  });

  // Initialize your existing interaction logic if it exists
  if (typeof attachBookInteractions === "function") {
    attachBookInteractions(card);
  }

  // Respect category filter
  const activeCategory = document.querySelector(".types.active-category");
  if (activeCategory && activeCategory.dataset.category !== category) {
    grid.style.display = "none";

    const titleEl = document.querySelector(
      `.category-title[data-category="${category}"]`
    );
    if (titleEl) titleEl.style.display = "none";
  }
}

// Remove empty grids/titles
function cleanEmptyGrids() {
  document.querySelectorAll(".products-grid").forEach((grid) => {
    if (grid.querySelectorAll(".pro-container").length === 0) {
      document
        .querySelectorAll(
          `.category-title[data-category="${grid.dataset.category}"]`
        )
        .forEach((t) => t.remove());

      grid.remove();
    }
  });
}

// ── DELETE MODAL ─────────────────────────────────────
function initDeleteModal() {
  const deleteOverlay = document.getElementById("deleteModalOverlay");
  const deleteList = document.getElementById("deleteBookList");
  const deleteMsg = document.getElementById("deleteMsg");
  const openDeleteBtn = document.getElementById("openDeleteBtn");
  const closeDeleteBtn = document.getElementById("deleteModalClose");

  if (!openDeleteBtn) return;

  function openDeleteModal() {
    deleteMsg.textContent = "";
    deleteMsg.className = "";
    renderDeleteList();
    deleteOverlay.classList.add("open");
  }

  function closeDeleteModal() {
    deleteOverlay.classList.remove("open");
  }

  openDeleteBtn.addEventListener("click", openDeleteModal);
  closeDeleteBtn.addEventListener("click", closeDeleteModal);

  deleteOverlay.addEventListener("click", (e) => {
    if (e.target === deleteOverlay) closeDeleteModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDeleteModal();
  });

  async function renderDeleteList() {
    deleteList.innerHTML = "";

    const dbCards = document.querySelectorAll(`.${DB_BOOK_CLASS}`);

    if (dbCards.length === 0) {
      deleteList.innerHTML = `<p style="color:#c39b98;text-align:center;padding:20px 0;">No books to delete.</p>`;
      return;
    }

    for (const card of dbCards) {
      const id = card.dataset.bookId;
      const title =
        card.querySelector(".book-title")?.textContent || "Unknown";
      const author = card.querySelector("h5")?.textContent || "";

      const imgSrc = card.querySelector("img")?.src || null;

      const coverHTML = imgSrc
        ? `<img src="${imgSrc}" alt="${escapeHtml(title)}" />`
        : `<div class="no-cover-placeholder"><i class="bx bx-book"></i></div>`;

      const item = document.createElement("div");
      item.className = "delete-book-item";
      item.dataset.id = id;

      item.innerHTML = `
        ${coverHTML}
        <div class="delete-book-item-info">
          <h4>${escapeHtml(title)}</h4>
          <p>${escapeHtml(author)}</p>
        </div>
        <button class="delete-item-btn">
          <i class="bx bx-trash"></i> Delete
        </button>
      `;

      item.querySelector(".delete-item-btn").addEventListener("click", async () => {
        if (!confirm(`Delete "${title}"?`)) return;

        try {
          const res = await fetch(`${API_BASE}/books/${id}`, {
            method: "DELETE",
          });

          if (!res.ok) throw new Error();

          const pageCard = document.querySelector(
            `.pro-container[data-book-id="${id}"]`
          );

          if (pageCard) {
            pageCard.remove();
            _renderedBookIds.delete(id);
            cleanEmptyGrids();
          }

          item.remove();

          deleteMsg.className = "success";
          deleteMsg.textContent = `✅ "${title}" deleted`;

          if (deleteList.querySelectorAll(".delete-book-item").length === 0) {
            deleteList.innerHTML = `<p style="color:#c39b98;text-align:center;padding:20px 0;">No books to delete.</p>`;
          }
        } catch {
          deleteMsg.className = "error";
          deleteMsg.textContent = "❌ Delete failed";
        }
      });

      deleteList.appendChild(item);
    }
  }
}

// ── INIT ───────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  fetchAndRenderBooks();
  startApprovalPolling(10000);
  initDeleteModal();
});
