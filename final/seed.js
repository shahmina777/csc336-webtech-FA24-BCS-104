require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
  {
    name: 'Hair Formula Rx',
    price: 29.95,
    category: 'Treatment',
    image: 'https://images.unsplash.com/photo-1729703551598-1940f8e4f43c?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description: 'Stimulate hair growth with a prescription-powered formula.',
    stock: 20,
  },
  {
    name: 'DayPrime Rx',
    price: 24,
    category: 'Treatment',
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=300&q=80',
    description: 'Acne Treatment + Blurring Primer.',
    stock: 15,
  },
  {
    name: 'HydroTret Rx',
    price: 35,
    category: 'Treatment',
    image: 'https://images.unsplash.com/photo-1556228841-fb0779df1db1?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description: 'Target texture and hydrate for smoother skin.',
    stock: 4,
  },
  {
    name: 'Body Cleanse Rx',
    price: 22,
    category: 'Cleanser',
    image: 'https://plus.unsplash.com/premium_photo-1679511319147-4bae076070ad?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description: 'Cleanse and help treat body acne with prescription care.',
    stock: 12,
  },
  {
    name: 'Gentle Cleanser',
    price: 18,
    category: 'Cleanser',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=300&q=80',
    description: 'Cleanses skin without stripping natural moisture.',
    stock: 30,
  },
  {
    name: 'Everyday Sunscreen',
    price: 20,
    category: 'Sun Care',
    image: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description: 'SPF 30 lightweight invisible broad-spectrum finish.',
    stock: 0,
  },
  {
    name: 'Dark Spot Formula',
    price: 28,
    category: 'Treatment',
    image: 'https://images.unsplash.com/photo-1654154165206-66a9dd81bf71?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description: 'Brightens post-acne marks and evens skin tone.',
    stock: 9,
  },
  {
    name: 'Rich Moisturizer',
    price: 25,
    category: 'Moisturizer',
    image: 'https://images.unsplash.com/photo-1556228720-210aabb357b7?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description: 'Deep hydration for dry and sensitive skin types.',
    stock: 5,
  },
  {
    name: 'Lightweight Gel Moisturizer',
    price: 23,
    category: 'Moisturizer',
    image: 'https://images.unsplash.com/photo-1556228720-210aabb357b7?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description: 'Oil-free daily hydration for oily and combination skin.',
    stock: 18,
  },
  {
    name: 'Night Repair Cream',
    price: 32,
    category: 'Moisturizer',
    image: 'https://images.unsplash.com/photo-1556228841-fb0779df1db1?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description: 'Overnight cream that supports the skin barrier.',
    stock: 2,
  },
  {
    name: 'Foaming Face Wash',
    price: 16.5,
    category: 'Cleanser',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=300&q=80',
    description: 'Removes excess oil and daily buildup.',
    stock: 25,
  },
  {
    name: 'Mineral Sunscreen SPF 50',
    price: 26,
    category: 'Sun Care',
    image: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description: 'Zinc oxide protection for sensitive skin.',
    stock: 14,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log(`Inserted ${products.length} products`);
    await mongoose.disconnect();
  } catch (err) {
    console.error('Could not seed the database:', err.message);
    process.exit(1);
  }
}

seed();
