const express = require('express');
const router = express.Router();
const { protect, manager } = require('../middleware/authMiddleware');
const { getInvoices, createInvoice, getPendingInvoices, payInvoice, deleteInvoice } = require('../controllers/billingController');

router.route('/')
  .get(protect, getInvoices)
  .post(protect, manager, createInvoice);

router.get('/pending-tasks', protect, manager, getPendingInvoices);

router.put('/:id/pay', protect, payInvoice);

router.delete('/:id', protect, manager, deleteInvoice);

module.exports = router;
