const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getProductReviews,
  createReview,
  adminGetAllReviews,
  toggleHideReview,
  deleteReview,
} = require('../controllers/reviewController');

router.get('/product/:productId', getProductReviews);
router.post('/', protect, createReview);
router.get('/admin/all', protect, adminOnly, adminGetAllReviews);
router.patch('/:id/hide', protect, adminOnly, toggleHideReview);
router.delete('/:id', protect, adminOnly, deleteReview);

module.exports = router;
