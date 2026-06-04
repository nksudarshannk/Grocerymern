/**
 * controllers/authController.js
 * Handles user registration, login, and profile operations
 */

const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { generateToken } = require('../middleware/authMiddleware');

// ─── @route   POST /api/auth/register ────────────────────────────────────────
// ─── @desc    Register a new user
// ─── @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(400);
    throw new Error('An account with this email already exists');
  }

  // Create user (password hashing handled by pre-save hook in model)
  const user = await User.create({ name, email, password, phone });

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: {
      user: user.toPublicJSON(),
      token: generateToken(user._id),
    },
  });
});

// ─── @route   POST /api/auth/login ───────────────────────────────────────────
// ─── @desc    Login user and return JWT
// ─── @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user and explicitly select password (it's excluded by default)
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Your account has been deactivated. Please contact support.');
  }

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: user.toPublicJSON(),
      token: generateToken(user._id),
    },
  });
});

// ─── @route   GET /api/auth/me ────────────────────────────────────────────────
// ─── @desc    Get logged-in user's profile
// ─── @access  Private
const getMe = asyncHandler(async (req, res) => {
  // req.user is set by the protect middleware
  res.json({
    success: true,
    data: { user: req.user },
  });
});

// ─── @route   PUT /api/auth/profile ──────────────────────────────────────────
// ─── @desc    Update profile (name, phone, avatar)
// ─── @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Update only allowed fields
  user.name   = req.body.name   || user.name;
  user.phone  = req.body.phone  || user.phone;
  user.avatar = req.body.avatar || user.avatar;

  const updatedUser = await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: { user: updatedUser.toPublicJSON() },
  });
});

// ─── @route   PUT /api/auth/password ─────────────────────────────────────────
// ─── @desc    Change password (requires current password)
// ─── @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    res.status(400);
    throw new Error('Both current and new password are required');
  }

  if (newPassword.length < 6) {
    res.status(400);
    throw new Error('New password must be at least 6 characters');
  }

  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    res.status(401);
    throw new Error('Current password is incorrect');
  }

  user.password = newPassword; // Will be hashed by pre-save hook
  await user.save();

  res.json({
    success: true,
    message: 'Password changed successfully',
  });
});

// ─── @route   POST /api/auth/address ─────────────────────────────────────────
// ─── @desc    Add a delivery address
// ─── @access  Private
const addAddress = asyncHandler(async (req, res) => {
  const { label, street, city, state, pincode, isDefault } = req.body;

  const user = await User.findById(req.user._id);

  if (isDefault) {
    // Unset default from all existing addresses
    user.addresses.forEach((addr) => (addr.isDefault = false));
  }

  user.addresses.push({ label, street, city, state, pincode, isDefault });
  await user.save();

  res.status(201).json({
    success: true,
    message: 'Address added successfully',
    data: { addresses: user.addresses },
  });
});

// ─── @route   DELETE /api/auth/address/:addressId ────────────────────────────
// ─── @desc    Remove an address
// ─── @access  Private
const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  user.addresses = user.addresses.filter(
    (addr) => addr._id.toString() !== req.params.addressId
  );

  await user.save();

  res.json({
    success: true,
    message: 'Address removed',
    data: { addresses: user.addresses },
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  addAddress,
  deleteAddress,
};
