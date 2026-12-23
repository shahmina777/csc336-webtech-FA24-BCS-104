require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curology_shop";
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";

app.use(cors());
app.use(express.json());


app.use((req, res, next) => {
  console.log(req.method, req.originalUrl);
  next();
});


const Product = mongoose.model("Product", {
  name: String,
  price: Number,
  description: String,
  image: String
});

const User = mongoose.model("User", {
  name: String,
  email: { type: String, unique: true },
  passwordHash: String
});

const Order = mongoose.model("Order", {
  userId: String,
  items: Array,
  total: Number,
  shipping: Object,
  createdAt: { type: Date, default: Date.now }
});


function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return res.status(401).json({ error: "Login required." });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token." });
  }
}


const DEFAULT_PRODUCTS = [
  { name: "Hair Formula Rx", price: 29.95, description: "Stimulate hair growth formula.", image: "https://images.unsplash.com/photo-1729703551598-1940f8e4f43c?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" },
  { name: "DayPrime Rx", price: 24.0, description: "Acne treatment + blurring primer.", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=300&q=80" },
  { name: "HydroTret Rx", price: 35.0, description: "Target texture and hydrate skin.", image: "https://images.unsplash.com/photo-1556228841-fb0779df1db1?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" },
  { name: "Body Cleanse Rx", price: 22.0, description: "Prescription body acne care.", image: "https://plus.unsplash.com/premium_photo-1679511319147-4bae076070ad?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" },
  { name: "Gentle Cleanser", price: 18.0, description: "Non-stripping daily cleanser.", image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=300&q=80" },
  { name: "Everyday Sunscreen", price: 20.0, description: "SPF 30 lightweight finish.", image: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" },
  { name: "Dark Spot Formula", price: 28.0, description: "Brightens post-acne marks.", image: "https://images.unsplash.com/photo-1654154165206-66a9dd81bf71?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" },
  { name: "Rich Moisturizer", price: 25.0, description: "Deep hydration for dry skin.", image: "https://images.unsplash.com/photo-1556228720-210aabb357b7?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" }
];


app.get("/api/products", async (req, res) => {
  const list = await Product.find();
  res.json(list);
});

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ error: "All fields required (password 6+ chars)." });
  }
  const cleanEmail = email.trim().toLowerCase();
  if (await User.findOne({ email: cleanEmail })) {
    return res.status(400).json({ error: "Email already registered." });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name: name.trim(), email: cleanEmail, passwordHash });
  res.status(201).json({ user: { id: user._id, name: user.name, email: user.email } });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || "").trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
    return res.status(401).json({ error: "Invalid credentials." });
  }
  const token = jwt.sign({ userId: user._id, name: user.name }, JWT_SECRET, { expiresIn: "2h" });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
});

app.post("/api/orders", auth, async (req, res) => {
  const { items, shipping } = req.body;
  if (!items?.length || !shipping?.name || !shipping?.email || !shipping?.phone || !shipping?.address) {
    return res.status(400).json({ error: "Cart and shipping info required." });
  }
  const total = items.reduce((sum, i) => sum + Number(i.price) * Number(i.qty), 0);
  const order = await Order.create({ userId: req.user.userId, items, total: Number(total.toFixed(2)), shipping });
  res.status(201).json({ order });
});

mongoose.connect(MONGO_URI).then(async () => {
  if ((await Product.countDocuments()) === 0) await Product.insertMany(DEFAULT_PRODUCTS);
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});