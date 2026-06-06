// Admin — AddBook.js

const FORM_FIELDS = ["title", "author", "year", "pages"];

$("addBookBtn").addEventListener("click", async () => {
  const title = $("title").value.trim();
  const author = $("author").value.trim();
  const category = $("category").value;
  const year = $("year").value;
  const pages = $("pages").value;
  const msgEl = $("addMsg");

  if (!title || !author || !category) {
    msgEl.textContent = "⚠️ Title, Author and Category are required.";
    msgEl.className = "form-msg error";
    return;
  }

  try {
    // Create the book — starts as "pending", awaiting admin approval
    await api("/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        author,
        category,
        ...(+year && { year: +year }),
        ...(+pages && { pages: +pages }),
      }),
    });

    msgEl.textContent = `✅ "${title}" submitted and pending approval.`;
    msgEl.className = "form-msg success";

    FORM_FIELDS.forEach((id) => ($(id).value = ""));
    $("category").value = "";
    refreshStats();
  } catch (err) {
    msgEl.textContent = `❌ ${err.message || "Failed."}`;
    msgEl.className = "form-msg error";
  }
});

$("clearForm").addEventListener("click", () => {
  FORM_FIELDS.forEach((id) => ($(id).value = ""));
  $("category").value = "";
  $("addMsg").textContent = "";
  $("addMsg").className = "form-msg";
});
