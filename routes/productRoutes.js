import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleAvailability,
} from '../controllers/productController.js';
import { authenticate } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', authenticate, roleCheck('ADMIN'), createProduct);
router.put('/:id', authenticate, roleCheck('ADMIN'), updateProduct);
router.delete('/:id', authenticate, roleCheck('ADMIN'), deleteProduct);
router.patch('/:id/toggle-availability', authenticate, roleCheck('ADMIN'), toggleAvailability);

export default router;
