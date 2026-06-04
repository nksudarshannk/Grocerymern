/**
 * controllers/productController.js
 * CRUD + search/filter/paginate for products
 */

const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');

// ─── @route   GET /api/products ──────────────────────────────────────────────
// ─── @desc    Get all products with filtering, search & pagination
// ─── @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const page     = parseInt(req.query.page)  || 1;
  const limit    = parseInt(req.query.limit) || 12;
  const skip     = (page - 1) * limit;

  // Build query object
  const query = { isActive: true };

  // Category filter
  if (req.query.category) {
    query.category = req.query.category;
  }

  // Price range filter
  if (req.query.minPrice || req.query.maxPrice) {
    query.price = {};
    if (req.query.minPrice) query.price.$gte = parseFloat(req.query.minPrice);
    if (req.query.maxPrice) query.price.$lte = parseFloat(req.query.maxPrice);
  }

  // Featured filter
  if (req.query.featured === 'true') {
    query.isFeatured = true;
  }

  // In-stock filter
  if (req.query.inStock === 'true') {
    query.stock = { $gt: 0 };
  }

  // Text search (uses MongoDB text index on name + description + tags)
  if (req.query.search) {
    query.$text = { $search: req.query.search };
  }

  // Sort options
  const sortMap = {
    'price-asc':   { price: 1 },
    'price-desc':  { price: -1 },
    'rating':      { rating: -1 },
    'newest':      { createdAt: -1 },
    'name':        { name: 1 },
    'relevance':   req.query.search ? { score: { $meta: 'textScore' } } : { createdAt: -1 },
  };
  const sort = sortMap[req.query.sort] || { createdAt: -1 };

  // Execute queries in parallel for performance
  const [products, total] = await Promise.all([
    Product.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select('-reviews'),   // Don't send reviews in list view (heavy)
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: {
      products,
      pagination: {
        currentPage: page,
        totalPages:  Math.ceil(total / limit),
        totalItems:  total,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
        limit,
      },
    },
  });
});

// ─── @route   GET /api/products/featured ─────────────────────────────────────
// ─── @desc    Get featured products for homepage
// ─── @access  Public
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true, isFeatured: true })
    .sort({ createdAt: -1 })
    .limit(8)
    .select('-reviews');

  res.json({ success: true, data: { products } });
});

// ─── @route   GET /api/products/categories ───────────────────────────────────
// ─── @desc    Get all categories with product counts
// ─── @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  res.json({ success: true, data: { categories } });
});

// ─── @route   GET /api/products/:id ──────────────────────────────────────────
// ─── @desc    Get a single product with full details & reviews
// ─── @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    isActive: true,
  }).populate('reviews.user', 'name avatar');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Fetch related products (same category)
  const related = await Product.find({
    category: product.category,
    _id:      { $ne: product._id },
    isActive: true,
  })
    .limit(4)
    .select('-reviews');

  res.json({
    success: true,
    data:    { product, related },
  });
});

// ─── @route   POST /api/products/:id/review ──────────────────────────────────
// ─── @desc    Add a product review (authenticated users only)
// ─── @access  Private
const addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  if (!rating || !comment) {
    res.status(400);
    throw new Error('Rating and comment are required');
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Prevent duplicate reviews
  const alreadyReviewed = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );
  if (alreadyReviewed) {
    res.status(400);
    throw new Error('You have already reviewed this product');
  }

  product.reviews.push({
    user:    req.user._id,
    name:    req.user.name,
    rating:  Number(rating),
    comment,
  });

  product.updateRating();
  await product.save();

  res.status(201).json({
    success: true,
    message: 'Review added successfully',
    data:    { rating: product.rating, numReviews: product.numReviews },
  });
});

module.exports = {
  getProducts,
  getFeaturedProducts,
  getCategories,
  getProductById,
  addReview,
};
