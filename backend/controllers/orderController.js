/**
 * controllers/orderController.js
 * Place orders, retrieve history, cancel
 */

const asyncHandler = require('express-async-handler');
const Order   = require('../models/Order');
const Cart    = require('../models/Cart');
const Product = require('../models/Product');

// ─── @route   POST /api/orders ────────────────────────────────────────────────
// ─── @desc    Place a new order from current cart
// ─── @access  Private
const placeOrder = asyncHandler(async (req, res) => {
  const { deliveryAddress, paymentMethod, notes } = req.body;

  // Get user's cart with populated products
  const cart = await Cart.findOne({ user: req.user._id })
    .populate('items.product', 'name images price stock unit isActive');

  if (!cart || cart.items.length === 0) {
    res.status(400);
    throw new Error('Your cart is empty');
  }

  // Validate stock for all items before placing
  const stockErrors = [];
  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isActive) {
      stockErrors.push(`"${item.name}" is no longer available`);
    } else if (product.stock < item.quantity) {
      stockErrors.push(`"${product.name}": only ${product.stock} units left`);
    }
  }
  if (stockErrors.length > 0) {
    res.status(400);
    throw new Error(`Stock issues: ${stockErrors.join('; ')}`);
  }

  // Build order items (snapshot prices at order time)
  const orderItems = cart.items.map((item) => ({
    product:  item.product._id,
    name:     item.product.name,
    image:    item.product.images?.[0]?.url || '',
    unit:     item.product.unit,
    price:    item.product.price,   // Current price, not cart snapshot price
    quantity: item.quantity,
  }));

  // Compute pricing
  const subtotal       = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee    = subtotal >= 499 ? 0 : 49;
  const couponDiscount = cart.couponDiscount || 0;
  const total          = Math.max(0, subtotal + deliveryFee - couponDiscount);

  // Create the order
  const order = await Order.create({
    user:            req.user._id,
    items:           orderItems,
    deliveryAddress,
    pricing: { subtotal, deliveryFee, couponDiscount, total },
    paymentMethod,
    notes,
  });

  // ── Deduct stock for each product ──────────────────────────────────────────
  const stockUpdates = cart.items.map((item) =>
    Product.findByIdAndUpdate(item.product._id, {
      $inc: { stock: -item.quantity },
    })
  );
  await Promise.all(stockUpdates);

  // ── Clear the cart after successful order ──────────────────────────────────
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [], couponCode: '', couponDiscount: 0 }
  );

  // Populate user info in response
  const populatedOrder = await Order.findById(order._id)
    .populate('user', 'name email phone');

  res.status(201).json({
    success: true,
    message: 'Order placed successfully! 🎉',
    data:    { order: populatedOrder },
  });
});

// ─── @route   GET /api/orders ─────────────────────────────────────────────────
// ─── @desc    Get logged-in user's order history
// ─── @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip  = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments({ user: req.user._id }),
  ]);

  res.json({
    success: true,
    data: {
      orders,
      pagination: {
        currentPage: page,
        totalPages:  Math.ceil(total / limit),
        totalItems:  total,
      },
    },
  });
});

// ─── @route   GET /api/orders/:id ────────────────────────────────────────────
// ─── @desc    Get a specific order (must belong to user)
// ─── @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id:  req.params.id,
    user: req.user._id,
  }).populate('user', 'name email phone');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  res.json({ success: true, data: { order } });
});

// ─── @route   PUT /api/orders/:id/cancel ─────────────────────────────────────
// ─── @desc    Cancel an order (only if still in placed/confirmed state)
// ─── @access  Private
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id:  req.params.id,
    user: req.user._id,
  });

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const cancellableStatuses = ['placed', 'confirmed'];
  if (!cancellableStatuses.includes(order.orderStatus)) {
    res.status(400);
    throw new Error(
      `Cannot cancel order with status "${order.orderStatus}". Contact support.`
    );
  }

  order.orderStatus = 'cancelled';
  order.cancelledAt = new Date();
  order.cancelReason = req.body.reason || 'Cancelled by customer';
  order.statusHistory.push({
    status: 'cancelled',
    note:   order.cancelReason,
  });

  // Restore stock
  const restoreOps = order.items.map((item) =>
    Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
  );
  await Promise.all(restoreOps);
  await order.save();

  res.json({
    success: true,
    message: 'Order cancelled successfully',
    data:    { order },
  });
});

module.exports = { placeOrder, getMyOrders, getOrderById, cancelOrder };
