import mongoose from 'mongoose';

const cafeSettingSchema = new mongoose.Schema(
  {
    cafeName: { type: String, default: 'Coffee Panda' },
    logoUrl: { type: String, default: '' },
    phone: { type: String, default: '+91 98888 12345' },
    email: { type: String, default: 'contact@coffeepanda.in' },
    address: { type: String, default: 'Main Road, Shantiniketan Colony, Dharashiv, Maharashtra 413501' },
    latitude: { type: Number, default: 18.1861 },
    longitude: { type: Number, default: 76.0416 },
    deliveryRadiusKm: { type: Number, default: 10 },
    openingHours: { type: String, default: '07:30 AM - 11:30 PM' },
    deliveryCharge: { type: Number, default: 35 },
    minOrderAmount: { type: Number, default: 99 },
    isOpenForOrders: { type: Boolean, default: true },
    noticeBanner: { type: String, default: 'Welcome to Coffee Panda Dharashiv!' },
  },
  { timestamps: true }
);

export const CafeSetting = mongoose.model('CafeSetting', cafeSettingSchema);
