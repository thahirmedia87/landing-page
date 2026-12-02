(() => {
  // Optional: Set your live Calendly / Cal.com URL here to redirect CTA clicks externally.
  // Leave empty ("") to use the built-in booking + 2-minute intake modal.
  const EXTERNAL_BOOKING_URL = "";

  // Mobile Navigation
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.querySelector("#primary-nav");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    primaryNav.querySelectorAll("a, button").forEach((item) => {
      item.addEventListener("click", () => {
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // FAQ Accordion
  const faqButtons = document.querySelectorAll(".faq-question");
  faqButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const isExpanded = button.getAttribute("aria-expanded") === "true";
      const targetId = button.getAttribute("aria-controls");
      const answer = targetId ? document.getElementById(targetId) : null;

      button.setAttribute("aria-expanded", String(!isExpanded));
      if (answer) {
        answer.hidden = isExpanded;
      }
    });
  });

  // Booking Modal
  const modal = document.getElementById("booking-modal");
  const openButtons = document.querySelectorAll("[data-open-booking]");
  const closeButtons = document.querySelectorAll("[data-close-booking]");
  const bookingForm = document.getElementById("booking-form");
  const formView = document.getElementById("booking-form-view");
  const successView = document.getElementById("booking-success-view");
  const summaryEl = document.getElementById("booking-summary");
  const errorEl = document.getElementById("booking-error");
  const dayInput = document.getElementById("preferred-day");

  let lastFocusedElement = null;

  if (dayInput) {
    const today = new Date().toISOString().split("T")[0];
    dayInput.min = today;
    dayInput.value = today;
  }

  function openModal() {
    if (EXTERNAL_BOOKING_URL) {
      window.open(EXTERNAL_BOOKING_URL, "_blank", "noopener,noreferrer");
      return;
    }
    if (!modal) return;

    lastFocusedElement = document.activeElement;
    if (formView && successView) {
      formView.hidden = false;
      successView.hidden = true;
    }
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = "";
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";

    const firstField = modal.querySelector("select, input, button");
    if (firstField) {
      firstField.focus();
    }
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  openButtons.forEach((btn) => btn.addEventListener("click", openModal));
  closeButtons.forEach((btn) => btn.addEventListener("click", closeModal));

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
    }
  });

  if (bookingForm) {
    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!errorEl || !formView || !successView || !summaryEl) return;

      const data = new FormData(bookingForm);
      const format = String(data.get("format") || "").trim();
      const day = String(data.get("day") || "").trim();
      const time = String(data.get("time") || "").trim();
      const name = String(data.get("name") || "").trim();
      const contact = String(data.get("contact") || "").trim();
      const brief = String(data.get("brief") || "").trim();

      if (!day || !name || !contact || !brief) {
        errorEl.textContent = "Please fill in your preferred day, name, contact, and brief.";
        errorEl.hidden = false;
        return;
      }

      errorEl.hidden = true;
      const formatLabel = format === "in-person" ? "In Person" : "Online (Video Call)";
      summaryEl.textContent = `Thanks, ${name}. Your ${formatLabel} session request for ${day} at ${time} has been captured (${contact}).`;

      formView.hidden = true;
      successView.hidden = false;
      bookingForm.reset();
      if (dayInput) {
        dayInput.value = day;
      }
    });
  }
})();
