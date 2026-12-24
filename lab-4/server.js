const path = require("path");
const express = require("express");

const app = express();
const PORT = 3000;

const products = [
  { id: 1, name: "Wireless Mouse", price: 25 },
  { id: 2, name: "Mechanical Keyboard", price: 75 },
  { id: 3, name: "USB-C Hub", price: 40 },
  { id: 4, name: "Monitor Stand", price: 35 },
  { id: 5, name: "Webcam HD", price: 60 }
];

app.get("/api/products", (req, res) => {
  res.status(200).json(products);
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});