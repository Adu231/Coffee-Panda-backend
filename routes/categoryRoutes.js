import express from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { authenticate } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', getCategories);
router.post('/', authenticate, roleCheck('ADMIN'), createCategory);
router.put('/:id', authenticate, roleCheck('ADMIN'), updateCategory);
router.delete('/:id', authenticate, roleCheck('ADMIN'), deleteCategory);

export default router;
