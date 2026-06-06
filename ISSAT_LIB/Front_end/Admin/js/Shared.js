const API = "http://localhost:3000";

const $ = (id) => document.getElementById(id);
const esc = (s = "") =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const api = (path, opts) => fetch(`${API}${path}`, opts).then((r) => r.json());

// ── Theme (runs first, before paint) ──────────────────────────────────────────
(function initTheme() {
  const saved = localStorage.getItem("theme") || "dark";
  document.documentElement.setAttribute("data-theme", saved);
})();

// ── Auth Guard ────────────────────────────────────────────────────────────────
(function checkAuth() {
  const user =
    JSON.parse(localStorage.getItem("user") || "null") ||
    JSON.parse(sessionStorage.getItem("user") || "null");

  const isLoggedIn =
    localStorage.getItem("isLoggedIn") === "true" ||
    sessionStorage.getItem("isLoggedIn") === "true";

  if (!isLoggedIn || !user) {
    window.location.href = "../html/login.html";
    return;
  }
  const profileName = document.querySelector(".profile h3");
  const profileRole = document.querySelector(".profile small");
  if (profileName)
    profileName.textContent = `${user.firstName} ${user.lastName}`;
  if (profileRole) profileRole.textContent = "Administrator";

  // -- Profile photo upload --
  const avatarEl = document.querySelector(".avatar");
  if (avatarEl) {
    avatarEl.insertAdjacentHTML(
      "beforeend",
      `<span class="avatar-cam">📷</span><input type="file" id="avatarInput" accept="image/*" />`,
    );
    const savedPhoto = localStorage.getItem("adminPhoto");
    if (savedPhoto) {
      const img = document.createElement("img");
      img.src = savedPhoto;
      img.className = "avatar-photo";
      avatarEl.insertBefore(img, avatarEl.firstChild);
    }
    avatarEl.addEventListener("click", () => {
      document.getElementById("avatarInput").click();
    });
    document.getElementById("avatarInput").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target.result;
        localStorage.setItem("adminPhoto", dataUrl);
        const oldImg = avatarEl.querySelector(".avatar-photo");
        if (oldImg) oldImg.remove();
        const img = document.createElement("img");
        img.src = dataUrl;
        img.className = "avatar-photo";
        avatarEl.insertBefore(img, avatarEl.firstChild);
      };
      reader.readAsDataURL(file);
    });
  }

  window.logout = function () {
    localStorage.clear();  
    sessionStorage.clear();
    window.location.href = "../html/login.html";
  };
})();

// ── Sidebar toggle ────────────────────────────────────────────────────────────
$("toggleBtn").addEventListener("click", () => {
  $("aside").classList.toggle("collapsed");
  $("main").classList.toggle("expanded");
});

// ── Theme toggle ──────────────────────────────────────────────────────────────
window.toggleTheme = function () {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const next = isDark ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
};

// ── Bell / notification dropdown ──────────────────────────────────────────────
const bellBtn = $("bellBtn");
const bellBadge = $("bellBadge");
const notifDropdown = $("notifDropdown");
const notifList = $("notifList");

bellBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  notifDropdown.classList.toggle("open");
  if (notifDropdown.classList.contains("open")) renderNotifList();
});
document.addEventListener("click", () =>
  notifDropdown.classList.remove("open"),
);
notifDropdown.addEventListener("click", (e) => e.stopPropagation());

$("notifClear").addEventListener("click", async () => {
  await api("/admin/notifications/mark-seen", { method: "POST" });
  bellBadge.style.display = "none";
  bellBtn.classList.remove("has-notif");
  notifList.innerHTML = `<p class="notif-empty">No pending books</p>`;
  notifDropdown.classList.remove("open");
  if ($("statNew")) $("statNew").textContent = "0";
});

async function renderNotifList() {
  const books = await api("/admin/notifications");
  if (!books.length) {
    notifList.innerHTML = `<p class="notif-empty">No pending books</p>`;
    return;
  }
  notifList.innerHTML = books
    .map(
      (b) => `
    <div class="notif-item" data-id="${b._id}">
      <strong>${esc(b.title)}</strong>
      <p>${esc(b.author)} · ${esc(b.category)}</p>
      <small>${new Date(b.addedAt).toLocaleString()}</small>
      <div class="notif-actions">
        <button class="btn-approve" data-id="${b._id}">✔ Approve</button>
        <button class="btn-reject"  data-id="${b._id}">✘ Reject</button>
      </div>
    </div>`,
    )
    .join("");

  notifList.querySelectorAll(".btn-approve, .btn-reject").forEach((btn) => {
    const action = btn.classList.contains("btn-approve") ? "approve" : "reject";
    btn.addEventListener("click", async () => {
      await api(`/admin/${action}/${btn.dataset.id}`, { method: "POST" });
      btn.closest(".notif-item").remove();
      refreshStats();
      if (!notifList.querySelector(".notif-item"))
        notifList.innerHTML = `<p class="notif-empty">No pending books</p>`;
    });
  });
}

// ── Stats ─────────────────────────────────────────────────────────────────────
async function refreshStats() {
  const [books, { count }] = await Promise.all([
    api("/books"),
    api("/admin/notifications/count"),
  ]);
  if ($("statTotal"))
    $("statTotal").textContent = Array.isArray(books) ? books.length : "—";
  if ($("statNew")) $("statNew").textContent = count;
  bellBadge.textContent = count;
  bellBadge.style.display = count > 0 ? "inline-flex" : "none";
  bellBtn.classList.toggle("has-notif", count > 0);
}

setInterval(refreshStats, 30000);
refreshStats();
