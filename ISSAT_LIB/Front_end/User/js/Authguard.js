(function () {
  "use strict";

  // ── 1. Check login state from either storage ──────────────────────────────
  var isLoggedIn =
    localStorage.getItem("isLoggedIn") === "true" ||
    sessionStorage.getItem("isLoggedIn") === "true";

  // ── 2. If not logged in, redirect to login immediately ───────────────────
  if (!isLoggedIn) {
    // Save the page they were trying to reach so we can redirect back after login
    var intended = window.location.href;
    sessionStorage.setItem("redirectAfterLogin", intended);
    window.location.replace("login.html");
  }
})();
