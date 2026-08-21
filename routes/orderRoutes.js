import express from 'express';
import {
  createOrder,
  getCustomerOrders,
  getKitchenOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { authenticate } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';

const router = express.Router();

// Customer routes
router.post('/', authenticate, roleCheck('CUSTOMER'), createOrder);
router.get('/my-orders', authenticate, roleCheck('CUSTOMER'), getCustomerOrders);

// Kitchen Staff routes
router.get('/kitchen', authenticate, roleCheck('KITCHEN_STAFF', 'ADMIN'), getKitchenOrders);

// Admin routes
router.get('/all', authenticate, roleCheck('ADMIN'), getAllOrders);

// Shared authenticated order view
router.get('/:id', authenticate, getOrderById);

// Kitchen & Admin status update route
router.patch('/:id/status', authenticate, roleCheck('KITCHEN_STAFF', 'ADMIN'), updateOrderStatus);

export default router;
