const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/order');
const Product = require('../models/product');
const User = require('../models/user');
const nodemailer = require('nodemailer');

// create payment intent and order
exports.createPayment = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: 'No items provided' });

    // fetch products to compute total and validate stock
    const productIds = items.map((i) => i.product);
    const products = await Product.find({ _id: { $in: productIds } });

    const detailedItems = items.map((it) => {
      const p = products.find((x) => x._id.toString() === it.product);
      if (!p) throw new Error('Product not found: ' + it.product);
      if ((p.stock || 0) < it.qty)
        throw new Error(`Insufficient stock for product ${p._id}`);
      return { product: p._id, qty: it.qty, price: p.price };
    });

    const totalAmount = detailedItems.reduce(
      (sum, it) => sum + it.price * it.qty,
      0
    );

    // create order with pending payment status
    const order = await Order.create({
      buyer: req.user._id,
      items: detailedItems,
      shippingAddress,
      totalAmount,
      paymentMethod,
      paymentStatus: 'pending',
      status: 'Pending',
    });

    // create stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalAmount * 100),
      currency: 'usd',
      metadata: { orderId: order._id.toString(), userId: req.user._id.toString() },
      receipt_email: req.user.email,
    });

    return res.json({ orderId: order._id, clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
};

// webhook handler for Stripe events
exports.webhookHandler = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object;
    const orderId = pi.metadata?.orderId;
    if (!orderId) return res.json({ received: true });

    const order = await Order.findById(orderId).populate('items.product');
    if (!order || order.paymentStatus === 'paid')
      return res.json({ received: true });

    order.paymentStatus = 'paid';
    order.status = 'Processing';
    await order.save();

    for (const it of order.items) {
      await Product.findByIdAndUpdate(it.product._id, {
        $inc: { stock: -it.qty },
      });
    }

    sendOrderEmail(order).catch(console.error);
  }

  res.json({ received: true });
};
