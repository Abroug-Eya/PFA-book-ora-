// ── Init.js ──────────────────────────────────────
// No ES module imports - all functions are global from the other script tags.

function init() {
  initAddBookModal();
  initDeleteModal();
  initCategoryFilter();
  attachAllBookInteractions();
  watchForNewCards();

  fetchAndRenderBooks().then(() => {
    attachAllBookInteractions();

    // Hide all categories, show Fantasy by default
    document
      .querySelectorAll(".category-title")
      .forEach((t) => (t.style.display = "none"));
    document
      .querySelectorAll(".products-grid")
      .forEach((s) => (s.style.display = "none"));

    const fantasyTitle = document.querySelector(
      '.category-title[data-category="Fantasy"]',
    );
    const fantasyGrid = document.querySelector(
      '.products-grid[data-category="Fantasy"]',
    );
    if (fantasyTitle) fantasyTitle.style.display = "block";
    if (fantasyGrid) fantasyGrid.style.display = "grid";

    document
      .querySelectorAll(".types")
      .forEach((c) =>
        c.classList.toggle("active-category", c.dataset.category === "Fantasy"),
      );

    // Start polling every 10 s so approved books appear without a page refresh
    startApprovalPolling(10000);
  });

  // Hide static categories immediately before the fetch completes
  document
    .querySelectorAll(".category-title")
    .forEach((t) => (t.style.display = "none"));
  document
    .querySelectorAll(".products-grid")
    .forEach((s) => (s.style.display = "none"));

  const fantasyTitle = document.querySelector(
    '.category-title[data-category="Fantasy"]',
  );
  const fantasyGrid = document.querySelector(
    '.products-grid[data-category="Fantasy"]',
  );
  if (fantasyTitle) fantasyTitle.style.display = "block";
  if (fantasyGrid) fantasyGrid.style.display = "grid";

  document
    .querySelectorAll(".types")
    .forEach((c) =>
      c.classList.toggle("active-category", c.dataset.category === "Fantasy"),
    );
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
