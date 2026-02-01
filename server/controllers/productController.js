// server/controllers/productController.js
const Product = require('../models/Product');

/**
 * @desc    Get all products
 * @route   GET /api/products
 * @access  Public
 */
exports.getProducts = async (req, res) => {
  try {
    const { category, weather, minPrice, maxPrice, active, search } = req.query;

    // Build query
    let query = {};

    if (category) {
      query.category = category;
    }

    if (weather) {
      query.$or = [{ weather }, { weather: 'all' }];
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (active !== undefined) {
      query.isActive = active === 'true';
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // Execute query
    const products = await Product.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    console.log(`✅ Retrieved ${products.length} products`);

    res.json({
      success: true,
      count: products.length,
      data: products
    });

  } catch (error) {
    console.error('❌ Error fetching products:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message,
      data: []
    });
  }
};

/**
 * @desc    Get single product
 * @route   GET /api/products/:id
 * @access  Public
 */
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('reviews')
      .populate('createdBy', 'name email');

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
        message: `No product found with ID: ${req.params.id}`
      });
    }

    console.log(`✅ Retrieved product: ${product.name}`);

    res.json({
      success: true,
      data: product
    });

  } catch (error) {
    console.error('❌ Error fetching product:', error);

    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'Invalid product ID'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message
    });
  }
};

/**
 * @desc    Create new product
 * @route   POST /api/products
 * @access  Private/Admin
 */
exports.createProduct = async (req, res) => {
  try {
    const { name, price, description, category, icon, weather, stock, imageUrl } = req.body;

    if (!name || !price || !description || !category) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'Name, price, description, and category are required'
      });
    }

    const product = new Product({
      name,
      price,
      description,
      category,
      icon: icon || '📦',
      weather: weather || 'all',
      stock: stock || 0,
      imageUrl,
      createdBy: req.user._id
    });

    await product.save();

    console.log(`✅ Product created by ${req.user.email}: ${product.name}`);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });

  } catch (error) {
    console.error('❌ Error creating product:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        messages
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message
    });
  }
};

/**
 * @desc    Update product
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
exports.updateProduct = async (req, res) => {
  try {
    const { name, price, description, category, icon, weather, stock, imageUrl, isActive } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Update fields
    if (name !== undefined) product.name = name;
    if (price !== undefined) product.price = price;
    if (description !== undefined) product.description = description;
    if (category !== undefined) product.category = category;
    if (icon !== undefined) product.icon = icon;
    if (weather !== undefined) product.weather = weather;
    if (stock !== undefined) product.stock = stock;
    if (imageUrl !== undefined) product.imageUrl = imageUrl;
    if (isActive !== undefined) product.isActive = isActive;

    product.updatedBy = req.user._id;

    await product.save();

    console.log(`✅ Product updated by ${req.user.email}: ${product.name}`);

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product
    });

  } catch (error) {
    console.error('❌ Error updating product:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        messages
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message
    });
  }
};

/**
 * @desc    Delete product
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    const productName = product.name;
    await product.deleteOne();

    console.log(`✅ Product deleted by ${req.user.email}: ${productName}`);

    res.json({
      success: true,
      message: 'Product deleted successfully',
      data: {
        id: req.params.id,
        name: productName
      }
    });

  } catch (error) {
    console.error('❌ Error deleting product:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message
    });
  }
};