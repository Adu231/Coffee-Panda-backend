import { CafeSetting } from '../models/CafeSetting.js';

const DEFAULT_SETTINGS = {
  cafeName: 'Coffee Panda Dharashiv',
  logoUrl: '',
  phone: '+91 98888 12345',
  email: 'contact@coffeepanda.in',
  address: 'Main Road, Shantiniketan Colony, Dharashiv, Maharashtra 413501',
  latitude: 18.1861,
  longitude: 76.0416,
  deliveryRadiusKm: 10,
  openingHours: '07:30 AM - 11:30 PM',
  deliveryCharge: 35,
  minOrderAmount: 99,
  isOpenForOrders: true,
  noticeBanner: '🎉 Welcome to Coffee Panda Dharashiv! Fresh handcrafted coffee delivered to your doorstep.',
};

// GET /api/settings
export const getSettings = async (req, res) => {
  try {
    let settings = await CafeSetting.findOne();
    if (!settings) {
      settings = await CafeSetting.create(DEFAULT_SETTINGS);
      console.log(`[Setting API] Initialized default cafe settings document in MongoDB Atlas.`);
    }
    return res.json({ success: true, settings });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/settings (Admin Only)
export const updateSettings = async (req, res) => {
  try {
    const updatedSettings = await CafeSetting.findOneAndUpdate({}, req.body, {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    });
    console.log(`[Setting API] Cafe settings updated in MongoDB Atlas!`);
    return res.json({ success: true, message: 'Cafe settings updated successfully.', settings: updatedSettings });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
