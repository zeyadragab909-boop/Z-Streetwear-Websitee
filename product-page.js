(function () {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get("id"), 10);
  const product = findProductById(id);

  // No valid product for this id — send the visitor back to the collection.
  if (!product) {
    window.location.replace("index.html#collection");
    return;
  }

  const index = PRODUCTS.findIndex((p) => p.id === product.id);
  const num = String(index + 1).padStart(2, "0");

  /* ---------------- Page metadata ---------------- */
  document.title = `${product.name} — Z Premium Streetwear`;
  const description = `${product.name} — $${product.price}. A statement piece designed for those who move differently. Shop the Z collection.`;
  const descEl = document.getElementById("pageDescription");
  const ogTitleEl = document.getElementById("ogTitle");
  const ogDescEl = document.getElementById("ogDescription");
  const ogImageEl = document.getElementById("ogImage");
  if (descEl) descEl.setAttribute("content", description);
  if (ogTitleEl) ogTitleEl.setAttribute("content", `${product.name} — Z`);
  if (ogDescEl) ogDescEl.setAttribute("content", description);
  if (ogImageEl) ogImageEl.setAttribute("content", product.image);

  /* ---------------- Render product details ---------------- */
  const ppImage = document.getElementById("ppImage");
  const ppNumber = document.getElementById("ppNumber");
  const ppName = document.getElementById("ppName");
  const ppPrice = document.getElementById("ppPrice");
  const ppOrderBtn = document.getElementById("ppOrderBtn");
  const ppAddToBagBtn = document.getElementById("ppAddToBagBtn");
  const sizeSelector = document.getElementById("sizeSelector");
  const sizeHint = document.getElementById("sizeHint");

  ppImage.src = product.image;
  ppImage.alt = `${product.name} — Z streetwear`;
  ppNumber.textContent = num;
  ppName.textContent = product.name;
  ppPrice.textContent = `$${product.price}`;

  let selectedSize = null;

  const sizes = product.sizes && product.sizes.length ? product.sizes : ["S", "M", "L", "XL"];
  sizes.forEach((size) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "size-option";
    btn.textContent = size;
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("click", () => {
      selectedSize = size;
      sizeHint.textContent = "";
      sizeSelector.querySelectorAll(".size-option").forEach((el) => {
        el.classList.remove("selected");
        el.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("selected");
      btn.setAttribute("aria-pressed", "true");
      syncOrderLink();
    });
    sizeSelector.appendChild(btn);
  });

  function syncOrderLink() {
    ppOrderBtn.href = buildWhatsAppUrl(buildOrderMessage(product, selectedSize));
  }
  syncOrderLink();

  ppOrderBtn.addEventListener("click", (e) => {
    if (!selectedSize) {
      e.preventDefault();
      sizeHint.textContent = "Please select a size first.";
    }
  });

  ppAddToBagBtn.addEventListener("click", () => {
    if (!selectedSize) {
      sizeHint.textContent = "Please select a size first.";
      return;
    }
    if (typeof window.addToCart === "function") {
      window.addToCart(product, selectedSize);
      ppAddToBagBtn.textContent = "ADDED ✓";
      setTimeout(() => {
        ppAddToBagBtn.textContent = "ADD TO BAG";
      }, 1400);
    }
  });

  /* ---------------- Related products ---------------- */
  const relatedGrid = document.getElementById("relatedGrid");
  if (relatedGrid) {
    const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);
    const frag = document.createDocumentFragment();

    related.forEach((p) => {
      const pIndex = PRODUCTS.findIndex((item) => item.id === p.id);
      const pNum = String(pIndex + 1).padStart(2, "0");
      const url = buildProductUrl(p);

      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `
        <a class="product-media" href="${url}" aria-label="View ${p.name} details">
          <img src="${p.image}" alt="${p.name} — Z streetwear" loading="lazy" />
          <span class="product-overlay"></span>
        </a>
        <div class="product-meta">
          <div class="product-meta-top">
            <span class="product-number">${pNum}</span>
            <span class="product-price">$${p.price}</span>
          </div>
          <h3 class="product-name">${p.name}</h3>
          <a class="product-view" href="${url}" aria-label="View ${p.name} details">
            VIEW PRODUCT <span class="arrow">→</span>
          </a>
        </div>
      `;
      frag.appendChild(card);
    });

    relatedGrid.appendChild(frag);
  }
})();
