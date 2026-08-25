const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { createReturnRequest, getMyReturns, adminGetAllReturns, updateReturnStatus } = require('../controllers/returnController');

router.post('/', protect, createReturnRequest);
router.get('/', protect, getMyReturns);
router.get('/admin/all', protect, adminOnly, adminGetAllReturns);
router.patch('/:id/status', protect, adminOnly, updateReturnStatus);

module.exports = router;
