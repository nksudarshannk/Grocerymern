// routes/cartRoutes.js
const express = require('express');
const router  = express.Router();
const {
  getCart, addToCart, updateCartItem, removeFromCart, clearCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const { cartRules, validate } = require('../middleware/validationMiddleware');

router.use(protect); // All cart routes require authentication

router.get   ('/',              getCart);
router.post  ('/',    cartRules, validate, addToCart);
router.put   ('/:productId',   updateCartItem);
router.delete('/:productId',   removeFromCart);
router.delete('/',             clearCart);

module.exports = router;
