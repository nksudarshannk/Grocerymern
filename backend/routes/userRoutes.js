// routes/userRoutes.js — User self-service (profile already in authRoutes)
const express = require('express');
const router  = express.Router();
const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

// GET /api/users/stats — quick stats for profile page
router.get('/stats', asyncHandler(async (req, res) => {
  const [totalOrders, delivered, pending] = await Promise.all([
    Order.countDocuments({ user: req.user._id }),
    Order.countDocuments({ user: req.user._id, orderStatus: 'delivered' }),
    Order.countDocuments({ user: req.user._id, orderStatus: { $in: ['placed','confirmed','processing','shipped'] } }),
  ]);
  res.json({ success: true, data: { totalOrders, delivered, pending } });
}));

module.exports = router;
