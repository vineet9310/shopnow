const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('./models/Category');
const Product = require('./models/Product');

// Load environment variables
dotenv.config();

const fixCategories = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shopnow';
    console.log('Connecting to MongoDB database...');
    await mongoose.connect(mongoUri);
    console.log('MongoDB connection established.');

    // 1. Find the "Electronics & Gadgets" category
    const targetCategory = await Category.findOne({ slug: 'electronics-gadgets' });
    if (!targetCategory) {
      console.error('CRITICAL: "Electronics & Gadgets" category not found in the database. Please seed categories first.');
      process.exit(1);
    }
    console.log(`Found Target Category: "${targetCategory.name}" with ID: ${targetCategory._id}`);

    // 2. Update all products where brand is "Apple" or name contains "iPhone"
    const filter = {
      $or: [
        { brand: 'Apple' },
        { name: /iphone/i }
      ]
    };

    const countBefore = await Product.countDocuments(filter);
    console.log(`Found ${countBefore} Apple/iPhone products currently in the database.`);

    const updateResult = await Product.updateMany(filter, {
      $set: { category: targetCategory._id }
    });

    console.log(`Update execution complete. ModifiedCount: ${updateResult.modifiedCount}`);

    // Double check counts under Electronics & Gadgets
    const gadgetsCount = await Product.countDocuments({ category: targetCategory._id });
    console.log(`There are now ${gadgetsCount} total products under the "Electronics & Gadgets" category.`);

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB successfully.');
  } catch (error) {
    console.error('Error during category re-mapping script:', error);
    process.exit(1);
  }
};

fixCategories();
