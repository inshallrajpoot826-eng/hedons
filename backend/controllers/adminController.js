const asyncHandler = require('../utils/asyncHandler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// @route GET /api/admin/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const [totalOrders, pendingOrders, deliveredOrders, cancelledOrders, totalCustomers, totalProducts] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ orderStatus: 'Pending' }),
    Order.countDocuments({ orderStatus: 'Delivered' }),
    Order.countDocuments({ orderStatus: 'Cancelled' }),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
  ]);

  const salesAgg = async (match) => {
    const result = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' }, ...match } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]);
    return result[0]?.total || 0;
  };

  const [totalSales, todaySales, monthSales] = await Promise.all([
    salesAgg({}),
    salesAgg({ createdAt: { $gte: startOfToday } }),
    salesAgg({ createdAt: { $gte: startOfMonth } }),
  ]);

  const products = await Product.find().select('variants lowStockThreshold name');
  let lowStock = 0;
  let outOfStock = 0;
  products.forEach((p) => {
    const total = p.variants.reduce((s, v) => s + v.stock, 0);
    if (total === 0) outOfStock += 1;
    else if (total <= p.lowStockThreshold) lowStock += 1;
  });

  // Sales over last 14 days
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
  fourteenDaysAgo.setHours(0, 0, 0, 0);
  const salesOverTime = await Order.aggregate([
    { $match: { createdAt: { $gte: fourteenDaysAgo }, orderStatus: { $ne: 'Cancelled' } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        sales: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const bestSellers = await Product.find().sort({ soldCount: -1 }).limit(5).select('name soldCount images');

  const salesByCategory = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    { $unwind: '$items' },
    { $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'p' } },
    { $unwind: '$p' },
    { $lookup: { from: 'categories', localField: 'p.category', foreignField: '_id', as: 'c' } },
    { $unwind: '$c' },
    { $group: { _id: '$c.name', total: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
    { $sort: { total: -1 } },
  ]);

  res.json({
    totalSales,
    todaySales,
    monthSales,
    totalOrders,
    pendingOrders,
    deliveredOrders,
    cancelledOrders,
    totalCustomers,
    totalProducts,
    lowStockCount: lowStock,
    outOfStockCount: outOfStock,
    salesOverTime,
    bestSellers,
    salesByCategory,
  });
});

// @route GET /api/admin/inventory
const getInventory = asyncHandler(async (req, res) => {
  const { status } = req.query; // in_stock | low_stock | out_of_stock
  const products = await Product.find().populate('category', 'name').sort({ name: 1 });

  const rows = [];
  products.forEach((p) => {
    p.variants.forEach((v) => {
      let rowStatus = 'In Stock';
      if (v.stock === 0) rowStatus = 'Out of Stock';
      else if (v.stock <= p.lowStockThreshold) rowStatus = 'Low Stock';

      rows.push({
        productId: p._id,
        productName: p.name,
        category: p.category?.name,
        sku: v.sku,
        variantId: v._id,
        size: v.size,
        color: v.color,
        stock: v.stock,
        status: rowStatus,
      });
    });
  });

  const filtered = status
    ? rows.filter((r) => r.status.toLowerCase().replace(/\s/g, '_') === status)
    : rows;

  res.json({ rows: filtered });
});

// @route GET /api/admin/customers
const getCustomers = asyncHandler(async (req, res) => {
  const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });

  const customerIds = customers.map((c) => c._id);
  const orderStats = await Order.aggregate([
    { $match: { customer: { $in: customerIds }, orderStatus: { $ne: 'Cancelled' } } },
    { $group: { _id: '$customer', orderCount: { $sum: 1 }, totalSpent: { $sum: '$total' } } },
  ]);
  const statsMap = Object.fromEntries(orderStats.map((s) => [s._id.toString(), s]));

  const result = customers.map((c) => ({
    _id: c._id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    status: c.status,
    createdAt: c.createdAt,
    orderCount: statsMap[c._id.toString()]?.orderCount || 0,
    totalSpent: statsMap[c._id.toString()]?.totalSpent || 0,
  }));

  res.json({ customers: result });
});

// @route PATCH /api/admin/customers/:id/status
const updateCustomerStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'blocked'].includes(status)) return res.status(400).json({ message: 'Invalid status.' });
  const customer = await User.findById(req.params.id);
  if (!customer || customer.role !== 'customer') return res.status(404).json({ message: 'Customer not found.' });
  customer.status = status;
  await customer.save();
  res.json({ message: `Customer ${status === 'blocked' ? 'blocked' : 'activated'}.` });
});

module.exports = { getDashboard, getInventory, getCustomers, updateCustomerStatus };
