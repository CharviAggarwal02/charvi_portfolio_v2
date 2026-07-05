/**
 * animations.js — all motion/interaction effects, isolated from core app
 * logic in app.js. Every effect here checks prefers-reduced-motion and
 * degrades to a static, fully-usable state when it's set.
 */
(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -----------------------------------------------------------------------
   * Scroll reveal — single shared IntersectionObserver drives every
   * [data-reveal] element instead of one observer per element.
   * ---------------------------------------------------------------------*/
  function initScrollReveal() {
    const targets = document.querySelectorAll("[data-reveal]");
    if (!targets.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((t) => t.setAttribute("data-revealed", "true"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-revealed", "true");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    targets.forEach((t) => observer.observe(t));
  }

  /* -----------------------------------------------------------------------
   * Hero role typing animation — plain text rotation, respects reduced
   * motion by rendering the first role statically.
   * ---------------------------------------------------------------------*/
  function initHeroTyping() {
    const el = document.getElementById("heroRoles");
    if (!el) return;

    const roles = ["Python Backend Developer", "FastAPI Expert", "AI Integration Specialist"];

    if (prefersReducedMotion) {
      el.textContent = roles[0];
      return;
    }

    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    el.innerHTML = `<span id="heroRolesText"></span><span class="type-cursor" aria-hidden="true">&nbsp;</span>`;
    const textEl = document.getElementById("heroRolesText");

    function tick() {
      const current = roles[roleIndex];

      if (!deleting) {
        charIndex++;
        textEl.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(tick, 1600);
          return;
        }
      } else {
        charIndex--;
        textEl.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
      }

      setTimeout(tick, deleting ? 35 : 65);
    }

    tick();
  }

  /* -----------------------------------------------------------------------
   * Hero mouse glow — sets CSS custom properties consumed by .hero__bg's
   * radial-gradient. Uses rAF throttling to avoid layout thrash.
   * ---------------------------------------------------------------------*/
  function initHeroGlow() {
    const hero = document.querySelector(".hero");
    const bg = document.getElementById("heroBg");
    if (!hero || !bg || prefersReducedMotion) return;
    if (window.matchMedia("(pointer: coarse)").matches) return; // skip on touch

    let ticking = false;
    let lastX = 50;
    let lastY = 30;

    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      lastX = ((e.clientX - rect.left) / rect.width) * 100;
      lastY = ((e.clientY - rect.top) / rect.height) * 100;

      if (!ticking) {
        requestAnimationFrame(() => {
          bg.style.setProperty("--mx", `${lastX}%`);
          bg.style.setProperty("--my", `${lastY}%`);
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  /* -----------------------------------------------------------------------
   * Magnetic buttons — subtle pull toward the cursor within a bounded
   * radius. Skipped entirely on touch devices and reduced motion.
   * ---------------------------------------------------------------------*/
  function initMagneticButtons() {
    if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      const strength = 14;

      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${(x / rect.width) * strength}px, ${(y / rect.height) * strength}px)`;
      });

      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* -----------------------------------------------------------------------
   * Project card tilt — bounded 3D tilt driven by pointer position,
   * disabled on touch and reduced motion.
   * ---------------------------------------------------------------------*/
  function initProjectTilt() {
    if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

    document.querySelectorAll("[data-tilt]").forEach((card) => {
      const maxDeg = 6;

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--rx", `${px * maxDeg * 2}deg`);
        card.style.setProperty("--ry", `${py * -maxDeg * 2}deg`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  function init() {
    initScrollReveal();
    initHeroTyping();
    initHeroGlow();
    initMagneticButtons();
    initProjectTilt();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();