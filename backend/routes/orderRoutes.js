// routes/orderRoutes.js
const express = require('express');
const router  = express.Router();
const {
  placeOrder, getMyOrders, getOrderById, cancelOrder,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { orderRules, validate } = require('../middleware/validationMiddleware');

router.use(protect);

router.post('/',            orderRules, validate, placeOrder);
router.get ('/',            getMyOrders);
router.get ('/:id',         getOrderById);
router.put ('/:id/cancel',  cancelOrder);

module.exports = router;
