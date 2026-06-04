/**
 * controllers/adminController.js
 * Admin-only: product CRUD, order management, user management, dashboard
 */

const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const Order   = require('../models/Order');
const User    = require('../models/User');
const path    = require('path');
const fs      = require('fs');

// ════════════════════════════════════════════════════════════
// DASHBOARD
// ════════════════════════════════════════════════════════════

// ─── @route   GET /api/admin/dashboard ───────────────────────────────────────
// ─── @desc    Get dashboard stats
// ─── @access  Admin
const getDashboard = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalProducts,
    totalOrders,
    recentOrders,
    lowStockProducts,
    ordersByStatus,
    revenueData,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),

    Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'name email'),

    Product.find({ stock: { $lte: 10 }, isActive: true })
      .select('name stock category')
      .limit(10),

    Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
    ]),

    // Revenue: last 7 days
    Order.aggregate([
      {
        $match: {
          orderStatus: { $nin: ['cancelled'] },
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id:     { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$pricing.total' },
          orders:  { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const totalRevenue = await Order.aggregate([
    { $match: { orderStatus: { $nin: ['cancelled'] } } },
    { $group: { _id: null, total: { $sum: '$pricing.total' } } },
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
      recentOrders,
      lowStockProducts,
      ordersByStatus,
      revenueData,
    },
  });
});

// ════════════════════════════════════════════════════════════
// PRODUCT MANAGEMENT
// ════════════════════════════════════════════════════════════

// ─── @route   GET /api/admin/products ────────────────────────────────────────
const adminGetProducts = asyncHandler(async (req, res) => {
  const page   = parseInt(req.query.page)  || 1;
  const limit  = parseInt(req.query.limit) || 20;
  const search = req.query.search;

  const query = {};
  if (search) query.$text = { $search: search };
  if (req.query.category) query.category = req.query.category;

  const [products, total] = await Promise.all([
    Product.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: {
      products,
      pagination: { currentPage: page, totalPages: Math.ceil(total / limit), total },
    },
  });
});

// ─── @route   POST /api/admin/products ───────────────────────────────────────
const createProduct = asyncHandler(async (req, res) => {
  const {
    name, description, price, originalPrice, category, subCategory,
    brand, unit, stock, lowStockThreshold, tags, isFeatured, deliveryTime,
    images,  // Array of { url, altText, isPrimary }
  } = req.body;

  const product = await Product.create({
    name, description, price, originalPrice, category, subCategory,
    brand, unit, stock, lowStockThreshold, isFeatured, deliveryTime,
    tags:   typeof tags === 'string' ? tags.split(',').map((t) => t.trim()) : tags,
    images: images || [],
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data:    { product },
  });
});

// ─── @route   PUT /api/admin/products/:id ────────────────────────────────────
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const updates = req.body;
  if (updates.tags && typeof updates.tags === 'string') {
    updates.tags = updates.tags.split(',').map((t) => t.trim());
  }

  const updated = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  res.json({
    success: true,
    message: 'Product updated',
    data:    { product: updated },
  });
});

// ─── @route   DELETE /api/admin/products/:id ─────────────────────────────────
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Soft delete: just set isActive = false to preserve order history
  product.isActive = false;
  await product.save();

  res.json({ success: true, message: 'Product removed from store' });
});

// ─── @route   PATCH /api/admin/products/:id/stock ────────────────────────────
const updateStock = asyncHandler(async (req, res) => {
  const { stock } = req.body;
  if (stock === undefined || stock < 0) {
    res.status(400);
    throw new Error('Valid stock quantity is required');
  }

  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { stock },
    { new: true }
  );

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.json({ success: true, message: 'Stock updated', data: { product } });
});

// ════════════════════════════════════════════════════════════
// ORDER MANAGEMENT
// ════════════════════════════════════════════════════════════

// ─── @route   GET /api/admin/orders ──────────────────────────────────────────
const getAllOrders = asyncHandler(async (req, res) => {
  const page   = parseInt(req.query.page)  || 1;
  const limit  = parseInt(req.query.limit) || 20;
  const query  = {};

  if (req.query.status) query.orderStatus = req.query.status;
  if (req.query.payment) query.paymentStatus = req.query.payment;

  const [orders, total] = await Promise.all([
    Order.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('user', 'name email phone'),
    Order.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: {
      orders,
      pagination: { currentPage: page, totalPages: Math.ceil(total / limit), total },
    },
  });
});

// ─── @route   GET /api/admin/orders/:id ──────────────────────────────────────
const getAdminOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email phone');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  res.json({ success: true, data: { order } });
});

// ─── @route   PUT /api/admin/orders/:id/status ───────────────────────────────
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;

  const validStatuses = ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.orderStatus = status;
  order.statusHistory.push({ status, note: note || `Status updated to ${status}` });

  if (status === 'delivered') {
    order.deliveredAt     = new Date();
    order.paymentStatus   = 'paid';
  }
  if (status === 'cancelled') {
    order.cancelledAt  = new Date();
    order.cancelReason = note || 'Cancelled by admin';
    // Restore stock
    const restoreOps = order.items.map((item) =>
      Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
    );
    await Promise.all(restoreOps);
  }

  await order.save();

  res.json({
    success: true,
    message: `Order status updated to "${status}"`,
    data:    { order },
  });
});

// ════════════════════════════════════════════════════════════
// USER MANAGEMENT
// ════════════════════════════════════════════════════════════

// ─── @route   GET /api/admin/users ───────────────────────────────────────────
const getAllUsers = asyncHandler(async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 20;

  const [users, total] = await Promise.all([
    User.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-password'),
    User.countDocuments(),
  ]);

  res.json({
    success: true,
    data: {
      users,
      pagination: { currentPage: page, totalPages: Math.ceil(total / limit), total },
    },
  });
});

// ─── @route   PATCH /api/admin/users/:id/toggle ──────────────────────────────
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.role === 'admin') {
    res.status(403);
    throw new Error('Cannot deactivate an admin account');
  }

  user.isActive = !user.isActive;
  await user.save();

  res.json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'}`,
    data:    { isActive: user.isActive },
  });
});

module.exports = {
  getDashboard,
  adminGetProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  getAllOrders,
  getAdminOrderById,
  updateOrderStatus,
  getAllUsers,
  toggleUserStatus,
};
