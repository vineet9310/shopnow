const asyncHandler = require('express-async-handler');
const Coupon = require('../models/Coupon');

// @desc    Get all coupons
// @route   GET /api/coupons
// @access  Private/Admin
const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find({}).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    data: coupons
  });
});

// @desc    Get active coupons for users
// @route   GET /api/coupons/active
// @access  Private
const getActiveCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find({
    isActive: true,
    expiresAt: { $gt: new Date() }
  }).sort({ minCartAmount: 1 });

  res.status(200).json({
    success: true,
    data: coupons
  });
});

// @desc    Create a coupon
// @route   POST /api/coupons
// @access  Private/Admin
const createCoupon = asyncHandler(async (req, res) => {
  const { code, discountType, discountValue, minCartAmount, expiresAt, usageLimit, isActive } = req.body;

  if (!code || !discountType || discountValue === undefined || !expiresAt) {
    res.status(400);
    throw new Error('Please fill in all required coupon fields');
  }

  const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (existingCoupon) {
    res.status(400);
    throw new Error('A coupon with this code already exists');
  }

  const coupon = await Coupon.create({
    code: code.toUpperCase(),
    discountType,
    discountValue: Number(discountValue),
    minCartAmount: minCartAmount !== undefined ? Number(minCartAmount) : 0,
    expiresAt: new Date(expiresAt),
    usageLimit: usageLimit !== undefined && usageLimit !== '' && usageLimit !== null ? Number(usageLimit) : null,
    isActive: isActive !== undefined ? Boolean(isActive) : true
  });

  res.status(201).json({
    success: true,
    message: 'Coupon created successfully',
    data: coupon
  });
});

// @desc    Delete a coupon
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);

  if (coupon) {
    await Coupon.deleteOne({ _id: req.params.id });
    res.status(200).json({
      success: true,
      message: 'Coupon deleted successfully'
    });
  } else {
    res.status(404);
    throw new Error('Coupon not found');
  }
});

// @desc    Validate a coupon code
// @route   POST /api/coupons/validate
// @access  Private
const validateCoupon = asyncHandler(async (req, res) => {
  const { code, cartAmount } = req.body;

  if (!code) {
    res.status(400);
    throw new Error('Please provide a coupon code');
  }

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });

  if (!coupon) {
    res.status(404);
    throw new Error('Invalid coupon code');
  }

  if (!coupon.isActive) {
    res.status(400);
    throw new Error('Coupon is inactive');
  }

  if (new Date(coupon.expiresAt) < new Date()) {
    res.status(400);
    throw new Error('Coupon has expired');
  }

  if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit) {
    res.status(400);
    throw new Error('Coupon usage limit reached');
  }

  if (cartAmount !== undefined && Number(cartAmount) < coupon.minCartAmount) {
    res.status(400);
    throw new Error(`Minimum cart subtotal of ₹${coupon.minCartAmount} is required for this coupon`);
  }

  // Calculate discount
  let discountAmount = 0;
  if (cartAmount !== undefined) {
    const subtotal = Number(cartAmount);
    if (coupon.discountType === 'percentage') {
      discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
    } else {
      discountAmount = Math.min(coupon.discountValue, subtotal);
    }
  }

  res.status(200).json({
    success: true,
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountAmount,
    minCartAmount: coupon.minCartAmount
  });
});

module.exports = {
  getCoupons,
  getActiveCoupons,
  createCoupon,
  deleteCoupon,
  validateCoupon
};
