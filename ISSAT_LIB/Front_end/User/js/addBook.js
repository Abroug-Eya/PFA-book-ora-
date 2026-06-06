// ── addBook.js ───────────────────────────────────

function initAddBookModal() {
  const modalOverlay = document.getElementById("modalOverlay");
  const formMsg = document.getElementById("formMsg");
  const submitBook = document.getElementById("submitBook");
  const coverUploadArea = document.getElementById("coverUploadArea");
  const coverPlaceholder = document.getElementById("coverPreview");
  const coverImgPreview = document.getElementById("coverImgPreview");
  const bookCoverInput = document.getElementById("bookCover");
  const removeCoverBtn = document.getElementById("removeCover");
  const openFormBtn = document.getElementById("openFormBtn");
  const modalClose = document.getElementById("modalClose");

  if (!openFormBtn || !modalOverlay) return;

  let selectedCoverBase64 = null;

  function openModal() {
    modalOverlay.classList.add("open");
    if (formMsg) {
      formMsg.textContent = "";
      formMsg.className = "";
    }
  }
  function closeModal() {
    modalOverlay.classList.remove("open");
  }

  openFormBtn.addEventListener("click", openModal);
  modalClose?.addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  function loadCoverFile(file) {
    if (!file?.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = ({ target }) => {
      selectedCoverBase64 = target.result;
      coverImgPreview.src = selectedCoverBase64;
      coverImgPreview.style.display = "block";
      coverPlaceholder.style.display = "none";
      removeCoverBtn.style.display = "inline-flex";
      coverUploadArea.classList.add("has-image");
    };
    reader.readAsDataURL(file);
  }

  function resetCover() {
    selectedCoverBase64 = null;
    bookCoverInput.value = "";
    coverImgPreview.src = "";
    coverImgPreview.style.display = "none";
    coverPlaceholder.style.display = "flex";
    removeCoverBtn.style.display = "none";
    coverUploadArea.classList.remove("has-image");
  }

  coverUploadArea?.addEventListener("click", (e) => {
    if (!removeCoverBtn.contains(e.target)) bookCoverInput.click();
  });
  coverUploadArea?.addEventListener("dragover", (e) => {
    e.preventDefault();
    coverUploadArea.classList.add("drag-over");
  });
  coverUploadArea?.addEventListener("dragleave", () =>
    coverUploadArea.classList.remove("drag-over"),
  );
  coverUploadArea?.addEventListener("drop", (e) => {
    e.preventDefault();
    coverUploadArea.classList.remove("drag-over");
    loadCoverFile(e.dataTransfer.files[0]);
  });
  bookCoverInput?.addEventListener("change", () =>
    loadCoverFile(bookCoverInput.files[0]),
  );
  removeCoverBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    resetCover();
  });

  submitBook?.addEventListener("click", async () => {
    const title = document.getElementById("bookTitle").value.trim();
    const author = document.getElementById("bookAuthor").value.trim();
    const category = document.getElementById("bookCategory").value;
    const year = document.getElementById("bookYear").value;
    const pages = document.getElementById("bookPages").value;
    const description = document.getElementById("bookDescription").value.trim();

    const coverFile = document.getElementById("bookCover").files[0];
    const pdfFile = document.getElementById("bookPdf").files[0];

    if (!title || !author || !category) {
      formMsg.className = "error";
      formMsg.textContent = "⚠️ Title, Author and Category are required.";
      return;
    }

    if (!pdfFile) {
      formMsg.className = "error";
      formMsg.textContent = "⚠️ PDF file is required.";
      return;
    }

    submitBook.disabled = true;
    submitBook.innerHTML =
      '<i class="bx bx-loader-alt bx-spin"></i> Submitting...';

    try {
      const formData = new FormData();

      formData.append("title", title);
      formData.append("author", author);
      formData.append("category", category);

      if (year) formData.append("year", year);
      if (pages) formData.append("pages", pages);
      if (description) formData.append("description", description);

      // Attach the logged-in user's email so the book is linked to their account
      const currentUser = JSON.parse(
        localStorage.getItem("user") || sessionStorage.getItem("user") || "{}"
      );
      if (currentUser?.email) {
        formData.append("uploadedBy", currentUser.email);
      }

      if (coverFile) formData.append("cover", coverFile);
      formData.append("pdf", pdfFile);

      const res = await fetch(`${API_BASE}/books`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload failed");

      formMsg.className = "success";
      formMsg.textContent = `⏳ "${data.book.title}" submitted for approval!`;

      // reset
      ["bookTitle", "bookAuthor", "bookYear", "bookPages", "bookDescription"].forEach(
        (id) => (document.getElementById(id).value = "")
      );
      document.getElementById("bookCategory").value = "";
      resetCover();
      document.getElementById("bookPdf").value = "";

      setTimeout(closeModal, 2500);
    } catch (err) {
      formMsg.className = "error";
      formMsg.textContent = "❌ Upload failed.";
    } finally {
      submitBook.disabled = false;
      submitBook.innerHTML = '<i class="bx bx-check"></i> Add Book';
    }
  });
}
