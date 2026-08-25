const asyncHandler = require('../utils/asyncHandler');
const Wishlist = require('../models/Wishlist');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, products: [] });
  return wishlist;
};

// @route GET /api/wishlist
const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  const products = await Product.find({ _id: { $in: wishlist.products }, isActive: true }).populate(
    'category',
    'name slug'
  );
  res.json({ products });
});

// @route POST /api/wishlist
const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: 'Product not found.' });

  const wishlist = await getOrCreateWishlist(req.user._id);
  if (!wishlist.products.some((p) => p.toString() === productId)) {
    wishlist.products.push(productId);
    await wishlist.save();
  }
  res.status(201).json({ products: wishlist.products });
});

// @route DELETE /api/wishlist/:productId
const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  wishlist.products = wishlist.products.filter((p) => p.toString() !== req.params.productId);
  await wishlist.save();
  res.json({ products: wishlist.products });
});

// @route POST /api/wishlist/:productId/move-to-cart
const moveToCart = asyncHandler(async (req, res) => {
  const { variantId, quantity = 1 } = req.body;
  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  const variant = product.variants.id(variantId);
  if (!variant || variant.stock < 1) {
    return res.status(400).json({ message: 'Selected size/color is unavailable.' });
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  const existing = cart.items.find((i) => i.variantId.toString() === variantId);
  if (existing) existing.quantity += Number(quantity);
  else
    cart.items.push({
      product: product._id,
      variantId,
      color: variant.color,
      size: variant.size,
      quantity: Number(quantity),
    });
  await cart.save();

  const wishlist = await getOrCreateWishlist(req.user._id);
  wishlist.products = wishlist.products.filter((p) => p.toString() !== req.params.productId);
  await wishlist.save();

  res.json({ message: 'Moved to cart.' });
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist, moveToCart };
