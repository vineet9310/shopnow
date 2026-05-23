const express = require('express');
const router = express.Router();
const {
  getAdminStats,
  getAllOrders,
  updateOrderStatus,
  getAllUsers
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

router.get('/stats', protect, admin, getAdminStats);
router.get('/orders', protect, admin, getAllOrders);
router.put('/orders/:id/status', protect, admin, updateOrderStatus);
router.get('/users', protect, admin, getAllUsers);

module.exports = router;
