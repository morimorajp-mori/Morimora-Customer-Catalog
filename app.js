// SUPABASE CONNECTION

const SUPABASE_URL =
  "https://rkxadxjvemyjutyprxdx.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_RKh8zePYNdxrtPfGSZIbgQ_u6I7a7Xo";

const supabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
const WHATSAPP_NUMBER = "60166633293";

// Demo Flash Sale end date.
// Update this date when starting a new promotion.
const FLASH_SALE_END = new Date("2027-01-03T23:59:59+08:00");

const products = [
  {
    id: 1,
    name: "Baby Cotton Towel",
    category: "Bath Essentials",
    price: 19.90,
    stock: 25,
    image: "🧺",
    variants: ["50 × 70cm", "70 × 80cm"]
  },
  {
    id: 2,
    name: "Waterproof Baby Bib",
    category: "Feeding Essentials",
    price: 5.90,
    stock: 1,
    image: "🍼",
    variants: ["Style A", "Style B"]
  },
  {
    id: 3,
    name: "Baby Socks Set",
    category: "Baby Clothing",
    price: 11.90,
    stock: 40,
    image: "🧦",
    variants: ["Small", "Medium", "Large"]
  },
  {
    id: 4,
    name: "Baby Clothing",
    category: "Baby Clothing",
    price: 29.90,
    stock: 0,
    image: "👕",
    variants: ["0–3 months", "3–6 months", "6–9 months"]
  },
  {
    id: 5,
    name: "Soft Baby Washcloth",
    category: "Bath Essentials",
    price: 8.90,
    stock: 3,
    image: "🧼",
    variants: ["Single", "Pack of 3"]
  },
  {
    id: 6,
    name: "Cotton Baby Mittens",
    category: "Baby Clothing",
    price: 7.90,
    stock: 18,
    image: "🧤",
    variants: ["Newborn", "Standard"]
  }
];

// Demo Flash Sale product.
// Replace with your actual promotion details.
const flashSaleProduct = {
  name: "Flash Sale Product",
  description: "A special little treat for your little one.",
  price: 15.90,
  originalPrice: 19.90,
  image: "🎀"
};

let cart = new Map();
let selectedCategory = "All";
let searchTerm = "";

const money = amount => `RM ${amount.toFixed(2)}`;

function whatsappLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// PRODUCT STOCK STATUS

function stockStatus(stock) {
  if (stock <= 0) {
    return { text: "Out of Stock", className: "out" };
  }

  if (stock <= 1) {
    return { text: `Low Stock · ${stock} left`, className: "low" };
  }

  return { text: "In Stock", className: "in" };
}

// PRODUCT DISPLAY

function renderProducts() {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  const filtered = products.filter(product => {
    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    const searchContent =
      `${product.name} ${product.category}`.toLowerCase();

    const matchesSearch = searchContent.includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  if (!filtered.length) {
    grid.innerHTML = `
      <p class="empty-message">
        No products found. Please try another search.
      </p>
    `;
    return;
  }

  grid.innerHTML = filtered.map(product => {
    const status = stockStatus(product.stock);

    return `
      <article class="product-card">
        <div class="product-image">
          <span>${product.image}</span>
        </div>

        <div class="product-info">
          <p class="product-category">${product.category}</p>

          <h3>${product.name}</h3>

          <p class="product-price">${money(product.price)}</p>

          <p class="stock-status ${status.className}">
            ${status.text}
          </p>

          <label class="variant-label" for="variant-${product.id}">
            Select option
          </label>

          <select id="variant-${product.id}" class="variant-select">
            ${product.variants.map(variant => `
              <option value="${variant}">${variant}</option>
            `).join("")}
          </select>

          <div class="product-actions">

            <button
              class="add-to-cart"
              data-add="${product.id}"
              ${product.stock <= 0 ? "disabled" : ""}
            >
              Add to Bag
            </button>

            <button
              class="whatsapp-inquiry"
              data-inquiry="${product.id}"
            >
              Ask on WhatsApp ↗
            </button>

          </div>
        </div>
      </article>
    `;
  }).join("");
}

// WHATSAPP PRODUCT ENQUIRY

function askAboutProduct(product, variant) {
  const message =
    `Hello Morimora! I would like to enquire about:\n\n` +
    `Product: ${product.name}\n` +
    `Option: ${variant}\n` +
    `Price: ${money(product.price)}\n\n` +
    `Is this item available?`;

  window.open(whatsappLink(message), "_blank");
}

// SHOPPING CART

function addToCart(product, variant) {
  if (product.stock <= 0) return;

  const key = `${product.id}::${variant}`;
  const existing = cart.get(key);
  const currentQty = existing ? existing.quantity : 0;

  if (currentQty >= product.stock) {
    alert("Sorry, the available stock limit has been reached.");
    return;
  }

  cart.set(key, {
    product,
    variant,
    quantity: currentQty + 1
  });

  renderCart();
  openCart();
}

function renderCart() {
  const cartItems = document.getElementById("cart-items");
  const cartCount = document.getElementById("cart-count");
  const cartSummary = document.getElementById("cart-summary");

  const totalQuantity = [...cart.values()]
    .reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = [...cart.values()]
    .reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  if (cartCount) {
    cartCount.textContent = totalQuantity;
  }

  if (!cartItems || !cartSummary) return;

  if (cart.size === 0) {
    cartItems.innerHTML = `
      <p class="empty-cart">Your bag is currently empty.</p>
    `;
  } else {
    cartItems.innerHTML = [...cart.entries()].map(([key, item]) => `
      <div class="cart-item">

        <div>
          <strong>${item.product.name}</strong>
          <p>${item.variant}</p>
          <p>${money(item.product.price)} each</p>
        </div>

        <div class="cart-controls">

          <button
            data-decrease="${key}"
            aria-label="Decrease quantity"
          >−</button>

          <span>${item.quantity}</span>

          <button
            data-increase="${key}"
            aria-label="Increase quantity"
          >+</button>

          <button
            data-remove="${key}"
            aria-label="Remove item"
          >×</button>

        </div>
      </div>
    `).join("");
  }

  cartSummary.innerHTML = `
    <div class="cart-total">
      <span>Subtotal</span>
      <strong>${money(subtotal)}</strong>
    </div>

    <p class="cart-note">
      Shipping fees and final order confirmation will be discussed on WhatsApp.
    </p>

    <button
      id="checkout-whatsapp"
      class="checkout-button"
      ${cart.size === 0 ? "disabled" : ""}
    >
      Order via WhatsApp
    </button>
  `;
}

function openCart() {
  const modal = document.getElementById("cart-modal");
  if (modal) modal.hidden = false;
}

function closeCart() {
  const modal = document.getElementById("cart-modal");
  if (modal) modal.hidden = true;
}

// WHATSAPP CHECKOUT

function checkoutWhatsApp() {
  if (cart.size === 0) return;

  const lines = [...cart.values()].map(item =>
    `• ${item.product.name}\n` +
    `  Option: ${item.variant}\n` +
    `  Qty: ${item.quantity}\n` +
    `  Amount: ${money(item.product.price * item.quantity)}`
  );

  const subtotal = [...cart.values()]
    .reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const message =
    `Hello Morimora! I would like to place an order:\n\n` +
    `${lines.join("\n\n")}\n\n` +
    `Subtotal: ${money(subtotal)}\n\n` +
    `Please confirm availability, shipping fees and payment details.\n` +
    `I understand that this order is not confirmed until Morimora replies.`;

  window.open(whatsappLink(message), "_blank");
}

// FLASH SALE

function renderFlashSale() {
  const name = document.getElementById("weekly-name");
  const description = document.getElementById("weekly-description");
  const price = document.getElementById("weekly-price");
  const originalPrice = document.getElementById("weekly-original-price");
  const image = document.getElementById("weekly-image");
  const whatsapp = document.getElementById("weekly-whatsapp");

  if (name) name.textContent = flashSaleProduct.name;

  if (description) {
    description.textContent = flashSaleProduct.description;
  }

  if (price) {
    price.textContent = money(flashSaleProduct.price);
  }

  if (originalPrice) {
    originalPrice.textContent = money(flashSaleProduct.originalPrice);
  }

  if (image) {
    image.textContent = flashSaleProduct.image;
  }

  if (whatsapp) {
    whatsapp.addEventListener("click", () => {
      const message =
        `Hello Morimora! I am interested in your Flash Sale:\n\n` +
        `Product: ${flashSaleProduct.name}\n` +
        `Sale Price: ${money(flashSaleProduct.price)}\n` +
        `Original Price: ${money(flashSaleProduct.originalPrice)}\n\n` +
        `Is this offer still available?`;

      window.open(whatsappLink(message), "_blank");
    });
  }

  updateCountdown();
}

// FLASH SALE COUNTDOWN

function updateCountdown() {
  const countdown = document.getElementById("weekly-countdown");
  if (!countdown) return;

  const remaining = FLASH_SALE_END.getTime() - Date.now();

  if (remaining <= 0) {
    countdown.textContent = "Flash Sale ended";
    return;
  }

  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  countdown.textContent =
    `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

// PAGE EVENTS

function setupEvents() {
  document.addEventListener("click", event => {

    const addButton = event.target.closest("[data-add]");

    if (addButton) {
      const product = products.find(
        item => item.id === Number(addButton.dataset.add)
      );

      if (!product) return;

      const select = document.getElementById(`variant-${product.id}`);

      if (select) {
        addToCart(product, select.value);
      }

      return;
    }

    const inquiryButton = event.target.closest("[data-inquiry]");

    if (inquiryButton) {
      const product = products.find(
        item => item.id === Number(inquiryButton.dataset.inquiry)
      );

      if (!product) return;

      const select = document.getElementById(`variant-${product.id}`);

      if (select) {
        askAboutProduct(product, select.value);
      }

      return;
    }

    const increaseButton = event.target.closest("[data-increase]");

    if (increaseButton) {
      const item = cart.get(increaseButton.dataset.increase);

      if (item && item.quantity < item.product.stock) {
        item.quantity++;
        renderCart();
      }

      return;
    }

    const decreaseButton = event.target.closest("[data-decrease]");

    if (decreaseButton) {
      const key = decreaseButton.dataset.decrease;
      const item = cart.get(key);

      if (item) {
        item.quantity--;

        if (item.quantity <= 0) {
          cart.delete(key);
        }

        renderCart();
      }

      return;
    }

    const removeButton = event.target.closest("[data-remove]");

    if (removeButton) {
      cart.delete(removeButton.dataset.remove);
      renderCart();
      return;
    }

    const categoryLink = event.target.closest("[data-category-link]");

    if (categoryLink) {
      event.preventDefault();

      selectedCategory =
        categoryLink.dataset.categoryLink || "All";

      document.querySelectorAll(".category-chip").forEach(chip => {
        chip.classList.toggle(
          "active",
          (chip.dataset.categoryLink || "All") === selectedCategory
        );
      });

      renderProducts();

      const mobileMenu = document.getElementById("mobile-menu");

      if (mobileMenu) {
        mobileMenu.hidden = true;
      }

      return;
    }

    if (event.target.closest("#open-cart")) {
      openCart();
      return;
    }

    if (event.target.closest("#close-cart")) {
      closeCart();
      return;
    }

    if (event.target.closest("#checkout-whatsapp")) {
      checkoutWhatsApp();
      return;
    }

    if (event.target.closest("#menu-toggle")) {
      const mobileMenu = document.getElementById("mobile-menu");

      if (mobileMenu) {
        mobileMenu.hidden = !mobileMenu.hidden;
      }
    }
  });

  const search = document.getElementById("search");

  if (search) {
    search.addEventListener("input", event => {
      searchTerm = event.target.value.trim().toLowerCase();
      renderProducts();
    });
  }

  const modal = document.getElementById("cart-modal");

  if (modal) {
    modal.addEventListener("click", event => {
      if (event.target === modal) {
        closeCart();
      }
    });
  }
}

// INITIALIZE

document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderCart();
  renderFlashSale();
  setupEvents();

  setInterval(updateCountdown, 1000);
});

