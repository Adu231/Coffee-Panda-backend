import mongoose from 'mongoose';

const cafeSettingSchema = new mongoose.Schema(
  {
    cafeName: { type: String, default: 'Coffee Panda Cafe' },
    logoUrl: { type: String, default: '' },
    phone: { type: String, default: '+1 234 567 8900' },
    email: { type: String, default: 'contact@coffeepandacafe.com' },
    address: { type: String, default: '123 Coffee Street, Foodville' },
    openingHours: { type: String, default: '08:00 AM - 10:00 PM' },
    deliveryCharge: { type: Number, default: 2.5 },
    minOrderAmount: { type: Number, default: 5.0 },
    isOpenForOrders: { type: Boolean, default: true },
    noticeBanner: { type: String, default: 'Welcome to Coffee Panda Cafe!' },
  },
  { timestamps: true }
);

export const CafeSetting = mongoose.model('CafeSetting', cafeSettingSchema);
