const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please enter all required fields (name, email, password)');
  }

  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('A user with this email address already exists');
  }

  const user = await User.create({
    name,
    email,
    password
  });

  if (user) {
    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token: generateToken(user._id),
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        addresses: user.addresses
      }
    });
  } else {
    res.status(400);
    throw new Error('Invalid user registration data');
  }
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please enter both email and password');
  }

  // Explicitly select password field
  const user = await User.findOne({ email }).select('+password');

  if (user && (await user.matchPassword(password))) {
    res.status(200).json({
      success: true,
      message: 'Login successful',
      token: generateToken(user._id),
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        addresses: user.addresses
      }
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.status(200).json({
      success: true,
      data: user
    });
  } else {
    res.status(404);
    throw new Error('User account not found');
  }
});

// @desc    Update user profile details
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    
    if (req.body.avatar) {
      user.avatar = {
        url: req.body.avatar.url || user.avatar.url,
        public_id: req.body.avatar.public_id || user.avatar.public_id
      };
    }

    if (req.body.password) {
      user.password = req.body.password; // Mongoose hook will hash this automatically
    }

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      token: generateToken(updatedUser._id),
      data: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        avatar: updatedUser.avatar,
        addresses: updatedUser.addresses
      }
    });
  } else {
    res.status(404);
    throw new Error('User account not found');
  }
});

// @desc    Add a shipping address
// @route   POST /api/auth/address
// @access  Private
const addUserAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User account not found');
  }

  const { label, line1, city, state, pincode, phone } = req.body;

  if (!line1 || !city || !state || !pincode || !phone) {
    res.status(400);
    throw new Error('Please fill all required address fields');
  }

  user.addresses.push({ label, line1, city, state, pincode, phone });
  await user.save();

  res.status(201).json({
    success: true,
    message: 'Address added successfully',
    data: user.addresses
  });
});

// @desc    Remove a shipping address
// @route   DELETE /api/auth/address/:addressId
// @access  Private
const deleteUserAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User account not found');
  }

  const addressId = req.params.addressId;
  const initialLength = user.addresses.length;

  user.addresses = user.addresses.filter(
    (addr) => addr._id.toString() !== addressId
  );

  if (user.addresses.length === initialLength) {
    res.status(404);
    throw new Error('Address not found');
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Address deleted successfully',
    data: user.addresses
  });
});

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  addUserAddress,
  deleteUserAddress
};
