const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(getProducts)
  .post(protect, admin, createProduct);

// Admin-only Multi-Image Upload Endpoint (up to 5 images)
router.post('/upload-image', protect, admin, upload.array('images', 5), (req, res) => {
  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error('Please select at least one image to upload');
  }

  const uploadedImages = req.files.map((file) => ({
    url: file.path, // Cloudinary secure URL
    public_id: file.filename // Cloudinary unique public ID
  }));

  res.status(200).json({
    success: true,
    message: 'Images uploaded successfully to Cloudinary',
    data: uploadedImages
  });
});

router.route('/:slug')
  .get(getProductBySlug);

router.route('/:id')
  .put(protect, admin, updateProduct)
  .delete(protect, admin, deleteProduct);

module.exports = router;
