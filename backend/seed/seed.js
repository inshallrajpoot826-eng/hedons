require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Order = require('../models/Order');
const StockHistory = require('../models/StockHistory');
const Settings = require('../models/Settings');
const Review = require('../models/Review');
const ReturnRequest = require('../models/ReturnRequest');
const { Counter } = require('../models/Counter');

const CATEGORY_NAMES = [
  'New Arrivals',
  'T-Shirts',
  'Polos',
  'Shirts',
  'Jeans',
  'Trousers',
  'Shorts',
  'Hoodies & Sweatshirts',
  'Sweaters',
  'Jackets & Outerwear',
  'Activewear',
  'Co-Ord Sets',
  'Sale',
];

const COLORS = {
  Black: '#1a1a1a',
  Charcoal: '#36322c',
  Ivory: '#f2ece1',
  Stone: '#a69c8d',
  Olive: '#5c5a45',
  Navy: '#1f2a3c',
  Rust: '#8a5a34',
  White: '#f7f5f0',
};

const SIZES_APPAREL = ['S', 'M', 'L', 'XL', 'XXL'];

const placeholderImage = (seed, w = 800, h = 1000) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

const buildVariants = (skuBase, colors, sizes, stockFn) => {
  const variants = [];
  colors.forEach((color) => {
    sizes.forEach((size) => {
      variants.push({
        color,
        colorHex: COLORS[color] || '#333333',
        size,
        stock: stockFn(color, size),
        sku: `${skuBase}-${color.slice(0, 3).toUpperCase()}-${size}`,
      });
    });
  });
  return variants;
};

const defaultStock = () => Math.floor(Math.random() * 16); // 0-15, intentionally includes some zeros

const PRODUCTS_BLUEPRINT = [
  {
    name: 'Essential Oversized T-Shirt',
    category: 'T-Shirts',
    price: 2490,
    salePrice: null,
    colors: ['Black', 'Ivory', 'Stone'],
    sizes: SIZES_APPAREL,
    desc: 'A heavyweight 240gsm cotton tee cut with a relaxed, oversized silhouette. Dropped shoulders and a boxy hem for an effortless off-duty look.',
    flags: { isNewArrival: true, isFeatured: true },
  },
  {
    name: 'Classic Crew Neck Tee',
    category: 'T-Shirts',
    price: 1990,
    colors: ['White', 'Black', 'Navy'],
    sizes: SIZES_APPAREL,
    desc: 'The everyday staple. Soft-touch combed cotton, tailored regular fit, and a crew neckline that holds its shape wash after wash.',
    flags: { isBestSeller: true },
  },
  {
    name: 'Graphic Print Tee — Motion',
    category: 'T-Shirts',
    price: 2290,
    colors: ['Black', 'Charcoal'],
    sizes: SIZES_APPAREL,
    desc: 'Original HEDONS motion-graphic artwork, screen-printed on heavyweight cotton for a print that lasts.',
    flags: { isNewArrival: true },
  },
  {
    name: 'Premium Pique Polo',
    category: 'Polos',
    price: 3490,
    colors: ['Navy', 'Olive', 'White'],
    sizes: SIZES_APPAREL,
    desc: 'Breathable pique cotton polo with a ribbed collar and a clean three-button placket. Tailored fit built for warm-weather versatility.',
    flags: { isFeatured: true, isBestSeller: true },
  },
  {
    name: 'Textured Knit Polo',
    category: 'Polos',
    price: 3790,
    colors: ['Charcoal', 'Stone'],
    sizes: SIZES_APPAREL,
    desc: 'A subtly textured knit polo that elevates a warm-weather staple into something sharper. Works equally well tucked or untucked.',
    flags: {},
  },
  {
    name: 'Classic Oxford Shirt',
    category: 'Shirts',
    price: 4290,
    colors: ['White', 'Navy', 'Stone'],
    sizes: SIZES_APPAREL,
    desc: 'A wardrobe cornerstone. Breathable oxford cotton, button-down collar, and a tailored fit that moves from desk to dinner.',
    flags: { isBestSeller: true },
  },
  {
    name: 'Relaxed Fit Casual Shirt',
    category: 'Shirts',
    price: 3990,
    colors: ['Olive', 'Rust', 'Charcoal'],
    sizes: SIZES_APPAREL,
    desc: 'Garment-washed cotton with a relaxed drape and a camp collar. Built for warm evenings and easy weekends.',
    flags: { isNewArrival: true },
  },
  {
    name: 'Signature Straight Jeans',
    category: 'Jeans',
    price: 5990,
    colors: ['Black', 'Navy'],
    sizes: ['30', '32', '34', '36', '38'],
    desc: 'Rigid 13oz denim cut in a straight leg with a mid-rise waist. Built to soften and mould to you over time.',
    flags: { isFeatured: true },
  },
  {
    name: 'Slim Tapered Denim',
    category: 'Jeans',
    price: 6290,
    colors: ['Charcoal'],
    sizes: ['30', '32', '34', '36'],
    desc: 'A modern slim-tapered cut with a touch of stretch for all-day comfort without sacrificing a clean line.',
    flags: {},
  },
  {
    name: 'Essential Straight Trousers',
    category: 'Trousers',
    price: 4590,
    colors: ['Charcoal', 'Stone', 'Black'],
    sizes: ['30', '32', '34', '36', '38'],
    desc: 'Twill trousers with a clean straight leg and a comfortable mid-rise. Smart enough for the office, relaxed enough for everything else.',
    flags: { isBestSeller: true },
  },
  {
    name: 'Pleated Wide-Leg Trousers',
    category: 'Trousers',
    price: 4890,
    colors: ['Olive', 'Black'],
    sizes: ['30', '32', '34', '36'],
    desc: 'A double-pleated front and a wide, fluid leg for a directional take on tailoring.',
    flags: { isNewArrival: true },
  },
  {
    name: 'Everyday Shorts',
    category: 'Shorts',
    price: 2990,
    colors: ['Stone', 'Navy', 'Black'],
    sizes: ['30', '32', '34', '36'],
    desc: 'A 7-inch inseam short in brushed cotton twill, finished with a clean waistband and side seam pockets.',
    flags: {},
  },
  {
    name: 'Heavyweight Hoodie',
    category: 'Hoodies & Sweatshirts',
    price: 5490,
    colors: ['Black', 'Charcoal', 'Stone'],
    sizes: SIZES_APPAREL,
    desc: '420gsm brushed-back fleece with a lined hood and kangaroo pocket. Substantial weight, built for cold season.',
    flags: { isFeatured: true, isBestSeller: true },
  },
  {
    name: 'Textured Crewneck Sweatshirt',
    category: 'Hoodies & Sweatshirts',
    price: 4790,
    colors: ['Ivory', 'Olive'],
    sizes: SIZES_APPAREL,
    desc: 'A ribbed crewneck sweatshirt in a textured loopback fleece with dropped shoulder seams.',
    flags: { isNewArrival: true },
  },
  {
    name: 'Minimal Knit Sweater',
    category: 'Sweaters',
    price: 5990,
    colors: ['Charcoal', 'Stone', 'Navy'],
    sizes: SIZES_APPAREL,
    desc: 'A fine-gauge wool-blend knit with a ribbed crew neckline. Understated texture, layers cleanly under a jacket.',
    flags: {},
  },
  {
    name: 'Cable Knit Sweater',
    category: 'Sweaters',
    price: 6490,
    colors: ['Ivory', 'Rust'],
    sizes: SIZES_APPAREL,
    desc: 'A classic cable-knit pattern in a heavier gauge wool blend, built for genuinely cold days.',
    flags: { isNewArrival: true },
  },
  {
    name: 'Utility Overshirt Jacket',
    category: 'Jackets & Outerwear',
    price: 7990,
    colors: ['Olive', 'Charcoal'],
    sizes: SIZES_APPAREL,
    desc: 'A washed cotton overshirt jacket with chest patch pockets and a corozo button placket. The bridge piece between shirt and jacket.',
    flags: { isFeatured: true },
  },
  {
    name: 'Quilted Bomber Jacket',
    category: 'Jackets & Outerwear',
    price: 9490,
    colors: ['Black', 'Navy'],
    sizes: SIZES_APPAREL,
    desc: 'A lightly quilted bomber with a ribbed collar, cuffs and hem. Insulated without the bulk.',
    flags: { isNewArrival: true, isBestSeller: true },
  },
  {
    name: 'Performance Training Tee',
    category: 'Activewear',
    price: 2790,
    colors: ['Black', 'Navy', 'Stone'],
    sizes: SIZES_APPAREL,
    desc: 'Moisture-wicking performance fabric with flatlock seams to prevent chafing through high-output training.',
    flags: {},
  },
  {
    name: 'Essential Active Set',
    category: 'Co-Ord Sets',
    price: 6990,
    colors: ['Charcoal', 'Olive'],
    sizes: SIZES_APPAREL,
    desc: 'A matching jersey shirt and short set in a soft technical knit. Co-ordinated comfort for training or travel days.',
    flags: { isFeatured: true, isNewArrival: true },
  },
  {
    name: 'Linen Blend Co-Ord Set',
    category: 'Co-Ord Sets',
    price: 7490,
    colors: ['Ivory', 'Stone'],
    sizes: SIZES_APPAREL,
    desc: 'A breathable linen-cotton shirt and trouser set, built for warm-weather occasions that call for a little more polish.',
    flags: { isNewArrival: true },
  },
];

const run = async () => {
  await connectDB();
  const destroy = process.argv.includes('--destroy');

  if (destroy) {
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Coupon.deleteMany({}),
      Cart.deleteMany({}),
      Wishlist.deleteMany({}),
      Order.deleteMany({}),
      StockHistory.deleteMany({}),
      Settings.deleteMany({}),
      Review.deleteMany({}),
      ReturnRequest.deleteMany({}),
      Counter.deleteMany({}),
    ]);
    console.log('All HEDONS collections cleared.');
    return mongoose.connection.close();
  }

  console.log('Seeding HEDONS database...');

  await Promise.all([
    Product.deleteMany({}),
    Category.deleteMany({}),
    Coupon.deleteMany({}),
  ]);

  const categoryDocs = {};
  for (let i = 0; i < CATEGORY_NAMES.length; i++) {
    const cat = await Category.create({
      name: CATEGORY_NAMES[i],
      sortOrder: i,
      image: placeholderImage(`cat-${i}`, 600, 400),
    });
    categoryDocs[CATEGORY_NAMES[i]] = cat;
  }
  console.log(`Created ${Object.keys(categoryDocs).length} categories.`);

  let count = 0;
  for (const bp of PRODUCTS_BLUEPRINT) {
    const skuBase = `HDN${(count + 1).toString().padStart(3, '0')}`;
    const variants = buildVariants(skuBase, bp.colors, bp.sizes, defaultStock);
    const onSale = Math.random() < 0.25;
    await Product.create({
      name: bp.name,
      sku: skuBase,
      description: bp.desc,
      shortDescription: bp.desc.split('.')[0] + '.',
      category: categoryDocs[bp.category]._id,
      price: bp.price,
      salePrice: onSale ? Math.round(bp.price * 0.8) : null,
      onSale,
      images: [placeholderImage(`${skuBase}-1`), placeholderImage(`${skuBase}-2`)],
      variants,
      lowStockThreshold: 5,
      isFeatured: !!bp.flags.isFeatured,
      isNewArrival: !!bp.flags.isNewArrival,
      isBestSeller: !!bp.flags.isBestSeller,
      isActive: true,
    });
    count++;
  }
  console.log(`Created ${count} products with variant-level stock.`);

  await Coupon.create({
    code: 'HEDONS10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 3000,
    expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    usageLimit: 0,
    isActive: true,
  });
  await Coupon.create({
    code: 'WELCOME500',
    discountType: 'fixed',
    discountValue: 500,
    minOrderAmount: 4000,
    expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    usageLimit: 200,
    isActive: true,
  });
  console.log('Created demo coupons: HEDONS10, WELCOME500.');

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@hedons.pk';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Hedons@Admin123';
  const customerEmail = process.env.SEED_CUSTOMER_EMAIL || 'customer@hedons.pk';
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'Hedons@Customer123';

  await User.deleteMany({ email: { $in: [adminEmail, customerEmail] } });
  await User.create({ name: 'HEDONS Admin', email: adminEmail, password: adminPassword, role: 'admin' });
  await User.create({
    name: 'Demo Customer',
    email: customerEmail,
    password: customerPassword,
    role: 'customer',
    phone: '03001234567',
    addresses: [
      {
        label: 'Home',
        fullName: 'Demo Customer',
        phone: '03001234567',
        addressLine: 'House 12, Street 5, DHA Phase 3',
        city: 'Lahore',
        province: 'Punjab',
        postalCode: '54000',
        isDefault: true,
      },
    ],
  });
  console.log(`Demo admin: ${adminEmail} / ${adminPassword}`);
  console.log(`Demo customer: ${customerEmail} / ${customerPassword}`);

  await Settings.deleteMany({});
  await Settings.create({
    singleton: 'main',
    storeName: 'HEDONS',
    storeEmail: '',
    storePhone: '',
    whatsappNumber: '', // deliberately blank - admin must set a real number; button hides until configured
    announcementBar: 'Free delivery on orders above PKR 4,999',
    shippingFee: 250,
    freeShippingThreshold: 5000,
    deliveryEstimate: '3-6 working days across Pakistan',
    lowStockThreshold: 5,
    returnPolicy: 'Exchange or return within 7 days of delivery. Item must be unused with tags attached.',
  });
  console.log('Created default store settings (edit these from /admin/settings).');

  console.log('Seeding complete.');
  await mongoose.connection.close();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
