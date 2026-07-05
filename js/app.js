/**
 * app.js — core site behavior.
 * Responsibilities: navbar state, mobile menu, tech marquee, FAQ accordion,
 * GitHub live stats, back-to-top control, footer year, loading screen.
 * No animation/motion logic here — see animations.js.
 */
(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -----------------------------------------------------------------------
   * Loading screen — hide once DOM + fonts are ready, with a safety timeout
   * so a slow font load never traps the user behind the loader.
   * ---------------------------------------------------------------------*/
  function initLoader() {
    const loader = document.getElementById("loader");
    if (!loader) return;

    const hide = () => loader.setAttribute("data-hidden", "true");
    const ready = document.fonts ? document.fonts.ready : Promise.resolve();

    Promise.race([
      ready,
      new Promise((resolve) => setTimeout(resolve, 1200)),
    ]).then(hide);

    // Absolute fallback in case something above throws.
    window.addEventListener("load", () => setTimeout(hide, 300));
  }

  /* -----------------------------------------------------------------------
   * Navbar: scrolled state, mobile toggle with focus handling + Escape,
   * active link highlighting via IntersectionObserver.
   * ---------------------------------------------------------------------*/
  function initNavbar() {
    const navbar = document.getElementById("navbar");
    const toggle = document.getElementById("navToggle");
    const links = document.getElementById("primary-nav");
    if (!navbar || !toggle || !links) return;

    const onScroll = () => {
      navbar.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const closeMenu = () => {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    const openMenu = () => {
      links.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
    };

    toggle.addEventListener("click", () => {
      const isOpen = links.classList.contains("is-open");
      isOpen ? closeMenu() : openMenu();
    });

    links.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && links.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });

    // Collapse mobile menu automatically if viewport grows past breakpoint.
    const mq = window.matchMedia("(min-width: 861px)");
    mq.addEventListener("change", (e) => {
      if (e.matches) closeMenu();
    });

    // Active-link highlighting.
    const sections = [...links.querySelectorAll("a")]
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const linkMap = new Map(
        [...links.querySelectorAll("a")].map((a) => [a.getAttribute("href").slice(1), a])
      );
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const link = linkMap.get(entry.target.id);
            if (!link) return;
            if (entry.isIntersecting) {
              linkMap.forEach((l) => l.classList.remove("is-active"));
              link.classList.add("is-active");
            }
          });
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      sections.forEach((s) => observer.observe(s));
    }
  }

  /* -----------------------------------------------------------------------
   * Tech marquee — duplicate the list once in the DOM for a seamless
   * CSS-driven loop instead of recalculating widths in JS.
   * ---------------------------------------------------------------------*/
  function initMarquee() {
    const track = document.getElementById("marqueeTrack");
    if (!track) return;

    const technologies = [
      "Python", "FastAPI", "Flask", "React", "Docker",
      "Git", "OpenAI", "PostgreSQL", "MongoDB", "Linux",
    ];

    const renderSet = () =>
      technologies
        .map(
          (tech) => `
        <span class="marquee__item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.4"/>
          </svg>
          ${tech}
        </span>`
        )
        .join("");

    // Two copies back to back → CSS translateX(-50%) loops seamlessly.
    track.innerHTML = renderSet() + renderSet();
  }

  /* -----------------------------------------------------------------------
   * FAQ accordion — accessible disclosure pattern (aria-expanded, single
   * open panel), animated via CSS grid-template-rows (no JS height calc).
   * ---------------------------------------------------------------------*/
  function initFaq() {
    const items = document.querySelectorAll(".faq-item");
    items.forEach((item) => {
      const button = item.querySelector(".faq-item__question");
      if (!button) return;
      button.addEventListener("click", () => {
        const isOpen = item.getAttribute("data-open") === "true";
        items.forEach((other) => {
          other.setAttribute("data-open", "false");
          other.querySelector(".faq-item__question")?.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.setAttribute("data-open", "true");
          button.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* -----------------------------------------------------------------------
   * GitHub live stats — public REST API, no auth required. Fails gracefully
   * to a status message if the network or rate limit blocks the request.
   * ---------------------------------------------------------------------*/
  async function initGithub() {
    const container = document.getElementById("githubContent");
    const status = document.getElementById("githubStatus");
    if (!container) return;

    const username = "CharviAggarwal02";

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${username}`),
        fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`),
      ]);

      if (!userRes.ok || !reposRes.ok) throw new Error("GitHub API request failed");

      const user = await userRes.json();
      const repos = await reposRes.json();
      const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

      container.innerHTML = `
        <div class="github__grid">
          <div class="github-stat glass">
            <div class="github-stat__value">${user.public_repos ?? "—"}</div>
            <div class="github-stat__label">Public repositories</div>
          </div>
          <div class="github-stat glass">
            <div class="github-stat__value">${user.followers ?? "—"}</div>
            <div class="github-stat__label">Followers</div>
          </div>
          <div class="github-stat glass">
            <div class="github-stat__value">${totalStars}</div>
            <div class="github-stat__label">Stars (recent repos)</div>
          </div>
        </div>
        <div class="github__repos">
          ${repos
            .slice(0, 6)
            .map(
              (repo) => `
              <a class="repo-card glass" href="${repo.html_url}" target="_blank" rel="noopener">
                <div class="repo-card__name">${escapeHtml(repo.name)}</div>
                <p class="repo-card__desc">${escapeHtml(repo.description || "No description provided.")}</p>
                <div class="repo-card__meta">
                  <span>★ ${repo.stargazers_count}</span>
                  <span>${escapeHtml(repo.language || "—")}</span>
                </div>
              </a>`
            )
            .join("")}
        </div>
      `;
    } catch (err) {
      if (status) {
        status.textContent = "GitHub stats are temporarily unavailable — view the profile directly on GitHub.";
      }
      console.warn("[github] failed to load stats:", err);
    }
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  /* -----------------------------------------------------------------------
   * Back-to-top control.
   * ---------------------------------------------------------------------*/
  function initBackToTop() {
    const btn = document.getElementById("backToTop");
    if (!btn) return;

    const toggle = () => btn.classList.toggle("is-visible", window.scrollY > 600);
    toggle();
    window.addEventListener("scroll", toggle, { passive: true });

    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  function initFooterYear() {
    const el = document.getElementById("year");
    if (el) el.textContent = new Date().getFullYear();
  }

  function init() {
    initLoader();
    initNavbar();
    initMarquee();
    initFaq();
    initGithub();
    initBackToTop();
    initFooterYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();