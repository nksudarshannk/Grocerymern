/**
 * middleware/validationMiddleware.js
 * Input validation rules using express-validator
 */

const { body, query, param, validationResult } = require('express-validator');

/**
 * validate — Runs after validation rules, returns 400 if errors found
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// ─── Auth Validation Rules ───────────────────────────────────────────────────

const registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginRules = [
  body('email')
    .trim().notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required'),
];

// ─── Product Validation Rules ────────────────────────────────────────────────

const productRules = [
  body('name')
    .trim().notEmpty().withMessage('Product name is required')
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),

  body('description')
    .trim().notEmpty().withMessage('Description is required'),

  body('price')
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),

  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn([
      'fruits','vegetables','dairy','bakery','meat-seafood',
      'snacks','beverages','staples','personal-care','household','frozen','organic',
    ]).withMessage('Invalid category'),

  body('unit')
    .trim().notEmpty().withMessage('Unit is required'),

  body('stock')
    .isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
];

// ─── Cart Validation Rules ────────────────────────────────────────────────────

const cartRules = [
  body('productId')
    .notEmpty().withMessage('Product ID is required')
    .isMongoId().withMessage('Invalid product ID'),

  body('quantity')
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage('Quantity must be between 1 and 50'),
];

// ─── Order Validation Rules ───────────────────────────────────────────────────

const orderRules = [
  body('deliveryAddress.street')
    .trim().notEmpty().withMessage('Street address is required'),

  body('deliveryAddress.city')
    .trim().notEmpty().withMessage('City is required'),

  body('deliveryAddress.state')
    .trim().notEmpty().withMessage('State is required'),

  body('deliveryAddress.pincode')
    .trim().notEmpty().withMessage('Pincode is required')
    .matches(/^\d{6}$/).withMessage('Pincode must be 6 digits'),

  body('paymentMethod')
    .notEmpty().withMessage('Payment method is required')
    .isIn(['cod', 'upi', 'card', 'netbanking', 'wallet'])
    .withMessage('Invalid payment method'),
];

module.exports = {
  validate,
  registerRules,
  loginRules,
  productRules,
  cartRules,
  orderRules,
};
