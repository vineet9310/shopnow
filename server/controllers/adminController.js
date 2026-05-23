const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// @desc    Get aggregate stats for admin dashboard dashboard
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = asyncHandler(async (req, res) => {
  // 1. Calculate Total Revenue (only paid orders or confirmed COD orders)
  const revenueAggregation = await Order.aggregate([
    {
      $match: {
        orderStatus: { $in: ['confirmed', 'shipped', 'delivered'] },
        'payment.status': { $in: ['paid', 'pending'] } // pending online excluded if failed, COD is pending but confirmed
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$grandTotal' }
      }
    }
  ]);

  const totalRevenue = revenueAggregation[0] ? revenueAggregation[0].totalRevenue : 0;

  // 2. Count Total Orders
  const totalOrders = await Order.countDocuments({});

  // 3. Count Total Customers (exclude admins)
  const totalUsers = await User.countDocuments({ role: 'user' });

  // 4. Count Low Stock Products (stock < 10)
  const lowStockCount = await Product.countDocuments({ stock: { $lt: 10 } });

  res.status(200).json({
    success: true,
    data: {
      totalRevenue,
      totalOrders,
      totalUsers,
      lowStockCount
    }
  });
});

// @desc    Get all orders with filter & sort options
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const { status, limit = 10, page = 1 } = req.query;
  const filter = {};

  if (status) {
    filter.orderStatus = status;
  }

  const pageNum = Number(page);
  const limitNum = Number(limit);
  const skip = (pageNum - 1) * limitNum;

  const totalOrders = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  res.status(200).json({
    success: true,
    count: orders.length,
    totalPages: Math.ceil(totalOrders / limitNum),
    currentPage: pageNum,
    totalOrders,
    data: orders
  });
});

// @desc    Update order status
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;

  if (!status) {
    res.status(400);
    throw new Error('Please specify the new order status');
  }

  const validStatuses = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error('Invalid order status value provided');
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const previousStatus = order.orderStatus;
  
  if (previousStatus === 'delivered') {
    res.status(400);
    throw new Error('Cannot update status. Order has already been delivered.');
  }

  if (previousStatus === 'cancelled') {
    res.status(400);
    throw new Error('Cannot update status. Order is already cancelled.');
  }

  // Update status details
  order.orderStatus = status;
  order.statusHistory.push({
    status: status,
    changedAt: new Date(),
    note: note || `Order status transitioned from ${previousStatus} to ${status} by Administrator`
  });

  // If order status transitions to 'cancelled', restore product inventory stocks!
  if (status === 'cancelled' && previousStatus !== 'cancelled') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.qty }
      });
    }
  }

  // If status is updated to delivered, mark payment as paid if it was COD
  if (status === 'delivered' && order.payment.method === 'cod') {
    order.payment.status = 'paid';
  }

  await order.save();

  res.status(200).json({
    success: true,
    message: `Order status updated to ${status} successfully`,
    data: order
  });
});

// @desc    Get all users registered
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ email: { $ne: 'vineetbeniwal9310@gmail.com' } }).select('-password').sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

module.exports = {
  getAdminStats,
  getAllOrders,
  updateOrderStatus,
  getAllUsers
};
