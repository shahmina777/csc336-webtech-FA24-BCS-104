// In-memory cart state (synced with localStorage so cart.html sees added items)
let cart = JSON.parse(localStorage.getItem("curologyCart")) || [];
let products = [];

function saveCart() {
  localStorage.setItem("curologyCart", JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-count").forEach((badge) => {
    badge.textContent = totalItems;
  });
}

function addToCart(product, qtyToAdd = 1) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += qtyToAdd;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
      qty: qtyToAdd
    });
  }
  saveCart();
}

// 1. Fetch & render products on index.html
async function loadProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  try {
    const res = await fetch("products.json");
    if (!res.ok) throw new Error("Failed to load products.json");
    products = await res.json();

    grid.innerHTML = products
      .map(
        (p) => `
        <div class="col-12 col-sm-6 col-lg-3">
          <div class="card h-100 border-0 shadow-sm p-3 rounded-4 product-card">
            <img src="${p.image}" class="card-img-top bg-light rounded-3 p-2" alt="${p.name}">
            <div class="card-body d-flex flex-column justify-content-between px-0 pb-0">
              <div>
                <h5 class="card-title fw-bold text-dark fs-6">${p.name}</h5>
                <p class="card-text text-muted small">${p.description}</p>
              </div>
              <div>
                <p class="fw-bold fs-6 mb-2 text-dark">$${Number(p.price).toFixed(2)}</p>
                <button type="button" class="btn btn-dark w-100 rounded-pill add-to-cart-btn" data-id="${p.id}">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      `
      )
      .join("");

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest(".add-to-cart-btn");
      if (!btn) return;
      const product = products.find((item) => item.id === Number(btn.dataset.id));
      if (product) {
        addToCart(product, 1);
        btn.textContent = "Added ✓";
        setTimeout(() => (btn.textContent = "Add to Cart"), 800);
      }
    });
  } catch (err) {
    console.error(err);
    grid.innerHTML = `<p class="text-danger">Could not load products. Please run via a local server (e.g., VS Code Live Server).</p>`;
  }
}

// 2. Detail page (product.html) Add to Cart button
function setupDetailPageCart() {
  const detailBtn = document.getElementById("detailAddToCart");
  if (!detailBtn) return;

  detailBtn.addEventListener("click", () => {
    const qtySelect = document.getElementById("quantitySelect");
    const qty = qtySelect ? Number(qtySelect.value) : 1;
    addToCart(
      {
        id: 1,
        name: "Hair Formula Rx",
        price: 29.95,
        image: "https://images.unsplash.com/photo-1556229010-aa3f7ff66b24?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
      },
      qty
    );
    detailBtn.textContent = `Added (${qty}) ✓`;
    setTimeout(() => (detailBtn.textContent = "Add to Cart"), 900);
  });
}

// 3. Cart page (cart.html) using map, filter, and reduce
function renderCartPage() {
  const container = document.getElementById("cartItemsContainer");
  const totalEl = document.getElementById("cartTotal");
  if (!container || !totalEl) return;

  if (cart.length === 0) {
    container.innerHTML = `<p class="text-muted">Your cart is empty. <a href="index.html">Go shop formulas</a>.</p>`;
    totalEl.textContent = "$0.00";
    return;
  }

  container.innerHTML = cart
    .map(
      (item) => `
      <div class="d-flex flex-wrap align-items-center justify-content-between border-bottom py-3 gap-3">
        <div class="d-flex align-items-center gap-3">
          <img src="${item.image}" alt="${item.name}" style="width:64px;height:64px;object-fit:contain;" class="bg-light rounded p-1">
          <div>
            <h6 class="mb-0 fw-bold">${item.name}</h6>
            <small class="text-muted">$${item.price.toFixed(2)} each</small>
          </div>
        </div>
        <div class="d-flex align-items-center gap-2">
          <input type="number" min="1" value="${item.qty}" data-id="${item.id}" class="form-control form-control-sm qty-input" style="width:70px;">
          <span class="fw-bold ms-2">$${(item.price * item.qty).toFixed(2)}</span>
          <button type="button" class="btn btn-sm btn-outline-danger remove-btn" data-id="${item.id}">Remove</button>
        </div>
      </div>
    `
    )
    .join("");

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  totalEl.textContent = `$${total.toFixed(2)}`;
}

function setupCartEvents() {
  const container = document.getElementById("cartItemsContainer");
  if (!container) return;

  container.addEventListener("change", (e) => {
    if (!e.target.classList.contains("qty-input")) return;
    const id = Number(e.target.dataset.id);
    const newQty = Math.max(1, Number(e.target.value) || 1);
    cart = cart.map((item) => (item.id === id ? { ...item, qty: newQty } : item));
    saveCart();
    renderCartPage();
  });

  container.addEventListener("click", (e) => {
    if (!e.target.classList.contains("remove-btn")) return;
    const id = Number(e.target.dataset.id);
    cart = cart.filter((item) => item.id !== id);
    saveCart();
    renderCartPage();
  });
}

// 4. Checkout form validation using regular expressions
function setupCheckoutForm() {
  const form = document.getElementById("checkoutForm");
  if (!form) return;

  const nameRegex = /^[A-Za-z\s'-]{2,50}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRegex = /^[+]?[\d\s()-]{7,15}$/;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const nameInput = document.getElementById("customerName");
    const emailInput = document.getElementById("customerEmail");
    const phoneInput = document.getElementById("customerPhone");
    const addressInput = document.getElementById("customerAddress");
    const statusBox = document.getElementById("checkoutMessage");

    const errors = [];

    if (!nameRegex.test(nameInput.value.trim())) {
      errors.push("Enter a valid name (letters and spaces only, at least 2 characters).");
    }
    if (!emailRegex.test(emailInput.value.trim())) {
      errors.push("Enter a valid email address (e.g., name@example.com).");
    }
    if (!phoneRegex.test(phoneInput.value.trim())) {
      errors.push("Enter a valid phone number (7 to 15 digits).");
    }
    if (addressInput.value.trim().length < 5) {
      errors.push("Enter a valid shipping address (at least 5 characters).");
    }
    if (cart.length === 0) {
      errors.push("Your cart is empty.");
    }

    if (errors.length > 0) {
      statusBox.innerHTML = `<div class="alert alert-danger mb-0">${errors.join("<br>")}</div>`;
      return;
    }

    cart = [];
    saveCart();
    renderCartPage();
    form.reset();
    statusBox.innerHTML = `<div class="alert alert-success mb-0">Order placed successfully!</div>`;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  loadProducts();
  setupDetailPageCart();
  renderCartPage();
  setupCartEvents();
  setupCheckoutForm();
});