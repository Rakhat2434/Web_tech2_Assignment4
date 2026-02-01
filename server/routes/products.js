// server/routes/products.js
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// ВАЖНО: используем ТВОЙ middleware/auth.js
const { protect, authorize } = require('../middleware/auth');

/**
 * GET /api/products
 * Public
 * Query: category, weather, minPrice, maxPrice, active, search
 */
router.get('/', async (req, res) => {
  try {
    const { category, weather, minPrice, maxPrice, active, search } = req.query;

    const query = {};

    if (category) query.category = category;

    if (weather) {
      query.$or = [{ weather }, { weather: 'all' }];
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice !== undefined) query.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) query.price.$lte = Number(maxPrice);
    }

    if (active !== undefined) {
      query.isActive = active === 'true';
    }

    if (search) {
      query.name = { $regex: String(search), $options: 'i' };
    }

    const products = await Product.find(query).sort({ createdAt: -1 }).lean();

    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message,
      data: [],
    });
  }
});

/**
 * GET /api/products/:id
 * Public
 */
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('reviews');

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
        message: `No product found with ID: ${req.params.id}`,
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('❌ Error fetching product:', error);

    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'Invalid product ID',
        message: 'The provided ID is not valid',
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message,
    });
  }
});

/**
 * POST /api/products
 * Admin only
 */
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, price, description, category, icon, weather, stock, imageUrl, isActive } = req.body;

    if (!name || price === undefined || !description || !category) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'Name, price, description, and category are required',
      });
    }

    const product = await Product.create({
      name,
      price: Number(price),
      description,
      category,
      icon: icon || '📦',
      weather: weather || 'all',
      stock: stock === undefined ? 0 : Number(stock),
      imageUrl: imageUrl || null,
      isActive: isActive === undefined ? true : Boolean(isActive),
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    console.error('❌ Error creating product:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        messages,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message,
    });
  }
});

/**
 * PUT /api/products/:id
 * Admin only
 */
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, price, description, category, icon, weather, stock, imageUrl, isActive } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
        message: `No product found with ID: ${req.params.id}`,
      });
    }

    // Обновляем только то, что пришло
    if (name !== undefined) product.name = name;
    if (price !== undefined) product.price = Number(price);
    if (description !== undefined) product.description = description;
    if (category !== undefined) product.category = category;
    if (icon !== undefined) product.icon = icon;
    if (weather !== undefined) product.weather = weather;
    if (stock !== undefined) product.stock = Number(stock);
    if (imageUrl !== undefined) product.imageUrl = imageUrl;
    if (isActive !== undefined) product.isActive = Boolean(isActive);

    product.updatedBy = req.user._id;

    await product.save();

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error) {
    console.error('❌ Error updating product:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        messages,
      });
    }

    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'Invalid product ID',
        message: 'The provided ID is not valid',
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message,
    });
  }
});

/**
 * DELETE /api/products/:id
 * Admin only
 */
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
        message: `No product found with ID: ${req.params.id}`,
      });
    }

    const productName = product.name;
    await product.deleteOne();

    res.json({
      success: true,
      message: 'Product deleted successfully',
      data: { id: req.params.id, name: productName },
    });
  } catch (error) {
    console.error('❌ Error deleting product:', error);

    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'Invalid product ID',
        message: 'The provided ID is not valid',
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message,
    });
  }
});

module.exports = router;
