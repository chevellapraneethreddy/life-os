import express from 'express';
import { createOrder, verifyPayment } from '../controllers/paymentController.js';

const router = express.Router();

// Order creation
router.post('/create-order', createOrder);

// Signature verification
router.post('/verify-payment', verifyPayment);

export default router;
