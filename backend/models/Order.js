/**
 * models/Order.js — Order schema with full lifecycle tracking
 */

const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name:     { type: String, required: true },
  image:    { type: String, default: '' },
  unit:     { type: String, default: '' },
  price:    { type: Number, required: true },  // Price at time of order
  quantity: { type: Number, required: true, min: 1 },
});

const statusHistorySchema = new mongoose.Schema({
  status:    { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  note:      { type: String, default: '' },
});

const orderSchema = new mongoose.Schema(
  {
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },

    // Snapshot of order line items
    items: [orderItemSchema],

    // Delivery address (snapshot — user may change address later)
    deliveryAddress: {
      label:   { type: String, default: 'Home' },
      street:  { type: String, required: true },
      city:    { type: String, required: true },
      state:   { type: String, required: true },
      pincode: { type: String, required: true },
    },

    // Pricing breakdown
    pricing: {
      subtotal:        { type: Number, required: true },
      deliveryFee:     { type: Number, required: true, default: 0 },
      couponDiscount:  { type: Number, default: 0 },
      total:           { type: Number, required: true },
    },

    // Payment
    paymentMethod: {
      type: String,
      enum: ['cod', 'upi', 'card', 'netbanking', 'wallet'],
      default: 'cod',
    },
    paymentStatus: {
      type:    String,
      enum:    ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentResult: {
      transactionId: String,
      status:        String,
      updatedAt:     Date,
    },

    // Order status lifecycle
    orderStatus: {
      type:    String,
      enum:    ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'placed',
    },
    statusHistory: [statusHistorySchema],

    // Metadata
    orderNumber: { type: String, unique: true }, // Human-readable: ORD-20240601-0001
    notes:       { type: String, default: '' },  // Customer notes
    estimatedDelivery: Date,
    deliveredAt: Date,
    cancelledAt: Date,
    cancelReason:{ type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

// ─── Pre-save: auto-generate order number ────────────────────────────────────
orderSchema.pre('save', async function (next) {
  if (this.isNew) {
    const count = await mongoose.model('Order').countDocuments();
    const date  = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    this.orderNumber = `ORD-${date}-${String(count + 1).padStart(4, '0')}`;

    // Add initial status to history
    this.statusHistory.push({ status: 'placed', note: 'Order placed successfully' });

    // Estimated delivery: 2–4 hours from now (grocery delivery)
    this.estimatedDelivery = new Date(Date.now() + 4 * 60 * 60 * 1000);
  }
  next();
});

// ─── Index for efficient queries ─────────────────────────────────────────────
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ orderNumber: 1 });

module.exports = mongoose.model('Order', orderSchema);
