import express from 'express';
import Product from '../models/Product.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// List/search
router.get('/', async (req, res) => {
  try {
    const { q, category, location, seller, sort = 'createdAt', order = 'desc', page = 1, limit = 20 } = req.query;
    const filter = { status: 'active' };
    if (category) filter.category = category;
    if (location) filter.location = location;
    if (seller) filter.seller = seller;
    if (q) filter.$text = { $search: q };

    const docs = await Product.find(filter)
      .sort({ [sort]: order === 'asc' ? 1 : -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .populate('seller', 'name email');
    const total = await Product.countDocuments(filter);
    res.json({ items: docs, total });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

// Distinct categories
router.get('/meta/categories', async (_req, res) => {
  try {
    const cats = await Product.distinct('category', { status: { $exists: true } });
    res.json({ categories: cats.filter(Boolean).sort() });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

// Distinct locations
router.get('/meta/locations', async (_req, res) => {
  try {
    const locs = await Product.distinct('location', { status: { $exists: true } });
    res.json({ locations: locs.filter(Boolean).sort() });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create
router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, description, price, images = [], category, location } = req.body;
    const product = await Product.create({ title, description, price, images, category, location, seller: req.user.id });
    res.status(201).json(product);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get by id
router.get('/:id', async (req, res) => {
  const p = await Product.findById(req.params.id).populate('seller', 'name email');
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json(p);
});

// Mark sold
router.patch('/:id/sold', requireAuth, async (req, res) => {
  const p = await Product.findOneAndUpdate({ _id: req.params.id, seller: req.user.id }, { status: 'sold' }, { new: true });
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json(p);
});

export default router;
