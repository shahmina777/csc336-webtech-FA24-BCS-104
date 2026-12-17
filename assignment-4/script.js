const API_BASE = "http://localhost:5000/api";

let cart = JSON.parse(localStorage.getItem("curologyCart")) || [];
let products = [];

function getToken() {
  return localStorage.getItem("curologyToken");
}

function getUser() {
  const raw = localStorage.getItem("curologyUser");
  return raw ? JSON.parse(raw) : null;
}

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

function updateAuthNav() {
  const authContainer = document.getElementById("authNavArea");
  if (!authContainer) return;

  const user = getUser();
  if (user && getToken()) {
    authContainer.innerHTML = `
      <span class="small fw-medium text-dark">Hi, ${user.name}</span>
      <button type="button" id="logoutBtn" class="btn btn-outline-secondary btn-sm rounded-pill px-3">Log Out</button>
    `;
    document.getElementById("logoutBtn").addEventListener("click", () => {
      localStorage.removeItem("curologyToken");
      localStorage.removeItem("curologyUser");
      window.location.href = "index.html";
    });
  } else {
    authContainer.innerHTML = `
      <a href="login.html" class="btn btn-purple btn-sm rounded-pill px-3 text-white">Log In</a>
      <a href="register.html" class="btn btn-outline-dark btn-sm rounded-pill px-3">Register</a>
    `;
  }
}

function addToCart(product, qtyToAdd = 1) {
  const id = String(product._id || product.id);
  const existing = cart.find((item) => String(item.id) === id);
  if (existing) {
    existing.qty += qtyToAdd;
  } else {
    cart.push({
      id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
      qty: qtyToAdd
    });
  }
  saveCart();
}

async function loadProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  try {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error("Failed to load products from API");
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
                <button type="button" class="btn btn-dark w-100 rounded-pill add-to-cart-btn" data-id="${p._id}">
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
      const product = products.find((item) => String(item._id) === String(btn.dataset.id));
      if (product) {
        addToCart(product, 1);
        btn.textContent = "Added ✓";
        setTimeout(() => (btn.textContent = "Add to Cart"), 800);
      }
    });
  } catch (err) {
    console.error(err);
    grid.innerHTML = `<p class="text-danger">Could not reach API at ${API_BASE}/products. Start the backend server with MongoDB connected to load products.</p>`;
  }
}

function setupDetailPageCart() {
  const detailBtn = document.getElementById("detailAddToCart");
  if (!detailBtn) return;

  detailBtn.addEventListener("click", async () => {
    const qtySelect = document.getElementById("quantitySelect");
    const qty = qtySelect ? Number(qtySelect.value) : 1;

    try {
      const res = await fetch(`${API_BASE}/products`);
      const list = await res.json();
      const chosen = list[0] || {
        id: "1",
        name: "Hair Formula Rx",
        price: 29.95,
        image: "https://images.unsplash.com/photo-1556229010-aa3f7ff66b24?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
      };
      addToCart(chosen, qty);
      detailBtn.textContent = `Added (${qty}) ✓`;
      setTimeout(() => (detailBtn.textContent = "Add to Cart"), 900);
    } catch (err) {
      addToCart(
        {
          id: "1",
          name: "Hair Formula Rx",
          price: 29.95,
          image: "https://images.unsplash.com/photo-1556229010-aa3f7ff66b24?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
        },
        qty
      );
      detailBtn.textContent = `Added (${qty}) ✓`;
      setTimeout(() => (detailBtn.textContent = "Add to Cart"), 900);
    }
  });
}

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
    const id = String(e.target.dataset.id);
    const newQty = Math.max(1, Number(e.target.value) || 1);
    cart = cart.map((item) => (String(item.id) === id ? { ...item, qty: newQty } : item));
    saveCart();
    renderCartPage();
  });

  container.addEventListener("click", (e) => {
    if (!e.target.classList.contains("remove-btn")) return;
    const id = String(e.target.dataset.id);
    cart = cart.filter((item) => String(item.id) !== id);
    saveCart();
    renderCartPage();
  });
}

function setupCheckoutForm() {
  const form = document.getElementById("checkoutForm");
  if (!form) return;

  const nameRegex = /^[A-Za-z\s'-]{2,50}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRegex = /^[+]?[\d\s()-]{7,15}$/;

  form.addEventListener("submit", async (e) => {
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
      errors.push("Enter a valid email address.");
    }
    if (!phoneRegex.test(phoneInput.value.trim())) {
      errors.push("Enter a valid phone number (7 to 15 digits).");
    }
    if (addressInput.value.trim().length < 5) {
      errors.push("Enter a valid shipping address.");
    }
    if (cart.length === 0) {
      errors.push("Your cart is empty.");
    }

    const token = getToken();
    if (!token) {
      errors.push(`Please <a href="login.html">log in</a> before placing an order.`);
    }

    if (errors.length > 0) {
      statusBox.innerHTML = `<div class="alert alert-danger mb-0">${errors.join("<br>")}</div>`;
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cart,
          shipping: {
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            phone: phoneInput.value.trim(),
            address: addressInput.value.trim()
          }
        })
      });

      const data = await res.json();
      if (!res.ok) {
        statusBox.innerHTML = `<div class="alert alert-danger mb-0">${data.error || "Order failed."}</div>`;
        return;
      }

      cart = [];
      saveCart();
      renderCartPage();
      form.reset();
      statusBox.innerHTML = `<div class="alert alert-success mb-0">Order placed! Order ID: <strong>${data.order._id}</strong></div>`;
    } catch (err) {
      statusBox.innerHTML = `<div class="alert alert-danger mb-0">Network error while submitting order.</div>`;
    }
  });
}

function setupAuthForms() {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;
      const msg = document.getElementById("authMessage");

      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) {
          msg.innerHTML = `<div class="alert alert-danger">${data.error || "Login failed."}</div>`;
          return;
        }
        localStorage.setItem("curologyToken", data.token);
        localStorage.setItem("curologyUser", JSON.stringify(data.user));
        msg.innerHTML = `<div class="alert alert-success">Logged in! Redirecting...</div>`;
        setTimeout(() => (window.location.href = "index.html"), 600);
      } catch (err) {
        msg.innerHTML = `<div class="alert alert-danger">Could not connect to server.</div>`;
      }
    });
  }

  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("regName").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      const password = document.getElementById("regPassword").value;
      const msg = document.getElementById("authMessage");

      try {
        const res = await fetch(`${API_BASE}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();
        if (!res.ok) {
          msg.innerHTML = `<div class="alert alert-danger">${data.error || "Registration failed."}</div>`;
          return;
        }
        msg.innerHTML = `<div class="alert alert-success">Account created! <a href="login.html">Log in here</a>.</div>`;
        registerForm.reset();
      } catch (err) {
        msg.innerHTML = `<div class="alert alert-danger">Could not connect to server.</div>`;
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  updateAuthNav();
  loadProducts();
  setupDetailPageCart();
  renderCartPage();
  setupCartEvents();
  setupCheckoutForm();
  setupAuthForms();
});