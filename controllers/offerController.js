import { Offer } from '../models/Offer.js';

// GET /api/offers
export const getOffers = async (req, res) => {
  try {
    const offers = await Offer.find({ isActive: true });
    return res.json({ success: true, count: offers.length, offers });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/offers (Admin Only)
export const createOffer = async (req, res) => {
  try {
    const { title, code, description, discountType, discountValue, minOrderAmount, maxDiscountAmount } = req.body;
    if (!title || !code || discountValue === undefined) {
      return res.status(400).json({ success: false, message: 'Title, code, and discountValue are required.' });
    }

    const offer = await Offer.create({
      title: title.trim(),
      code: code.trim().toUpperCase(),
      description: description || '',
      discountType: discountType || 'PERCENTAGE',
      discountValue: Number(discountValue),
      minOrderAmount: Number(minOrderAmount || 0),
      maxDiscountAmount: Number(maxDiscountAmount || 0),
      isActive: true,
    });

    console.log(`[Offer API] Promo offer created in MongoDB Atlas! | ID: ${offer._id}`);
    return res.status(201).json({ success: true, message: 'Offer created successfully.', offer });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/offers/validate
export const validateOffer = async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Promo code is required.' });
    }

    const searchCode = code.trim().toUpperCase();
    const offer = await Offer.findOne({ code: searchCode, isActive: true });

    if (!offer) {
      return res.status(404).json({ success: false, message: 'Invalid or expired promo code.' });
    }

    const orderSubtotal = Number(subtotal || 0);
    if (offer.minOrderAmount && orderSubtotal < offer.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount for code ${searchCode} is ₹${offer.minOrderAmount}.`,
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

    return res.json({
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
    return res.status(500).json({ success: false, message: error.message });
  }
};
