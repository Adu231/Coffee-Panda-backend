import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    price: { type: Number, required: true },
    discountPrice: { type: Number, default: 0 },
    imageUrl: { type: String, default: '' },
    cloudinaryPublicId: { type: String, default: '' },
    isAvailable: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    preparationTimeMinutes: { type: Number, default: 15 },
  },
  { timestamps: true }
);

export const Product = mongoose.model('Product', productSchema);
