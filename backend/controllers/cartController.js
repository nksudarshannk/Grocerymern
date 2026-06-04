/**
 * controllers/cartController.js
 * Full cart management: add / update / remove / clear
 */

const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

/**
 * Helper: Find or create a cart for the logged-in user
 */
const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

// ─── @route   GET /api/cart ───────────────────────────────────────────────────
// ─── @desc    Get the user's cart
// ─── @access  Private
const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id })
    .populate('items.product', 'name images price stock unit isActive');

  if (!cart) {
    return res.json({
      success: true,
      data:    { cart: { items: [], subtotal: 0, total: 0, totalItems: 0, deliveryFee: 0 } },
    });
  }

  // Filter out any items whose products have been deactivated
  cart.items = cart.items.filter(
    (item) => item.product && item.product.isActive
  );
  await cart.save();

  res.json({ success: true, data: { cart } });
});

// ─── @route   POST /api/cart ──────────────────────────────────────────────────
// ─── @desc    Add an item to cart (or increase quantity if already in cart)
// ─── @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  // Validate product exists and is available
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    res.status(404);
    throw new Error('Product not found or unavailable');
  }

  if (product.stock < 1) {
    res.status(400);
    throw new Error('Product is out of stock');
  }

  const cart = await getOrCreateCart(req.user._id);

  // Check if product already in cart
  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId
  );

  if (existingItem) {
    // Validate requested quantity against stock
    const newQty = existingItem.quantity + quantity;
    if (newQty > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} units available`);
    }
    existingItem.quantity = newQty;
    existingItem.price    = product.price; // Update to latest price
  } else {
    if (quantity > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} units available`);
    }
    cart.items.push({
      product:  productId,
      quantity,
      price:    product.price,
      name:     product.name,
      image:    product.images?.[0]?.url || '',
      unit:     product.unit,
    });
  }

  await cart.save();

  // Re-fetch with populated products for accurate totals
  const updatedCart = await Cart.findById(cart._id)
    .populate('items.product', 'name images price stock unit isActive');

  res.json({
    success: true,
    message: 'Item added to cart',
    data:    { cart: updatedCart },
  });
});

// ─── @route   PUT /api/cart/:productId ───────────────────────────────────────
// ─── @desc    Update quantity of a specific cart item
// ─── @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const { productId } = req.params;

  if (!quantity || quantity < 1) {
    res.status(400);
    throw new Error('Quantity must be at least 1. To remove, use the DELETE endpoint.');
  }

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (quantity > product.stock) {
    res.status(400);
    throw new Error(`Only ${product.stock} units available in stock`);
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const item = cart.items.find((i) => i.product.toString() === productId);
  if (!item) {
    res.status(404);
    throw new Error('Item not in cart');
  }

  item.quantity = quantity;
  item.price    = product.price; // Keep price current
  await cart.save();

  const updatedCart = await Cart.findById(cart._id)
    .populate('items.product', 'name images price stock unit isActive');

  res.json({
    success: true,
    message: 'Cart updated',
    data:    { cart: updatedCart },
  });
});

// ─── @route   DELETE /api/cart/:productId ────────────────────────────────────
// ─── @desc    Remove an item from cart
// ─── @access  Private
const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const itemIndex = cart.items.findIndex(
    (i) => i.product.toString() === req.params.productId
  );

  if (itemIndex === -1) {
    res.status(404);
    throw new Error('Item not in cart');
  }

  cart.items.splice(itemIndex, 1);
  await cart.save();

  const updatedCart = await Cart.findById(cart._id)
    .populate('items.product', 'name images price stock unit isActive');

  res.json({
    success: true,
    message: 'Item removed from cart',
    data:    { cart: updatedCart },
  });
});

// ─── @route   DELETE /api/cart ────────────────────────────────────────────────
// ─── @desc    Clear entire cart
// ─── @access  Private
const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [], couponCode: '', couponDiscount: 0 }
  );

  res.json({ success: true, message: 'Cart cleared' });
});

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
