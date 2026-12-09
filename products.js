/* Centralized product data — single source of truth for the collection. */
const DEFAULT_SIZES = ["S", "M", "L", "XL"];

const PRODUCTS = [
  { id: 1,  name: "CYBER FACE",   price: 25, image: "assets/products/cyber-face.webp", sizes: DEFAULT_SIZES },
  { id: 2,  name: "VOID LINE",    price: 20, image: "assets/products/void-line.webp", sizes: DEFAULT_SIZES },
  { id: 3,  name: "ZERO SIGNAL",  price: 25, image: "assets/products/zero-signal.webp", sizes: DEFAULT_SIZES },
  { id: 4,  name: "NIGHT SHIFT",  price: 25, image: "assets/products/night-shift.webp", sizes: DEFAULT_SIZES },
  { id: 5,  name: "THE WATCHER",  price: 25, image: "assets/products/the-watcher.webp", sizes: DEFAULT_SIZES },
  { id: 6,  name: "MOON WALKER",  price: 20, image: "assets/products/moon-walker.webp", sizes: DEFAULT_SIZES },
  { id: 7,  name: "SHATTERED",    price: 25, image: "assets/products/shattered.webp", sizes: DEFAULT_SIZES },
  { id: 8,  name: "REBIRTH",      price: 20, image: "assets/products/rebirth.webp", sizes: DEFAULT_SIZES },
  { id: 9,  name: "BLACKOUT",     price: 20, image: "assets/products/blackout.webp", sizes: DEFAULT_SIZES },
  { id: 10, name: "AFTER DARK",   price: 20, image: "assets/products/after-dark.webp", sizes: DEFAULT_SIZES },
];

function findProductById(id) {
  return PRODUCTS.find((p) => p.id === id) || null;
}

const WHATSAPP_NUMBER = "201067723294";

function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function buildOrderMessage(product, size) {
  const sizeText = size ? ` (Size: ${size})` : "";
  return `Hello Z, I'm interested in ordering ${product.name}${sizeText} for $${product.price}.`;
}

function buildGenericWhatsAppUrl() {
  return buildWhatsAppUrl("Hello Z, I'd like to know more about the collection.");
}

/* Build one combined WhatsApp message for a multi-item cart checkout.
   items: [{ product, size, qty }] */
function buildCartMessage(items) {
  const lines = items.map((entry) => {
    const sizeText = entry.size ? ` (${entry.size})` : "";
    return `- ${entry.product.name}${sizeText} x${entry.qty} ($${entry.product.price * entry.qty})`;
  });
  const total = items.reduce((sum, entry) => sum + entry.product.price * entry.qty, 0);
  return [
    "Hello Z, I'd like to order:",
    ...lines,
    `Total: $${total}`,
  ].join("\n");
}

/* Build a shareable absolute-ish URL for a single product's page. */
function buildProductUrl(product) {
  return `product.html?id=${product.id}`;
}
