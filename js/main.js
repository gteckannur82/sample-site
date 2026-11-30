// Sample Site - main.js
document.addEventListener("DOMContentLoaded", () => {
  // 1. Fill in the current year in every footer
  document.querySelectorAll("#year, .year").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // 2. Mobile navigation toggle
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 3. Animated counters (run once when the section scrolls into view)
  const counters = document.querySelectorAll(".count[data-target]");
  if (counters.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => observer.observe(c));
  }

  // 4. Contact form validation
  const form = document.getElementById("contact-form");
  if (form) {
    setupContactForm(form);
  }
});

function animateCount(el) {
  const target = Number(el.dataset.target);
  const duration = 1200;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    el.textContent = Math.floor(progress * target);
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = target;
    }
  }
  requestAnimationFrame(step);
}

function setupContactForm(form) {
  const status = document.getElementById("form-status");

  const rules = {
    name: (v) => (v.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters)."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email address."),
    message: (v) => (v.trim().length >= 10 ? "" : "Message should be at least 10 characters.")
  };

  function validateField(input) {
    const error = rules[input.name](input.value);
    const wrapper = input.closest(".field");
    wrapper.classList.toggle("invalid", Boolean(error));
    document.getElementById(input.name + "-error").textContent = error;
    return !error;
  }

  // Live feedback once a field has been touched
  Object.keys(rules).forEach((key) => {
    const input = form.elements[key];
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("invalid")) validateField(input);
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.textContent = "";
    status.className = "status";

    const results = Object.keys(rules).map((key) => validateField(form.elements[key]));
    if (results.every(Boolean)) {
      // This is a sample site, so there is no real backend.
      // Replace this block with a fetch() call to your server.
      status.textContent = "Thanks! Your message has been sent.";
      status.classList.add("success");
      form.reset();
    } else {
      status.textContent = "Please fix the errors above.";
      status.classList.add("fail");
    }
  });
}
