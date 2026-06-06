// Gestion complete de la page profil IssatBiblio — Backend Integrated
(function () {
  "use strict";

  const API_BASE = "http://localhost:3000";
  var storageKey = "user";
  var user = readCurrentUser();
  var originalUser = user ? clone(user) : null;

  if (!user || !user.email) {
    window.location.href = "login.html";
    return;
  }

  // Keep local stats/favorites in localStorage (not in DB schema)
  var initialFavoriteCount = document.querySelectorAll(
    "#favoritesList .favorite-item",
  ).length;
  var defaults = {
    stats: {
      livresLus: 12,
      devoirsVus: 7,
      favoris: initialFavoriteCount,
    },
  };

  // Merge local stats with user object
  user.stats = Object.assign({}, defaults.stats, user.stats || {});
  persistUser();

  var tabButtons = Array.prototype.slice.call(
    document.querySelectorAll(".tab-button"),
  );
  var tabPanels = Array.prototype.slice.call(
    document.querySelectorAll(".tab-panel"),
  );
  var profileForm = document.getElementById("profileForm");
  var securityForm = document.getElementById("securityForm");
  var favoritesList = document.getElementById("favoritesList");
  var uploadedBooksList = document.getElementById("livres-uploades");
  var emptyUploadsMessage = document.getElementById("emptyUploadsMessage");
  var infoMessage = document.getElementById("infoMessage");
  var securityMessage = document.getElementById("securityMessage");

  // Initialize page
  fillEntirePage();
  renderUploadedBooks(); // shows loading state immediately
  bindEvents();
  syncProfileFromBackend(); // Fetch latest profile from server on load

  function readCurrentUser() {
    var rawUser =
      localStorage.getItem(storageKey) || sessionStorage.getItem(storageKey);
    if (!rawUser) return null;
    try {
      return JSON.parse(rawUser);
    } catch (error) {
      localStorage.removeItem(storageKey);
      sessionStorage.removeItem(storageKey);
      return null;
    }
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function persistUser() {
    localStorage.setItem(storageKey, JSON.stringify(user));
  }

  // ── Backend Sync ───────────────────────────────────────────────────────────

  async function syncProfileFromBackend() {
    try {
      const response = await fetch(
        `${API_BASE}/api/profile/${encodeURIComponent(user.email)}`
      );
      const data = await response.json();

      if (data.success) {
        var updated = {
          firstName: data.user.firstName,
          lastName: data.user.lastName,
          email: data.user.email,
          telephone: data.user.phone || "",
          filiere: mapDepartmentToFiliere(data.user.department),
          niveau: mapLevelToNiveau(data.user.level),
          dateInscription: new Date(data.user.createdAt).toLocaleDateString("fr-FR"),
          userRole: data.user.userRole,
          department: data.user.department,
          level: data.user.level,
          specialization: data.user.specialization,
          stats: user.stats,
        };

        user = updated;
        originalUser = clone(updated);
        persistUser();
        fillEntirePage();
      }
    } catch (error) {
      console.warn("Could not sync with backend, using local data:", error);
    }
  }

  function mapDepartmentToFiliere(dept) {
    const map = {
      "computer-science": "Informatique",
      "electrical": "Reseaux et Telecom",
      "telecommunications": "Reseaux et Telecom",
      "mechanical": "Genie Logiciel",
      "civil": "Intelligence Artificielle",
      "industrial": "Systemes Embarques",
      "administration": "Informatique",
      "other": "Informatique",
    };
    return map[dept] || "Informatique";
  }

  function mapFiliereToDepartment(filiere) {
    const map = {
      "Informatique": "computer-science",
      "Reseaux et Telecom": "telecommunications",
      "Genie Logiciel": "mechanical",
      "Intelligence Artificielle": "civil",
      "Systemes Embarques": "industrial",
    };
    return map[filiere] || "other";
  }

  function mapLevelToNiveau(level) {
    const map = {
      "1st-year": "L1",
      "2nd-year": "L2",
      "3rd-year": "L3",
      "master": "M1",
      "phd": "M2",
    };
    return map[level] || "L2";
  }

  function mapNiveauToLevel(niveau) {
    const map = {
      "L1": "1st-year",
      "L2": "2nd-year",
      "L3": "3rd-year",
      "M1": "master",
      "M2": "phd",
    };
    return map[niveau] || "2nd-year";
  }

  // ── Event Bindings ─────────────────────────────────────────────────────────

  function bindEvents() {
    tabButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var tab = button.getAttribute("data-tab");
        activateTab(tab);
        // Refresh the uploads list each time the user opens the history tab
        if (tab === "historique") renderUploadedBooks();
      });
    });

    profileForm.addEventListener("submit", handleProfileSave);
    document
      .getElementById("cancelButton")
      .addEventListener("click", resetProfileForm);
    document.getElementById("logoutButton").addEventListener("click", logout);
    document
      .getElementById("deleteAccountButton")
      .addEventListener("click", deleteAccount);
    securityForm.addEventListener("submit", handlePasswordUpdate);

    favoritesList.addEventListener("click", function (event) {
      if (!event.target.classList.contains("remove-favorite")) return;
      var item = event.target.closest(".favorite-item");
      if (item) {
        item.remove();
        user.stats.favoris = Math.max(
          0,
          favoritesList.querySelectorAll(".favorite-item").length,
        );
        persistUser();
      }
    });
  }

  // ── UI Rendering ───────────────────────────────────────────────────────────

  function fillEntirePage() {
    var fullName = user.firstName + " " + user.lastName;
    var initials =
      (user.firstName || "I").charAt(0) + (user.lastName || "B").charAt(0);

    document.getElementById("avatarInitials").textContent =
      initials.toUpperCase();
    document.getElementById("sidebarFullName").textContent = fullName;
    document.getElementById("sidebarEmail").textContent = user.email;
    document.getElementById("sidebarProgram").textContent =
      user.filiere + " - " + user.niveau;

    document.getElementById("prenom").value = user.firstName;
    document.getElementById("nom").value = user.lastName;
    document.getElementById("email").value = user.email;
    document.getElementById("telephone").value = user.telephone;
    document.getElementById("filiere").value = user.filiere;
    document.getElementById("niveau").value = user.niveau;
    document.getElementById("dateInscription").value = user.dateInscription || "";
    document.getElementById("derniereConnexion").value = "Aujourd'hui";
  }

  // ── Uploaded Books (fetched from API) ──────────────────────────────────────

  async function renderUploadedBooks() {
    uploadedBooksList.innerHTML = "";
    emptyUploadsMessage.classList.add("hidden");

    // Show a loading skeleton while fetching
    var loadingItem = document.createElement("li");
    loadingItem.className = "resource-item resource-loading";
    loadingItem.innerHTML = '<span class="loading-text">Chargement de vos livres...</span>';
    uploadedBooksList.appendChild(loadingItem);

    var books = [];
    try {
      const res = await fetch(
        `${API_BASE}/books/my/${encodeURIComponent(user.email)}`
      );
      if (!res.ok) throw new Error("Server error");
      books = await res.json();
    } catch (err) {
      console.warn("Could not fetch uploaded books:", err);
    }

    uploadedBooksList.innerHTML = "";

    if (books.length === 0) {
      emptyUploadsMessage.classList.remove("hidden");
      return;
    }

    books.forEach(function (book) {
      var item = document.createElement("li");
      item.className = "resource-item";
      item.setAttribute("data-id", book._id);

      // Status badge config
      var statusMap = {
        pending:  { label: "En attente",  cls: "badge-pending"  },
        approved: { label: "Approuve",    cls: "badge-approved" },
        rejected: { label: "Refuse",      cls: "badge-rejected" },
      };
      var statusInfo = statusMap[book.status] || statusMap.pending;

      // Cover thumbnail or placeholder letter
      var coverHtml = book.coverImage
        ? '<img class="book-thumb" src="' + escapeHtml(API_BASE + book.coverImage) +
          '" alt="Couverture" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
          '<span class="resource-icon blue" style="display:none">' +
            escapeHtml((book.title || "L").charAt(0).toUpperCase()) +
          '</span>'
        : '<span class="resource-icon blue">' +
            escapeHtml((book.title || "L").charAt(0).toUpperCase()) +
          '</span>';

      // Metadata line
      var meta = [];
      if (book.author)   meta.push(escapeHtml(book.author));
      if (book.category) meta.push(escapeHtml(book.category));
      if (book.year)     meta.push(escapeHtml(String(book.year)));
      if (book.pages)    meta.push(escapeHtml(book.pages + " pages"));
      var metaHtml = meta.length ? '<p class="book-meta">' + meta.join(" · ") + "</p>" : "";

      // Date
      var dateStr = book.addedAt
        ? new Date(book.addedAt).toLocaleDateString("fr-FR", {
            day: "2-digit", month: "long", year: "numeric",
          })
        : "";

      // PDF view button (only if file exists)
      var viewBtn = book.pdfFile
        ? '<a class="btn btn-outline btn-sm" href="' +
            escapeHtml(API_BASE + book.pdfFile) +
            '" target="_blank" rel="noopener" title="Lire le PDF">' +
            '<i class="bx bx-file-blank"></i> Lire</a>'
        : "";

      item.innerHTML =
        '<div class="resource-main">' +
          coverHtml +
          '<div class="resource-info">' +
            '<div class="resource-title-row">' +
              '<h3>' + escapeHtml(book.title) + '</h3>' +
              '<span class="status-badge ' + statusInfo.cls + '">' + statusInfo.label + '</span>' +
            '</div>' +
            metaHtml +
            (book.description
              ? '<p class="book-desc">' + escapeHtml(book.description.substring(0, 120)) +
                  (book.description.length > 120 ? "…" : "") + "</p>"
              : "") +
            (dateStr ? '<p class="book-upload-date">Uploade le ' + dateStr + "</p>" : "") +
          "</div>" +
        "</div>" +
        '<div class="resource-actions">' +
          viewBtn +
        "</div>";

      uploadedBooksList.appendChild(item);
    });
  }

  function activateTab(tabName) {
    tabButtons.forEach(function (button) {
      button.classList.toggle(
        "active",
        button.getAttribute("data-tab") === tabName,
      );
    });
    tabPanels.forEach(function (panel) {
      panel.classList.toggle("active", panel.id === "tab-" + tabName);
    });
  }

  // ── Profile Save (Backend + Local) ─────────────────────────────────────────

  async function handleProfileSave(event) {
    event.preventDefault();
    hideMessage(infoMessage);

    var updatedUser = {
      firstName: document.getElementById("prenom").value.trim(),
      lastName: document.getElementById("nom").value.trim(),
      email: document.getElementById("email").value.trim(),
      telephone: document.getElementById("telephone").value.trim(),
      filiere: document.getElementById("filiere").value,
      niveau: document.getElementById("niveau").value,
      dateInscription: user.dateInscription,
      stats: user.stats,
    };

    var hasEmptyField = ["firstName", "lastName", "email", "telephone", "filiere", "niveau"].some(
      function (key) { return !String(updatedUser[key]).trim(); }
    );

    if (hasEmptyField) {
      showMessage(infoMessage, "Tous les champs doivent etre remplis.", "error");
      return;
    }

    var submitBtn = profileForm.querySelector('button[type="submit"]');
    var originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Enregistrement...";

    try {
      const response = await fetch(
        `${API_BASE}/api/profile/${encodeURIComponent(user.email)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName: updatedUser.firstName,
            lastName: updatedUser.lastName,
            email: updatedUser.email,
            phone: updatedUser.telephone,
            department: mapFiliereToDepartment(updatedUser.filiere),
            level: mapNiveauToLevel(updatedUser.niveau),
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        user = {
          firstName: data.user.firstName,
          lastName: data.user.lastName,
          email: data.user.email,
          telephone: data.user.phone || updatedUser.telephone,
          filiere: mapDepartmentToFiliere(data.user.department),
          niveau: mapLevelToNiveau(data.user.level),
          dateInscription: updatedUser.dateInscription,
          userRole: data.user.userRole,
          department: data.user.department,
          level: data.user.level,
          stats: user.stats,
        };
        originalUser = clone(user);
        persistUser();
        fillEntirePage();
        showMessage(infoMessage, "Profil mis a jour avec succes sur le serveur.", "success");
      } else {
        showMessage(infoMessage, data.message || "Erreur lors de la mise a jour.", "error");
      }
    } catch (error) {
      console.error("Profile save error:", error);
      user = updatedUser;
      originalUser = clone(updatedUser);
      persistUser();
      fillEntirePage();
      showMessage(
        infoMessage,
        "Serveur indisponible. Modifications sauvegardees localement uniquement.",
        "warning",
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }

  function resetProfileForm() {
    user = clone(originalUser);
    persistUser();
    fillEntirePage();
    hideMessage(infoMessage);
  }

  // ── Password Update (Backend) ──────────────────────────────────────────────

  async function handlePasswordUpdate(event) {
    event.preventDefault();
    hideMessage(securityMessage);

    var currentPassword = document.getElementById("currentPassword").value;
    var newPassword = document.getElementById("newPassword").value;
    var confirmPassword = document.getElementById("confirmPassword").value;

    if (newPassword !== confirmPassword) {
      showMessage(
        securityMessage,
        "Le nouveau mot de passe et sa confirmation ne correspondent pas.",
        "error",
      );
      return;
    }

    if (newPassword.length < 6) {
      showMessage(
        securityMessage,
        "Le nouveau mot de passe doit contenir au moins 6 caracteres.",
        "error",
      );
      return;
    }

    var submitBtn = securityForm.querySelector('button[type="submit"]');
    var originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Mise a jour...";

    try {
      const response = await fetch(
        `${API_BASE}/api/profile/${encodeURIComponent(user.email)}/password`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currentPassword: currentPassword,
            newPassword: newPassword,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        securityForm.reset();
        showMessage(securityMessage, "Mot de passe mis a jour avec succes.", "success");
      } else {
        showMessage(
          securityMessage,
          data.message || "Erreur lors du changement de mot de passe.",
          "error",
        );
      }
    } catch (error) {
      console.error("Password update error:", error);
      showMessage(
        securityMessage,
        "Erreur de connexion au serveur. Veuillez reessayer.",
        "error",
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }

  // ── Account Actions ────────────────────────────────────────────────────────

  function logout() {
    localStorage.removeItem(storageKey);
    sessionStorage.removeItem(storageKey);
    window.location.href = "login.html";
  }

  function deleteAccount() {
    var confirmed = window.confirm(
      "Voulez-vous vraiment supprimer votre compte local ? (Ceci ne supprime pas le compte serveur)",
    );
    if (!confirmed) return;
    localStorage.removeItem(storageKey);
    sessionStorage.removeItem(storageKey);
    window.location.href = "login.html";
  }

  // ── Utilities ──────────────────────────────────────────────────────────────

  function showMessage(element, message, type) {
    element.textContent = message;
    element.className = "alert " + type;
  }

  function hideMessage(element) {
    element.textContent = "";
    element.className = "alert hidden";
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();