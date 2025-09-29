import express from 'express'
import User from '../models/User.js'
import Product from '../models/Product.js'

const router = express.Router()

// Get public user profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('name email avatarUrl createdAt')
    if (!user) return res.status(404).json({ error: 'Not found' })
    res.json(user)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Server error' })
  }
})

// Get products by user
router.get('/:id/products', async (req, res) => {
  try {
    const items = await Product.find({ seller: req.params.id, status: 'active' }).sort({ createdAt: -1 })
    res.json({ items })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Server error' })
  }
})

export default router
