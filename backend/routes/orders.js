import express from 'express';
import { getOrders, addOrder } from '../controllers/orders.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/').get(protect, getOrders).post(protect, addOrder);

export default router;
