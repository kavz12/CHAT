import express from 'express';
import Stripe from 'stripe';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Public config to provide publishable key to client
router.get('/config', (_req, res) => {
  res.json({ publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '' });
});

router.post('/create-intent', requireAuth, async (req, res) => {
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { amount, currency = 'inr' } = req.body;
    if (!amount) return res.status(400).json({ error: 'Amount required (in cents)' });
    const pi = await stripe.paymentIntents.create({ amount, currency, automatic_payment_methods: { enabled: true } });
    res.json({ clientSecret: pi.client_secret });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Stripe error' });
  }
});

export default router;
