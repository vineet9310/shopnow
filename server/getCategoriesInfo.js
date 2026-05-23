const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('./models/Category');

dotenv.config();

const showInfo = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shopnow';
    await mongoose.connect(mongoUri);
    const categories = await Category.find();
    console.log('Categories currently in DB:');
    categories.forEach(c => {
      console.log(`- Slug: ${c.slug} | Name: ${c.name} | ID: ${c._id}`);
    });
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
};

showInfo();
