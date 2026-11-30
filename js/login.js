// Login and sign-up logic for login.html
document.addEventListener("DOMContentLoaded", async () => {
  const warning = document.getElementById("config-warning");

  if (!db) {
    warning.hidden = false;
    document.getElementById("submit-btn").disabled = true;
    return;
  }

  // Already signed in? Go straight to the dashboard.
  const { data } = await db.auth.getSession();
  if (data.session) {
    location.replace("dashboard.html");
    return;
  }

  setupAuthForm();
});

function setupAuthForm() {
  const form = document.getElementById("auth-form");
  const title = document.getElementById("form-title");
  const sub = document.getElementById("form-sub");
  const submitBtn = document.getElementById("submit-btn");
  const switchText = document.getElementById("switch-text");
  const toggle = document.getElementById("toggle-mode");
  const status = document.getElementById("auth-status");

  let mode = "signin"; // or "signup"

  const rules = {
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email address."),
    password: (v) => (v.length >= 6 ? "" : "Password must be at least 6 characters.")
  };

  function validateField(input) {
    const error = rules[input.name](input.value);
    input.closest(".field").classList.toggle("invalid", Boolean(error));
    document.getElementById(input.name + "-error").textContent = error;
    return !error;
  }

  function setStatus(message, kind) {
    status.textContent = message;
    status.className = "status" + (kind ? " " + kind : "");
  }

  toggle.addEventListener("click", () => {
    mode = mode === "signin" ? "signup" : "signin";
    const signingUp = mode === "signup";
    title.textContent = signingUp ? "Create account" : "Log in";
    sub.textContent = signingUp
      ? "Sign up with your email and a password."
      : "Welcome back. Enter your details to continue.";
    submitBtn.textContent = signingUp ? "Sign up" : "Log in";
    switchText.textContent = signingUp ? "Already have an account?" : "Don't have an account?";
    toggle.textContent = signingUp ? "Log in" : "Sign up";
    form.password.autocomplete = signingUp ? "new-password" : "current-password";
    setStatus("");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("");

    const valid = [form.email, form.password].map(validateField).every(Boolean);
    if (!valid) {
      setStatus("Please fix the errors above.", "fail");
      return;
    }

    const credentials = {
      email: form.email.value.trim(),
      password: form.password.value
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Please wait...";

    try {
      if (mode === "signin") {
        const { error } = await db.auth.signInWithPassword(credentials);
        if (error) throw error;
        location.href = "dashboard.html";
      } else {
        const { data, error } = await db.auth.signUp(credentials);
        if (error) throw error;

        if (data.session) {
          // Email confirmation is turned off in Supabase: signed in immediately.
          location.href = "dashboard.html";
        } else {
          // Email confirmation is on: user must click the link in their inbox.
          setStatus("Account created. Check your email to confirm it, then log in.", "success");
        }
      }
    } catch (error) {
      setStatus(error.message || "Something went wrong. Please try again.", "fail");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = mode === "signin" ? "Log in" : "Sign up";
    }
  });
}
