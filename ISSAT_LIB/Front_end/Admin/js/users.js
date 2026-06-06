// ═════════════════════════════════════════════════════════════════════════════
// ║  Admin User Management — JavaScript                                       ║
// ═════════════════════════════════════════════════════════════════════════════

// Use a relative API base so it works on any port (3000, 5000, 5500, etc.)
// Falls back to absolute localhost:3000 only if needed
const API_BASE = (() => {
  // If served by Express (same origin), use relative path
  if (location.protocol !== 'file:') {
    return `${location.protocol}//${location.hostname}:3000/api`;
  }
  return 'http://localhost:3000/api';
})();

// ── State ────────────────────────────────────────────────────────────────────
let allUsers = [];
let currentFilter = 'all';

// ── Wait for DOM before touching any elements ────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // ── Sidebar toggle ─────────────────────────────────────────────────────────
  const aside = document.getElementById('aside');
  const main  = document.getElementById('main');
  const toggleBtn = document.getElementById('toggleBtn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      aside.classList.toggle('collapsed');
      main.classList.toggle('expanded');
    });
  }

  // ── Bell dropdown ──────────────────────────────────────────────────────────
  const bellBtn       = document.getElementById('bellBtn');
  const notifDropdown = document.getElementById('notifDropdown');
  if (bellBtn && notifDropdown) {
    bellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDropdown.classList.toggle('open');
    });
    document.addEventListener('click', () => notifDropdown.classList.remove('open'));
  }

  // ── Search box ─────────────────────────────────────────────────────────────
  const searchBox = document.getElementById('userSearch');
  const PLACEHOLDER = 'Search users by name, email, department…';
  if (searchBox) {
    searchBox.addEventListener('input', () => {
      const term = searchBox.textContent.replace(PLACEHOLDER, '').trim();
      renderUsers(term);
    });
    searchBox.addEventListener('focus', function () {
      if (this.textContent.trim() === PLACEHOLDER) this.textContent = '';
    });
    searchBox.addEventListener('blur', function () {
      if (this.textContent.trim() === '') this.textContent = PLACEHOLDER;
    });
  }

  // ── Edit role change ───────────────────────────────────────────────────────
  const editRoleEl = document.getElementById('editRole');
  if (editRoleEl) {
    editRoleEl.addEventListener('change', toggleRoleFields);
  }

  // ── Close modals on overlay click ──────────────────────────────────────────
  const editModal   = document.getElementById('editModal');
  const deleteModal = document.getElementById('deleteModal');
  if (editModal)   editModal.addEventListener('click',   (e) => { if (e.target === editModal)   closeEditModal();   });
  if (deleteModal) deleteModal.addEventListener('click', (e) => { if (e.target === deleteModal) closeDeleteModal(); });

  // ── Boot ───────────────────────────────────────────────────────────────────
  fetchUsers();
});

// ── Fetch Users ───────────────────────────────────────────────────────────────
async function fetchUsers() {
  const tbody = document.getElementById('usersBody');
  if (tbody) tbody.innerHTML = `<tr><td colspan="8" class="tbl-msg">Loading users…</td></tr>`;

  try {
    const res = await fetch(`${API_BASE}/users`, {
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || `Server returned ${res.status}`);
    }

    const data = await res.json();
    // API returns either a raw array OR { users: [...] }
    allUsers = Array.isArray(data) ? data : (data.users || []);

    renderUsers();
    updateStats();
  } catch (err) {
    console.error('[Users] fetchUsers failed:', err);
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="tbl-msg" style="color: var(--danger, #ef4444);">
            ⚠️ Could not load users — ${err.message}
            <br><small style="opacity:.7">Check that the server is running on port 3000 and the /api/users route is accessible.</small>
          </td>
        </tr>`;
    }
  }
}

// ── Update Stats ──────────────────────────────────────────────────────────────
function updateStats() {
  const total      = allUsers.length;
  const students   = allUsers.filter(u => u.userRole === 'student').length;
  const professors = allUsers.filter(u => u.userRole === 'professor').length;

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('totalUsersStat', total);
  set('studentsStat',   students);
  set('professorsStat', professors);
}

// ── Render Users Table ────────────────────────────────────────────────────────
function renderUsers(searchTerm = '') {
  const tbody = document.getElementById('usersBody');
  if (!tbody) return;

  let filtered = [...allUsers];

  if (currentFilter !== 'all') {
    filtered = filtered.filter(u => u.userRole === currentFilter);
  }

  if (searchTerm.trim()) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter(u =>
      (`${u.firstName || ''} ${u.lastName || ''}`).toLowerCase().includes(term) ||
      (u.email || '').toLowerCase().includes(term) ||
      (u.department || '').toLowerCase().includes(term)
    );
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="tbl-msg">No users found</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(user => {
    const fullName  = `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown';
    const initials  = `${user.firstName?.[0] || 'U'}${user.lastName?.[0] || ''}`;
    const joined    = user.createdAt
      ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : '—';
    const roleBadge = user.userRole === 'student'
      ? `<span class="badge" style="background:var(--info-soft,#e0f2fe);color:var(--info,#0284c7);">Student</span>`
      : `<span class="badge" style="background:var(--success-soft,#dcfce7);color:var(--success,#16a34a);">Professor</span>`;
    const extraInfo = user.userRole === 'student' ? (user.level || '—') : (user.specialization || '—');

    return `
      <tr data-id="${user._id}">
        <td>
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:32px;height:32px;border-radius:8px;background:var(--accent-soft,#ede9fe);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;color:var(--accent-dark,#5b21b6);flex-shrink:0;">
              ${initials}
            </div>
            <span style="font-weight:600;color:var(--text-primary);">${escHtml(fullName)}</span>
          </div>
        </td>
        <td style="font-family:var(--mono,'JetBrains Mono',monospace);font-size:12.5px;">${escHtml(user.email || '')}</td>
        <td>${roleBadge}</td>
        <td>${escHtml(user.department || '—')}</td>
        <td>${escHtml(extraInfo)}</td>
        <td style="font-size:12px;color:var(--text-muted);">${joined}</td>
        <td style="font-weight:700;">${user.score ?? 0}</td>
        <td style="text-align:center;">
          <div style="display:flex;gap:6px;justify-content:center;">
            <button class="btn-borrow" onclick="openEditModal('${user._id}')" title="Edit user">✏️</button>
            <button class="btn-del"    onclick="openDeleteModal('${user._id}')" title="Delete user">🗑️</button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

// ── XSS helper ────────────────────────────────────────────────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Filter Users (called from HTML onclick) ───────────────────────────────────
function filterUsers(role) {
  currentFilter = role;
  document.querySelectorAll('.borrow-filters .filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === role);
  });
  const searchBox = document.getElementById('userSearch');
  const PLACEHOLDER = 'Search users by name, email, department…';
  const term = searchBox ? searchBox.textContent.replace(PLACEHOLDER, '').trim() : '';
  renderUsers(term);
}

// ── Edit Modal ────────────────────────────────────────────────────────────────
function openEditModal(userId) {
  const user = allUsers.find(u => u._id === userId);
  if (!user) return;

  document.getElementById('editUserId').value        = userId;
  document.getElementById('editFirstName').value     = user.firstName     || '';
  document.getElementById('editLastName').value      = user.lastName      || '';
  document.getElementById('editEmail').value         = user.email         || '';
  document.getElementById('editRole').value          = user.userRole      || 'student';
  document.getElementById('editDepartment').value    = user.department    || '';
  document.getElementById('editLevel').value         = user.level         || '';
  document.getElementById('editSpecialization').value = user.specialization || '';
  document.getElementById('editPhone').value         = user.phone         || '';
  document.getElementById('editScore').value         = user.score         ?? 0;

  toggleRoleFields();
  document.getElementById('editModal').classList.add('open');
}

function closeEditModal() {
  document.getElementById('editModal').classList.remove('open');
}

function toggleRoleFields() {
  const role = document.getElementById('editRole')?.value;
  const lvl  = document.getElementById('editLevelLabel');
  const spec = document.getElementById('editSpecLabel');
  if (lvl)  lvl.style.display  = role === 'student'   ? 'block' : 'none';
  if (spec) spec.style.display = role === 'professor'  ? 'block' : 'none';
}

async function saveUserEdit() {
  const userId = document.getElementById('editUserId').value;

  const payload = {
    firstName:  document.getElementById('editFirstName').value.trim(),
    lastName:   document.getElementById('editLastName').value.trim(),
    email:      document.getElementById('editEmail').value.trim(),
    userRole:   document.getElementById('editRole').value,
    department: document.getElementById('editDepartment').value.trim(),
    phone:      document.getElementById('editPhone').value.trim(),
    score:      parseInt(document.getElementById('editScore').value) || 0,
  };

  if (payload.userRole === 'student') {
    payload.level = document.getElementById('editLevel').value.trim();
  } else {
    payload.specialization = document.getElementById('editSpecialization').value.trim();
  }

  try {
    const res = await fetch(`${API_BASE}/admin/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Update failed');

    showToast('User updated successfully ✓', 'success');
    closeEditModal();
    fetchUsers();
  } catch (err) {
    console.error('[Users] saveUserEdit failed:', err);
    showToast(err.message || 'Update failed', 'error');
  }
}

// ── Delete Modal ──────────────────────────────────────────────────────────────
function openDeleteModal(userId) {
  const user = allUsers.find(u => u._id === userId);
  if (!user) return;
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email;
  document.getElementById('deleteUserName').textContent = fullName;
  document.getElementById('deleteUserId').value = userId;
  document.getElementById('deleteModal').classList.add('open');
}

function closeDeleteModal() {
  document.getElementById('deleteModal').classList.remove('open');
}

async function confirmDeleteUser() {
  const userId = document.getElementById('deleteUserId').value;
  try {
    const res = await fetch(`${API_BASE}/admin/users/${userId}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Delete failed');

    showToast('User deleted successfully ✓', 'success');
    closeDeleteModal();
    fetchUsers();
  } catch (err) {
    console.error('[Users] confirmDeleteUser failed:', err);
    showToast(err.message || 'Delete failed', 'error');
  }
}

// ── Toast ──────────────────────────────────────────────────────────────────────
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  setTimeout(() => toast.classList.remove('show'), 3500);
}