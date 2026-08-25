const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { getDashboard, getInventory, getCustomers, updateCustomerStatus } = require('../controllers/adminController');

router.use(protect, adminOnly);

router.get('/dashboard', getDashboard);
router.get('/inventory', getInventory);
router.get('/customers', getCustomers);
router.patch('/customers/:id/status', updateCustomerStatus);

module.exports = router;
