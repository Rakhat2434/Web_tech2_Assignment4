// server/controllers/reviewController.js
const Review = require('../models/Review');
const Product = require('../models/Product');

/**
 * @desc    Get all reviews
 * @route   GET /api/reviews
 * @access  Public
 */
exports.getReviews = async (req, res) => {
  try {
    const { product, rating, minRating } = req.query;

    let query = { isActive: true };

    if (product) {
      query.product = product;
    }

    if (rating) {
      query.rating = Number(rating);
    }

    if (minRating) {
      query.rating = { $gte: Number(minRating) };
    }

    const reviews = await Review.find(query)
      .populate('product', 'name price category')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    console.log(`✅ Retrieved ${reviews.length} reviews`);

    res.json({
      success: true,
      count: reviews.length,
      data: reviews
    });

  } catch (error) {
    console.error('❌ Error fetching reviews:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message
    });
  }
};

/**
 * @desc    Get single review
 * @route   GET /api/reviews/:id
 * @access  Public
 */
exports.getReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate('product', 'name price category icon')
      .populate('user', 'name email');

    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }

    res.json({
      success: true,
      data: review
    });

  } catch (error) {
    console.error('❌ Error fetching review:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message
    });
  }
};

/**
 * @desc    Create new review
 * @route   POST /api/reviews
 * @access  Public
 */
exports.createReview = async (req, res) => {
  try {
    const { title, rating, comment, product, reviewerName, reviewerEmail } = req.body;

    // Validate required fields
    if (!title || !rating || !comment || !product || !reviewerName || !reviewerEmail) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'Title, rating, comment, product, reviewerName, and reviewerEmail are required'
      });
    }

    // Check if product exists
    const productExists = await Product.findById(product);
    if (!productExists) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Create new review
    const review = new Review({
      title,
      rating,
      comment,
      product,
      reviewerName,
      reviewerEmail,
      user: req.user ? req.user._id : undefined
    });

    await review.save();

    console.log(`✅ Review created for product: ${productExists.name}`);

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      data: review
    });

  } catch (error) {
    console.error('❌ Error creating review:', error);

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
 * @desc    Update review
 * @route   PUT /api/reviews/:id
 * @access  Private/Admin
 */
exports.updateReview = async (req, res) => {
  try {
    const { title, rating, comment, helpful, isActive } = req.body;

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }

    // Update fields
    if (title !== undefined) review.title = title;
    if (rating !== undefined) review.rating = rating;
    if (comment !== undefined) review.comment = comment;
    if (helpful !== undefined) review.helpful = helpful;
    if (isActive !== undefined) review.isActive = isActive;

    await review.save();

    console.log(`✅ Review updated by ${req.user.email}: ${review.title}`);

    res.json({
      success: true,
      message: 'Review updated successfully',
      data: review
    });

  } catch (error) {
    console.error('❌ Error updating review:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message
    });
  }
};

/**
 * @desc    Delete review
 * @route   DELETE /api/reviews/:id
 * @access  Private/Admin
 */
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }

    const reviewTitle = review.title;
    await review.deleteOne();

    console.log(`✅ Review deleted by ${req.user.email}: ${reviewTitle}`);

    res.json({
      success: true,
      message: 'Review deleted successfully',
      data: {
        id: req.params.id,
        title: reviewTitle
      }
    });

  } catch (error) {
    console.error('❌ Error deleting review:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message
    });
  }
};

/**
 * @desc    Get reviews for a product
 * @route   GET /api/reviews/product/:productId
 * @access  Public
 */
exports.getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ 
      product: req.params.productId,
      isActive: true 
    })
    .populate('product', 'name')
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .lean();

    res.json({
      success: true,
      count: reviews.length,
      data: reviews
    });

  } catch (error) {
    console.error('❌ Error fetching product reviews:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: error.message
    });
  }
};