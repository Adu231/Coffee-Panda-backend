import { CafeSetting } from '../models/CafeSetting.js';

let currentSettings = {
  cafeName: 'Coffee Panda Cafe',
  logoUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93',
  phone: '+1 234 567 8900',
  email: 'contact@coffeepandacafe.com',
  address: '123 Coffee Street, Foodville',
  openingHours: '08:00 AM - 10:00 PM',
  deliveryCharge: 2.5,
  minOrderAmount: 5.0,
  isOpenForOrders: true,
  noticeBanner: '🎉 Welcome to Coffee Panda Cafe! Free delivery on orders over $25!',
};

export const getSettings = async (req, res) => {
  try {
    let settings;
    try {
      settings = await CafeSetting.findOne();
    } catch (_) {}

    if (!settings) {
      settings = currentSettings;
    }

    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    let settings;
    try {
      settings = await CafeSetting.findOneAndUpdate({}, req.body, { new: true, upsert: true });
    } catch (_) {}

    currentSettings = { ...currentSettings, ...req.body };
    settings = currentSettings;

    res.json({ success: true, message: 'Cafe settings updated.', settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
