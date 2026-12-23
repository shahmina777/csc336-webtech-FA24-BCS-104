const API = "http://localhost:5000/api";
let cart = JSON.parse(localStorage.getItem("curologyCart")) || [];
let products = [];

const getToken = () => localStorage.getItem("curologyToken");
const getUser = () => JSON.parse(localStorage.getItem("curologyUser") || "null");

function saveCart() {
  localStorage.setItem("curologyCart", JSON.stringify(cart));
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  document.querySelectorAll(".cart-count").forEach((el) => (el.textContent = count));
}

function renderAuthNav() {
  const area = document.getElementById("authNavArea");
  if (!area) return;
  const user = getUser();

  if (user && getToken()) {
    area.innerHTML = `<span class="small fw-medium">Hi, ${user.name}</span>
      <button class="btn btn-outline-secondary btn-sm rounded-pill px-3" onclick="logout()">Log Out</button>`;
  } else {
    area.innerHTML = `<a href="login.html" class="btn btn-purple btn-sm rounded-pill px-3 text-white">Log In</a>
      <a href="register.html" class="btn btn-outline-dark btn-sm rounded-pill px-3">Register</a>`;
  }
}

function logout() {
  localStorage.removeItem("curologyToken");
  localStorage.removeItem("curologyUser");
  location.href = "index.html";
}

function addItem(product, qty = 1) {
  const id = String(product._id || product.id);
  const found = cart.find((i) => String(i.id) === id);
  if (found) found.qty += qty;
  else cart.push({ id, name: product.name, price: Number(product.price), image: product.image, qty });
  saveCart();
}


async function loadProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  try {
    products = await (await fetch(`${API}/products`)).json();
    grid.innerHTML = products
      .map(
        (p) => `
        <div class="col-12 col-sm-6 col-lg-3">
          <div class="card h-100 border-0 shadow-sm p-3 rounded-4 product-card">
            <img src="${p.image}" class="card-img-top bg-light rounded-3 p-2" alt="${p.name}">
            <div class="card-body d-flex flex-column justify-content-between px-0 pb-0">
              <div>
                <h5 class="card-title fw-bold fs-6">${p.name}</h5>
                <p class="text-muted small">${p.description}</p>
              </div>
              <div>
                <p class="fw-bold mb-2">$${Number(p.price).toFixed(2)}</p>
                <button class="btn btn-dark w-100 rounded-pill" onclick="addById('${p._id}', this)">Add to Cart</button>
              </div>
            </div>
          </div>
        </div>`
      )
      .join("");
  } catch {
    grid.innerHTML = `<p class="text-danger">Start backend on localhost:5000.</p>`;
  }
}

function addById(id, btn) {
  const p = products.find((item) => String(item._id) === id);
  if (!p) return;
  addItem(p, 1);
  btn.textContent = "Added ✓";
  setTimeout(() => (btn.textContent = "Add to Cart"), 700);
}


function setupDetail() {
  const btn = document.getElementById("detailAddToCart");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const qty = Number(document.getElementById("quantitySelect").value) || 1;
    addItem(products[0] || { id: "1", name: "Hair Formula Rx", price: 29.95, image: "https://images.unsplash.com/photo-1556229010-aa3f7ff66b24?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" }, qty);
    btn.textContent = `Added (${qty}) ✓`;
    setTimeout(() => (btn.textContent = "Add to Cart"), 800);
  });
}


function renderCart() {
  const box = document.getElementById("cartItemsContainer");
  const totalEl = document.getElementById("cartTotal");
  if (!box || !totalEl) return;

  if (!cart.length) {
    box.innerHTML = `<p class="text-muted">Cart is empty. <a href="index.html">Shop</a>.</p>`;
    totalEl.textContent = "$0.00";
    return;
  }

  box.innerHTML = cart
    .map(
      (i) => `
      <div class="d-flex justify-content-between align-items-center border-bottom py-3 gap-2">
        <span><strong>${i.name}</strong> ($${i.price.toFixed(2)})</span>
        <div class="d-flex align-items-center gap-2">
          <input type="number" min="1" value="${i.qty}" onchange="setQty('${i.id}', this.value)" class="form-control form-control-sm" style="width:70px;">
          <button class="btn btn-sm btn-outline-danger" onclick="removeItem('${i.id}')">Remove</button>
        </div>
      </div>`
    )
    .join("");

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  totalEl.textContent = `$${total.toFixed(2)}`;
}

function setQty(id, val) {
  const qty = Math.max(1, Number(val) || 1);
  cart = cart.map((i) => (String(i.id) === id ? { ...i, qty } : i));
  saveCart();
  renderCart();
}

function removeItem(id) {
  cart = cart.filter((i) => String(i.id) !== id);
  saveCart();
  renderCart();
}


function setupCheckout() {
  const form = document.getElementById("checkoutForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("customerName").value.trim();
    const email = document.getElementById("customerEmail").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const address = document.getElementById("customerAddress").value.trim();
    const msg = document.getElementById("checkoutMessage");

    const errors = [];
    if (!/^[A-Za-z ]{2,50}$/.test(name)) errors.push("Invalid name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Invalid email.");
    if (!/^[0-9+\- ]{7,15}$/.test(phone)) errors.push("Invalid phone.");
    if (address.length < 5) errors.push("Invalid address.");
    if (!cart.length) errors.push("Cart is empty.");
    if (!getToken()) errors.push(`Please <a href="login.html">log in</a> first.`);

    if (errors.length) {
      msg.innerHTML = `<div class="alert alert-danger">${errors.join(" ")}</div>`;
      return;
    }

    const res = await fetch(`${API}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ items: cart, shipping: { name, email, phone, address } })
    });
    const data = await res.json();
    if (!res.ok) return (msg.innerHTML = `<div class="alert alert-danger">${data.error}</div>`);

    cart = [];
    saveCart();
    renderCart();
    form.reset();
    msg.innerHTML = `<div class="alert alert-success">Order placed! ID: <strong>${data.order._id}</strong></div>`;
  });
}


function setupAuth() {
  const reg = document.getElementById("registerForm");
  const login = document.getElementById("loginForm");
  const msg = document.getElementById("authMessage");

  if (reg) {
    reg.addEventListener("submit", async (e) => {
      e.preventDefault();
      const body = {
        name: document.getElementById("regName").value.trim(),
        email: document.getElementById("regEmail").value.trim(),
        password: document.getElementById("regPassword").value
      };
      const res = await fetch(`${API}/auth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      msg.innerHTML = res.ok
        ? `<div class="alert alert-success">Registered! <a href="login.html">Log in</a>.</div>`
        : `<div class="alert alert-danger">${data.error}</div>`;
    });
  }

  if (login) {
    login.addEventListener("submit", async (e) => {
      e.preventDefault();
      const body = {
        email: document.getElementById("loginEmail").value.trim(),
        password: document.getElementById("loginPassword").value
      };
      const res = await fetch(`${API}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) return (msg.innerHTML = `<div class="alert alert-danger">${data.error}</div>`);
      localStorage.setItem("curologyToken", data.token);
      localStorage.setItem("curologyUser", JSON.stringify(data.user));
      location.href = "index.html";
    });
  }
}

saveCart();
renderAuthNav();
loadProducts();
setupDetail();
renderCart();
setupCheckout();
setupAuth();