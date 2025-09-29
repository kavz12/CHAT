import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, index: 'text' },
    description: { type: String, index: 'text' },
    price: { type: Number, required: true },
    images: [{ type: String }],
    category: { type: String, index: true },
    location: { type: String, index: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['active', 'sold'], default: 'active', index: true }
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', description: 'text' });

export default mongoose.model('Product', productSchema);
