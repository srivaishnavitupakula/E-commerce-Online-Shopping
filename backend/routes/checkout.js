const express = require('express');
const router = express.Router();
const checkoutController = require('../controllers/checkout');
const { authenticate } = require('../middlewares/auth');

// create payment intent and order (authenticated)
router.post('/create', authenticate, checkoutController.createPayment);

// stripe webhook endpoint
router.post('/webhook', 
    express.raw({ type: 'application/json'}),
    checkoutController.webhookHandler);

module.exports = router;
