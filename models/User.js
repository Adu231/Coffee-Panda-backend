import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['CUSTOMER', 'KITCHEN_STAFF', 'ADMIN', 'DELIVERY_PARTNER'],
      default: 'CUSTOMER',
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'],
      default: 'ACTIVE',
    },
    savedAddresses: [
      {
        address: { type: String, required: true },
        landmark: { type: String, default: '' },
        deliveryInstructions: { type: String, default: '' },
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true },
        type: { type: String, default: 'Home' },
      },
    ],
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
