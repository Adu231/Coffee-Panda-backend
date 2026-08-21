import express from 'express';
import { register, login, getProfile, createStaff } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authenticate, getProfile);
router.post('/staff', authenticate, roleCheck('ADMIN'), createStaff);

export default router;
