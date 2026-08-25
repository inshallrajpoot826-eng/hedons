const asyncHandler = require('../utils/asyncHandler');
const Coupon = require('../models/Coupon');

// Shared validation used by both the checkout preview and final order placement.
// Never trust a discount amount computed on the frontend.
const validateCouponForOrder = async (code, subtotal) => {
  if (!code) return { valid: false, message: 'No coupon code provided.' };
  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (!coupon || !coupon.isActive) return { valid: false, message: 'Invalid coupon code.' };
  if (coupon.expiryDate < new Date()) return { valid: false, message: 'This coupon has expired.' };
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, message: 'This coupon has reached its usage limit.' };
  }
  if (subtotal < coupon.minOrderAmount) {
    return { valid: false, message: `Minimum order of Rs. ${coupon.minOrderAmount} required for this coupon.` };
  }
  const discount =
    coupon.discountType === 'percentage' ? Math.round((subtotal * coupon.discountValue) / 100) : coupon.discountValue;
  return { valid: true, coupon, discount: Math.min(discount, subtotal) };
};

// @route POST /api/coupons/validate
const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  const result = await validateCouponForOrder(code, Number(subtotal) || 0);
  if (!result.valid) return res.status(400).json({ message: result.message });
  res.json({ discount: result.discount, code: result.coupon.code });
});

// @route GET /api/coupons (admin)
const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ coupons });
});

// @route POST /api/coupons (admin)
const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ coupon });
});

// @route PUT /api/coupons/:id (admin)
const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return res.status(404).json({ message: 'Coupon not found.' });
  Object.assign(coupon, req.body);
  await coupon.save();
  res.json({ coupon });
});

// @route DELETE /api/coupons/:id (admin)
const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return res.status(404).json({ message: 'Coupon not found.' });
  await coupon.deleteOne();
  res.json({ message: 'Coupon deleted.' });
});

module.exports = { validateCoupon, getCoupons, createCoupon, updateCoupon, deleteCoupon, validateCouponForOrder };
