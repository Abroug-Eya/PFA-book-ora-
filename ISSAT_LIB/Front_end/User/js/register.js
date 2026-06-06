const API_BASE = "http://localhost:3000";

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("registerForm");

  const userRoleSelect = document.getElementById("userRole");

  const departmentGroup = document.getElementById("departmentGroup");
  const departmentSelect = document.getElementById("department");

  const levelGroup = document.getElementById("levelGroup");
  const levelSelect = document.getElementById("level");

  const specializationGroup = document.getElementById("specializationGroup");
  const specializationInput = document.getElementById("specialization");

  const passwordInput = document.getElementById("password");
  const confirmPasswordInput = document.getElementById("confirmPassword");

  // =========================
  // ROLE CHANGE LOGIC
  // =========================
  userRoleSelect.addEventListener("change", function () {
    const role = this.value;

    // reset all
    levelGroup.style.display = "none";
    specializationGroup.style.display = "none";

    levelSelect.required = false;
    specializationInput.required = false;

    // department ALWAYS required
    departmentGroup.style.display = "block";
    departmentSelect.required = true;

    if (role === "student") {
      levelGroup.style.display = "block";
      levelSelect.required = true;
    }

    if (role === "professor") {
      specializationGroup.style.display = "block";
      specializationInput.required = true;
    }
  });

  // =========================
  // PASSWORD TOGGLE
  // =========================
  document.querySelectorAll(".toggle-pass").forEach((btn) => {
    btn.addEventListener("click", function () {
      const input = document.getElementById(this.dataset.target);

      input.type = input.type === "password" ? "text" : "password";
      this.textContent = input.type === "password" ? "👁️" : "🙈";
    });
  });

  // =========================
  // SUBMIT FORM
  // =========================
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const email = document.getElementById("email").value.trim();
    const userRole = userRoleSelect.value;
    const department = departmentSelect.value;
    const level = levelSelect.value;
    const specialization = specializationInput.value;
    const phone = document.getElementById("phone").value;
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    // =========================
    // FRONTEND VALIDATION
    // =========================
    if (!firstName || !lastName || !email || !password || !userRole || !department) {
      alert("❌ Please fill all required fields");
      return;
    }

    if (password !== confirmPassword) {
      alert("❌ Passwords do not match");
      return;
    }

    if (password.length < 8) {
      alert("❌ Password must be at least 8 characters");
      return;
    }

    if (
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      alert("❌ Password must contain uppercase, lowercase and numbers");
      return;
    }

    if (userRole === "student" && !level) {
      alert("❌ Student level is required");
      return;
    }

    if (userRole === "professor" && !specialization) {
      alert("❌ Specialization is required");
      return;
    }

    // =========================
    // PAYLOAD (MATCH BACKEND)
    // =========================
    const formData = {
      firstName,
      lastName,
      email,
      userRole,
      department,
      level: userRole === "student" ? level : "",
      specialization: userRole === "professor" ? specialization : "",
      phone,
      password,
    };

    // =========================
    // API CALL
    // =========================
    try {
      const response = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        alert("✅ Registration successful!");
        window.location.href = "login.html";
      } else {
        alert("❌ " + data.message);
      }
    } catch (err) {
      console.error(err);
      alert("❌ Server error. Try again later.");
    }
  });
});