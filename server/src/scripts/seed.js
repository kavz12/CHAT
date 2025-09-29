import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'
import Product from '../models/Product.js'
import bcrypt from 'bcryptjs'

async function run(){
  try {
    await connectDB(process.env.MONGO_URI)

    const email = 'demo@classifieds.com'
    let user = await User.findOne({ email })
    if (!user){
      const passwordHash = await bcrypt.hash('Demo1234!', 10)
      user = await User.create({ name: 'Demo Seller', email, passwordHash, avatarUrl: '' })
      console.log('Created demo user:', user.email)
    } else {
      console.log('Demo user exists:', user.email)
    }

    const products = [
      {
        title: 'iPhone 13 Pro 256GB',
        description: 'Excellent condition, battery health 92%, box and charger included.',
        price: 699,
        images: [
          'https://images.unsplash.com/photo-1600774236750-f9445f87d70a?q=80&w=1600&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1603899121674-8f4f50f7a888?q=80&w=1600&auto=format&fit=crop'
        ],
        category: 'Mobiles',
        location: 'San Francisco, CA'
      },
      {
        title: 'MacBook Air M1 8GB/256GB',
        description: 'Lightly used, perfect for students and travel. Includes sleeve.',
        price: 750,
        images: [
          'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1600&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=1600&auto=format&fit=crop'
        ],
        category: 'Laptops',
        location: 'New York, NY'
      },
      {
        title: 'Sony WH-1000XM4 Headphones',
        description: 'Noise-cancelling, great battery life, includes case and cable.',
        price: 220,
        images: [
          'https://images.unsplash.com/photo-1518441902113-c1d3d4e5a86a?q=80&w=1600&auto=format&fit=crop'
        ],
        category: 'Audio',
        location: 'Seattle, WA'
      },
      {
        title: 'IKEA Poäng Chair',
        description: 'Comfortable reading chair, minor wear, smoke-free home.',
        price: 60,
        images: [
          'https://images.unsplash.com/photo-1503602642458-232111445657?q=80&w=1600&auto=format&fit=crop'
        ],
        category: 'Furniture',
        location: 'Austin, TX'
      },
      {
        title: 'Canon EOS M50 Mirrorless Camera',
        description: 'Comes with 15-45mm kit lens, perfect for vlogging and photos.',
        price: 400,
        images: [
          'https://images.unsplash.com/photo-1519183071298-a2962be96f83?q=80&w=1600&auto=format&fit=crop'
        ],
        category: 'Cameras',
        location: 'Chicago, IL'
      }
    ]

    // Clear only demo seller products to avoid duplicates
    await Product.deleteMany({ seller: user._id })
    console.log('Cleared existing demo products')

    const docs = await Product.insertMany(products.map(p => ({ ...p, seller: user._id })))
    console.log(`Inserted ${docs.length} products`)

  } catch (e) {
    console.error('Seed error:', e)
  } finally {
    await mongoose.connection.close()
    process.exit(0)
  }
}

run()
