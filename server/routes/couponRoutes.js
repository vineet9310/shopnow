const express = require('express');
const router = express.Router();
const {
  getCoupons,
  getActiveCoupons,
  createCoupon,
  deleteCoupon,
  validateCoupon
} = require('../controllers/couponController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

router.route('/')
  .get(protect, admin, getCoupons)
  .post(protect, admin, createCoupon);

router.route('/active')
  .get(protect, getActiveCoupons);

router.route('/validate')
  .post(protect, validateCoupon);

router.route('/:id')
  .delete(protect, admin, deleteCoupon);

module.exports = router;
