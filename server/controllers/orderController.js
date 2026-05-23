const asyncHandler = require('express-async-handler');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');

// Initialize Razorpay SDK safely with simulated/mock fallback
let razorpay = null;
const isMockRazorpay = 
  !process.env.RAZORPAY_KEY_ID || 
  process.env.RAZORPAY_KEY_ID.includes('mock') || 
  process.env.RAZORPAY_KEY_ID.includes('yourkey');

if (!isMockRazorpay) {
  try {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
    console.log('Razorpay SDK successfully initialized.');
  } catch (error) {
    console.warn('WARNING: Razorpay failed to initialize. Falling back to Mock Payment Mode.', error.message);
  }
} else {
  console.log('Payment Mode: Running in Mock Razorpay Simulation Mode.');
}

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body;

  if (!items || items.length === 0) {
    res.status(400);
    throw new Error('No items in the order request');
  }

  if (!shippingAddress || !shippingAddress.line1 || !shippingAddress.city || !shippingAddress.state || !shippingAddress.pincode || !shippingAddress.phone) {
    res.status(400);
    throw new Error('Please provide complete shipping address details');
  }

  if (!['razorpay', 'cod'].includes(paymentMethod)) {
    res.status(400);
    throw new Error('Invalid payment method selected');
  }

  // 1. Calculate pricing and validate stock on the server
  let itemsTotal = 0;
  const dbOrderItems = [];

  for (const item of items) {
    const product = await Product.findById(item.product);
    
    if (!product || !product.isPublished) {
      res.status(404);
      throw new Error(`Product not found: ${item.name || item.product}`);
    }

    if (product.stock < item.qty) {
      res.status(400);
      throw new Error(`Insufficient stock for ${product.name}. Only ${product.stock} units left.`);
    }

    // Use sale price if product is on sale, otherwise standard price
    const effectivePrice = (product.isOnSale && product.salePrice > 0) ? product.salePrice : product.price;

    // Add to item total (calculated on server to prevent client spoofing)
    itemsTotal += effectivePrice * item.qty;

    dbOrderItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0] ? product.images[0].url : '',
      price: effectivePrice,
      qty: item.qty
    });
  }

  // Validate coupon if couponCode is provided
  let couponDiscount = 0;
  let activeCoupon = null;

  if (couponCode) {
    activeCoupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (!activeCoupon) {
      res.status(400);
      throw new Error('Invalid or inactive coupon code');
    }

    if (new Date(activeCoupon.expiresAt) < new Date()) {
      res.status(400);
      throw new Error('Coupon has expired');
    }

    if (activeCoupon.usageLimit !== null && activeCoupon.usageCount >= activeCoupon.usageLimit) {
      res.status(400);
      throw new Error('Coupon usage limit reached');
    }

    if (itemsTotal < activeCoupon.minCartAmount) {
      res.status(400);
      throw new Error(`Minimum cart subtotal of ₹${activeCoupon.minCartAmount} is required for this coupon`);
    }

    if (activeCoupon.discountType === 'percentage') {
      couponDiscount = Math.round((itemsTotal * activeCoupon.discountValue) / 100);
    } else {
      couponDiscount = Math.min(activeCoupon.discountValue, itemsTotal);
    }
  }

  // Calculate taxes, fees, and final grand total post-discount
  const discountedSubtotal = Math.max(0, itemsTotal - couponDiscount);
  const tax = Math.round(discountedSubtotal * 0.18); // 18% GST standard on discounted subtotal
  const shippingFee = discountedSubtotal > 1500 ? 0 : 99; // Free shipping above 1500
  const grandTotal = discountedSubtotal + tax + shippingFee;

  // 2. Create base order
  const order = new Order({
    user: req.user._id,
    items: dbOrderItems,
    shippingAddress,
    itemsTotal,
    shippingFee,
    tax,
    grandTotal,
    couponCode: activeCoupon ? activeCoupon.code : '',
    couponDiscount,
    payment: {
      method: paymentMethod,
      status: 'pending'
    },
    orderStatus: paymentMethod === 'cod' ? 'confirmed' : 'placed'
  });

  // 3. Process COD vs Online Payments
  if (paymentMethod === 'cod') {
    // Save order immediately
    order.statusHistory.push({
      status: 'confirmed',
      note: 'Order confirmed successfully via Cash on Delivery'
    });
    
    await order.save();

    // Increment coupon usage count if coupon was used
    if (activeCoupon) {
      activeCoupon.usageCount += 1;
      await activeCoupon.save();
    }

    // Atomically decrement stock
    for (const item of dbOrderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.qty }
      });
    }

    // Empty user cart
    await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully via Cash on Delivery',
      data: {
        orderId: order._id,
        grandTotal,
        paymentMethod: 'cod'
      }
    });
  }

  // Online Payment Mode (Razorpay)
  if (!isMockRazorpay && razorpay) {
    try {
      const rzpOrder = await razorpay.orders.create({
        amount: Math.round(grandTotal * 100), // Razorpay accepts in paise
        currency: 'INR',
        receipt: String(order._id)
      });

      order.payment.razorpayOrderId = rzpOrder.id;
      await order.save();

      return res.status(201).json({
        success: true,
        message: 'Razorpay payment session initiated',
        data: {
          orderId: order._id,
          razorpayOrderId: rzpOrder.id,
          amount: rzpOrder.amount,
          currency: 'INR',
          key: process.env.RAZORPAY_KEY_ID,
          isMock: false
        }
      });
    } catch (error) {
      console.error('Razorpay SDK Order Error:', error.message);
      res.status(500);
      throw new Error('Failed to initiate secure online payment session');
    }
  } else {
    // Razorpay Simulation/Mock Mode
    const simulatedOrderId = `order_mock_${crypto.randomBytes(8).toString('hex')}`;
    order.payment.razorpayOrderId = simulatedOrderId;
    await order.save();

    return res.status(201).json({
      success: true,
      message: 'Mock Razorpay payment session initiated (Simulation)',
      data: {
        orderId: order._id,
        razorpayOrderId: simulatedOrderId,
        amount: Math.round(grandTotal * 100),
        currency: 'INR',
        key: 'rzp_test_mockkeyid',
        isMock: true
      }
    });
  }
});

// @desc    Verify Razorpay payment signature
// @route   POST /api/orders/verify
// @access  Private
const verifyPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpay_payment_id, razorpay_order_id, razorpay_signature, isMock } = req.body;

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.payment.status === 'paid') {
    res.status(400);
    throw new Error('Payment for this order has already been verified and processed');
  }

  let isSignatureValid = false;

  // Handle Mock verification
  if (isMock || isMockRazorpay || order.payment.razorpayOrderId.startsWith('order_mock_')) {
    console.log('Verifying payment via Mock Simulation check...');
    isSignatureValid = true;
  } else {
    // Real HMAC signature verification
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    isSignatureValid = expectedSignature === razorpay_signature;
  }

  if (isSignatureValid) {
    // Update order status details
    order.payment.status = 'paid';
    order.payment.razorpayPaymentId = razorpay_payment_id || `pay_mock_${crypto.randomBytes(8).toString('hex')}`;
    order.payment.razorpaySignature = razorpay_signature || `sig_mock_${crypto.randomBytes(12).toString('hex')}`;
    order.orderStatus = 'confirmed';
    
    order.statusHistory.push({
      status: 'confirmed',
      note: 'Payment successfully processed and verified'
    });

    await order.save();

    // Increment coupon usage count if coupon was used
    if (order.couponCode) {
      const coupon = await Coupon.findOne({ code: order.couponCode.toUpperCase() });
      if (coupon) {
        coupon.usageCount += 1;
        await coupon.save();
      }
    }

    // Atomically decrement stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.qty }
      });
    }

    // Empty user cart
    await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully. Order is confirmed.',
      data: order
    });
  } else {
    // Payment failure
    order.payment.status = 'failed';
    order.orderStatus = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      note: 'Online payment signature verification failed'
    });
    
    await order.save();

    res.status(400);
    throw new Error('Invalid payment signature. Verification failed.');
  }
});

// @desc    Get logged in user orders
// @route   GET /api/orders/my
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    data: orders
  });
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Authorize: Only order owner or admin role can view
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You are not authorized to view this order details');
  }

  res.status(200).json({
    success: true,
    data: order
  });
});

// @desc    Cancel order (only if status is 'placed')
// @route   POST /api/orders/:id/cancel
// @access  Private
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You are not authorized to cancel this order');
  }

  // Can only cancel placed orders
  if (order.orderStatus !== 'placed') {
    res.status(400);
    throw new Error(`Cannot cancel order. Order has already been ${order.orderStatus}`);
  }

  order.orderStatus = 'cancelled';
  order.statusHistory.push({
    status: 'cancelled',
    note: 'Order cancelled by customer'
  });

  await order.save();

  res.status(200).json({
    success: true,
    message: 'Order cancelled successfully',
    data: order
  });
});

module.exports = {
  createOrder,
  verifyPayment,
  getMyOrders,
  getOrderById,
  cancelOrder
};
