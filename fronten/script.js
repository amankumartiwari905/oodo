// ---------------------------
// 1. Demo auth configuration
// ---------------------------

// Simple demo account (front-end only, NOT secure for real apps)
const DEMO_USER = {
  email: "user@dayflow.com",
  password: "password123",
  role: "employee", // default role
  name: "John Doe"
};

// Storage keys
const STORAGE_KEYS = {
  ROLE: "dayflow_role",
  NAME: "dayflow_name"
};

// ---------------------------
// 2. Session helpers
// ---------------------------

function setSession(role, name) {
  localStorage.setItem(STORAGE_KEYS.ROLE, role);
  if (name) {
    localStorage.setItem(STORAGE_KEYS.NAME, name);
  }
}

function getSessionRole() {
  return localStorage.getItem(STORAGE_KEYS.ROLE);
}

function getSessionName() {
  return localStorage.getItem(STORAGE_KEYS.NAME) || "John Doe";
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.ROLE);
  localStorage.removeItem(STORAGE_KEYS.NAME);
}

// Called from HTML buttons (Employee / Admin)
function startSession(role) {
  setSession(role, getSessionName());
  // Go to dashboard when role is chosen from landing page
  if (window.location.pathname.endsWith("index.html")) {
    window.location.href = "dashboard.html";
  }
}

// ---------------------------
// 3. Email login handling
// ---------------------------

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
    // Login submit
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;

      if (email === DEMO_USER.email && password === DEMO_USER.password) {
        setSession(DEMO_USER.role, DEMO_USER.name);
        window.location.href = "dashboard.html";
      } else {
        alert(
          "Invalid email or password.\nTry: user@dayflow.com / password123"
        );
      }
    });

    // Forgot password click
    const forgotBtn = document.querySelector(".link-button");
    if (forgotBtn) {
      forgotBtn.addEventListener("click", () => {
        const email = prompt(
          "Enter the work email you used for Dayflow:\n(For demo use: user@dayflow.com)"
        );
        if (!email) return;

        if (email.trim() === DEMO_USER.email) {
          alert(
            "Password reset link sent to " +
              email +
              " (demo only – no real email is sent)."
          );
        } else {
          alert("No account found for that email in this demo.");
        }
      });
    }
  }

  // Apply session UI to every page
  applySessionToLayout();

  // If attendance page, start clock
  initAttendanceClock();

  // Wire sign-out button if present
  const signOutBtn = document.getElementById("signOut");
  if (signOutBtn) {
    signOutBtn.addEventListener("click", () => {
      clearSession();
      window.location.href = "index.html";
    });
  }
});

// ---------------------------
// 4. Layout + role UI
// ---------------------------

function applySessionToLayout() {
  const role = getSessionRole();
  const name = getSessionName();

  const indicator = document.getElementById("userIndicator");
  const activeRoleSpan = document.getElementById("activeRole");
  const roleTitle = document.getElementById("roleTitle");

  // If no saved role yet, keep pill hidden and sidebar title empty
  if (!role) {
    if (indicator) indicator.classList.add("hidden");
    if (roleTitle) roleTitle.textContent = "";
    return;
  }

  // Show pill + text only when role exists
  if (indicator) {
    indicator.classList.remove("hidden");
    if (activeRoleSpan) {
      activeRoleSpan.textContent =
        role === "admin" ? "Administrator" : "Employee";
    }
  }

  if (roleTitle) {
    roleTitle.textContent = role === "admin" ? "Administrator" : "Employee";
  }

  // Example of using name somewhere later if needed
  // const nameEls = document.querySelectorAll("[data-username]");
  // nameEls.forEach((el) => (el.textContent = name));
}

// ---------------------------
// 5. Attendance page clock
// ---------------------------

function initAttendanceClock() {
  const clockEl = document.getElementById("clock");
  if (!clockEl) return; // not on attendance page

  const firstInEl = document.getElementById("firstIn");
  const lastOutEl = document.getElementById("lastOut");
  const totalHoursEl = document.getElementById("totalHours");

  let firstInTime = null;
  let lastOutTime = null;
  let totalMinutes = 0;
  let clockedIn = false;

  // Wire up clock in/out buttons if they exist
  const btnIn = document.getElementById("btnClockIn");
  const btnOut = document.getElementById("btnClockOut");
  const badge = document.getElementById("attendanceBadge");

  if (btnIn) {
    btnIn.addEventListener("click", () => {
      const now = new Date();
      if (!firstInTime) {
        firstInTime = now;
        if (firstInEl) firstInEl.textContent = formatTime(now);
      }
      clockedIn = true;
      if (badge) {
        badge.textContent = "Present";
        badge.classList.add("present");
      }
    });
  }

  if (btnOut) {
    btnOut.addEventListener("click", () => {
      const now = new Date();
      lastOutTime = now;
      if (lastOutEl) lastOutEl.textContent = formatTime(now);

      if (clockedIn && firstInTime) {
        const diffMinutes = Math.max(
          0,
          Math.round((now - firstInTime) / 60000)
        );
        totalMinutes = diffMinutes;
        if (totalHoursEl) {
          const hours = Math.floor(totalMinutes / 60);
          const mins = totalMinutes % 60;
          totalHoursEl.textContent = `${hours}h ${mins}m`;
        }
      }

      clockedIn = false;
    });
  }

  // Start live clock
  updateClock(clockEl);
  setInterval(() => updateClock(clockEl), 1000);
}

function updateClock(el) {
  const now = new Date();
  el.textContent = now.toLocaleTimeString();
}

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
