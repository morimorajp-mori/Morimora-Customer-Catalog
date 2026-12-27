
/* =========================================
   MORIMORA BABY SHOP
   SUPABASE CUSTOMER CATALOG
========================================= */

// =========================================
// 1. SUPABASE CONNECTION
// =========================================

const SUPABASE_URL =
  "https://rkxadxjvemyjutyprxdx.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_RKh8zePYNdxrtPfGSZIbgQ_u6I7a7Xo";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// =========================================
// 2. SHOP SETTINGS
// =========================================

const WHATSAPP_NUMBER = "60166633293";

let products = [];
let flashSaleProduct = null;

let cart = new Map();
let selectedCategory = "All";
let searchTerm = "";

// =========================================
// 3. HELPER FUNCTIONS
// =========================================

const money = amount =>
  `RM ${Number(amount || 0).toFixed(2)}`;

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function whatsappLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// =========================================
// 4. LOAD PRODUCTS FROM SUPABASE
// =========================================

async function loadProducts() {
  const grid = document.getElementById("product-grid");

  if (grid) {
    grid.innerHTML = "<p>Loading products...</p>";
  }

  try {
    const { data, error } = await supabaseClient
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Product loading error:", error);

      if (grid) {
        grid.innerHTML =
          "<p>Unable to load products. Please try again later.</p>";
      }

      return;
    }

    // Load currently active Flash Sale products
    const { data: saleData, error: saleError } =
      await supabaseClient
        .from("active_flash_sale_products")
        .select("*");

    if (saleError) {
      console.error("Flash Sale loading error:", saleError);
    }

    const activeSales = saleData || [];

    const saleMap = new Map(
      activeSales.map(item => [String(item.id), item])
    );

    products = (data || []).map(item => {
      const sale = saleMap.get(String(item.id));

      return {
        id: item.id,
        name: item.name,
        description: item.description || "",
        category: item.category,
        price: Number(item.price),

        originalPrice: item.original_price !== null
          ? Number(item.original_price)
          : null,

        stock: Number(item.stock),
        image: item.image_url || "",

        variants: Array.isArray(item.variants)
          ? item.variants
          : [],

        isFlashSale: Boolean(sale),

        flashSalePrice: sale
          ? Number(sale.flash_sale_price)
          : null,

        flashSaleEnd: sale
          ? sale.flash_sale_end
          : null
      };
    });

    renderProducts();

    // Show the first active Flash Sale product
    flashSaleProduct = activeSales.length
      ? activeSales[0]
      : null;

    renderFlashSale();

  } catch (error) {
    console.error("Unexpected loading error:", error);

    if (grid) {
      grid.innerHTML =
        "<p>Unable to connect. Please refresh the page.</p>";
    }
  }
}

// =========================================
// 5. PRODUCT PRICE
// =========================================

function getProductPrice(product) {
  if (
    product.isFlashSale &&
    product.flashSalePrice !== null
  ) {
    return product.flashSalePrice;
  }

  return product.price;
}

// =========================================
// 6. PRODUCT STOCK STATUS
// =========================================

function stockStatus(stock) {
  if (stock <= 0) {
    return {
      text: "Out of Stock",
      className: "out"
    };
  }

  if (stock === 1) {
    return {
      text: "Low Stock · 1 left",
      className: "low"
    };
  }

  return {
    text: "In Stock",
    className: "in"
  };
}

// =========================================
// 7. DISPLAY PRODUCTS
// =========================================

function renderProducts() {
  const grid = document.getElementById("product-grid");

  if (!grid) return;

  const filtered = products.filter(product => {
    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    const searchContent =
      `${product.name} ${product.category} ${product.description}`
        .toLowerCase();

    const matchesSearch =
      searchContent.includes(searchTerm);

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
    const currentPrice = getProductPrice(product);

    const imageHTML = product.image
      ? `<img
          src="${escapeHTML(product.image)}"
          alt="${escapeHTML(product.name)}"
          loading="lazy"
        >`
      : `<span>🧸</span>`;

    // Display original price when available
    const comparePrice = product.isFlashSale
      ? product.price
      : product.originalPrice;

    const saleHTML =
      comparePrice !== null &&
      comparePrice !== undefined &&
      comparePrice > currentPrice
        ? `<del>${money(comparePrice)}</del>`
        : "";

    const variants = product.variants.length
      ? product.variants
      : ["Standard"];

    return `
      <article class="product-card">

        <div class="product-image">
          ${imageHTML}
        </div>

        <div class="product-info">

          <p class="product-category">
            ${escapeHTML(product.category)}
          </p>

          <h3>${escapeHTML(product.name)}</h3>

          <div class="product-price">
            ${money(currentPrice)}
            ${saleHTML}
          </div>

          ${product.isFlashSale
            ? `<p class="deal-tag">FLASH SALE</p>`
            : ""
          }

          <p class="stock-status ${status.className}">
            ${status.text}
          </p>

          <label
            class="variant-label"
            for="variant-${product.id}"
          >
            Select option
          </label>

          <select
            id="variant-${product.id}"
            class="variant-select"
          >
            ${variants.map(variant => `
              <option value="${escapeHTML(variant)}">
                ${escapeHTML(variant)}
              </option>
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
              WhatsApp
            </button>

          </div>

        </div>
      </article>
    `;
  }).join("");
}

// =========================================
// 8. WHATSAPP PRODUCT ENQUIRY
// =========================================

function askAboutProduct(product, variant) {
  const message =
    `Hello Morimora! I would like to enquire about:\n\n` +
    `Product: ${product.name}\n` +
    `Option: ${variant}\n` +
    `Price: ${money(getProductPrice(product))}\n\n` +
    `Is this item available?`;

  window.open(whatsappLink(message), "_blank");
}

// =========================================
// 9. SHOPPING CART
// =========================================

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
    .reduce(
      (sum, item) =>
        sum + getProductPrice(item.product) * item.quantity,
      0
    );

  if (cartCount) {
    cartCount.textContent = totalQuantity;
  }

  if (!cartItems || !cartSummary) return;

  if (cart.size === 0) {
    cartItems.innerHTML = `
      <p class="empty-cart">
        Your bag is currently empty.
      </p>
    `;
  } else {
    cartItems.innerHTML = [...cart.entries()]
      .map(([key, item]) => `
        <div class="cart-item">

          <div>
            <strong>${escapeHTML(item.product.name)}</strong>
            <p>${escapeHTML(item.variant)}</p>
            <p>${money(getProductPrice(item.product))} each</p>
          </div>

          <div class="cart-controls">

            <button
              data-decrease="${escapeHTML(key)}"
              aria-label="Decrease quantity"
            >−</button>

            <span>${item.quantity}</span>

            <button
              data-increase="${escapeHTML(key)}"
              aria-label="Increase quantity"
            >+</button>

            <button
              data-remove="${escapeHTML(key)}"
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
      Shipping fees and final order confirmation
      will be discussed on WhatsApp.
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

// =========================================
// 10. WHATSAPP CHECKOUT
// =========================================

function checkoutWhatsApp() {
  if (cart.size === 0) return;

  const lines = [...cart.values()].map(item =>
    `• ${item.product.name}\n` +
    `  Option: ${item.variant}\n` +
    `  Qty: ${item.quantity}\n` +
    `  Amount: ${money(
      getProductPrice(item.product) * item.quantity
    )}`
  );

  const subtotal = [...cart.values()]
    .reduce(
      (sum, item) =>
        sum + getProductPrice(item.product) * item.quantity,
      0
    );

  const message =
    `Hello Morimora! I would like to place an order:\n\n` +
    `${lines.join("\n\n")}\n\n` +
    `Subtotal: ${money(subtotal)}\n\n` +
    `Please confirm availability, shipping fees and payment details.\n` +
    `I understand that this order is not confirmed until Morimora replies.`;

  window.open(whatsappLink(message), "_blank");
}

// =========================================
// 11. FLASH SALE DISPLAY
// =========================================

function renderFlashSale() {
  const name = document.getElementById("weekly-name");
  const description = document.getElementById("weekly-description");
  const price = document.getElementById("weekly-price");
  const originalPrice = document.getElementById("weekly-original-price");
  const image = document.getElementById("weekly-image");
  const whatsapp = document.getElementById("weekly-whatsapp");

  if (!flashSaleProduct) {
    if (name) name.textContent = "No Active Flash Sale";

    if (description) {
      description.textContent =
        "Stay tuned for our next special offer.";
    }

    if (price) price.textContent = "";
    if (originalPrice) originalPrice.textContent = "";
    if (image) image.textContent = "🎀";

    if (whatsapp) whatsapp.hidden = true;

    const countdown =
      document.getElementById("weekly-countdown");

    if (countdown) {
      countdown.textContent = "Coming soon";
    }

    return;
  }

  const productName = flashSaleProduct.name;
  const salePrice = Number(flashSaleProduct.flash_sale_price);
  const original = Number(flashSaleProduct.original_price);

  if (name) name.textContent = productName;

  if (description) {
    description.textContent =
      flashSaleProduct.description ||
      "A special little treat for your little one.";
  }

  if (price) {
    price.textContent = money(salePrice);
  }

  if (originalPrice) {
    originalPrice.textContent = money(original);
  }

  if (image) {
    image.innerHTML = flashSaleProduct.image_url
      ? `<img
          src="${escapeHTML(flashSaleProduct.image_url)}"
          alt="${escapeHTML(productName)}"
          loading="lazy"
        >`
      : "🎀";
  }

  if (whatsapp) {
    whatsapp.hidden = false;

    whatsapp.onclick = () => {
      const message =
        `Hello Morimora! I am interested in your Flash Sale:\n\n` +
        `Product: ${productName}\n` +
        `Sale Price: ${money(salePrice)}\n` +
        `Original Price: ${money(original)}\n\n` +
        `Is this offer still available?`;

      window.open(whatsappLink(message), "_blank");
    };
  }

  updateCountdown();
}

// =========================================
// 12. FLASH SALE COUNTDOWN
// =========================================

function updateCountdown() {
  const countdown =
    document.getElementById("weekly-countdown");

  if (!countdown) return;

  if (!flashSaleProduct) {
    countdown.textContent = "Coming soon";
    return;
  }

  const endTime =
    new Date(flashSaleProduct.flash_sale_end).getTime();

  const remaining = endTime - Date.now();

  if (remaining <= 0) {
    countdown.textContent = "Flash Sale ended";

    if (!updateCountdown.refreshing) {
      updateCountdown.refreshing = true;

      loadProducts().finally(() => {
        updateCountdown.refreshing = false;
      });
    }

    return;
  }

  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  countdown.textContent =
    `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

// =========================================
// 13. PAGE EVENTS
// =========================================

function setupEvents() {
  document.addEventListener("click", event => {

    const addButton = event.target.closest("[data-add]");

    if (addButton) {
      const product = products.find(
        item => String(item.id) === addButton.dataset.add
      );

      if (!product) return;

      const select =
        document.getElementById(`variant-${product.id}`);

      if (select) {
        addToCart(product, select.value);
      }

      return;
    }

    const inquiryButton = event.target.closest("[data-inquiry]");

    if (inquiryButton) {
      const product = products.find(
        item => String(item.id) === inquiryButton.dataset.inquiry
      );

      if (!product) return;

      const select =
        document.getElementById(`variant-${product.id}`);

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

    const categoryLink =
      event.target.closest("[data-category-link]");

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

      const mobileMenu =
        document.getElementById("mobile-menu");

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
      const mobileMenu =
        document.getElementById("mobile-menu");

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

// =========================================
// 14. INITIALIZE WEBSITE
// =========================================

document.addEventListener("DOMContentLoaded", async () => {
  renderCart();
  setupEvents();

  await loadProducts();

  setInterval(updateCountdown, 1000);
});




