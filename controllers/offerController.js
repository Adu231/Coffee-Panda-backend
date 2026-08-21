import { Offer } from '../models/Offer.js';

let initialOffers = [
  {
    id: 'off_01',
    title: 'Welcome 20% Off',
    code: 'PANDA20',
    description: 'Get 20% off on your first order above $10',
    discountType: 'PERCENTAGE',
    discountValue: 20,
    minOrderAmount: 10.0,
    maxDiscountAmount: 5.0,
    isActive: true,
  },
  {
    id: 'off_02',
    title: '$3 Off Hot Coffee',
    code: 'HOTBREW3',
    description: 'Flat $3 discount on hot coffee orders',
    discountType: 'FIXED',
    discountValue: 3.0,
    minOrderAmount: 8.0,
    maxDiscountAmount: 3.0,
    isActive: true,
  },
];

export const getOffers = async (req, res) => {
  try {
    let offers = [];
    try {
      offers = await Offer.find({ isActive: true });
    } catch (_) {}

    if (!offers || offers.length === 0) {
      offers = initialOffers.filter((o) => o.isActive);
    }

    res.json({ success: true, count: offers.length, offers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createOffer = async (req, res) => {
  try {
    const { title, code, description, discountType, discountValue, minOrderAmount, maxDiscountAmount } = req.body;
    if (!title || !code || discountValue === undefined) {
      return res.status(400).json({ success: false, message: 'Title, code, and discountValue are required.' });
    }

    let offer;
    try {
      offer = await Offer.create({
        title,
        code: code.toUpperCase(),
        description: description || '',
        discountType: discountType || 'PERCENTAGE',
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount || 0),
        maxDiscountAmount: Number(maxDiscountAmount || 0),
      });
    } catch (_) {
      offer = {
        id: 'off_' + Date.now(),
        title,
        code: code.toUpperCase(),
        description: description || '',
        discountType: discountType || 'PERCENTAGE',
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount || 0),
        maxDiscountAmount: Number(maxDiscountAmount || 0),
        isActive: true,
      };
      initialOffers.push(offer);
    }

    res.status(201).json({ success: true, message: 'Offer created.', offer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const validateOffer = async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Promo code is required.' });
    }

    const searchCode = code.trim().toUpperCase();
    let offer = initialOffers.find((o) => o.code === searchCode && o.isActive);

    if (!offer) {
      try {
        offer = await Offer.findOne({ code: searchCode, isActive: true });
      } catch (_) {}
    }

    if (!offer) {
      return res.status(404).json({ success: false, message: 'Invalid or expired promo code.' });
    }

    const orderSubtotal = Number(subtotal || 0);
    if (offer.minOrderAmount && orderSubtotal < offer.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount for code ${searchCode} is $${offer.minOrderAmount}.`,
      });
    }

    let discountAmount = 0;
    if (offer.discountType === 'PERCENTAGE') {
      discountAmount = (orderSubtotal * offer.discountValue) / 100;
      if (offer.maxDiscountAmount && discountAmount > offer.maxDiscountAmount) {
        discountAmount = offer.maxDiscountAmount;
      }
    } else {
      discountAmount = offer.discountValue;
    }

    discountAmount = Math.min(discountAmount, orderSubtotal);

    res.json({
      success: true,
      message: `Promo code '${searchCode}' applied successfully!`,
      offer: {
        code: offer.code,
        title: offer.title,
        discountType: offer.discountType,
        discountValue: offer.discountValue,
        calculatedDiscount: Number(discountAmount.toFixed(2)),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
