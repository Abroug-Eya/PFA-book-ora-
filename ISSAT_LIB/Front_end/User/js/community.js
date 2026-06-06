/*
================================================================
   community.js  —  Backend-connected version
   All data is fetched from / posted to the Express API.
   API base: /community
================================================================
*/

const API = "http://127.0.0.1:3000/community";

/* ================================================================
   AUTH HELPERS
   ================================================================ */
function getCurrentUser() {
  try {
    return JSON.parse(
      localStorage.getItem("user") || sessionStorage.getItem("user") || "null"
    );
  } catch {
    return null;
  }
}

function isLoggedIn() {
  return !!getCurrentUser();
}

function isAdmin() {
  const user = getCurrentUser();
  return user && (user.userRole === "admin" || user.role === "admin");
}

/* ================================================================
   RENDERING UTILITIES
   ================================================================ */
function formatTime(isoString) {
  const date = new Date(isoString);
  const diffSec = (Date.now() - date.getTime()) / 1000;
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getAvatarColor(name) {
  const palette = [
    "#c0392b", "#4e0d0d", "#d35400", "#1a5276",
    "#145a32", "#6c3483", "#b7950b", "#17202a",
  ];
  const idx =
    (name.charCodeAt(0) + name.charCodeAt(name.length - 1)) % palette.length;
  return palette[idx];
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

/* ================================================================
   AUTHOR NAME HELPERS
   ================================================================ */
function authorName(post) {
  if (!post.userId) return "Unknown";
  const u = post.userId;
  return `${u.firstName || ""} ${u.lastName || ""}`.trim() || "Unknown";
}

function replyAuthorName(reply) {
  if (!reply.userId) return "Unknown";
  const u = reply.userId;
  return `${u.firstName || ""} ${u.lastName || ""}`.trim() || "Unknown";
}

/* ================================================================
   REPLY TREE BUILDER (nested replies)
   ================================================================ */
function buildReplyTree(replies) {
  if (!replies || replies.length === 0) return [];
  const map = {};
  const roots = [];

  replies.forEach((r) => {
    map[r._id.toString()] = { ...r, children: [] };
  });

  replies.forEach((r) => {
    const parentId = r.parentReplyId ? r.parentReplyId.toString() : null;
    if (parentId && map[parentId]) {
      map[parentId].children.push(map[r._id.toString()]);
    } else {
      roots.push(map[r._id.toString()]);
    }
  });

  return roots;
}

/* ================================================================
   RENDER: SINGLE REPLY CARD (recursive for nesting)
   ================================================================ */
function renderReplyCard(reply, postIdStr, isNested = false) {
  const rName = replyAuthorName(reply);
  const indent = isNested ? 'style="margin-left: 48px;"' : "";
  const replyId = reply._id;

  return `
    <div class="reply-thread" data-reply-id="${replyId}" ${indent}>
      <div class="reply-card ${isNested ? "nested-reply" : ""}">
        <div class="reply-avatar"
          style="background: ${getAvatarColor(rName)}"
          title="${escapeHtml(rName)}"
        >
          ${getInitials(rName)}
        </div>
        <div class="reply-content">
          <span class="reply-author">${escapeHtml(rName)}</span>
          <span class="reply-time">${formatTime(reply.createdAt)}</span>
          <p>${escapeHtml(reply.content)}</p>
          <button class="nested-reply-btn" onclick="toggleNestedReplyBox('${replyId}')">
            <i class="bx bx-reply"></i> Reply
          </button>
        </div>
      </div>

      <!-- Nested reply input -->
      <div class="nested-reply-input-box" id="nestedReplyBox-${replyId}" style="display: none; margin-left: 48px;">
        <textarea
          class="reply-textarea nested-reply-textarea"
          id="nestedReplyContent-${replyId}"
          placeholder="Write a reply…"
          rows="2"
          maxlength="500"
        ></textarea>
        <div class="reply-actions">
          <button class="cancel-reply-btn" onclick="toggleNestedReplyBox('${replyId}')">
            Cancel
          </button>
          <button class="submit-reply-btn" onclick="submitNestedReply('${postIdStr}', '${replyId}')">
            <i class="bx bx-send"></i> Post Reply
          </button>
        </div>
      </div>

      <!-- Container for nested replies -->
      <div class="nested-replies-container" id="nestedReplies-${replyId}">
        ${(reply.children || [])
          .map((child) => renderReplyCard(child, postIdStr, true))
          .join("")}
      </div>
    </div>
  `;
}

/* ================================================================
   RENDER: POSTS FEED
   ================================================================ */
function renderPosts(posts) {
  const feed = document.getElementById("postsFeed");
  if (!feed) return;

  if (!posts || posts.length === 0) {
    feed.innerHTML = `
      <div class="empty-state">
        <i class="bx bx-conversation"></i>
        <p>No posts yet — be the first to share something!</p>
      </div>
    `;
    return;
  }

  feed.innerHTML = posts
    .map((post) => {
      const name = authorName(post);
      const postIdStr = post._id;
      const replyTree = buildReplyTree(post.replies || []);

      return `
      <div class="post-card" data-post-id="${postIdStr}">

        <div class="post-header">
          <div class="post-avatar"
            style="background: ${getAvatarColor(name)}"
            title="${escapeHtml(name)}"
          >
            ${getInitials(name)}
          </div>
          <div class="post-meta">
            <span class="post-author">${escapeHtml(name)}</span>
            ${
              isAdmin() && post.userId && post.userId.email
                ? `<span class="rank-email">${escapeHtml(post.userId.email)}</span>`
                : ""
            }
            <span class="post-time">
              <i class="bx bx-time-five"></i>
              ${formatTime(post.createdAt)}
            </span>
          </div>
        </div>

        <div class="post-body">
          <p>${escapeHtml(post.content)}</p>
        </div>

        <div class="post-footer">
          <button
            class="reply-toggle-btn"
            onclick="toggleReplyBox('${postIdStr}')"
            aria-expanded="false"
            aria-controls="replyBox-${postIdStr}"
          >
            <i class="bx bx-reply"></i>
            ${
              post.replies && post.replies.length > 0
                ? `${post.replies.length} ${post.replies.length === 1 ? "Reply" : "Replies"}`
                : "Reply"
            }
          </button>
        </div>

        <div class="reply-section" id="replies-${postIdStr}">
          ${replyTree.map((reply) => renderReplyCard(reply, postIdStr)).join("")}

          <div class="reply-input-box" id="replyBox-${postIdStr}" style="display: none;">
            <textarea
              class="reply-textarea"
              id="replyContent-${postIdStr}"
              placeholder="Write a reply…"
              rows="2"
              maxlength="500"
            ></textarea>
            <div class="reply-actions">
              <button class="cancel-reply-btn" onclick="toggleReplyBox('${postIdStr}')">
                Cancel
              </button>
              <button class="submit-reply-btn" onclick="submitReply('${postIdStr}')">
                <i class="bx bx-send"></i> Post Reply
              </button>
            </div>
          </div>
        </div>

      </div>
    `;
    })
    .join("");
}

/* ================================================================
   RENDER: LEADERBOARD
   ================================================================ */
function renderLeaderboard(users) {
  const board = document.getElementById("leaderboard");
  if (!board) return;

  const medals = ["🥇", "🥈", "🥉"];

  if (!users || users.length === 0) {
    board.innerHTML = `
      <p class="leaderboard-empty">
        <i class="bx bx-ghost"></i><br />
        Start posting to appear here!
      </p>
    `;
    return;
  }

  board.innerHTML = users
    .map((user, idx) => {
      const name = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Unknown";
      const score = typeof user.score === "number" ? user.score : 0;
      return `
      <div class="user-rank-item ${idx < 3 ? "top-" + (idx + 1) : ""}">
        <span class="rank-medal" title="Rank #${idx + 1}">
          ${medals[idx] !== undefined ? medals[idx] : "#" + (idx + 1)}
        </span>
        <div
          class="rank-avatar"
          style="background: ${getAvatarColor(name)}"
          title="${escapeHtml(name)}"
        >
          ${getInitials(name)}
        </div>
        <div class="rank-info">
          <span class="rank-name">${escapeHtml(name)}</span>
          ${isAdmin() && user.email ? `<span class="rank-email">${escapeHtml(user.email)}</span>` : ""}
        </div>
        <span class="rank-score" title="${score} points">${score} pts</span>
      </div>
    `;
    })
    .join("");
}

/* ================================================================
   RENDER: BANNER STATS
   ================================================================ */
function updateBannerStats(stats) {
  const tp = document.getElementById("totalPosts");
  const tm = document.getElementById("totalMembers");
  const tr = document.getElementById("totalReplies");
  if (tp) tp.textContent = stats.totalPosts || 0;
  if (tm) tm.textContent = stats.totalMembers || 0;
  if (tr) tr.textContent = stats.totalReplies || 0;
}

/* ================================================================
   API CALLS
   ================================================================ */
async function fetchPosts() {
  const res = await fetch(`${API}/posts`);
  if (!res.ok) throw new Error("Failed to load posts");
  return res.json();
}

async function fetchStats() {
  const res = await fetch(`${API}/stats`);
  if (!res.ok) throw new Error("Failed to load stats");
  return res.json();
}

async function fetchLeaderboard() {
  const res = await fetch(`${API}/leaderboard`);
  if (!res.ok) throw new Error("Failed to load leaderboard");
  return res.json();
}

async function apiCreatePost(content) {
  const user = getCurrentUser();
  const res = await fetch(`${API}/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, userId: user?.id }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to create post");
  return data;
}

async function apiAddReply(postId, content, parentReplyId = null) {
  const user = getCurrentUser();
  const res = await fetch(`${API}/posts/${postId}/replies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, userId: user?.id, parentReplyId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to add reply");
  return data;
}

async function apiClearAll() {
  const res = await fetch(`${API}/posts`, { method: "DELETE" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to clear posts");
  return data;
}

/* ================================================================
   LOAD & REFRESH
   ================================================================ */
async function refreshAll() {
  try {
    const [posts, stats, leaderboard] = await Promise.all([
      fetchPosts(),
      fetchStats(),
      fetchLeaderboard(),
    ]);
    renderPosts(posts);
    updateBannerStats(stats);
    renderLeaderboard(leaderboard);
  } catch (err) {
    showToast("Could not load community data. Is the server running?", "error");
    console.error(err);
  }
}

/* ================================================================
   INTERACTIONS — TOP-LEVEL REPLIES
   ================================================================ */
function toggleReplyBox(postId) {
  const box = document.getElementById(`replyBox-${postId}`);
  if (!box) return;

  const isVisible = box.style.display !== "none";

  // Close all reply boxes first (top-level and nested)
  document.querySelectorAll('[id^="replyBox-"]').forEach((b) => {
    b.style.display = "none";
  });
  document.querySelectorAll('[id^="nestedReplyBox-"]').forEach((b) => {
    b.style.display = "none";
  });

  if (!isVisible) {
    box.style.display = "block";
    const tf = document.getElementById(`replyContent-${postId}`);
    if (tf) setTimeout(() => tf.focus(), 50);
  }
}

async function submitReply(postId) {
  const contentInput = document.getElementById(`replyContent-${postId}`);
  const content = contentInput ? contentInput.value.trim() : "";

  if (!content) {
    showToast("Reply cannot be empty.", "error");
    if (contentInput) contentInput.focus();
    return;
  }

  if (!isLoggedIn()) {
    showToast("You must be logged in to reply.", "error");
    return;
  }

  try {
    await apiAddReply(postId, content);
    showToast("Reply posted!", "success");

    if (contentInput) contentInput.value = "";

    /* ------------------------------------------------------------
       OPTIMISTIC UI: append top-level reply, keep box open
       ------------------------------------------------------------ */
    const user = getCurrentUser();
    const name = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "You";
    const tempId = `temp-${Date.now()}`;

    const replyHtml = renderReplyCard(
      {
        _id: tempId,
        userId: user,
        content: content,
        createdAt: new Date().toISOString(),
        children: [],
      },
      postId,
      false
    );

    const replyBox = document.getElementById(`replyBox-${postId}`);
    if (replyBox) {
      replyBox.insertAdjacentHTML("beforebegin", replyHtml);
    }

    // Update reply count
    const postCard = document.querySelector(`.post-card[data-post-id="${postId}"]`);
    if (postCard) {
      const replySection = postCard.querySelector(".reply-section");
      const toggleBtn = postCard.querySelector(".reply-toggle-btn");
      if (replySection && toggleBtn) {
        const count = replySection.querySelectorAll(".reply-card").length;
        toggleBtn.innerHTML = `<i class="bx bx-reply"></i> ${count} ${count === 1 ? "Reply" : "Replies"}`;
      }
    }

    // Refresh stats & leaderboard in background
    const [stats, leaderboard] = await Promise.all([
      fetchStats(),
      fetchLeaderboard(),
    ]);
    updateBannerStats(stats);
    renderLeaderboard(leaderboard);

    if (contentInput) setTimeout(() => contentInput.focus(), 50);
  } catch (err) {
    showToast(err.message, "error");
  }
}

/* ================================================================
   INTERACTIONS — NESTED REPLIES (reply to a reply)
   ================================================================ */
function toggleNestedReplyBox(replyId) {
  const box = document.getElementById(`nestedReplyBox-${replyId}`);
  if (!box) return;

  const isVisible = box.style.display !== "none";

  // Close all nested reply boxes first
  document.querySelectorAll('[id^="nestedReplyBox-"]').forEach((b) => {
    b.style.display = "none";
  });

  if (!isVisible) {
    box.style.display = "block";
    const tf = document.getElementById(`nestedReplyContent-${replyId}`);
    if (tf) setTimeout(() => tf.focus(), 50);
  }
}

async function submitNestedReply(postId, parentReplyId) {
  const contentInput = document.getElementById(`nestedReplyContent-${parentReplyId}`);
  const content = contentInput ? contentInput.value.trim() : "";

  if (!content) {
    showToast("Reply cannot be empty.", "error");
    if (contentInput) contentInput.focus();
    return;
  }

  if (!isLoggedIn()) {
    showToast("You must be logged in to reply.", "error");
    return;
  }

  try {
    await apiAddReply(postId, content, parentReplyId);
    showToast("Reply posted!", "success");

    if (contentInput) contentInput.value = "";

    /* ------------------------------------------------------------
       OPTIMISTIC UI: append nested reply under parent, keep box open
       ------------------------------------------------------------ */
    const user = getCurrentUser();
    const name = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "You";
    const tempId = `temp-${Date.now()}`;

    const nestedHtml = `
      <div class="reply-thread" data-reply-id="${tempId}" style="margin-left: 48px;">
        <div class="reply-card nested-reply">
          <div class="reply-avatar"
            style="background: ${getAvatarColor(name)}"
            title="${escapeHtml(name)}"
          >
            ${getInitials(name)}
          </div>
          <div class="reply-content">
            <span class="reply-author">${escapeHtml(name)}</span>
            <span class="reply-time">Just now</span>
            <p>${escapeHtml(content)}</p>
            <button class="nested-reply-btn" onclick="toggleNestedReplyBox('${tempId}')">
              <i class="bx bx-reply"></i> Reply
            </button>
          </div>
        </div>
        <div class="nested-reply-input-box" id="nestedReplyBox-${tempId}" style="display: none; margin-left: 48px;">
          <textarea class="reply-textarea nested-reply-textarea" id="nestedReplyContent-${tempId}" placeholder="Write a reply…" rows="2" maxlength="500"></textarea>
          <div class="reply-actions">
            <button class="cancel-reply-btn" onclick="toggleNestedReplyBox('${tempId}')">Cancel</button>
            <button class="submit-reply-btn" onclick="submitNestedReply('${postId}', '${tempId}')">
              <i class="bx bx-send"></i> Post Reply
            </button>
          </div>
        </div>
        <div class="nested-replies-container" id="nestedReplies-${tempId}"></div>
      </div>
    `;

    const container = document.getElementById(`nestedReplies-${parentReplyId}`);
    if (container) {
      container.insertAdjacentHTML("beforeend", nestedHtml);
    }

    // Update reply count on post toggle button
    const postCard = document.querySelector(`.post-card[data-post-id="${postId}"]`);
    if (postCard) {
      const replySection = postCard.querySelector(".reply-section");
      const toggleBtn = postCard.querySelector(".reply-toggle-btn");
      if (replySection && toggleBtn) {
        const count = replySection.querySelectorAll(".reply-card").length;
        toggleBtn.innerHTML = `<i class="bx bx-reply"></i> ${count} ${count === 1 ? "Reply" : "Replies"}`;
      }
    }

    // Refresh stats & leaderboard
    const [stats, leaderboard] = await Promise.all([
      fetchStats(),
      fetchLeaderboard(),
    ]);
    updateBannerStats(stats);
    renderLeaderboard(leaderboard);

    if (contentInput) setTimeout(() => contentInput.focus(), 50);
  } catch (err) {
    showToast(err.message, "error");
  }
}

/* ================================================================
   IDENTITY CARD
   ================================================================ */
function initIdentityCard() {
  const user = getCurrentUser();
  const preview = document.getElementById("avatarPreview");
  const input = document.getElementById("currentUserName");

  if (user) {
    const name = `${user.firstName || ""} ${user.lastName || ""}`.trim();
    if (input) {
      input.value = name;
      input.readOnly = true;
      input.title = "This is your logged-in name";
    }
    if (preview) {
      preview.textContent = getInitials(name) || "?";
      preview.style.background = getAvatarColor(name);
      preview.style.color = "#fff";
    }
  } else {
    if (input) {
      input.value = "";
      input.placeholder = "Log in to post…";
      input.readOnly = true;
    }
    if (preview) {
      preview.textContent = "?";
      preview.style.background = "#e0d5c9";
    }
  }
}

/* ================================================================
   POST FORM
   ================================================================ */
function initPostForm() {
  const form = document.getElementById("postForm");
  const textarea = document.getElementById("postContent");
  const charCount = document.getElementById("charCount");

  if (textarea && charCount) {
    textarea.addEventListener("input", () => {
      const len = textarea.value.length;
      charCount.textContent = `${len} / 1000`;
      charCount.classList.toggle("near-limit", len > 900);
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!isLoggedIn()) {
        showToast("You must be logged in to post.", "error");
        return;
      }

      const content = textarea ? textarea.value.trim() : "";
      if (!content) {
        showToast("Post content cannot be empty.", "error");
        if (textarea) textarea.focus();
        return;
      }

      try {
        await apiCreatePost(content);

        if (textarea) textarea.value = "";
        if (charCount) charCount.textContent = "0 / 1000";

        const user = getCurrentUser();
        const name = user
          ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
          : "You";
        showToast(`✨ Posted! +10 points for ${name}`, "success");

        await refreshAll();

        const feed = document.getElementById("postsFeed");
        if (feed && feed.firstElementChild) {
          setTimeout(() => {
            feed.firstElementChild.scrollIntoView({
              behavior: "smooth",
              block: "nearest",
            });
          }, 100);
        }
      } catch (err) {
        showToast(err.message || "Failed to post.", "error");
      }
    });
  }
}

/* ================================================================
   CLEAR BUTTON  (admin only)
   ================================================================ */
function initClearBtn() {
  const btn = document.getElementById("clearBtn");
  if (!btn) return;

  if (!isAdmin()) {
    btn.style.display = "none";
    return;
  }

  btn.addEventListener("click", async () => {
    if (
      !confirm(
        "Delete ALL posts and reset all scores? This cannot be undone."
      )
    )
      return;

    try {
      await apiClearAll();
      await refreshAll();
      showToast("All posts deleted and scores reset.", "success");
    } catch (err) {
      showToast(err.message, "error");
    }
  });
}

/* ================================================================
   ADMIN BANNER
   ================================================================ */
function initAdminBanner() {
  const banner = document.getElementById("adminBanner");
  if (banner) banner.style.display = isAdmin() ? "flex" : "none";
}

/* ================================================================
   TOAST NOTIFICATIONS
   ================================================================ */
function showToast(message, type = "success") {
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  const icon = type === "success" ? "bx-check-circle" : "bx-error-circle";
  toast.innerHTML = `<i class="bx ${icon}"></i> ${message}`;

  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add("show"));
  });

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 350);
  }, 3500);
}

/* ================================================================
   PROFILE DROPDOWN
   ================================================================ */
function initProfileSection() {
  const profileSection = document.getElementById("profileSection");
  if (!profileSection) return;

  const user = getCurrentUser();

  if (user) {
    profileSection.innerHTML = `
      <div class="user-info">
        <img src="../photos/profil.jpg" alt="Profile" />
        <div class="user-name-display">
          <span class="greeting">Logged in as</span>
          <span class="full-name">${user.firstName} ${user.lastName}</span>
          <span class="role-badge">${user.userRole || "member"}</span>
        </div>
        <i class="bx bx-caret-down arrow-icon"></i>
        <div class="dropdown-menu">
          <ul>
            <li><a href="profil.html"><i class="bx bx-user"></i> My Profile</a></li>
            <li><a href="community.html"><i class="bx bx-user-voice"></i> Community</a></li>
            <li><a href="about.html"><i class="bx bx-info-circle"></i> About</a></li>
            <li><a href="#" id="logoutBtn" class="logout-btn"><i class="bx bx-log-out"></i> Log Out</a></li>
          </ul>
        </div>
      </div>
    `;
    document.getElementById("logoutBtn").addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("isLoggedIn");
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("isLoggedIn");
      window.location.reload();
    });
  } else {
    profileSection.innerHTML = `
      <img src="../photos/profil.jpg" alt="Profile" />
      <h1>Profil</h1>
      <i class="bx bx-caret-down arrow-icon"></i>
      <div class="dropdown-menu">
        <ul>
          <li><a href="login.html"><i class="bx bx-log-in"></i> Log in</a></li>
          <li><a href="register.html"><i class="bx bx-user-plus"></i> Sign Up</a></li>
          <li><a href="community.html"><i class="bx bx-user-voice"></i> Community</a></li>
          <li><a href="about.html"><i class="bx bx-info-circle"></i> About</a></li>
        </ul>
      </div>
    `;
  }
}

/* ================================================================
   SCROLL TO TOP
   ================================================================ */
function initScrollToTop() {
  const btn = document.getElementById("scrollTop");
  if (!btn) return;
  window.addEventListener("scroll", () => {
    btn.classList.toggle("active", window.pageYOffset > 300);
  });
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ================================================================
   HEADER SCROLL SHADOW
   ================================================================ */
function initHeaderShadow() {
  const header = document.querySelector(".men_head");
  if (!header) return;
  window.addEventListener("scroll", () => {
    header.style.boxShadow =
      window.pageYOffset <= 0
        ? "0 2px 5px rgba(0,0,0,0.1)"
        : "0 4px 12px rgba(0,0,0,0.15)";
  });
}

/* ================================================================
   INIT
   ================================================================ */
document.addEventListener("DOMContentLoaded", async () => {
  initProfileSection();
  initIdentityCard();
  initPostForm();
  initClearBtn();
  initAdminBanner();
  initScrollToTop();
  initHeaderShadow();

  await refreshAll();

  console.log(
    "%cBOOK-ORA Community 💬",
    "color: #4e0d0d; font-size: 20px; font-weight: bold;"
  );
  console.log(
    `%cisAdmin = ${isAdmin()} | user = ${JSON.stringify(getCurrentUser()?.firstName)}`,
    "color: #f39c12; font-size: 13px;"
  );
});