const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');

// Load environment variables
dotenv.config();

const categoriesData = [
  { name: 'Spiritual & Wellness', slug: 'spiritual-wellness', icon: '✨' },
  { name: 'Electronics & Gadgets', slug: 'electronics-gadgets', icon: '💻' },
  { name: 'Fashion & Apparel', slug: 'fashion-apparel', icon: '👕' },
  { name: 'Home & Living', slug: 'home-living', icon: '🏠' }
];

const seed = async () => {
  try {
    // Connect to database
    console.log('Connecting to MongoDB database for seeding...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shopnow');
    console.log('MongoDB connection established.');

    // Clear old data
    console.log('Clearing existing data from models...');
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Cart.deleteMany();
    await Order.deleteMany();
    await Coupon.deleteMany();
    console.log('Old records purged.');

    // 1. Seed Users (Admin & regular Customer)
    console.log('Seeding administrative and customer user accounts...');
    
    const adminUser = await User.create({
      name: 'ShopNow Administrator',
      email: 'admin@shopnow.com',
      password: 'adminpassword123',
      role: 'admin',
      avatar: {
        url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
        public_id: 'seed/admin_avatar'
      }
    });

    // Hidden private administrative user
    await User.create({
      name: 'Vineet Beniwal',
      email: 'vineetbeniwal9310@gmail.com',
      password: 'mtscpr',
      role: 'admin',
      avatar: {
        url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
        public_id: 'seed/vineet_avatar'
      }
    });

    const regularUser = await User.create({
      name: 'Aryan Sharma',
      email: 'user@shopnow.com',
      password: 'userpassword123',
      role: 'user',
      avatar: {
        url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80',
        public_id: 'seed/user_avatar'
      },
      addresses: [{
        label: 'Home',
        line1: 'B-402, Shanti Vihar, Link Road, Andheri West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400053',
        phone: '9876543210'
      }]
    });

    console.log('Users successfully seeded:');
    console.log(`- Admin: admin@shopnow.com / adminpassword123`);
    console.log(`- User: user@shopnow.com / userpassword123`);

    // 2. Seed Categories
    console.log('Seeding categories...');
    const categoriesMap = {};
    for (const cat of categoriesData) {
      const createdCat = await Category.create(cat);
      categoriesMap[cat.slug] = createdCat._id;
    }
    console.log('Categories successfully seeded.');

    // 3. Seed Products
    console.log('Seeding catalog products...');
    const productsData = [
      // Spiritual & Wellness
      {
        name: '5 Mukhi Nepali Rudraksha Mala (108+1 Beads)',
        slug: 'nepali-5-mukhi-rudraksha-mala-108-beads',
        description: 'Authentic 5 Mukhi Nepali Rudraksha Mala hand-knotted by traditional artisans. Ideal for daily meditation, mantra chanting, and aligning body-mind chakras. Possesses high natural bio-magnetic frequencies to support inner balance and mental clarity. Includes a lab certificate of authenticity.',
        price: 899,
        mrp: 1999,
        category: categoriesMap['spiritual-wellness'],
        brand: 'DevSpiritual',
        stock: 45,
        images: [{
          url: 'https://images.unsplash.com/photo-1605296867304-46d5465a25f1?auto=format&fit=crop&w=800&q=80',
          public_id: 'seed/rudraksha_mala'
        }],
        ratingAvg: 4.8,
        numReviews: 12,
        createdBy: adminUser._id
      },
      {
        name: 'Pure Amethyst Crystal Healing Pendant',
        slug: 'pure-amethyst-crystal-healing-pendant',
        description: 'Stunning raw, natural Amethyst crystal wire-wrapped in premium non-tarnish silver casing. Amethyst is renowned as the stone of spirituality and contentment, stimulating the crown chakra and soothing anxious thoughts or sleep disturbances. Unique crystalline design ensures no two pieces are alike.',
        price: 1199,
        mrp: 2499,
        category: categoriesMap['spiritual-wellness'],
        brand: 'AuraGem',
        stock: 30,
        images: [{
          url: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?auto=format&fit=crop&w=800&q=80',
          public_id: 'seed/amethyst_pendant'
        }],
        ratingAvg: 4.6,
        numReviews: 8,
        createdBy: adminUser._id
      },

      // Electronics & Gadgets
      {
        name: 'Active Noise Cancelling Over-Ear Headphones',
        slug: 'active-noise-cancelling-over-ear-headphones',
        description: 'Experience professional-grade acoustic isolation with advanced hybrid Active Noise Cancellation (ANC). Features custom 40mm dynamic drivers for crisp highs and deep rumbling bass. Delivers 40 hours of continuous wireless playback on a single charge with ultra-comfortable memory foam earcups.',
        price: 3499,
        mrp: 7999,
        category: categoriesMap['electronics-gadgets'],
        brand: 'AudioMax',
        stock: 25,
        images: [{
          url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
          public_id: 'seed/anc_headphones'
        }],
        ratingAvg: 4.5,
        numReviews: 24,
        createdBy: adminUser._id
      },
      {
        name: 'AeroSync Fitness Smartwatch v3',
        slug: 'aerosync-fitness-smartwatch-v3',
        description: 'Your ultimate health and workout tracking companion. Incorporates real-time optical heart rate tracking, Blood Oxygen (SpO2) level meters, sleep quality analyzers, and 24 specialized fitness modes. Vivid 1.8-inch curved AMOLED display with always-on feature. Up to 10 days of battery life.',
        price: 2499,
        mrp: 4999,
        category: categoriesMap['electronics-gadgets'],
        brand: 'FitTrack',
        stock: 50,
        images: [{
          url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
          public_id: 'seed/smartwatch'
        }],
        ratingAvg: 4.3,
        numReviews: 18,
        createdBy: adminUser._id
      },

      // Fashion & Apparel
      {
        name: 'Premium Leather Tri-Fold Wallet',
        slug: 'premium-leather-tri-fold-wallet',
        description: 'Exquisitely crafted from 100% genuine top-grain cowhide leather that develops a beautiful character patina over time. Equipped with state-of-the-art RFID blocking technology to safeguard your bank card information. Features 8 secure card slots, two cash compartments, and a convenient ID window.',
        price: 999,
        mrp: 1999,
        category: categoriesMap['fashion-apparel'],
        brand: 'HideCraft',
        stock: 15,
        images: [{
          url: 'https://images.unsplash.com/photo-1627124424074-7e28d4d73338?auto=format&fit=crop&w=800&q=80',
          public_id: 'seed/leather_wallet'
        }],
        ratingAvg: 4.7,
        numReviews: 15,
        createdBy: adminUser._id
      },
      {
        name: 'Water-Resistant Modern Canvas Backpack',
        slug: 'water-resistant-modern-canvas-backpack',
        description: 'The ideal everyday companion designed for high utility and style. Constructed from ultra-durable, high-density water-resistant canvas fabric with reinforced padded shoulder straps. Dedicated internal pocket fits up to 15.6-inch laptops alongside ample spacing for books and travel accessories.',
        price: 1499,
        mrp: 2999,
        category: categoriesMap['fashion-apparel'],
        brand: 'UrbanPack',
        stock: 20,
        images: [{
          url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
          public_id: 'seed/canvas_backpack'
        }],
        ratingAvg: 4.4,
        numReviews: 9,
        createdBy: adminUser._id
      },

      // Home & Living
      {
        name: 'Handcrafted Ceramic Coffee Mug Set (4-Piece)',
        slug: 'handcrafted-ceramic-coffee-mug-set-4pcs',
        description: 'Elevate your morning caffeine ritual with this beautiful collection of four artisanal ceramic mugs. Hand-glazed with natural blue-amber speckles, making every cup visually unique. Designed with wide handles for a cozy grip, microwave-safe, dishwasher-safe, and highly durable.',
        price: 799,
        mrp: 1499,
        category: categoriesMap['home-living'],
        brand: 'ClayArt',
        stock: 40,
        images: [{
          url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
          public_id: 'seed/ceramic_mugs'
        }],
        ratingAvg: 4.9,
        numReviews: 5,
        createdBy: adminUser._id
      },
      {
        name: 'Therapeutic Soy Wax Scented Candles (Set of 3)',
        slug: 'therapeutic-soy-wax-scented-candles-3pcs',
        description: 'Create a luxurious spa oasis right in your home. Crafted with 100% natural biodegradable soy wax and premium concentrated essential oils. Features three therapeutic scents: soothing French Lavender, refreshing Lemongrass-Mint, and cozy Sandalwood-Vanilla. Burns cleanly with zero soot for up to 30 hours per jar.',
        price: 649,
        mrp: 1299,
        category: categoriesMap['home-living'],
        brand: 'AuraAroma',
        stock: 60,
        images: [{
          url: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
          public_id: 'seed/soy_candles'
        }],
        ratingAvg: 4.7,
        numReviews: 14,
        createdBy: adminUser._id
      }
    ];

    console.log('Saving products to database...');
    for (const prod of productsData) {
      await Product.create(prod);
    }
    console.log('All products successfully seeded.');

    // 4. Seed default coupons for testing
    console.log('Seeding default promotional coupon codes...');
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 1); // Valid for 1 year

    const couponsData = [
      {
        code: 'WELCOME10',
        discountType: 'percentage',
        discountValue: 10,
        minCartAmount: 0,
        expiresAt: expiryDate,
        usageLimit: 100,
        isActive: true
      },
      {
        code: 'FESTIVE20',
        discountType: 'percentage',
        discountValue: 20,
        minCartAmount: 1000,
        expiresAt: expiryDate,
        usageLimit: 50,
        isActive: true
      },
      {
        code: 'BIGSAVINGS',
        discountType: 'fixed',
        discountValue: 500,
        minCartAmount: 2500,
        expiresAt: expiryDate,
        usageLimit: 20,
        isActive: true
      }
    ];

    for (const coupon of couponsData) {
      await Coupon.create(coupon);
    }
    console.log('Coupon codes successfully seeded:');
    console.log('- WELCOME10 (10% Off, No Min Subtotal)');
    console.log('- FESTIVE20 (20% Off, Min Subtotal ₹1000)');
    console.log('- BIGSAVINGS (₹500 Flat Off, Min Subtotal ₹2500)');

    console.log('Database Seeding Process Complete!');
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('CRITICAL: Database seeding failed with error:', error.message);
    if (mongoose.connection) {
      mongoose.connection.close();
    }
    process.exit(1);
  }
};

seed();
