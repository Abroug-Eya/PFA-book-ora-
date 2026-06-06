// ── forgot-password.js ────────────────────────────────────────────────────────
const API_BASE = "http://localhost:3000";

// ── Helpers ───────────────────────────────────────────────────────────────────
function showStep(n) {
  document
    .querySelectorAll(".step")
    .forEach((s) => s.classList.remove("active"));
  document.getElementById("step" + n).classList.add("active");

  // Update dots
  [1, 2, 3].forEach((i) => {
    const dot = document.getElementById("dot" + i);
    if (!dot) return;
    dot.classList.remove("active", "done");
    if (i < n) dot.classList.add("done");
    if (i === n) dot.classList.add("active");
  });
}

function setLoading(btn, loading) {
  btn.querySelector(".btn-text").style.display = loading ? "none" : "inline";
  btn.querySelector(".btn-loading").style.display = loading
    ? "inline-flex"
    : "none";
  btn.disabled = loading;
}

function showError(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.style.display = msg ? "block" : "none";
}

// ── State ─────────────────────────────────────────────────────────────────────
let userEmail = "";
let generatedOtp = "";
let countdownTimer = null;

// ── STEP 1 — Send code ────────────────────────────────────────────────────────
document.getElementById("sendCodeBtn").addEventListener("click", async () => {
  const email = document.getElementById("resetEmail").value.trim();
  showError("emailAlert", "");

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("emailAlert", "❌ Please enter a valid email address.");
    return;
  }

  const btn = document.getElementById("sendCodeBtn");
  setLoading(btn, true);

  try {
    const res = await fetch(`${API_BASE}/api/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();

    if (!res.ok || !data.success) {
      showError("emailAlert", "❌ " + (data.message || "Email not found."));
      return;
    }

    // Backend sends the OTP via email; store email and move on
    userEmail = email;
    document.getElementById("sentToEmail").textContent = email;
    showStep(2);
    startCountdown();
  } catch {
    showError("emailAlert", "❌ Cannot connect to server. Is it running?");
  } finally {
    setLoading(btn, false);
  }
});

// ── OTP boxes — auto-advance & backspace ──────────────────────────────────────
const otpInputs = Array.from(document.querySelectorAll(".otp-input"));
otpInputs.forEach((input, idx) => {
  input.addEventListener("input", () => {
    // Keep only digits
    input.value = input.value.replace(/\D/g, "").slice(0, 1);
    if (input.value && idx < otpInputs.length - 1) {
      otpInputs[idx + 1].focus();
    }
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Backspace" && !input.value && idx > 0) {
      otpInputs[idx - 1].focus();
    }
  });
  // Allow paste of full 6-digit code into first box
  input.addEventListener("paste", (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData || window.clipboardData)
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    pasted.split("").forEach((ch, i) => {
      if (otpInputs[i]) otpInputs[i].value = ch;
    });
    const next = Math.min(pasted.length, otpInputs.length - 1);
    otpInputs[next].focus();
  });
});

// ── Countdown + resend ────────────────────────────────────────────────────────
function startCountdown() {
  let secs = 60;
  const countdownEl = document.getElementById("countdown");
  const resendBtn = document.getElementById("resendBtn");
  resendBtn.disabled = true;
  countdownEl.textContent = secs;

  clearInterval(countdownTimer);
  countdownTimer = setInterval(() => {
    secs--;
    countdownEl.textContent = secs;
    if (secs <= 0) {
      clearInterval(countdownTimer);
      resendBtn.disabled = false;
      resendBtn.textContent = "Resend code";
    }
  }, 1000);
}

document.getElementById("resendBtn").addEventListener("click", async () => {
  showError("otpAlert", "");
  try {
    const res = await fetch(`${API_BASE}/api/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: userEmail }),
    });
    const data = await res.json();
    if (data.success) {
      otpInputs.forEach((i) => (i.value = ""));
      otpInputs[0].focus();
      startCountdown();
    }
  } catch {
    showError("otpAlert", "❌ Failed to resend. Try again.");
  }
});

// ── STEP 2 — Verify code ──────────────────────────────────────────────────────
document.getElementById("verifyCodeBtn").addEventListener("click", async () => {
  const code = otpInputs.map((i) => i.value).join("");
  showError("otpAlert", "");

  if (code.length < 6) {
    showError("otpAlert", "❌ Please enter the full 6-digit code.");
    return;
  }

  const btn = document.getElementById("verifyCodeBtn");
  setLoading(btn, true);

  try {
    const res = await fetch(`${API_BASE}/api/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: userEmail, otp: code }),
    });
    const data = await res.json();

    if (!res.ok || !data.success) {
      showError(
        "otpAlert",
        "❌ " + (data.message || "Invalid or expired code."),
      );
      return;
    }

    clearInterval(countdownTimer);
    showStep(3);
  } catch {
    showError("otpAlert", "❌ Cannot connect to server.");
  } finally {
    setLoading(btn, false);
  }
});

// ── Toggle password visibility ────────────────────────────────────────────────
function bindToggle(btnId, inputId) {
  document.getElementById(btnId).addEventListener("click", function () {
    const input = document.getElementById(inputId);
    const show = this.querySelector(".show-text");
    const hide = this.querySelector(".hide-text");
    if (input.type === "password") {
      input.type = "text";
      show.style.display = "none";
      hide.style.display = "inline";
    } else {
      input.type = "password";
      show.style.display = "inline";
      hide.style.display = "none";
    }
  });
}
bindToggle("toggleNew", "newPw");
bindToggle("toggleConfirm", "confirmPw");

// ── STEP 3 — Reset password ───────────────────────────────────────────────────
document.getElementById("resetBtn").addEventListener("click", async () => {
  const newPw = document.getElementById("newPw").value;
  const confirmPw = document.getElementById("confirmPw").value;
  showError("pwAlert", "");

  if (newPw.length < 8) {
    showError("pwAlert", "❌ Password must be at least 8 characters.");
    return;
  }
  if (!/[A-Z]/.test(newPw) || !/[a-z]/.test(newPw) || !/[0-9]/.test(newPw)) {
    showError(
      "pwAlert",
      "❌ Password must include uppercase, lowercase, and a number.",
    );
    return;
  }
  if (newPw !== confirmPw) {
    showError("pwAlert", "❌ Passwords do not match.");
    return;
  }

  const btn = document.getElementById("resetBtn");
  setLoading(btn, true);

  try {
    const res = await fetch(`${API_BASE}/api/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: userEmail, password: newPw }),
    });
    const data = await res.json();

    if (!res.ok || !data.success) {
      showError("pwAlert", "❌ " + (data.message || "Reset failed."));
      return;
    }

    showStep(4);
  } catch {
    showError("pwAlert", "❌ Cannot connect to server.");
  } finally {
    setLoading(btn, false);
  }
});
