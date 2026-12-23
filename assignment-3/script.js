
let cart = JSON.parse(localStorage.getItem("curologyCart")) || [];
let products = [];

function saveCart() {
  localStorage.setItem("curologyCart", JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const badges = document.querySelectorAll(".cart-count");
  for (let i = 0; i < badges.length; i++) {
    badges[i].textContent = totalItems;
  }
}

function addToCart(product, qtyToAdd) {
  let found = false;

  for (let i = 0; i < cart.length; i++) {
    if (cart[i].id === product.id) {
      cart[i].qty += qtyToAdd;
      found = true;
      break;
    }
  }

  if (!found) {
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


function loadProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  fetch("products.json")
    .then((response) => response.json())
    .then((data) => {
      products = data;
      let html = "";

      for (let i = 0; i < products.length; i++) {
        const p = products[i];
        html += `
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
                  <button type="button" class="btn btn-dark w-100 rounded-pill" onclick="handleAddProduct(${p.id}, this)">
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        `;
      }

      grid.innerHTML = html;
    })
    .catch((error) => {
      console.log(error);
      grid.innerHTML = `<p class="text-danger">Run with Live Server so products.json can load.</p>`;
    });
}

function handleAddProduct(productId, btn) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  addToCart(product, 1);
  btn.textContent = "Added ✓";
  setTimeout(() => {
    btn.textContent = "Add to Cart";
  }, 800);
}


function setupDetailPageCart() {
  const detailBtn = document.getElementById("detailAddToCart");
  if (!detailBtn) return;

  detailBtn.addEventListener("click", () => {
    const qtySelect = document.getElementById("quantitySelect");
    const qty = Number(qtySelect.value);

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
    setTimeout(() => {
      detailBtn.textContent = "Add to Cart";
    }, 900);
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

  const rows = cart.map((item) => `
    <div class="d-flex flex-wrap align-items-center justify-content-between border-bottom py-3 gap-3">
      <div class="d-flex align-items-center gap-3">
        <img src="${item.image}" alt="${item.name}" style="width:64px;height:64px;object-fit:contain;" class="bg-light rounded p-1">
        <div>
          <h6 class="mb-0 fw-bold">${item.name}</h6>
          <small class="text-muted">$${item.price.toFixed(2)} each</small>
        </div>
      </div>
      <div class="d-flex align-items-center gap-2">
        <input type="number" min="1" value="${item.qty}" onchange="changeQty(${item.id}, this.value)" class="form-control form-control-sm" style="width:70px;">
        <span class="fw-bold ms-2">$${(item.price * item.qty).toFixed(2)}</span>
        <button type="button" class="btn btn-sm btn-outline-danger" onclick="removeItem(${item.id})">Remove</button>
      </div>
    </div>
  `);

  container.innerHTML = rows.join("");

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  totalEl.textContent = `$${total.toFixed(2)}`;
}

function changeQty(id, newValue) {
  const qty = Number(newValue);
  if (qty < 1) return;

  cart = cart.map((item) => {
    if (item.id === id) {
      item.qty = qty;
    }
    return item;
  });

  saveCart();
  renderCartPage();
}


function removeItem(id) {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  renderCartPage();
}


function setupCheckoutForm() {
  const form = document.getElementById("checkoutForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("customerName").value.trim();
    const email = document.getElementById("customerEmail").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const address = document.getElementById("customerAddress").value.trim();
    const msgBox = document.getElementById("checkoutMessage");

    const nameRegex = /^[A-Za-z ]{2,50}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9+\- ]{7,15}$/;

    const errors = [];
    if (!nameRegex.test(name)) errors.push("Enter a valid name (letters only).");
    if (!emailRegex.test(email)) errors.push("Enter a valid email.");
    if (!phoneRegex.test(phone)) errors.push("Enter a valid phone number.");
    if (address.length < 5) errors.push("Enter a valid address.");
    if (cart.length === 0) errors.push("Your cart is empty.");

    if (errors.length > 0) {
      msgBox.innerHTML = `<div class="alert alert-danger mb-0">${errors.join("<br>")}</div>`;
      return;
    }

    cart = [];
    saveCart();
    renderCartPage();
    form.reset();
    msgBox.innerHTML = `<div class="alert alert-success mb-0">Order placed successfully!</div>`;
  });
}


updateCartBadge();
loadProducts();
setupDetailPageCart();
renderCartPage();
setupCheckoutForm();