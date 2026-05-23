const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a product name'],
    trim: true
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'Please add a product description']
  },
  price: {
    type: Number,
    required: [true, 'Please add a product price'],
    min: [0, 'Price must be a positive number']
  },
  mrp: {
    type: Number,
    required: [true, 'Please add product MRP (Maximum Retail Price)'],
    min: [0, 'MRP must be a positive number']
  },
  discount: {
    type: Number,
    default: 0 // In percentage or absolute, we can auto-calculate: ((mrp - price) / mrp) * 100
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Please select a category']
  },
  brand: {
    type: String,
    required: [true, 'Please add a brand name']
  },
  stock: {
    type: Number,
    required: [true, 'Please specify product stock quantity'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  images: [{
    url: { type: String, required: true },
    public_id: { type: String, required: true }
  }],
  ratingAvg: {
    type: Number,
    default: 0
  },
  numReviews: {
    type: Number,
    default: 0
  },
  isPublished: {
    type: Boolean,
    default: true
  },
  isOnSale: {
    type: Boolean,
    default: false
  },
  salePrice: {
    type: Number,
    min: [0, 'Sale price must be a positive number'],
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Auto-calculate discount percentage before saving
ProductSchema.pre('save', function (next) {
  const activePrice = this.isOnSale && this.salePrice ? this.salePrice : this.price;
  if (this.mrp && activePrice) {
    if (this.mrp > activePrice) {
      this.discount = Math.round(((this.mrp - activePrice) / this.mrp) * 100);
    } else {
      this.discount = 0;
    }
  }
  next();
});

module.exports = mongoose.model('Product', ProductSchema);
