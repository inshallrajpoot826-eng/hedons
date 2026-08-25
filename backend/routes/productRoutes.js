const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  adminGetAllProducts,
  adjustVariantStock,
  getStockHistory,
} = require('../controllers/productController');

router.get('/', getProducts);
router.get('/admin/all', protect, adminOnly, adminGetAllProducts);
router.get('/:slug', getProductBySlug);

router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);
router.patch('/:id/stock', protect, adminOnly, adjustVariantStock);
router.get('/:id/stock-history', protect, adminOnly, getStockHistory);

module.exports = router;
