// ── Navbar auth guard (home page only) ──────────────────────────────────────
// Intercept clicks on protected nav links and redirect to login if not logged in.
document.addEventListener("DOMContentLoaded", () => {
  const isLoggedIn =
    localStorage.getItem("isLoggedIn") === "true" ||
    sessionStorage.getItem("isLoggedIn") === "true";

  if (!isLoggedIn) {
    const protectedPages = [
      "library.html",
      "chat.html",
      "community.html",
      "about.html",
      "profil.html",
    ];

    // Navbar links
    document.querySelectorAll(".navbar a").forEach((link) => {
      const href = link.getAttribute("href") || "";
      const isProtected = protectedPages.some((page) => href.includes(page));
      if (isProtected) {
        link.addEventListener("click", (e) => {
          e.preventDefault();
          sessionStorage.setItem("redirectAfterLogin", link.href);
          window.location.href = "login.html";
        });
      }
    });

    // Slide CTA buttons
    document.querySelectorAll(".cta-button").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        sessionStorage.setItem("redirectAfterLogin", btn.href);
        window.location.href = "login.html";
      });
    });
  }
});

// Profile dropdown logic
document.addEventListener("DOMContentLoaded", () => {
  const profileSection = document.getElementById("profileSection");
  const isLoggedIn =
    localStorage.getItem("isLoggedIn") === "true" ||
    sessionStorage.getItem("isLoggedIn") === "true";
  const user = JSON.parse(
    localStorage.getItem("user") || sessionStorage.getItem("user") || "null",
  );

  if (isLoggedIn && user) {
    profileSection.innerHTML = `
      <div class="user-info">
        <img src="../photos/profil.jpg" alt="Profile" />
        <div class="user-name-display">
          <span class="greeting">Logged in as</span>
          <span class="full-name">${user.firstName} ${user.lastName}</span>
          <span class="role-badge">${user.userRole || "member"}</span>
        </div>
        <i class="bx bx-caret-down arrow-icon"></i>
        <div class="dropdown-menu">
          <ul>
            <li><a href="profil.html"><i class="bx bx-user"></i> My Profile</a></li>
            <li><a href="about.html"><i class="bx bx-info-circle"></i> About</a></li>
            <li><a href="#" id="logoutBtn" class="logout-btn"><i class="bx bx-log-out"></i> Log Out</a></li>
          </ul>
        </div>
      </div>
    `;
    document.getElementById("logoutBtn").addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("user");
      localStorage.removeItem("isLoggedIn");
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("isLoggedIn");
      window.location.reload();
    });
  } else {
    profileSection.innerHTML = `
      <img src="../photos/profil.jpg" alt="Profile" />
      <h1>Profil</h1>
      <i class="bx bx-caret-down arrow-icon"></i>
      <div class="dropdown-menu">
        <ul>
          <li><a href="login.html"><i class="bx bx-log-in"></i> Log in</a></li>
          <li><a href="register.html"><i class="bx bx-user-plus"></i> Sign Up</a></li>
          <li><a href="profil.html"><i class="bx bx-user"></i> Profile</a></li>
          <li><a href="about.html"><i class="bx bx-info-circle"></i> About</a></li>
        </ul>
      </div>
    `;
  }
});

// Hero slider
document.addEventListener("DOMContentLoaded", () => {
  const slides = document.querySelectorAll(".slide");
  const prevButton = document.querySelector(".prev-slide");
  const nextButton = document.querySelector(".next-slide");
  const indicatorsContainer = document.querySelector(".slide-indicators");
  let currentIndex = 0;
  let autoSlideInterval;

  if (slides.length === 0) return;

  slides.forEach((_, index) => {
    const indicator = document.createElement("div");
    indicator.classList.add("indicator");
    if (index === 0) indicator.classList.add("active");
    indicator.addEventListener("click", () => goToSlide(index));
    indicatorsContainer.appendChild(indicator);
  });

  const indicators = document.querySelectorAll(".indicator");

  function goToSlide(index) {
    slides[currentIndex].classList.remove("active");
    indicators[currentIndex].classList.remove("active");
    currentIndex = index;
    slides[currentIndex].classList.add("active");
    indicators[currentIndex].classList.add("active");
  }

  function nextSlide() {
    goToSlide((currentIndex + 1) % slides.length);
  }

  function prevSlide() {
    goToSlide((currentIndex - 1 + slides.length) % slides.length);
  }

  function startAutoSlide() {
    autoSlideInterval = setInterval(nextSlide, 5000);
  }
  function stopAutoSlide() {
    clearInterval(autoSlideInterval);
  }

  if (nextButton) {
    nextButton.addEventListener("click", () => {
      nextSlide();
      stopAutoSlide();
      startAutoSlide();
    });
  }
  if (prevButton) {
    prevButton.addEventListener("click", () => {
      prevSlide();
      stopAutoSlide();
      startAutoSlide();
    });
  }

  const heroSection = document.querySelector(".hero");
  if (heroSection) {
    heroSection.addEventListener("mouseenter", stopAutoSlide);
    heroSection.addEventListener("mouseleave", startAutoSlide);
  }

  startAutoSlide();

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      prevSlide();
      stopAutoSlide();
      startAutoSlide();
    } else if (e.key === "ArrowRight") {
      nextSlide();
      stopAutoSlide();
      startAutoSlide();
    }
  });
});

// Scroll to top button
const scrollTopButton = document.getElementById("scrollTop");
if (scrollTopButton) {
  window.addEventListener("scroll", () => {
    scrollTopButton.classList.toggle("active", window.pageYOffset > 300);
  });
  scrollTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const href = this.getAttribute("href");
    if (href !== "#" && href.length > 1) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  });
});

// Header scroll shadow
const header = document.querySelector(".men_head");
if (header) {
  window.addEventListener("scroll", () => {
    header.style.boxShadow =
      window.pageYOffset <= 0
        ? "0 2px 5px rgba(0,0,0,0.1)"
        : "0 4px 12px rgba(0,0,0,0.15)";
  });
}

console.log(
  "%cWelcome to ISSAT-BIB! 📚",
  "color: #e74c3c; font-size: 24px; font-weight: bold;",
);
