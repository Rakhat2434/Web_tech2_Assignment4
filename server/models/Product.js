// server/models/Product.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
      index: true,
    },

    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },

    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
      index: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    icon: {
      type: String,
      default: '📦',
    },

    imageUrl: {
      type: String,
      default: '',
    },

    weather: {
      type: String,
      enum: ['all', 'hot', 'cold', 'rain'],
      default: 'all',
      index: true,
    },

    stock: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    reviewsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Индекс под частый фильтр
productSchema.index({ weather: 1, isActive: 1 });

module.exports = mongoose.model('Product', productSchema);
