import express from 'express';
import { getSettings, updateSettings } from '../controllers/settingController.js';
import { authenticate } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', getSettings);
router.put('/', authenticate, roleCheck('ADMIN'), updateSettings);

export default router;
