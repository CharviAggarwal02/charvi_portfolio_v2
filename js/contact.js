/**
 * contact.js — contact form validation + submission.
 *
 * Submission uses the EmailJS REST API (no SDK dependency, so no extra
 * render-blocking script). To activate real email delivery:
 *   1. Create a free account at https://www.emailjs.com
 *   2. Replace the three placeholder values in EMAILJS_CONFIG below with
 *      your Service ID, Template ID, and Public Key.
 * Until configured, the form validates fully client-side and shows a
 * clear status message rather than silently failing.
 */
(() => {
  "use strict";

  const EMAILJS_CONFIG = {
    serviceId: "YOUR_EMAILJS_SERVICE_ID",
    templateId: "YOUR_EMAILJS_TEMPLATE_ID",
    publicKey: "YOUR_EMAILJS_PUBLIC_KEY",
  };

  const isEmailjsConfigured = () =>
    !Object.values(EMAILJS_CONFIG).some((v) => v.startsWith("YOUR_"));

  function validateField(input, errorEl, validator, message) {
    const value = input.value.trim();
    const isValid = validator(value);
    errorEl.textContent = isValid ? "" : message;
    input.setAttribute("aria-invalid", String(!isValid));
    return isValid;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const messageInput = document.getElementById("message");
    const nameError = document.getElementById("nameError");
    const emailError = document.getElementById("emailError");
    const messageError = document.getElementById("messageError");
    const submitBtn = document.getElementById("contactSubmit");
    const status = document.getElementById("formStatus");

    const validators = [
      () => validateField(nameInput, nameError, (v) => v.length >= 2, "Please enter your name."),
      () => validateField(emailInput, emailError, isValidEmail, "Please enter a valid email address."),
      () => validateField(messageInput, messageError, (v) => v.length >= 10, "Please add a few more details (10+ characters)."),
    ];

    // Validate on blur for immediate feedback without being noisy on every keystroke.
    [nameInput, emailInput, messageInput].forEach((input, i) => {
      input.addEventListener("blur", validators[i]);
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const results = validators.map((fn) => fn());
      if (!results.every(Boolean)) {
        status.dataset.state = "error";
        status.textContent = "Please fix the highlighted fields above.";
        return;
      }

      const payload = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        budget: document.getElementById("budget").value.trim(),
        message: messageInput.value.trim(),
      };

      submitBtn.setAttribute("disabled", "true");
      submitBtn.textContent = "Sending…";
      status.removeAttribute("data-state");
      status.textContent = "";

      try {
        if (isEmailjsConfigured()) {
          const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              service_id: EMAILJS_CONFIG.serviceId,
              template_id: EMAILJS_CONFIG.templateId,
              user_id: EMAILJS_CONFIG.publicKey,
              template_params: payload,
            }),
          });
          if (!res.ok) throw new Error(`EmailJS responded with ${res.status}`);
        } else {
          // No EmailJS account configured yet — fall back to a mailto link
          // so the message is never silently lost.
          const subject = encodeURIComponent(`Freelance inquiry from ${payload.name}`);
          const body = encodeURIComponent(
            `${payload.message}\n\nBudget: ${payload.budget || "Not specified"}\nReply to: ${payload.email}`
          );
          window.location.href = `mailto:charviaggarwal20904@gmail.com?subject=${subject}&body=${body}`;
        }

        status.dataset.state = "success";
        status.textContent = "Thanks — your message is on its way. I'll reply soon.";
        form.reset();
      } catch (err) {
        status.dataset.state = "error";
        status.textContent = "Something went wrong sending that. Please email charviaggarwal20904@gmail.com directly.";
        console.error("[contact] submission failed:", err);
      } finally {
        submitBtn.removeAttribute("disabled");
        submitBtn.textContent = "Send Message";
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initContactForm);
  } else {
    initContactForm();
  }
})();