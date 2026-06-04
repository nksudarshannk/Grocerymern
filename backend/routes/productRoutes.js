// routes/productRoutes.js
const express = require('express');
const router  = express.Router();
const {
  getProducts, getFeaturedProducts,
  getCategories, getProductById, addReview,
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');

router.get('/',            getProducts);
router.get('/featured',    getFeaturedProducts);
router.get('/categories',  getCategories);
router.get('/:id',         getProductById);
router.post('/:id/review', protect, addReview);

module.exports = router;
