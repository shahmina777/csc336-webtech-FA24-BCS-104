const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const productNotFound = require('./notFound');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

// Shows the Logout button on admin pages only while logged in
router.use((req, res, next) => {
  res.locals.showLogout = req.session.isAdmin === true;
  next();
});

router.get('/login', (req, res) => {
  res.render('admin/login', { errors: req.flash('error') });
});

router.post('/login', (req, res) => {
  const password = process.env.ADMIN_PASSWORD;

  if (password && req.body.password === password) {
    req.session.isAdmin = true;
    return res.redirect('/admin/products');
  }

  res.status(401).render('admin/login', { errors: ['Wrong password'] });
});

// Every route below this line needs a logged-in admin
router.use(requireAdmin);

router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.redirect('/admin/login');
  });
});

// Picks the product fields from the submitted form
const getData = (body) => {
  const { name, price, category, image, description, stock } = body;
  // An empty stock box is left out, so the default is used
  return { name, price, category, image, description, stock: stock === '' ? undefined : stock };
};

const showForm = (res, { title, action, values, errors = [] }) => {
  const categories = Product.schema.path('category').enumValues;
  res.status(errors.length ? 422 : 200);
  res.render('admin/form', { title, action, values, errors, categories });
};

// Shows the 404 page for an invalid or unknown ID
const findProduct = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) return productNotFound(res);

  res.locals.product = await Product.findById(req.params.id);
  if (!res.locals.product) return productNotFound(res);
  next();
};

router.get('/products', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1, _id: -1 });
  res.render('admin/products', { products, success: req.flash('success') });
});

router.get('/products/new', (req, res) => {
  showForm(res, { title: 'Add Product', action: '/admin/products', values: {} });
});

router.post('/products', async (req, res) => {
  try {
    await Product.create(getData(req.body));
  } catch (err) {
    if (err.name !== 'ValidationError') throw err;
    return showForm(res, {
      title: 'Add Product',
      action: '/admin/products',
      values: req.body,
      errors: Object.values(err.errors).map((e) => e.message),
    });
  }
  req.flash('success', 'Product created');
  res.redirect('/admin/products');
});

router.get('/products/:id/edit', findProduct, (req, res) => {
  const { product } = res.locals;
  showForm(res, { title: 'Edit Product', action: `/admin/products/${product.id}`, values: product });
});

router.post('/products/:id', findProduct, async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, getData(req.body), { runValidators: true });
  } catch (err) {
    if (err.name !== 'ValidationError') throw err;
    return showForm(res, {
      title: 'Edit Product',
      action: `/admin/products/${req.params.id}`,
      values: req.body,
      errors: Object.values(err.errors).map((e) => e.message),
    });
  }
  res.redirect('/admin/products');
});

router.post('/products/:id/delete', findProduct, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.redirect('/admin/products');
});

module.exports = router;
