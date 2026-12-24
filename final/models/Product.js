const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ['Treatment', 'Cleanser', 'Moisturizer', 'Sun Care'],
    },
    image: String,
    description: String,
    stock: { type: Number, min: 0, default: 10 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
