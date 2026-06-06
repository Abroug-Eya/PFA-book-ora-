// ── Category.js ──────────────────────────────────

function filterByCategory(categoryName) {
  const noResults = document.getElementById("noResults");
  let found = false;
  document
    .querySelectorAll(".products-grid")
    .forEach((s) => (s.style.display = "none"));
  document.querySelectorAll(".category-title").forEach((title) => {
    title.style.display = "none";
    if (title.dataset.category === categoryName) {
      title.style.display = "block";
      const grid = document.querySelector(
        `.products-grid[data-category="${categoryName}"]`,
      );
      if (grid) {
        grid.style.display = "grid";
        found = true;
        setTimeout(
          () => title.scrollIntoView({ behavior: "smooth", block: "start" }),
          100,
        );
      }
    }
  });
  if (noResults) noResults.classList.toggle("show", !found);
  return found;
}

function showAllCategories() {
  const noResults = document.getElementById("noResults");
  document
    .querySelectorAll(".products-grid")
    .forEach((s) => (s.style.display = "grid"));
  document
    .querySelectorAll(".category-title")
    .forEach((t) => (t.style.display = "block"));
  document
    .querySelectorAll(".types")
    .forEach((c) => c.classList.remove("active-category"));
  if (noResults) noResults.classList.remove("show");
}

function initCategoryFilter() {
  const categories = document.querySelectorAll(".types");
  const resetButton = document.getElementById("resetButton");
  const siteTitle = document.getElementById("siteTitle");

  categories.forEach((cat) => {
    cat.addEventListener("click", (e) => {
      e.preventDefault();
      const name = cat.dataset.category;
      if (!name) return;
      filterByCategory(name);
      categories.forEach((c) => c.classList.remove("active-category"));
      cat.classList.add("active-category");
    });
  });

  resetButton?.addEventListener("click", (e) => {
    e.preventDefault();
    showAllCategories();
    window.scrollTo({ top: 0, behavior: "smooth" });
    showNotification("All categories are now visible");
  });

  siteTitle?.addEventListener("dblclick", () => {
    showAllCategories();
    window.scrollTo({ top: 0, behavior: "smooth" });
    showNotification("All categories visible");
  });

  if (window.location.hash) {
    const target = document.getElementById(window.location.hash.slice(1));
    const name = target?.dataset.category;
    if (name) {
      setTimeout(() => {
        filterByCategory(name);
        target.classList.add("active-category");
      }, 500);
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.altKey && (e.key === "r" || e.key === "R")) {
      e.preventDefault();
      showAllCategories();
      showNotification("All categories visible (Alt+R)");
    }
  });

  document.querySelectorAll(".types a").forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.getElementById(
        anchor.getAttribute("href").slice(1),
      );
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}
