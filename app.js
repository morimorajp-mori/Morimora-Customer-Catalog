
const WHATSAPP_NUMBER = "60166633293";
const LOW_STOCK_THRESHOLD = 1;

const WEEKLY_OFFER_END = new Date("2027-01-03T23:59:59+08:00").getTime();

const weeklyOffer = {
  id: "W001",
  name: "Weekly Special Product",
  description: "Our selected special for this week.",
  price: 15.90,
  originalPrice: 19.90,
  emoji: "🎀"
};

const products = [
  {
    id: "P001",
    name: "Baby Cotton Towel",
    category: "Bath Essentials",
    price: 19.90,
    stock: 25,
    emoji: "🧺",
    variants: ["50 × 70 cm", "70 × 80 cm"]
  },
  {
    id: "P002",
    name: "Waterproof Baby Bib",
    category: "Feeding Essentials",
    price: 5.90,
    stock: 1,
    emoji: "🍼",
    variants: ["Style A", "Style B"]
  },
  {
    id: "P003",
    name: "Baby Socks Set",
    category: "Baby Clothing",
    price: 11.90,
    stock: 40,
    emoji: "🧦",
    variants: ["Small", "Medium", "Large"]
  },
  {
    id: "P004",
    name: "Baby Clothing",
    category: "Baby Clothing",
    price: 29.90,
    stock: 0,
    emoji: "👕",
    variants: ["0–3 months", "3–6 months", "6–9 months"]
  },
  {
    id: "P005",
    name: "Soft Baby Washcloth",
    category: "Bath Essentials",
    price: 8.90,
    stock: 3,
    emoji: "🧼",
    variants: ["Single", "Pack of 3"]
  },
  {
    id: "P006",
    name: "Cotton Baby Mittens",
    category: "Baby Clothing",
    price: 7.90,
    stock: 18,
    emoji: "🧤",
    variants: ["Newborn", "Standard"]
  }
];

const cart = new Map();

const money = value => `RM ${Number(value).toFixed(2)}`;

function stockStatus(stock) {
  if (stock <= 0) {
    return { label: "Out of Stock", className: "out" };
  }

  if (stock <= LOW_STOCK_THRESHOLD) {
    return { label: `Low Stock · ${stock} left`, className: "low" };
  }

  return { label: "In Stock", className: "" };
}

function whatsappUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function askAboutProduct(product) {
  const message = [
    "Hello Morimora Baby Shop!",
    "I would like to ask about this product:",
    "",
    `Product: ${product.name}`,
    `Price: ${money(product.price)}`,
    "Please confirm availability. Thank you!"
  ].join("\n");

  window.open(whatsappUrl(message), "_blank");
}

function renderWeeklyOffer() {
  document.getElementById("weekly-name").textContent = weeklyOffer.name;
  document.getElementById("weekly-description").textContent = weeklyOffer.description;
  document.getElementById("weekly-price").textContent = money(weeklyOffer.price);
  document.getElementById("weekly-original-price").textContent = money(weeklyOffer.originalPrice);
  document.getElementById("weekly-image").textContent = weeklyOffer.emoji;

  document.getElementById("weekly-whatsapp").addEventListener("click", () => {
    const message = [
      "Hello Morimora Baby Shop!",
      "I would like to order the Weekly Special:",
      "",
      `Product: ${weeklyOffer.name}`,
      `Price: ${money(weeklyOffer.price)}`,
      "Please confirm availability and payment details. Thank you!"
    ].join("\n");

    window.open(whatsappUrl(message), "_blank");
  });
}

function updateCountdown() {
  const element = document.getElementById("weekly-countdown");
  const remaining = WEEKLY_OFFER_END - Date.now();

  if (remaining <= 0) {
    element.textContent = "Offer ended";
    document.getElementById("weekly-whatsapp").disabled = true;
    return;
  }

  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  element.textContent =
    `Offer ends in ${days}d ` +
    `${String(hours).padStart(2, "0")}h ` +
    `${String(minutes).padStart(2, "0")}m ` +
    `${String(seconds).padStart(2, "0")}s`;
}

function renderProducts(list = products) {
  const query = document.getElementById("search").value.toLowerCase();

  const filtered = list.filter(product =>
    `${product.name} ${product.category}`.toLowerCase().includes(query)
  );

  const grid = document.getElementById("product-grid");

  grid.innerHTML = filtered.map(product => {
    const status = stockStatus(product.stock);

    const options = product.variants.map(variant =>
      `<option value="${variant}">${variant}</option>`
    ).join("");

    return `
      <article class="product-card">
        <div class="product-image">${product.emoji}</div>

        <div class="product-info">
          <div class="category">${product.category}</div>

          <h3 class="product-name">${product.name}</h3>

          <div class="product-price">${money(product.price)}</div>

          <p class="stock ${status.className}">
            ${status.label}
          </p>

          <label class="variant-label" for="variant-${product.id}">
            Style / Size
          </label>

          <select class="variant-select" id="variant-${product.id}">
            ${options}
          </select>

          <div class="product-actions">
            <input
              class="quantity"
              id="quantity-${product.id}"
              type="number"
              min="1"
              max="${product.stock}"
              value="1"
              ${product.stock === 0 ? "disabled" : ""}
            >

            <button
              class="add-button"
              data-add="${product.id}"
              ${product.stock === 0 ? "disabled" : ""}
            >
              Add to Cart
            </button>
          </div>

          <button class="inquiry-button" data-inquiry="${product.id}">
            Ask about this product on WhatsApp
          </button>
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => addToCart(button.dataset.add));
  });

  grid.querySelectorAll("[data-inquiry]").forEach(button => {
    button.addEventListener("click", () => {
      const product = products.find(item => item.id === button.dataset.inquiry);
      askAboutProduct(product);
    });
  });
}

function addToCart(productId) {
  const product = products.find(item => item.id === productId);

  const variant = document.getElementById(`variant-${productId}`).value;

  const quantity = Math.max(
    1,
    Math.floor(Number(
      document.getElementById(`quantity-${productId}`).value
    ) || 1)
  );

  const key = `${productId}::${variant}`;
  const current = cart.get(key)?.quantity || 0;

  if (current + quantity > product.stock) {
    alert(`Only ${product.stock} unit(s) are available.`);
    return;
  }

  cart.set(key, {
    productId,
    variant,
    quantity: current + quantity
  });

  updateCartCount();
  openCart();
}

function updateCartCount() {
  const total = [...cart.values()].reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  document.getElementById("cart-count").textContent = total;
}

function openCart() {
  document.getElementById("cart-modal").hidden = false;
  renderCart();
}

function closeCart() {
  document.getElementById("cart-modal").hidden = true;
}

function changeQuantity(key, delta) {
  const item = cart.get(key);
  if (!item) return;

  const product = products.find(entry => entry.id === item.productId);
  const next = item.quantity + delta;

  if (next <= 0) {
    cart.delete(key);
  } else if (next <= product.stock) {
    cart.set(key, { ...item, quantity: next });
  } else {
    alert(`Only ${product.stock} unit(s) are available.`);
  }

  updateCartCount();
  renderCart();
}

function renderCart() {
  const container = document.getElementById("cart-items");
  const summary = document.getElementById("cart-summary");
  const entries = [...cart.entries()];

  if (!entries.length) {
    container.innerHTML =
      '<div class="empty-cart">Your bag is empty.</div>';
    summary.innerHTML = "";
    return;
  }

  container.innerHTML = entries.map(([key, item]) => {
    const product = products.find(entry => entry.id === item.productId);

    return `
      <div class="cart-row">
        <div>
          <strong>${product.name}</strong>
          <small>
            ${item.variant}<br>
            ${money(product.price)} each
          </small>

          <div class="cart-controls">
            <button data-minus="${key}">−</button>
            <span>${item.quantity}</span>
            <button data-plus="${key}">+</button>
            <button data-remove="${key}">Remove</button>
          </div>
        </div>

        <b>${money(product.price * item.quantity)}</b>
      </div>
    `;
  }).join("");

  const subtotal = entries.reduce((sum, [, item]) => {
    const product = products.find(entry => entry.id === item.productId);
    return sum + product.price * item.quantity;
  }, 0);

  summary.innerHTML = `
    <div class="cart-total">
      <span>Subtotal</span>
      <span>${money(subtotal)}</span>
    </div>

    <button class="checkout-button" id="checkout-whatsapp">
      Checkout via WhatsApp
    </button>

    <p class="fine-print">
      Delivery charges and payment details will be confirmed on WhatsApp.
      Payment is not yet confirmed.
    </p>
  `;

  document.querySelectorAll("[data-minus]").forEach(button => {
    button.addEventListener("click", () =>
      changeQuantity(button.dataset.minus, -1)
    );
  });

  document.querySelectorAll("[data-plus]").forEach(button => {
    button.addEventListener("click", () =>
      changeQuantity(button.dataset.plus, 1)
    );
  });

  document.querySelectorAll("[data-remove]").forEach(button => {
    button.addEventListener("click", () => {
      cart.delete(button.dataset.remove);
      updateCartCount();
      renderCart();
    });
  });

  document.getElementById("checkout-whatsapp")
    .addEventListener("click", checkout);
}

function checkout() {
  const entries = [...cart.values()];

  const lines = entries.map(item => {
    const product = products.find(entry => entry.id === item.productId);

    return `• ${product.name} | ${item.variant} × ${item.quantity} = ${money(product.price * item.quantity)}`;
  });

  const subtotal = entries.reduce((sum, item) => {
    const product = products.find(entry => entry.id === item.productId);
    return sum + product.price * item.quantity;
  }, 0);

  const message = [
    "Hello Morimora Baby Shop! I would like to place an order:",
    "",
    ...lines,
    "",
    `Subtotal: ${money(subtotal)}`,
    "",
    "Please confirm stock, delivery charges and payment details. Thank you!"
  ].join("\n");

  window.open(whatsappUrl(message), "_blank");
}

document.getElementById("search").addEventListener("input", () => {
  renderProducts();
});

document.getElementById("open-cart").addEventListener("click", openCart);
document.getElementById("close-cart").addEventListener("click", closeCart);

document.getElementById("cart-modal").addEventListener("click", event => {
  if (event.target.id === "cart-modal") closeCart();
});

document.getElementById("menu-toggle").addEventListener("click", () => {
  const menu = document.getElementById("mobile-menu");
  menu.hidden = !menu.hidden;
});

document.querySelectorAll("[data-category-link]").forEach(link => {
  link.addEventListener("click", () => {
    const category = link.dataset.categoryLink || "";

    document.getElementById("search").value = "";

    const filtered = category
      ? products.filter(product => product.category === category)
      : products;

    renderProducts(filtered);

    document.getElementById("mobile-menu").hidden = true;
  });
});

renderWeeklyOffer();
renderProducts();
updateCartCount();
updateCountdown();

setInterval(updateCountdown, 1000);
