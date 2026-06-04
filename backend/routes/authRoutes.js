// ═══════════════════════════════════════════════════════════
// routes/authRoutes.js
// ═══════════════════════════════════════════════════════════
const express = require('express');
const router  = express.Router();
const {
  register, login, getMe, updateProfile,
  changePassword, addAddress, deleteAddress,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const {
  registerRules, loginRules, validate,
} = require('../middleware/validationMiddleware');

router.post('/register', registerRules, validate, register);
router.post('/login',    loginRules,    validate, login);
router.get ('/me',       protect,       getMe);
router.put ('/profile',  protect,       updateProfile);
router.put ('/password', protect,       changePassword);
router.post('/address',        protect, addAddress);
router.delete('/address/:addressId', protect, deleteAddress);

module.exports = router;
