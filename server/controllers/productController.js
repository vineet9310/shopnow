const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const Category = require('../models/Category');

// Helper function to generate safe unique slugs
const createSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// @desc    Get all products with searching, filtering, sorting and pagination
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const { category, q, min, max, sort, page = 1, limit = 8, isOnSale } = req.query;

  // Build match query
  const queryObj = { isPublished: true };

  // Support isOnSale filter
  if (isOnSale !== undefined) {
    queryObj.isOnSale = isOnSale === 'true';
  }

  // 1. Text Search (Name or Description)
  if (q) {
    queryObj.$or = [
      { name: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
      { brand: { $regex: q, $options: 'i' } }
    ];
  }

  // 2. Category Filter (Category slug or Category ID)
  if (category) {
    // If it looks like a Mongoose ObjectId, match directly
    if (category.match(/^[0-9a-fA-F]{24}$/)) {
      queryObj.category = category;
    } else {
      // Find category by slug first
      const foundCategory = await Category.findOne({ slug: category });
      if (foundCategory) {
        queryObj.category = foundCategory._id;
      } else {
        // Return empty if category doesn't exist
        return res.status(200).json({
          success: true,
          count: 0,
          totalPages: 0,
          currentPage: Number(page),
          data: []
        });
      }
    }
  }

  // 3. Price Filter (min / max)
  if (min || max) {
    queryObj.price = {};
    if (min) queryObj.price.$gte = Number(min);
    if (max) queryObj.price.$lte = Number(max);
  }

  // 4. Create Mongoose Query
  let mongooseQuery = Product.find(queryObj).populate('category', 'name slug icon');

  // 5. Sorting
  if (sort) {
    switch (sort) {
      case 'price-asc':
        mongooseQuery = mongooseQuery.sort({ price: 1 });
        break;
      case 'price-desc':
        mongooseQuery = mongooseQuery.sort({ price: -1 });
        break;
      case 'newest':
        mongooseQuery = mongooseQuery.sort({ createdAt: -1 });
        break;
      case 'rating':
        mongooseQuery = mongooseQuery.sort({ ratingAvg: -1 });
        break;
      case 'discount':
        mongooseQuery = mongooseQuery.sort({ discount: -1 });
        break;
      default:
        mongooseQuery = mongooseQuery.sort({ createdAt: -1 });
    }
  } else {
    mongooseQuery = mongooseQuery.sort({ createdAt: -1 }); // default newest
  }

  // 6. Pagination Calculations
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const skip = (pageNum - 1) * limitNum;

  const total = await Product.countDocuments(queryObj);
  mongooseQuery = mongooseQuery.skip(skip).limit(limitNum);

  // Execute Query
  const products = await mongooseQuery;

  res.status(200).json({
    success: true,
    count: products.length,
    totalPages: Math.ceil(total / limitNum),
    currentPage: pageNum,
    totalProducts: total,
    data: products
  });
});

// @desc    Get a single product by slug
// @route   GET /api/products/:slug
// @access  Public
const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isPublished: true })
    .populate('category', 'name slug icon');

  if (product) {
    res.status(200).json({
      success: true,
      data: product
    });
  } else {
    res.status(404);
    throw new Error('Product not found or currently unavailable');
  }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  // Support both single product creation and bulk array import
  if (Array.isArray(req.body)) {
    const productsData = req.body;

    if (productsData.length === 0) {
      res.status(400);
      throw new Error('Please provide at least one product payload for bulk import');
    }

    const productsToInsert = [];

    for (const item of productsData) {
      const { name, description, price, mrp, category, brand, stock, images, isOnSale, salePrice } = item;

      if (!name || !description || !price || !mrp || !category || !brand || !images || images.length === 0) {
        res.status(400);
        throw new Error(`Validation failed for bulk item "${name || 'Unnamed'}" - All required fields must be filled`);
      }

      // Generate unique slug
      let slug = createSlug(name);
      const slugExists = await Product.findOne({ slug });
      if (slugExists) {
        slug = `${slug}-${Math.random().toString(36).substring(2, 7)}`;
      }

      productsToInsert.push({
        name,
        slug,
        description,
        price: Number(price),
        mrp: Number(mrp),
        category,
        brand,
        stock: Number(stock) || 0,
        images,
        isOnSale: isOnSale !== undefined ? Boolean(isOnSale) : false,
        salePrice: salePrice !== undefined ? Number(salePrice) : 0,
        createdBy: req.user._id
      });
    }

    const createdProducts = await Product.insertMany(productsToInsert);

    return res.status(201).json({
      success: true,
      message: `${createdProducts.length} Products imported successfully in bulk`,
      data: createdProducts
    });
  }

  // Original single product creation logic
  const { name, description, price, mrp, category, brand, stock, images, isOnSale, salePrice } = req.body;

  if (!name || !description || !price || !mrp || !category || !brand || !images || images.length === 0) {
    res.status(400);
    throw new Error('Please fill in all required product fields');
  }

  // Generate unique slug
  let slug = createSlug(name);
  const slugExists = await Product.findOne({ slug });
  if (slugExists) {
    // Append random string to guarantee uniqueness
    slug = `${slug}-${Math.random().toString(36).substring(2, 7)}`;
  }

  const product = await Product.create({
    name,
    slug,
    description,
    price: Number(price),
    mrp: Number(mrp),
    category,
    brand,
    stock: Number(stock) || 0,
    images,
    isOnSale: isOnSale !== undefined ? Boolean(isOnSale) : false,
    salePrice: salePrice !== undefined ? Number(salePrice) : 0,
    createdBy: req.user._id
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product
  });
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const { name, description, price, mrp, category, brand, stock, images, isPublished, isOnSale, salePrice } = req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    product.name = name || product.name;
    product.description = description || product.description;
    product.price = price !== undefined ? Number(price) : product.price;
    product.mrp = mrp !== undefined ? Number(mrp) : product.mrp;
    product.category = category || product.category;
    product.brand = brand || product.brand;
    product.stock = stock !== undefined ? Number(stock) : product.stock;
    product.images = images || product.images;
    product.isPublished = isPublished !== undefined ? isPublished : product.isPublished;
    product.isOnSale = isOnSale !== undefined ? Boolean(isOnSale) : product.isOnSale;
    product.salePrice = salePrice !== undefined ? Number(salePrice) : product.salePrice;

    if (name && name !== product.name) {
      let slug = createSlug(name);
      const slugExists = await Product.findOne({ slug });
      if (slugExists && slugExists._id.toString() !== product._id.toString()) {
        slug = `${slug}-${Math.random().toString(36).substring(2, 7)}`;
      }
      product.slug = slug;
    }

    const updatedProduct = await product.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct
    });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    await Product.deleteOne({ _id: req.params.id });
    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

module.exports = {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct
};
