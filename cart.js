/* ---------------- Cart (shopping bag) ----------------
   Shared across every page (index.html + product.html).
   Works as long as the page includes the cart drawer markup
   and loads products.js before this file. */
(function () {
  "use strict";

  const cartOverlay = document.getElementById("cartOverlay");
  const cartItemsEl = document.getElementById("cartItems");

  // Page doesn't have a cart drawer — nothing to wire up.
  if (!cartOverlay || !cartItemsEl) return;

  const CART_STORAGE_KEY = "z_cart_v1";
  const cartBtn = document.getElementById("cartBtn");
  const mobileCartBtn = document.getElementById("mobileCartBtn");
  const cartCloseBtn = document.getElementById("cartCloseBtn");
  const cartTotalEl = document.getElementById("cartTotal");
  const cartCountEls = [document.getElementById("cartCount"), document.getElementById("mobileCartCount")];
  const cartCheckoutBtn = document.getElementById("cartCheckoutBtn");
  const cartEmptyBrowseBtn = document.getElementById("cartEmptyBrowseBtn");

  let cart = loadCart();

  function loadCart() {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      // Re-attach full product objects (in case prices/names change later).
      return parsed
        .map((entry) => {
          const product = PRODUCTS.find((p) => p.id === entry.id);
          return product ? { product, size: entry.size || null, qty: entry.qty } : null;
        })
        .filter(Boolean);
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      const serializable = cart.map((entry) => ({
        id: entry.product.id,
        size: entry.size || null,
        qty: entry.qty,
      }));
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(serializable));
    } catch (e) {
      /* localStorage unavailable — cart still works for this session */
    }
  }

  function findEntry(productId, size) {
    const normalizedSize = size || null;
    return cart.find((e) => e.product.id === productId && (e.size || null) === normalizedSize);
  }

  // size is optional — items added without a size (legacy / quick add) are tracked separately from sized ones.
  function addToCart(product, size) {
    const existing = findEntry(product.id, size);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ product, size: size || null, qty: 1 });
    }
    saveCart();
    renderCart();
    bumpCartCount();
  }

  function updateQty(productId, size, delta) {
    const entry = findEntry(productId, size);
    if (!entry) return;
    entry.qty += delta;
    if (entry.qty <= 0) {
      cart = cart.filter((e) => e !== entry);
    }
    saveCart();
    renderCart();
  }

  function removeFromCart(productId, size) {
    const normalizedSize = size || null;
    cart = cart.filter((e) => !(e.product.id === productId && (e.size || null) === normalizedSize));
    saveCart();
    renderCart();
  }

  function bumpCartCount() {
    cartCountEls.forEach((el) => {
      if (!el) return;
      el.classList.remove("bump");
      // Force reflow so the animation can restart.
      void el.offsetWidth;
      el.classList.add("bump");
    });
  }

  function cartTotalCount() {
    return cart.reduce((sum, entry) => sum + entry.qty, 0);
  }

  function cartTotalPrice() {
    return cart.reduce((sum, entry) => sum + entry.qty * entry.product.price, 0);
  }

  function renderCart() {
    const count = cartTotalCount();
    cartCountEls.forEach((el) => {
      if (el) el.textContent = String(count);
    });

    cartOverlay.classList.toggle("empty", cart.length === 0);

    cartItemsEl.innerHTML = "";
    cart.forEach((entry) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      const sizeLabel = entry.size ? `<span class="cart-item-size">Size ${entry.size}</span>` : "";
      row.innerHTML = `
        <div class="cart-item-image">
          <img src="${entry.product.image}" alt="${entry.product.name}" />
        </div>
        <div class="cart-item-info">
          <h4>${entry.product.name}</h4>
          ${sizeLabel}
          <span class="cart-item-price">$${entry.product.price}</span>
          <div class="cart-item-qty">
            <button type="button" aria-label="Decrease quantity" data-action="dec">−</button>
            <span>${entry.qty}</span>
            <button type="button" aria-label="Increase quantity" data-action="inc">+</button>
          </div>
        </div>
        <button class="cart-item-remove" aria-label="Remove ${entry.product.name} from bag">×</button>
      `;

      row.querySelector('[data-action="inc"]').addEventListener("click", () =>
        updateQty(entry.product.id, entry.size, 1)
      );
      row.querySelector('[data-action="dec"]').addEventListener("click", () =>
        updateQty(entry.product.id, entry.size, -1)
      );
      row.querySelector(".cart-item-remove").addEventListener("click", () =>
        removeFromCart(entry.product.id, entry.size)
      );

      cartItemsEl.appendChild(row);
    });

    cartTotalEl.textContent = `$${cartTotalPrice()}`;
    cartCheckoutBtn.href = cart.length > 0 ? buildWhatsAppUrl(buildCartMessage(cart)) : "#";
  }

  function openCart() {
    renderCart();
    cartOverlay.classList.add("open");
    cartOverlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    cartCloseBtn.focus();
  }

  function closeCart() {
    cartOverlay.classList.remove("open");
    cartOverlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  if (cartBtn) cartBtn.addEventListener("click", openCart);
  if (mobileCartBtn)
    mobileCartBtn.addEventListener("click", () => {
      if (typeof window.closeMobileMenu === "function") window.closeMobileMenu();
      openCart();
    });
  if (cartCloseBtn) cartCloseBtn.addEventListener("click", closeCart);
  if (cartOverlay)
    cartOverlay.addEventListener("click", (e) => {
      if (e.target === cartOverlay) closeCart();
    });
  if (cartEmptyBrowseBtn) cartEmptyBrowseBtn.addEventListener("click", closeCart);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cartOverlay.classList.contains("open")) closeCart();
  });

  renderCart();

  // Expose what other pages/scripts need (product page's Add to Bag button, script.js's modal).
  window.addToCart = addToCart;
  window.openCart = openCart;
})();
