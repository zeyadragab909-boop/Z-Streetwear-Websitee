/* ---------------- Shared site chrome ----------------
   Loaded on every page: loader, WhatsApp links, navbar scroll state,
   mobile menu, smooth in-page scrolling, and reveal-on-scroll animations. */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------------- Loading screen ---------------- */
  const loader = document.getElementById("loader");

  function hideLoader() {
    if (!loader) return;
    loader.classList.add("loader-hidden");
    document.body.classList.remove("loading");
  }

  if (loader) {
    document.body.classList.add("loading");
    if (prefersReducedMotion) {
      hideLoader();
    } else {
      const minDisplay = new Promise((resolve) => setTimeout(resolve, 700));
      const pageReady = new Promise((resolve) => {
        if (document.readyState === "complete") resolve();
        else window.addEventListener("load", resolve, { once: true });
      });
      Promise.all([minDisplay, pageReady]).then(hideLoader);
      // Safety net in case load event is delayed by slow assets.
      setTimeout(hideLoader, 3500);
    }
  }

  /* ---------------- Static WhatsApp / order links ---------------- */
  const genericUrl = buildGenericWhatsAppUrl();
  [
    "navOrderBtn",
    "mobileOrderBtn",
    "heroOrderBtn",
    "finalCtaBtn",
    "contactWhatsapp",
    "footerWhatsapp",
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = genericUrl;
  });

  /* ---------------- Navbar scroll state + progress bar ---------------- */
  const navbar = document.getElementById("navbar");
  const scrollProgress = document.getElementById("scrollProgress");

  function onScroll() {
    if (navbar) {
      if (window.scrollY > 40) navbar.classList.add("scrolled");
      else navbar.classList.remove("scrolled");
    }

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
      scrollProgress.style.width = progress + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- Mobile menu ---------------- */
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  function openMobileMenu() {
    if (!mobileMenu || !hamburgerBtn) return;
    mobileMenu.classList.add("open");
    hamburgerBtn.classList.add("active");
    hamburgerBtn.setAttribute("aria-expanded", "true");
    mobileMenu.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }
  function closeMobileMenu() {
    if (!mobileMenu || !hamburgerBtn) return;
    mobileMenu.classList.remove("open");
    hamburgerBtn.classList.remove("active");
    hamburgerBtn.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }
  if (hamburgerBtn) {
    hamburgerBtn.addEventListener("click", () => {
      if (mobileMenu.classList.contains("open")) closeMobileMenu();
      else openMobileMenu();
    });
  }
  // Exposed so cart.js (mobile "bag" button) and page-specific scripts can close the menu.
  window.closeMobileMenu = closeMobileMenu;

  /* ---------------- Smooth scrolling for in-page anchors ---------------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href");
      // Guard against anchors whose href starts with "#" at page-load time
      // but gets swapped for a real URL later (e.g. WhatsApp links).
      if (targetId.startsWith("#") && targetId.length > 1) {
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          closeMobileMenu();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobileMenu && mobileMenu.classList.contains("open")) {
      closeMobileMenu();
    }
  });

  /* ---------------- Scroll reveal animations ---------------- */
  if (prefersReducedMotion) {
    document.querySelectorAll(".reveal-up").forEach((el) => el.classList.add("in-view"));
    // Elements added later (e.g. the product grid) also just get shown immediately.
    window.observeReveal = (el) => el.classList.add("in-view");
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(".reveal-up").forEach((el) => observer.observe(el));

    // Exposed so scripts that inject .reveal-up elements *after* this file has
    // already run its initial querySelectorAll (e.g. script.js building the
    // product grid) can register them too — otherwise those elements are never
    // observed and stay stuck at opacity: 0 forever.
    window.observeReveal = (el) => observer.observe(el);
  }

  window.prefersReducedMotionZ = prefersReducedMotion;
})();
