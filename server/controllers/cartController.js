const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Helper to find and populate cart
const getPopulatedCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  
  return await cart.populate({
    path: 'items.product',
    select: 'name slug price mrp discount images stock brand isPublished isOnSale salePrice'
  });
};

// @desc    Get current user's cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  const cart = await getPopulatedCart(req.user._id);
  res.status(200).json({
    success: true,
    data: cart
  });
});

// @desc    Add or update item quantity in cart
// @route   POST /api/cart/item
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { productId, qty } = req.body;

  if (!productId || qty === undefined) {
    res.status(400);
    throw new Error('Please provide both productId and qty');
  }

  const product = await Product.findById(productId);
  if (!product || !product.isPublished) {
    res.status(404);
    throw new Error('Product not found or currently unavailable');
  }

  // Find user's cart or create one
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  // Validate stock limits
  const targetQty = Number(qty);
  if (targetQty > product.stock) {
    res.status(400);
    throw new Error(`Insufficient stock. Only ${product.stock} units available.`);
  }

  // Find item index
  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  if (itemIndex > -1) {
    // If target quantity is 0 or less, remove item
    if (targetQty <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      // Update quantity
      cart.items[itemIndex].qty = targetQty;
    }
  } else if (targetQty > 0) {
    // Add new item
    cart.items.push({ product: productId, qty: targetQty });
  }

  await cart.save();
  const populatedCart = await getPopulatedCart(req.user._id);

  res.status(200).json({
    success: true,
    message: 'Cart updated successfully',
    data: populatedCart
  });
});

// @desc    Remove an item from cart
// @route   DELETE /api/cart/item/:productId
// @access  Private
const removeCartItem = asyncHandler(async (req, res) => {
  const productId = req.params.productId;
  
  let cart = await Cart.findOne({ user: req.user._id });
  
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productId
  );

  await cart.save();
  const populatedCart = await getPopulatedCart(req.user._id);

  res.status(200).json({
    success: true,
    message: 'Item removed from cart successfully',
    data: populatedCart
  });
});

module.exports = {
  getCart,
  updateCartItem,
  removeCartItem
};
