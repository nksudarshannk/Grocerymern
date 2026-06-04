/**
 * models/User.js — User schema & model
 * Handles both regular users and admin accounts
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const addressSchema = new mongoose.Schema({
  label:      { type: String, default: 'Home' },  // Home, Office, etc.
  street:     { type: String, required: true },
  city:       { type: String, required: true },
  state:      { type: String, required: true },
  pincode:    { type: String, required: true },
  isDefault:  { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Name is required'],
      trim:     true,
      minlength: [2,  'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type:     String,
      required: [true, 'Email is required'],
      unique:   true,
      lowercase: true,
      trim:     true,
      match:    [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type:     String,
      required: [true, 'Password is required'],
      minlength: [6,  'Password must be at least 6 characters'],
      select:   false, // Never return password in queries by default
    },
    phone: {
      type:  String,
      trim:  true,
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian phone number'],
    },
    role: {
      type:    String,
      enum:    ['user', 'admin'],
      default: 'user',
    },
    addresses:  [addressSchema],
    avatar:     { type: String, default: '' },
    isActive:   { type: Boolean, default: true },

    // Password reset tokens (for future forgot-password feature)
    resetPasswordToken:   String,
    resetPasswordExpire:  Date,
  },
  {
    timestamps: true, // Adds createdAt, updatedAt automatically
  }
);

// ─── Pre-save Hook: Hash password before saving ───────────────────────────
userSchema.pre('save', async function (next) {
  // Only hash if password was modified (not on other updates)
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(12); // 12 rounds = good balance of security & speed
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ─── Instance Method: Compare entered password with hashed ───────────────
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ─── Instance Method: Return safe user object (no password) ───────────────
userSchema.methods.toPublicJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpire;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
