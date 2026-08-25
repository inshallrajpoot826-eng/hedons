const asyncHandler = require('../utils/asyncHandler');
const ReturnRequest = require('../models/ReturnRequest');
const Order = require('../models/Order');

// @route POST /api/returns
const createReturnRequest = asyncHandler(async (req, res) => {
  const { orderId, orderItemId, requestedAction, reason, description } = req.body;

  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  if (order.customer.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized for this order.' });
  }
  if (order.orderStatus !== 'Delivered') {
    return res.status(400).json({ message: 'Returns/exchanges can only be requested for delivered orders.' });
  }
  const item = order.items.id(orderItemId);
  if (!item) return res.status(404).json({ message: 'Order item not found.' });

  const existing = await ReturnRequest.findOne({ order: orderId, orderItemId });
  if (existing) return res.status(400).json({ message: 'A request already exists for this item.' });

  const request = await ReturnRequest.create({
    order: orderId,
    customer: req.user._id,
    orderItemId,
    requestedAction,
    reason,
    description,
  });
  res.status(201).json({ request });
});

// @route GET /api/returns (customer's own)
const getMyReturns = asyncHandler(async (req, res) => {
  const requests = await ReturnRequest.find({ customer: req.user._id }).populate('order', 'orderNumber').sort({ createdAt: -1 });
  res.json({ requests });
});

// @route GET /api/returns/admin/all (admin)
const adminGetAllReturns = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = status ? { status } : {};
  const requests = await ReturnRequest.find(query)
    .populate('order', 'orderNumber')
    .populate('customer', 'name email phone')
    .sort({ createdAt: -1 });
  res.json({ requests });
});

// @route PATCH /api/returns/:id/status (admin)
const updateReturnStatus = asyncHandler(async (req, res) => {
  const { status, adminNote } = req.body;
  const valid = ['Requested', 'Approved', 'Rejected', 'Received', 'Completed'];
  if (!valid.includes(status)) return res.status(400).json({ message: 'Invalid status.' });

  const request = await ReturnRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found.' });
  request.status = status;
  if (adminNote !== undefined) request.adminNote = adminNote;
  await request.save();
  res.json({ request });
});

module.exports = { createReturnRequest, getMyReturns, adminGetAllReturns, updateReturnStatus };
