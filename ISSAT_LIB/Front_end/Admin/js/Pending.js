async function loadPending() {
  const tbody = $("pendingBody");
  tbody.innerHTML = `<tr><td colspan="6" class="tbl-msg">Loading...</td></tr>`;
  try {
    const books = await api("/admin/pending");
    tbody.innerHTML = books.length
      ? books
          .map(
            (b) => `
          <tr id="pr-${b._id}">
            <td>${esc(b.title)}</td>
            <td>${esc(b.author)}</td>
            <td>${esc(b.category)}</td>
            <td>${b.year || "—"}</td>
            <td><small>${new Date(b.addedAt).toLocaleString()}</small></td>
            <td>
              <button class="btn-approve-sm" onclick="handleApprove('${b._id}')">✔ Approve</button>
              <button class="btn-reject-sm"  onclick="handleReject('${b._id}','${esc(b.title).replace(/'/g, "\\'")}')">✘ Reject</button>
            </td>
          </tr>`,
          )
          .join("")
      : `<tr><td colspan="6" class="tbl-msg">No pending requests.</td></tr>`;
  } catch {
    tbody.innerHTML = `<tr><td colspan="6" class="tbl-msg" style="color:var(--danger)">❌ Server not reachable.</td></tr>`;
  }
}

async function handleApprove(id) {
  await api(`/admin/approve/${id}`, { method: "POST" });
  $(`pr-${id}`)?.remove();
  checkPendingEmpty();
  refreshStats();
}

async function handleReject(id, title) {
  if (!confirm(`Reject "${title}"?`)) return;
  await api(`/admin/reject/${id}`, { method: "POST" });
  $(`pr-${id}`)?.remove();
  checkPendingEmpty();
  refreshStats();
}

function checkPendingEmpty() {
  const tbody = $("pendingBody");
  if (!tbody.querySelector("tr[id]"))
    tbody.innerHTML = `<tr><td colspan="6" class="tbl-msg">No pending requests.</td></tr>`;
}

loadPending();
