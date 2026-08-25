const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { placeOrder, getMyOrders, getOrderById, adminGetAllOrders, updateOrderStatus } = require('../controllers/orderController');

router.post('/', protect, placeOrder);
router.get('/', protect, getMyOrders);
router.get('/admin/all', protect, adminOnly, adminGetAllOrders);
router.get('/:id', protect, getOrderById);
router.patch('/:id/status', protect, adminOnly, updateOrderStatus);

module.exports = router;
