const express = require('express');
const router = express.Router();
const {
  getCart,
  updateCartItem,
  removeCartItem
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getCart);

router.route('/item')
  .post(protect, updateCartItem);

router.route('/item/:productId')
  .delete(protect, removeCartItem);

module.exports = router;
