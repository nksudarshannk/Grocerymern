/**
 * utils/seeder.js
 * Seeds the database with an admin user + realistic grocery products
 * Run: node utils/seeder.js          (to seed)
 *      node utils/seeder.js --destroy (to wipe all data)
 */

const mongoose = require('mongoose');
const dotenv   = require('dotenv');
const bcrypt   = require('bcryptjs');
dotenv.config();

const User    = require('../models/User');
const Product = require('../models/Product');
const Cart    = require('../models/Cart');
const Order   = require('../models/Order');

const connectDB = require('../config/db');

// ─── Sample Products ──────────────────────────────────────────────────────────
const products = [
  // FRUITS
  {
    name: 'Bananas', category: 'fruits', unit: '6 pcs (approx 500g)',
    price: 39, originalPrice: 49, stock: 150, isFeatured: true,
    description: 'Fresh, ripe Cavendish bananas. Perfect for smoothies, desserts or a quick healthy snack. Rich in potassium and natural energy.',
    images: [{ url: 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=400', isPrimary: true }],
    tags: ['fresh', 'bestseller'], deliveryTime: '2-4 hours',
  },
  {
    name: 'Royal Gala Apples', category: 'fruits', unit: '1 kg (5–6 pcs)',
    price: 149, originalPrice: 180, stock: 80, isFeatured: true,
    description: 'Sweet and crunchy Royal Gala apples imported from Himachal Pradesh. Ideal for snacking and lunch boxes.',
    images: [{ url: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400', isPrimary: true }],
    tags: ['fresh', 'imported', 'seasonal'],
  },
  {
    name: 'Watermelon', category: 'fruits', unit: '1 whole (3–4 kg)',
    price: 99, originalPrice: 120, stock: 30, isFeatured: true,
    description: 'Sweet, juicy whole watermelon. Perfect for summer hydration. Seedless variety. Price per piece.',
    images: [{ url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400', isPrimary: true }],
    tags: ['seasonal', 'summer'],
  },
  {
    name: 'Alphonso Mangoes', category: 'fruits', unit: '6 pcs (1 dozen = 2 packs)',
    price: 349, originalPrice: 420, stock: 50,
    description: 'King of mangoes — authentic Devgad Alphonso mangoes. Fibre-free, silky smooth pulp with intense flavour. Limited seasonal stock.',
    images: [{ url: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=400', isPrimary: true }],
    tags: ['seasonal', 'premium', 'organic'],
  },
  {
    name: 'Strawberries', category: 'fruits', unit: '250g punnet',
    price: 89, originalPrice: 110, stock: 60,
    description: 'Farm-fresh strawberries from Mahabaleshwar. Bright red, naturally sweet. Best consumed within 2 days of delivery.',
    images: [{ url: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400', isPrimary: true }],
    tags: ['fresh', 'seasonal'],
  },

  // VEGETABLES
  {
    name: 'Tomatoes', category: 'vegetables', unit: '500g',
    price: 29, originalPrice: 35, stock: 200, isFeatured: true,
    description: 'Farm-fresh, vine-ripened tomatoes. Perfect for curries, chutneys and salads. No artificial ripening.',
    images: [{ url: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400', isPrimary: true }],
    tags: ['fresh', 'everyday'],
  },
  {
    name: 'Onions', category: 'vegetables', unit: '1 kg',
    price: 35, originalPrice: 40, stock: 300, isFeatured: true,
    description: 'Large Nashik red onions. Essential kitchen staple. Firm, pungent, long shelf life.',
    images: [{ url: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400', isPrimary: true }],
    tags: ['everyday', 'bestseller'],
  },
  {
    name: 'Potatoes', category: 'vegetables', unit: '2 kg',
    price: 59, originalPrice: 70, stock: 250,
    description: 'Jyoti variety potatoes — the most versatile vegetable. Good for frying, boiling or curries. Smooth skin, minimal eyes.',
    images: [{ url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400', isPrimary: true }],
    tags: ['everyday'],
  },
  {
    name: 'Spinach (Palak)', category: 'vegetables', unit: '250g bunch',
    price: 25, stock: 100, originalPrice: 30,
    description: 'Tender, iron-rich spinach leaves. Freshly harvested. Ideal for palak paneer, dal palak or green smoothies.',
    images: [{ url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400', isPrimary: true }],
    tags: ['organic', 'fresh'],
  },
  {
    name: 'Broccoli', category: 'vegetables', unit: '1 head (approx 400g)',
    price: 69, originalPrice: 85, stock: 70,
    description: 'Fresh, tightly-packed broccoli florets. Rich in Vitamin C. Imported from Ooty farms.',
    images: [{ url: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400', isPrimary: true }],
    tags: ['healthy', 'imported'],
  },

  // DAIRY
  {
    name: 'Amul Taza Milk', category: 'dairy', unit: '500ml',
    price: 28, stock: 500, isFeatured: true,
    description: 'Amul Taza homogenised toned milk. 3% fat, 8.5% SNF. Pasteurised and packed hygienically. For daily consumption.',
    images: [{ url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400', isPrimary: true }],
    brand: 'Amul', tags: ['daily', 'bestseller'],
  },
  {
    name: 'Britannia Paneer', category: 'dairy', unit: '200g',
    price: 89, originalPrice: 99, stock: 120, isFeatured: true,
    description: 'Fresh, soft paneer made from full cream milk. 25g protein per 100g. Stays fresh for 7 days when refrigerated.',
    images: [{ url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400', isPrimary: true }],
    brand: 'Britannia', tags: ['protein-rich'],
  },
  {
    name: 'Amul Butter', category: 'dairy', unit: '100g',
    price: 54, stock: 200,
    description: 'Amul pasteurised butter. The most loved butter brand in India. Rich, creamy taste. Best for cooking and spreading.',
    images: [{ url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400', isPrimary: true }],
    brand: 'Amul', tags: ['bestseller'],
  },
  {
    name: 'Nestle Yogurt (Mango)', category: 'dairy', unit: '90g cup',
    price: 35, originalPrice: 40, stock: 180,
    description: 'Creamy set yogurt with real Alphonso mango pulp. No artificial colours. Perfect chilled dessert or snack.',
    images: [{ url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400', isPrimary: true }],
    brand: 'Nestle', tags: ['dessert'],
  },

  // BAKERY
  {
    name: 'Britannia Whole Wheat Bread', category: 'bakery', unit: '400g loaf (18 slices)',
    price: 45, stock: 150, isFeatured: true,
    description: 'Made with 100% whole wheat flour. No maida. Source of fibre. Soft sandwich loaf perfect for daily breakfast.',
    images: [{ url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400', isPrimary: true }],
    brand: 'Britannia', tags: ['healthy', 'daily'],
  },
  {
    name: 'Croissants (4 pcs)', category: 'bakery', unit: 'Pack of 4',
    price: 120, originalPrice: 150, stock: 60,
    description: 'Freshly baked buttery croissants. Flaky on the outside, soft inside. Baked fresh daily in our partner bakeries.',
    images: [{ url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400', isPrimary: true }],
    tags: ['fresh', 'bakery'],
  },

  // SNACKS
  {
    name: "Lay's Classic Salted Chips", category: 'snacks', unit: '52g',
    price: 20, stock: 400, brand: "Lay's",
    description: "Classic salted potato chips. Thin, crispy, perfectly salted. America's favourite, now in India.",
    images: [{ url: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400', isPrimary: true }],
    tags: ['popular'],
  },
  {
    name: 'Haldiram Aloo Bhujia', category: 'snacks', unit: '200g',
    price: 89, originalPrice: 100, stock: 250, isFeatured: true,
    description: 'Authentic Bikaner-style aloo bhujia. Crunchy, spicy, made from potato and chickpea flour. Perfect tea-time snack.',
    images: [{ url: 'https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?w=400', isPrimary: true }],
    brand: 'Haldiram', tags: ['spicy', 'bestseller'],
  },
  {
    name: 'Dark Fantasy Choco Fills', category: 'snacks', unit: '75g (11 pcs)',
    price: 30, stock: 300, brand: 'Sunfeast',
    description: 'Premium chocolate-filled cookies. Dark chocolate ganache inside a perfectly baked cookie shell.',
    images: [{ url: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400', isPrimary: true }],
    tags: ['chocolate', 'popular'],
  },

  // BEVERAGES
  {
    name: 'Tropicana Orange Juice', category: 'beverages', unit: '1 litre',
    price: 119, originalPrice: 135, stock: 200,
    description: '100% pure orange juice. No sugar added, no artificial colours. Chilled fresh-tasting juice made from ripe oranges.',
    images: [{ url: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400', isPrimary: true }],
    brand: 'Tropicana', tags: ['healthy', 'no-sugar'],
  },
  {
    name: 'Red Bull Energy Drink', category: 'beverages', unit: '250ml can',
    price: 125, stock: 180, brand: 'Red Bull',
    description: 'Red Bull energy drink. Vitalizes body and mind. Contains caffeine, taurine, B vitamins.',
    images: [{ url: 'https://images.unsplash.com/photo-1606168094336-48f205522f8c?w=400', isPrimary: true }],
    tags: ['energy'],
  },
  {
    name: 'Bisleri Mineral Water', category: 'beverages', unit: '1 litre bottle',
    price: 20, stock: 500, brand: 'Bisleri',
    description: 'Pure, safe and healthy drinking water. Sourced from natural springs, treated through 10-stage purification.',
    images: [{ url: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400', isPrimary: true }],
    tags: ['everyday'],
  },

  // STAPLES
  {
    name: 'India Gate Basmati Rice', category: 'staples', unit: '5 kg',
    price: 549, originalPrice: 620, stock: 100, isFeatured: true,
    description: 'Premium aged basmati rice from the foothills of Himalayas. Extra-long grain, fragrant aroma. Perfect for biryani and pulao.',
    images: [{ url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400', isPrimary: true }],
    brand: 'India Gate', tags: ['premium', 'bestseller'],
  },
  {
    name: 'Aashirvaad Atta', category: 'staples', unit: '5 kg',
    price: 265, originalPrice: 290, stock: 200,
    description: 'ITC Aashirvaad Select whole wheat atta. Milled from superior quality whole wheat grains. For soft, fluffy rotis.',
    images: [{ url: 'https://images.unsplash.com/photo-1555951015-6da893e5b00a?w=400', isPrimary: true }],
    brand: 'Aashirvaad', tags: ['daily', 'bestseller'],
  },
  {
    name: 'Toor Dal (Arhar)', category: 'staples', unit: '1 kg',
    price: 149, originalPrice: 170, stock: 250,
    description: 'Premium quality Toor dal (split pigeon peas). Clean, sorted, polished. Cooks quickly into a smooth, flavourful dal.',
    images: [{ url: 'https://plus.unsplash.com/premium_photo-1701064865147-48dcd4d63015?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTN8fHRvb3IlMjBkYWx8ZW58MHx8MHx8fDA%3D', isPrimary: true }],
    tags: ['protein-rich', 'everyday'],
  },

  // PERSONAL CARE
  {
    name: 'Dove Moisturizing Body Wash', category: 'personal-care', unit: '250ml',
    price: 249, originalPrice: 285, stock: 120,
    description: 'Dove deeply nourishing body wash with ¼ moisturising cream. Leaves skin feeling soft and smooth.',
    images: [{ url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400', isPrimary: true }],
    brand: 'Dove', tags: ['skincare'],
  },

  // HOUSEHOLD
  {
    name: 'Surf Excel Matic Detergent', category: 'household', unit: '1 kg',
    price: 299, originalPrice: 340, stock: 150,
    description: 'Surf Excel Matic front-load detergent. Best for washing machines. Removes tough stains in 1 wash. Low foam formula.',
    images: [{ url: 'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=400', isPrimary: true }],
    brand: 'Surf Excel', tags: ['cleaning'],
  },

  // ORGANIC
  {
    name: 'Organic Honey', category: 'organic', unit: '500g jar',
    price: 399, originalPrice: 450, stock: 80,
    description: 'Raw, unprocessed wildflower honey sourced from Himalayan beekeepers. No additives, no heating. Rich in antioxidants.',
    images: [{ url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400', isPrimary: true }],
    tags: ['organic', 'premium', 'natural'],
  },

  // FROZEN
  {
    name: 'McCain Smiles (Potato)', category: 'frozen', unit: '415g',
    price: 175, originalPrice: 200, stock: 90,
    description: 'Fun smile-shaped potato snacks. Ready in 10 minutes. Perfect as kids snack or quick appetiser. No artificial colours.',
    images: [{ url: 'https://images.unsplash.com/photo-1604908177453-7462950a6a3b?w=400', isPrimary: true }],
    brand: 'McCain', tags: ['kids', 'quick'],
  },
];

// ─── Sample Users ─────────────────────────────────────────────────────────────
const users = [
  {
    name:     'Admin User',
    email:    'admin@freshmart.com',
    password: 'admin123',
    role:     'admin',
    phone:    '9876543210',
  },
  {
    name:     'Priya Sharma',
    email:    'priya@example.com',
    password: 'password123',
    role:     'user',
    phone:    '9123456789',
    addresses: [
      { label: 'Home', street: '12 MG Road, Apt 3B', city: 'Bengaluru', state: 'Karnataka', pincode: '560001', isDefault: true },
    ],
  },
  {
    name:     'Rahul Verma',
    email:    'rahul@example.com',
    password: 'password123',
    role:     'user',
    phone:    '9988776655',
  },
];

// ─── Seeder Logic ─────────────────────────────────────────────────────────────
const importData = async () => {
  try {
    await connectDB();

    // Wipe existing data
    await Promise.all([
      User.deleteMany(),
      Product.deleteMany(),
      Cart.deleteMany(),
      Order.deleteMany(),
    ]);
    console.log('🗑️  Existing data cleared');

    // Create users one by one so pre-save hook hashes passwords
    // NOTE: insertMany() bypasses Mongoose hooks, so we use create() in a loop
    const createdUsers = [];
    for (const userData of users) {
      const u = await User.create(userData);
      createdUsers.push(u);
    }
    console.log(`👤 Created ${createdUsers.length} users`);
    console.log('   Admin:  admin@freshmart.com / admin123');
    console.log('   User 1: priya@example.com   / password123');
    console.log('   User 2: rahul@example.com   / password123');

    // Create products
    const createdProducts = await Product.insertMany(products);
    console.log(`🛒 Created ${createdProducts.length} products`);

    console.log('\n✅ Database seeded successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();
    await Promise.all([
      User.deleteMany(),
      Product.deleteMany(),
      Cart.deleteMany(),
      Order.deleteMany(),
    ]);
    console.log('🗑️  All data destroyed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Destroy failed:', error.message);
    process.exit(1);
  }
};

// CLI: node seeder.js --destroy
if (process.argv[2] === '--destroy') {
  destroyData();
} else {
  importData();
}
