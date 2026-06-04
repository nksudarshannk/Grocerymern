/**
 * models/Product.js — Product schema & model
 * Supports categories, inventory tracking, ratings, and pagination
 */

const mongoose = require('mongoose');

// Sub-schema for product ratings/reviews
const reviewSchema = new mongoose.Schema(
  {
    user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name:    { type: String, required: true },
    rating:  { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Product name is required'],
      trim:     true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    description: {
      type:     String,
      required: [true, 'Product description is required'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    price: {
      type:     Number,
      required: [true, 'Price is required'],
      min:      [0,    'Price cannot be negative'],
    },
    originalPrice: {
      type:    Number,
      default: 0,     // For showing discounts (strike-through price)
    },
    category: {
      type:     String,
      required: [true, 'Category is required'],
      enum: [
        'fruits',
        'vegetables',
        'dairy',
        'bakery',
        'meat-seafood',
        'snacks',
        'beverages',
        'staples',       // rice, dal, flour
        'personal-care',
        'household',
        'frozen',
        'organic',
      ],
    },
    subCategory: {
      type:  String,
      trim:  true,
    },
    brand: {
      type:  String,
      trim:  true,
      default: '',
    },
    images: [
      {
        url:      { type: String, required: true },
        altText:  { type: String, default: '' },
        isPrimary:{ type: Boolean, default: false },
      }
    ],
    unit: {
      type:     String,
      required: [true, 'Unit is required'],
      // e.g., "500g", "1 kg", "1 dozen", "1 litre", "250ml"
    },
    stock: {
      type:    Number,
      required:[true, 'Stock quantity is required'],
      min:     [0,    'Stock cannot be negative'],
      default: 0,
    },
    lowStockThreshold: {
      type:    Number,
      default: 10, // Warn admin when stock drops below this
    },
    tags: [String], // e.g., ['organic', 'seasonal', 'bestseller']

    // Nutritional info (optional)
    nutritionalInfo: {
      calories:     Number,
      protein:      Number,
      carbs:        Number,
      fat:          Number,
      fiber:        Number,
    },

    // Ratings
    reviews:     [reviewSchema],
    rating:      { type: Number, default: 0 },
    numReviews:  { type: Number, default: 0 },

    isActive:    { type: Boolean, default: true },   // Hide without deleting
    isFeatured:  { type: Boolean, default: false },  // For homepage highlights

    // Delivery
    deliveryTime: {
      type:    String,
      default: '2-4 hours',
    },
  },
  {
    timestamps: true,
  }
);

// ─── Indexes for fast queries ────────────────────────────────────────────────
productSchema.index({ name: 'text', description: 'text', tags: 'text' }); // Full-text search
productSchema.index({ category: 1, price: 1 });
productSchema.index({ isActive: 1, isFeatured: 1 });

// ─── Virtual: discount percentage ────────────────────────────────────────────
productSchema.virtual('discountPercent').get(function () {
  if (this.originalPrice && this.originalPrice > this.price) {
    return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  return 0;
});

productSchema.set('toJSON', { virtuals: true });

// ─── Method: update average rating after a review ────────────────────────────
productSchema.methods.updateRating = function () {
  if (this.reviews.length === 0) {
    this.rating = 0;
    this.numReviews = 0;
  } else {
    const total = this.reviews.reduce((sum, r) => sum + r.rating, 0);
    this.rating = (total / this.reviews.length).toFixed(1);
    this.numReviews = this.reviews.length;
  }
};

module.exports = mongoose.model('Product', productSchema);
