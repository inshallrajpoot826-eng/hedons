const asyncHandler = require('../utils/asyncHandler');
const Review = require('../models/Review');
const Order = require('../models/Order');

// @route GET /api/reviews/product/:productId (public - hides moderated-out reviews)
const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, isHidden: false })
    .populate('customer', 'name')
    .sort({ createdAt: -1 });

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  res.json({ reviews, average: Math.round(avg * 10) / 10, count: reviews.length });
});

// @route POST /api/reviews
// Only a customer who has an order containing this product, with that order NOT
// pending/cancelled, may review it - this is checked against the database, never
// trusted from the client.
const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, text } = req.body;
  if (!rating || rating < 1 || rating > 5) return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
  if (!text?.trim()) return res.status(400).json({ message: 'Please write a short review.' });

  const qualifyingOrder = await Order.findOne({
    customer: req.user._id,
    'items.product': productId,
    orderStatus: { $in: ['Delivered', 'Shipped', 'Processing', 'Confirmed'] },
  });
  if (!qualifyingOrder) {
    return res.status(403).json({ message: 'Only customers who purchased this product can review it.' });
  }

  const existing = await Review.findOne({ product: productId, customer: req.user._id });
  if (existing) return res.status(400).json({ message: 'You have already reviewed this product.' });

  const review = await Review.create({
    product: productId,
    customer: req.user._id,
    order: qualifyingOrder._id,
    rating,
    text: text.trim(),
  });
  res.status(201).json({ review });
});

// @route GET /api/reviews/admin/all (admin)
const adminGetAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find().populate('customer', 'name email').populate('product', 'name slug').sort({ createdAt: -1 });
  res.json({ reviews });
});

// @route PATCH /api/reviews/:id/hide (admin)
const toggleHideReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found.' });
  review.isHidden = !review.isHidden;
  await review.save();
  res.json({ review });
});

// @route DELETE /api/reviews/:id (admin)
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found.' });
  await review.deleteOne();
  res.json({ message: 'Review deleted.' });
});

module.exports = { getProductReviews, createReview, adminGetAllReviews, toggleHideReview, deleteReview };
