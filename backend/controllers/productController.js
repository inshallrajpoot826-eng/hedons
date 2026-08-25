const asyncHandler = require('../utils/asyncHandler');
const Product = require('../models/Product');
const Category = require('../models/Category');
const StockHistory = require('../models/StockHistory');

// @route GET /api/products
// Supports: search, category, size, color, minPrice, maxPrice, availability, sort, page, limit
const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    size,
    color,
    minPrice,
    maxPrice,
    availability, // 'in_stock' | 'out_of_stock'
    sort,
    page = 1,
    limit = 24,
    featured,
    newArrival,
    bestSeller,
    onSale,
  } = req.query;

  const query = { isActive: true };

  if (search) {
    query.$text = { $search: search };
  }
  if (category) {
    const cat = await Category.findOne({ slug: category });
    if (cat) query.category = cat._id;
    else query.category = null; // no such category -> empty result set
  }
  // BUGFIX: size and color must be matched on the SAME variant subdocument via
  // $elemMatch. Two separate top-level conditions (variants.size + variants.color)
  // would match a product if any variant has that size and any other variant has
  // that color, which is wrong - e.g. a "Black / XL" filter could return a shirt
  // that only stocks Black/S and White/XL.
  if (size && color) {
    query.variants = { $elemMatch: { size, color: new RegExp(`^${color}$`, 'i') } };
  } else if (size) {
    query['variants.size'] = size;
  } else if (color) {
    query['variants.color'] = new RegExp(`^${color}$`, 'i');
  }
  if (featured === 'true') query.isFeatured = true;
  if (newArrival === 'true') query.isNewArrival = true;
  if (bestSeller === 'true') query.isBestSeller = true;
  if (onSale === 'true') query.onSale = true;

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  let products = await Product.find(query).populate('category', 'name slug');

  // Availability is computed from variant stock, so it's filtered in-memory after the DB query.
  if (availability === 'in_stock') {
    products = products.filter((p) => p.variants.some((v) => v.stock > 0));
  } else if (availability === 'out_of_stock') {
    products = products.filter((p) => p.variants.every((v) => v.stock === 0));
  }

  switch (sort) {
    case 'price_low':
      products.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
      break;
    case 'price_high':
      products.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
      break;
    case 'best_selling':
      products.sort((a, b) => b.soldCount - a.soldCount);
      break;
    case 'featured':
      products.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
      break;
    case 'newest':
    default:
      products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const total = products.length;
  const start = (Number(page) - 1) * Number(limit);
  const paginated = products.slice(start, start + Number(limit));

  res.json({
    products: paginated,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
  });
});

// @route GET /api/products/:slug
const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true }).populate('category', 'name slug');
  if (!product) return res.status(404).json({ message: 'Product not found.' });

  const related = await Product.find({
    category: product.category?._id,
    _id: { $ne: product._id },
    isActive: true,
  })
    .limit(4)
    .select('name slug price salePrice images variants');

  res.json({ product, related });
});

// @route POST /api/products (admin)
const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ product });
});

// @route PUT /api/products/:id (admin)
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  Object.assign(product, req.body);
  await product.save();
  res.json({ product });
});

// @route DELETE /api/products/:id (admin)
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  await product.deleteOne();
  res.json({ message: 'Product deleted.' });
});

// @route GET /api/products/admin/all (admin) - includes inactive products, no availability filtering
const adminGetAllProducts = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const query = {};
  if (search) query.$text = { $search: search };
  const products = await Product.find(query).populate('category', 'name slug').sort({ createdAt: -1 });
  res.json({ products });
});

// @route PATCH /api/products/:id/stock (admin) - adjust a single variant's stock
const adjustVariantStock = asyncHandler(async (req, res) => {
  const { variantId, change, reason = 'admin_adjustment', note = '' } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });

  const variant = product.variants.id(variantId);
  if (!variant) return res.status(404).json({ message: 'Variant not found.' });

  const newStock = variant.stock + Number(change);
  if (newStock < 0) {
    return res.status(400).json({ message: 'Stock cannot go below zero.' });
  }
  variant.stock = newStock;
  await product.save();

  await StockHistory.create({
    product: product._id,
    variantId,
    change: Number(change),
    reason,
    resultingStock: newStock,
    note,
    changedBy: req.user._id,
  });

  res.json({ product });
});

// @route GET /api/products/:id/stock-history (admin)
const getStockHistory = asyncHandler(async (req, res) => {
  const history = await StockHistory.find({ product: req.params.id })
    .populate('changedBy', 'name email')
    .sort({ createdAt: -1 });
  res.json({ history });
});

module.exports = {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  adminGetAllProducts,
  adjustVariantStock,
  getStockHistory,
};
