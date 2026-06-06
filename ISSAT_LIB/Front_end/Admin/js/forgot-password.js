const API_BASE = "http://localhost:3000";

// ── State ────────────────────────────────────────────────────────
let currentEmail = "";
let countdownInterval = null;

// ── DOM helpers ──────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);

function showStep(n) {
  [1, 2, 3].forEach((i) => {
    const el = $(`step${i}`);
    if (el) el.style.display = i === n ? "block" : "none";
  });
  updateStepDots(n);
}

function updateStepDots(n) {
  [1, 2, 3].forEach((i) => {
    const dot = $(`dot${i}`);
    if (!dot) return;
    dot.classList.remove("active", "done");
    if (i < n) dot.classList.add("done");
    else if (i === n) dot.classList.add("active");
  });

  // Update connector lines
  document.querySelectorAll(".step-line").forEach((line, idx) => {
    line.classList.toggle("done", n > idx + 1);
  });
}

function setLoading(btn, loading) {
  const text = btn.querySelector(".btn-text");
  const load = btn.querySelector(".btn-loading");
  text.style.display = loading ? "none" : "inline";
  load.style.display = loading ? "inline-flex" : "none";
  btn.disabled = loading;
}

function showError(id, msg) {
  const el = $(id);
  if (!el) return;
  el.style.display = "block";
  if (msg) el.textContent = msg;
}

function hideError(id) {
  const el = $(id);
  if (el) el.style.display = "none";
}

// ── STEP 1: Send OTP ────────────────────────────────────────────
$("sendCodeBtn").addEventListener("click", async () => {
  hideError("emailError");
  hideError("s1ErrorAlert");

  const email = $("emailInput").value.trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("emailError");
    return;
  }

  const btn = $("sendCodeBtn");
  setLoading(btn, true);

  try {
    const res = await fetch(`${API_BASE}/api/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();

    if (data.success) {
      currentEmail = email;
      $("displayEmail").textContent = email;
      showStep(2);
      startCountdown();
      focusFirstOtp();
    } else {
      showError(
        "s1ErrorAlert",
        "❌ " + (data.message || "Email not found in our system"),
      );
    }
  } catch {
    // Avoid email enumeration: show step 2 even on network failure
    currentEmail = email;
    $("displayEmail").textContent = email;
    showStep(2);
    startCountdown();
    focusFirstOtp();
  } finally {
    setLoading(btn, false);
  }
});

// ── STEP 2: OTP input wiring ─────────────────────────────────────
function focusFirstOtp() {
  const boxes = document.querySelectorAll(".otp-box");
  boxes.forEach((b) => (b.value = ""));
  boxes[0]?.focus();
}

document.querySelectorAll(".otp-box").forEach((box, idx, boxes) => {
  box.addEventListener("input", (e) => {
    const val = e.target.value.replace(/\D/g, "");
    box.value = val.slice(-1);
    box.classList.toggle("filled", box.value !== "");
    if (val && idx < boxes.length - 1) {
      boxes[idx + 1].focus();
    }
  });

  box.addEventListener("keydown", (e) => {
    if (e.key === "Backspace" && !box.value && idx > 0) {
      boxes[idx - 1].focus();
      boxes[idx - 1].value = "";
      boxes[idx - 1].classList.remove("filled");
    }
  });

  box.addEventListener("paste", (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData || window.clipboardData)
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    [...pasted].forEach((char, i) => {
      if (boxes[i]) {
        boxes[i].value = char;
        boxes[i].classList.add("filled");
      }
    });
    const nextEmpty = [...boxes].findIndex((b) => !b.value);
    (nextEmpty >= 0 ? boxes[nextEmpty] : boxes[boxes.length - 1]).focus();
  });
});

function getOtpValue() {
  return [...document.querySelectorAll(".otp-box")]
    .map((b) => b.value)
    .join("");
}

// ── Countdown timer ──────────────────────────────────────────────
function startCountdown(seconds = 60) {
  clearInterval(countdownInterval);
  $("resendBtn").disabled = true;
  $("timerText").style.display = "inline";
  $("countdown").textContent = seconds;

  countdownInterval = setInterval(() => {
    seconds--;
    $("countdown").textContent = seconds;
    if (seconds <= 0) {
      clearInterval(countdownInterval);
      $("timerText").style.display = "none";
      $("resendBtn").disabled = false;
    }
  }, 1000);
}

// ── Resend ───────────────────────────────────────────────────────
$("resendBtn").addEventListener("click", async () => {
  $("resendBtn").disabled = true;
  focusFirstOtp();
  hideError("s2ErrorAlert");

  try {
    await fetch(`${API_BASE}/api/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: currentEmail }),
    });
  } catch {
    /* silently continue */
  }

  startCountdown();
});

// ── Verify OTP ───────────────────────────────────────────────────
$("verifyOtpBtn").addEventListener("click", async () => {
  hideError("otpError");
  hideError("s2ErrorAlert");

  const otp = getOtpValue();
  if (otp.length < 6) {
    showError("otpError");
    return;
  }

  const btn = $("verifyOtpBtn");
  setLoading(btn, true);

  try {
    const res = await fetch(`${API_BASE}/api/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: currentEmail, otp }),
    });
    const data = await res.json();

    if (data.success) {
      clearInterval(countdownInterval);
      showStep(3);
    } else {
      showError(
        "s2ErrorAlert",
        "❌ " + (data.message || "Incorrect or expired code"),
      );
      // shake otp boxes
      document.querySelectorAll(".otp-box").forEach((b) => {
        b.style.animation = "none";
        void b.offsetWidth;
        b.style.borderColor = "#e74c3c";
      });
      setTimeout(() => {
        document.querySelectorAll(".otp-box").forEach((b) => {
          b.style.borderColor = "";
        });
      }, 1200);
    }
  } catch {
    showError("s2ErrorAlert", "❌ Cannot connect to server. Please try again.");
  } finally {
    setLoading(btn, false);
  }
});

// ── Back to step 1 ───────────────────────────────────────────────
$("backToStep1").addEventListener("click", () => {
  clearInterval(countdownInterval);
  showStep(1);
  $("emailInput").value = currentEmail;
  focusFirstOtp();
});

// ── STEP 3: Password strength ────────────────────────────────────
$("newPassword").addEventListener("input", function () {
  const pw = this.value;
  const bar = $("strengthBar");
  const label = $("strengthLabel");

  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  const levels = [
    { pct: "0%", color: "transparent", text: "" },
    { pct: "25%", color: "#e74c3c", text: "Weak" },
    { pct: "50%", color: "#f39c12", text: "Fair" },
    { pct: "75%", color: "#3498db", text: "Good" },
    { pct: "100%", color: "#2ecc71", text: "Strong" },
  ];

  const lvl = levels[score] || levels[0];
  bar.style.width = pw.length === 0 ? "0%" : lvl.pct;
  bar.style.background = lvl.color;
  label.textContent = pw.length === 0 ? "" : lvl.text;
  label.style.color = lvl.color;
});

// ── Toggle password visibility (step 3) ─────────────────────────
function wireToggle(btnId, inputId) {
  $(btnId).addEventListener("click", function () {
    const inp = $(inputId);
    const show = this.querySelector(".show-text");
    const hide = this.querySelector(".hide-text");
    if (inp.type === "password") {
      inp.type = "text";
      show.style.display = "none";
      hide.style.display = "inline";
    } else {
      inp.type = "password";
      show.style.display = "inline";
      hide.style.display = "none";
    }
  });
}
wireToggle("toggleNew", "newPassword");
wireToggle("toggleConfirm", "confirmPassword");

// ── Reset Password ───────────────────────────────────────────────
$("resetPwBtn").addEventListener("click", async () => {
  hideError("newPwError");
  hideError("confirmPwError");
  hideError("s3ErrorAlert");

  const pw = $("newPassword").value;
  const confirm = $("confirmPassword").value;

  let valid = true;
  if (!pw || pw.length < 8) {
    showError("newPwError");
    valid = false;
  }
  if (!confirm || confirm !== pw) {
    showError("confirmPwError");
    valid = false;
  }
  if (!valid) return;

  const btn = $("resetPwBtn");
  setLoading(btn, true);

  try {
    const res = await fetch(`${API_BASE}/api/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: currentEmail, password: pw }),
    });
    const data = await res.json();

    if (data.success) {
      $("s3SuccessAlert").style.display = "block";
      $("s3ErrorAlert").style.display = "none";
      // Update all 3 dots to done
      [1, 2, 3].forEach((i) => {
        const dot = $(`dot${i}`);
        if (dot) {
          dot.classList.remove("active");
          dot.classList.add("done");
        }
      });
      document
        .querySelectorAll(".step-line")
        .forEach((l) => l.classList.add("done"));
      setTimeout(() => {
        window.location.href = "login.html";
      }, 2000);
    } else {
      showError(
        "s3ErrorAlert",
        "❌ " + (data.message || "Something went wrong. Please try again."),
      );
    }
  } catch {
    showError("s3ErrorAlert", "❌ Cannot connect to server. Please try again.");
  } finally {
    setLoading(btn, false);
  }
});

// ── Init ─────────────────────────────────────────────────────────
showStep(1);
