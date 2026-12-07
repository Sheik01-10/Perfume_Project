import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateOrderInput } from '../middleware/validateMiddleware.js';

const router = express.Router();

// All order operations require a logged-in user
router.use(protect);

router.post('/', validateOrderInput, createOrder);
router.get('/myorders', getMyOrders);
router.get('/:id', getOrderById);

export default router;
