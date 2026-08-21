import express from 'express';
import { getOffers, createOffer, validateOffer } from '../controllers/offerController.js';
import { authenticate } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', getOffers);
router.post('/validate', validateOffer);
router.post('/', authenticate, roleCheck('ADMIN'), createOffer);

export default router;
