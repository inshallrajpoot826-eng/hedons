const asyncHandler = require('../utils/asyncHandler');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Recomputes cart items against live product/variant data so the response always reflects
// current price and stock (frontend should never trust its own cached numbers).
const buildCartResponse = async (cart) => {
  const items = [];
  for (const item of cart.items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive) continue;
    const variant = product.variants.id(item.variantId);
    if (!variant) continue;

    items.push({
      _id: item._id,
      product: {
        _id: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images[0] || '',
      },
      variantId: variant._id,
      color: variant.color,
      size: variant.size,
      quantity: item.quantity,
      unitPrice: product.salePrice || product.price,
      availableStock: variant.stock,
      lineTotal: (product.salePrice || product.price) * item.quantity,
    });
  }
  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  return { items, subtotal, couponCode: cart.couponCode || null };
};

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

// @route GET /api/cart
const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.json(await buildCartResponse(cart));
});

// @route POST /api/cart
const addToCart = asyncHandler(async (req, res) => {
  const { productId, variantId, quantity = 1 } = req.body;

  // SECURITY: quantity must be a positive whole number. Without this check a crafted
  // request (e.g. quantity: -5) could push a negative-quantity line item into the cart,
  // which would then increase stock and produce a negative order total at checkout.
  if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
    return res.status(400).json({ message: 'Quantity must be a positive whole number.' });
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) return res.status(404).json({ message: 'Product not found.' });

  const variant = product.variants.id(variantId);
  if (!variant) return res.status(404).json({ message: 'Selected variant not found.' });
  if (variant.stock < 1) return res.status(400).json({ message: 'This size/color is out of stock.' });

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((i) => i.variantId.toString() === variantId);

  const desiredQty = (existing ? existing.quantity : 0) + Number(quantity);
  if (desiredQty > variant.stock) {
    return res.status(400).json({ message: `Only ${variant.stock} left in stock for this option.` });
  }

  if (existing) {
    existing.quantity = desiredQty;
  } else {
    cart.items.push({ product: productId, variantId, color: variant.color, size: variant.size, quantity: Number(quantity) });
  }
  await cart.save();
  res.status(201).json(await buildCartResponse(cart));
});

// @route PUT /api/cart/:itemId
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  if (quantity !== undefined && !Number.isInteger(Number(quantity))) {
    return res.status(400).json({ message: 'Quantity must be a whole number.' });
  }
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Cart item not found.' });

  const product = await Product.findById(item.product);
  const variant = product?.variants.id(item.variantId);
  if (!variant) return res.status(404).json({ message: 'Variant no longer available.' });
  if (Number(quantity) > variant.stock) {
    return res.status(400).json({ message: `Only ${variant.stock} left in stock for this option.` });
  }
  if (Number(quantity) < 1) {
    cart.items.pull(item._id);
  } else {
    item.quantity = Number(quantity);
  }
  await cart.save();
  res.json(await buildCartResponse(cart));
});

// @route DELETE /api/cart/:itemId
const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items.pull(req.params.itemId);
  await cart.save();
  res.json(await buildCartResponse(cart));
});

// @route DELETE /api/cart
const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  cart.couponCode = null;
  await cart.save();
  res.json(await buildCartResponse(cart));
});

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
