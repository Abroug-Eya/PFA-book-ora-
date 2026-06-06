const API_BASE = "http://localhost:3000";

document
  .getElementById("loginForm")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const rememberMe = document.getElementById("remember_me").checked;

    document.getElementById("usernameError").style.display = "none";
    document.getElementById("passwordError").style.display = "none";
    document.getElementById("errorAlert").style.display = "none";

    let isValid = true;
    if (!username) {
      document.getElementById("usernameError").style.display = "block";
      isValid = false;
    }
    if (!password) {
      document.getElementById("passwordError").style.display = "block";
      isValid = false;
    }
    if (!isValid) return;

    const submitBtn = document.getElementById("submitBtn");
    const btnText = submitBtn.querySelector(".btn-text");
    const btnLoading = submitBtn.querySelector(".btn-loading");
    btnText.style.display = "none";
    btnLoading.style.display = "inline-flex";
    submitBtn.disabled = true;

    try {
      const response = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();

      if (data.success) {
        document.getElementById("welcomeAlert").style.display = "block";
        document.getElementById("errorAlert").style.display = "none";

        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem("user", JSON.stringify(data.user));
        storage.setItem("isLoggedIn", "true");

        setTimeout(() => {
          // Go back to the page the user was trying to reach, or home by default
          var intended = sessionStorage.getItem("redirectAfterLogin");
          sessionStorage.removeItem("redirectAfterLogin");
          window.location.href = intended || "home.html";
        }, 1000);
      } else {
        document.getElementById("errorAlert").style.display = "block";
        document.getElementById("errorAlert").textContent =
          "❌ " + (data.message || "Invalid email or password");
        document.getElementById("welcomeAlert").style.display = "none";
      }
    } catch (error) {
      let errorMessage = "❌ Cannot connect to server. ";
      if (error.message.includes("Failed to fetch")) {
        errorMessage += `Make sure the server is running on ${API_BASE}`;
      } else {
        errorMessage += error.message;
      }
      document.getElementById("errorAlert").style.display = "block";
      document.getElementById("errorAlert").textContent = errorMessage;
    } finally {
      btnText.style.display = "inline";
      btnLoading.style.display = "none";
      submitBtn.disabled = false;
    }
  });

document
  .getElementById("togglePassword")
  .addEventListener("click", function () {
    const passwordInput = document.getElementById("password");
    const showText = this.querySelector(".show-text");
    const hideText = this.querySelector(".hide-text");
    if (passwordInput.type === "password") {
      passwordInput.type = "text";
      showText.style.display = "none";
      hideText.style.display = "inline";
    } else {
      passwordInput.type = "password";
      showText.style.display = "inline";
      hideText.style.display = "none";
    }
  });

window.addEventListener("load", function () {
  const user =
    JSON.parse(localStorage.getItem("user") || "null") ||
    JSON.parse(sessionStorage.getItem("user") || "null");
  const isLoggedIn =
    localStorage.getItem("isLoggedIn") === "true" ||
    sessionStorage.getItem("isLoggedIn") === "true";

  if (isLoggedIn && user) {
    window.location.href = "home.html";
    return;
  }

  fetch(`${API_BASE}/api/test`)
    .then((response) => response.json())
    .then((data) => console.log("✅ Server is running:", data))
    .catch((error) => console.error("❌ Server not reachable:", error));
});
