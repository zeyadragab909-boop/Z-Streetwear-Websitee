/* ---------------- index.html-only behavior ----------------
   Shared chrome (loader, navbar, mobile menu, smooth scroll, reveal)
   lives in site.js. Cart lives in cart.js. This file covers what's
   unique to the homepage: hero video, parallax, the product grid,
   and the quick-view modal. */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------------- Hero video ---------------- */
  const heroBg = document.querySelector(".hero-bg");
  const heroVideo = document.getElementById("heroVideo");

  if (heroBg && heroVideo) {
    if (prefersReducedMotion) {
      // Respect reduced motion: show the static poster instead of an autoplaying video.
      heroVideo.pause();
      heroVideo.removeAttribute("autoplay");
      heroBg.classList.add("no-video");
    } else {
      let videoStarted = false;

      const showFallback = () => {
        if (!videoStarted) heroBg.classList.add("no-video");
      };

      heroVideo.addEventListener("error", showFallback);

      // Confirms actual playback started (not just that play() resolved),
      // so the fallback stays correct even if the video stalls after that.
      heroVideo.addEventListener("playing", () => {
        videoStarted = true;
        heroBg.classList.remove("no-video");
      });

      // Some mobile browsers block autoplay even when muted; make sure it kicks in.
      const playPromise = heroVideo.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(showFallback);
      }

      // Safety net: some browsers (e.g. Chrome opening the file directly via
      // file:// instead of a server) silently fail to load video without ever
      // firing an "error" event or rejecting play(). If nothing has actually
      // started playing within 2s, fall back to the static poster image.
      setTimeout(showFallback, 2000);
    }
  }

  /* ---------------- Parallax (hero + brand statement backgrounds) ---------------- */
  const heroBgImg = document.querySelector(".hero-video, .hero-fallback-img");
  const brandBgImg = document.querySelector(".brand-statement-bg img");
  const heroSection = document.getElementById("top");
  const brandSection = document.getElementById("brandStatement");

  let ticking = false;

  function updateParallax() {
    if (prefersReducedMotion) return;

    if (heroBgImg && heroSection) {
      const rect = heroSection.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const offset = rect.top * -0.15;
        heroBgImg.style.transform = `translateY(${offset}px) scale(1.06)`;
      }
    }

    if (brandBgImg && brandSection) {
      const rect = brandSection.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
        const offset = (progress - 0.5) * 60;
        brandBgImg.style.transform = `translateY(${offset}px)`;
      }
    }
  }

  function onParallaxScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateParallax();
        ticking = false;
      });
      ticking = true;
    }
  }
  window.addEventListener("scroll", onParallaxScroll, { passive: true });
  onParallaxScroll();

  /* ---------------- Render product grid ---------------- */
  const grid = document.getElementById("productGrid");

  function renderProducts() {
    if (!grid) return;
    const frag = document.createDocumentFragment();

    PRODUCTS.forEach((product, index) => {
      const num = String(index + 1).padStart(2, "0");
      const url = buildProductUrl(product);

      const card = document.createElement("article");
      card.className = "product-card reveal-up";
      card.dataset.id = product.id;

      card.innerHTML = `
        <a class="product-media" href="${url}" aria-label="View ${product.name} details">
          <img src="${product.image}" alt="${product.name} — Z streetwear" loading="lazy" />
          <span class="product-overlay"></span>
        </a>
        <div class="product-meta">
          <div class="product-meta-top">
            <span class="product-number">${num}</span>
            <span class="product-price">$${product.price}</span>
          </div>
          <h3 class="product-name">${product.name}</h3>
          <a class="product-view" href="${url}" aria-label="View ${product.name} details">
            VIEW PRODUCT <span class="arrow">→</span>
          </a>
        </div>
      `;

      frag.appendChild(card);
    });

    grid.appendChild(frag);

    // These cards were created after site.js's initial reveal-up setup ran,
    // so they need to be registered with it manually (see site.js).
    if (typeof window.observeReveal === "function") {
      grid.querySelectorAll(".reveal-up").forEach((el) => window.observeReveal(el));
    } else {
      grid.querySelectorAll(".reveal-up").forEach((el) => el.classList.add("in-view"));
    }
  }
  renderProducts();

  /* ---------------- Product quick-view modal ----------------
     Kept for completeness, but nothing currently opens it since
     product cards now link straight to their own page. */
  const modalOverlay = document.getElementById("modalOverlay");
  const modalImage = document.getElementById("modalImage");
  const modalNumber = document.getElementById("modalNumber");
  const modalProductName = document.getElementById("modalProductName");
  const modalPrice = document.getElementById("modalPrice");
  const modalOrderBtn = document.getElementById("modalOrderBtn");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalAddToBagBtn = document.getElementById("modalAddToBagBtn");

  let lastFocusedEl = null;
  let currentModalProduct = null;

  function openModal(product, num) {
    lastFocusedEl = document.activeElement;
    currentModalProduct = product;

    modalImage.src = product.image;
    modalImage.alt = `${product.name} — Z streetwear`;
    modalNumber.textContent = num;
    modalProductName.textContent = product.name;
    modalPrice.textContent = `$${product.price}`;
    modalOrderBtn.href = buildWhatsAppUrl(buildOrderMessage(product));

    modalOverlay.classList.add("open");
    modalOverlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    modalCloseBtn.focus();
  }

  function closeModal() {
    modalOverlay.classList.remove("open");
    modalOverlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocusedEl) lastFocusedEl.focus();
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalOverlay) {
    modalOverlay.addEventListener("click", (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }
  if (modalAddToBagBtn) {
    modalAddToBagBtn.addEventListener("click", () => {
      if (currentModalProduct && typeof window.addToCart === "function") {
        window.addToCart(currentModalProduct);
        modalAddToBagBtn.textContent = "ADDED ✓";
        setTimeout(() => {
          modalAddToBagBtn.textContent = "ADD TO BAG";
        }, 1400);
      }
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalOverlay && modalOverlay.classList.contains("open")) {
      closeModal();
    }
  });
})();
