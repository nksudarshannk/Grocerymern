// routes/adminRoutes.js
const express = require('express');
const router  = express.Router();
const {
  getDashboard,
  adminGetProducts, createProduct, updateProduct, deleteProduct, updateStock,
  getAllOrders, getAdminOrderById, updateOrderStatus,
  getAllUsers, toggleUserStatus,
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');
const { productRules, validate } = require('../middleware/validationMiddleware');

// All admin routes require both protect + admin
router.use(protect, admin);

// Dashboard
router.get('/dashboard', getDashboard);

// Product Management
router.get   ('/products',            adminGetProducts);
router.post  ('/products',            productRules, validate, createProduct);
router.put   ('/products/:id',        updateProduct);
router.delete('/products/:id',        deleteProduct);
router.patch ('/products/:id/stock',  updateStock);

// Order Management
router.get('/orders',              getAllOrders);
router.get('/orders/:id',          getAdminOrderById);
router.put('/orders/:id/status',   updateOrderStatus);

// User Management
router.get  ('/users',              getAllUsers);
router.patch('/users/:id/toggle',   toggleUserStatus);

module.exports = router;
