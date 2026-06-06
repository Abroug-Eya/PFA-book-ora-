const API_BASE = "http://localhost:3000";

document.addEventListener("DOMContentLoaded", function () {
  // Toggle password visibility
  document.querySelectorAll(".toggle-pass").forEach((button) => {
    button.addEventListener("click", function () {
      const input = document.getElementById(this.dataset.target);
      if (input.type === "password") {
        input.type = "text";
        this.textContent = "🙈";
      } else {
        input.type = "password";
        this.textContent = "👁️";
      }
    });
  });

  // Password strength indicator
  const passwordInput = document.getElementById("password");
  const strengthBar = document.getElementById("strengthBar");
  passwordInput.addEventListener("input", function () {
    const password = this.value;
    let strength = 0;
    if (password.length === 0) {
      strengthBar.style.width = "0%";
      strengthBar.classList.add("weak");
      return;
    }
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[\W_]/.test(password)) strength++;

    strengthBar.classList.remove("weak", "medium", "strong");
    if (strength <= 2) {
      strengthBar.style.width = "33%";
      strengthBar.classList.add("weak");
    } else if (strength <= 4) {
      strengthBar.style.width = "66%";
      strengthBar.classList.add("medium");
    } else {
      strengthBar.style.width = "100%";
      strengthBar.classList.add("strong");
    }
  });

  // Form submission
  const registerForm = document.getElementById("registerForm");
  registerForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
      alert("❌ Passwords do not match!");
      return;
    }
    if (password.length < 8) {
      alert("❌ Password must be at least 8 characters long!");
      return;
    }
    if (
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      alert("❌ Password must contain uppercase, lowercase, and numbers!");
      return;
    }

    const formData = {
      firstName: document.getElementById("firstName").value.trim(),
      lastName: document.getElementById("lastName").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      password: password,
    };

    if (!formData.firstName || !formData.lastName || !formData.email) {
      alert("❌ Please fill in all required fields!");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        alert("✅ Registration successful!");
        window.location.href = "login.html";
      } else {
        alert("❌ Error: " + data.message);
      }
    } catch (error) {
      alert("❌ Error connecting to server");
      console.error(error);
    }
  });
});
