const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');
const Coupon = require('../models/Coupon');
const { generateOrderNumber } = require('../models/Counter');
const { validateCouponForOrder } = require('./couponController');
const { getOrCreateSettings } = require('./settingsController');

// @route POST /api/orders
// Placing an order is the single most sensitive write path in the app: price, discount,
// shipping and totals are ALL recalculated here from the database, never taken from the
// client. Stock is decremented inside a transaction so two simultaneous orders can never
// oversell the same variant.
const placeOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, couponCode, paymentMethod = 'COD' } = req.body;

  if (!shippingAddress?.fullName || !shippingAddress?.phone || !shippingAddress?.addressLine || !shippingAddress?.city) {
    return res.status(400).json({ message: 'Complete shipping address is required.' });
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: 'Your cart is empty.' });
  }

  const session = await mongoose.startSession();
  try {
    let orderDoc;
    await session.withTransaction(async () => {
      const orderItems = [];
      let subtotal = 0;

      for (const item of cart.items) {
        // Defense-in-depth: never trust that quantity was validated upstream in the cart.
        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
          throw new Error('Your cart contains an invalid quantity. Please review your cart and try again.');
        }
        const product = await Product.findById(item.product).session(session);
        if (!product || !product.isActive) {
          throw new Error(`A product in your cart is no longer available.`);
        }
        const variant = product.variants.id(item.variantId);
        if (!variant) throw new Error(`${product.name}: selected option is no longer available.`);
        if (variant.stock < item.quantity) {
          throw new Error(`${product.name} (${variant.color}/${variant.size}) only has ${variant.stock} left in stock.`);
        }

        const unitPrice = product.salePrice || product.price;
        subtotal += unitPrice * item.quantity;

        orderItems.push({
          product: product._id,
          variantId: variant._id,
          name: product.name,
          image: product.images[0] || '',
          sku: variant.sku,
          color: variant.color,
          size: variant.size,
          quantity: item.quantity,
          price: unitPrice,
        });

        // Decrement stock atomically, guarding against a race that would oversell.
        variant.stock -= item.quantity;
        product.soldCount += item.quantity;
        await product.save({ session });

        await StockHistory.create(
          [
            {
              product: product._id,
              variantId: variant._id,
              change: -item.quantity,
              reason: 'order_placed',
              resultingStock: variant.stock,
              note: 'Order placed',
            },
          ],
          { session }
        );
      }

      let discount = 0;
      let appliedCouponCode = null;
      if (couponCode) {
        const result = await validateCouponForOrder(couponCode, subtotal);
        if (!result.valid) throw new Error(result.message);
        discount = result.discount;
        appliedCouponCode = result.coupon.code;
        result.coupon.usedCount += 1;
        await result.coupon.save({ session });
      }

      // Shipping fee and free-shipping threshold are admin-configurable via Settings,
      // never hardcoded, so the owner can change pricing without a code deploy.
      const settings = await getOrCreateSettings();
      const shippingFee = subtotal - discount >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
      const total = subtotal - discount + shippingFee;

      const orderNumber = await generateOrderNumber(session);
      const [order] = await Order.create(
        [
          {
            orderNumber,
            customer: req.user._id,
            items: orderItems,
            subtotal,
            discount,
            couponCode: appliedCouponCode,
            shippingFee,
            total,
            paymentMethod,
            orderStatus: 'Pending',
            statusHistory: [{ status: 'Pending' }],
            shippingAddress,
          },
        ],
        { session }
      );
      orderDoc = order;

      cart.items = [];
      cart.couponCode = null;
      await cart.save({ session });
    });

    res.status(201).json({ order: orderDoc });
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Could not place order.' });
  } finally {
    session.endSession();
  }
});

// @route GET /api/orders (customer's own orders)
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

// @route GET /api/orders/:id
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('customer', 'name email phone');
  if (!order) return res.status(404).json({ message: 'Order not found.' });

  const isOwner = order.customer._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to view this order.' });
  }
  res.json({ order });
});

// @route GET /api/orders/admin/all (admin)
const adminGetAllOrders = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.orderStatus = status;
  if (search) query.orderNumber = new RegExp(search, 'i');

  const total = await Order.countDocuments(query);
  const orders = await Order.find(query)
    .populate('customer', 'name email phone')
    .sort({ createdAt: -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  res.json({ orders, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

// @route PATCH /api/orders/:id/status (admin)
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status.' });

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found.' });

  // Cancelling restores stock for every item on the order.
  if (status === 'Cancelled' && order.orderStatus !== 'Cancelled') {
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      const variant = product?.variants.id(item.variantId);
      if (variant) {
        variant.stock += item.quantity;
        await product.save();
        await StockHistory.create({
          product: product._id,
          variantId: variant._id,
          change: item.quantity,
          reason: 'order_cancelled',
          resultingStock: variant.stock,
          note: `Order ${order.orderNumber} cancelled`,
          changedBy: req.user._id,
        });
      }
    }
  }

  order.orderStatus = status;
  order.statusHistory.push({ status });
  if (status === 'Delivered') order.paymentStatus = order.paymentMethod === 'COD' ? 'paid' : order.paymentStatus;
  await order.save();

  res.json({ order });
});

module.exports = { placeOrder, getMyOrders, getOrderById, adminGetAllOrders, updateOrderStatus };
