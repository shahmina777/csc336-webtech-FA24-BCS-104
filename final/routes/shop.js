const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const productNotFound = require('./notFound');

const router = express.Router();

// Numbers from roll number FA24-BCS-104 (N = 4)
const PER_PAGE = 4; // S = (N mod 4) + 4
const LOW_STOCK = 6; // L = (N mod 6) + 2

const SORTS = {
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
  newest: { createdAt: -1, _id: -1 },
};

// Puts a backslash before special regex characters
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', async (req, res) => {
  const q = String(req.query.q || '');
  const category = String(req.query.category || '');
  const sort = Object.hasOwn(SORTS, req.query.sort) ? req.query.sort : 'newest';

  const filter = {};
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  if (category) filter.category = category;

  const total = await Product.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  let page = parseInt(req.query.page, 10);
  if (!(page >= 1)) page = 1;
  if (page > totalPages) page = totalPages;

  const products = await Product.find(filter)
    .sort(SORTS[sort])
    .skip((page - 1) * PER_PAGE)
    .limit(PER_PAGE);

  const categories = await Product.distinct('category');
  const isEmpty = (await Product.countDocuments()) === 0;
  const pageLink = (p) => '/?' + new URLSearchParams({ q, category, sort, page: p });

  res.render('index', {
    products, categories, q, category, sort, page, total, totalPages,
    isEmpty, pageLink, lowStock: LOW_STOCK,
  });
});

router.get('/products/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return productNotFound(res);

  const product = await Product.findById(req.params.id);
  if (!product) return productNotFound(res);

  res.render('product', { product });
});

module.exports = router;
