/**
 * models/Cart.js — Shopping cart schema
 * One cart per user, updated in-place
 */

const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type:     mongoose.Schema.Types.ObjectId,
    ref:      'Product',
    required: true,
  },
  quantity: {
    type:    Number,
    required:true,
    min:     [1, 'Quantity must be at least 1'],
    default: 1,
  },
  price: {
    type:     Number,  // Store price at time of adding (price can change later)
    required: true,
  },
  name:  { type: String, required: true },   // Snapshot: product name
  image: { type: String, default: '' },      // Snapshot: product image URL
  unit:  { type: String, default: '' },      // Snapshot: e.g. "500g"
});

const cartSchema = new mongoose.Schema(
  {
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
      unique:   true, // One cart per user
    },
    items:     [cartItemSchema],
    couponCode:   { type: String, default: '' },
    couponDiscount:{ type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON:     { virtuals: true },
    toObject:   { virtuals: true },
  }
);

// ─── Virtuals: compute totals on-the-fly ─────────────────────────────────────
cartSchema.virtual('subtotal').get(function () {
  return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
});

cartSchema.virtual('totalItems').get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

cartSchema.virtual('deliveryFee').get(function () {
  const subtotal = this.subtotal;
  if (subtotal === 0) return 0;
  return subtotal >= 499 ? 0 : 49; // Free delivery above ₹499
});

cartSchema.virtual('total').get(function () {
  return Math.max(0, this.subtotal + this.deliveryFee - this.couponDiscount);
});

module.exports = mongoose.model('Cart', cartSchema);
