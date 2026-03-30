import Razorpay from 'razorpay';
import crypto from 'crypto';
import Payment from '../models/Payment.js';
import dotenv from 'dotenv';
dotenv.config();

// Load keys from environment
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'RAZORPAY_KEY_ID',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'RAZORPAY_KEY_SECRET',
});

// 1. Create Order
export const createOrder = async (req, res) => {
    try {
        const { planName, amount, currency = 'INR' } = req.body;

        if (!planName || !amount) {
            return res.status(400).json({ error: 'Missing planName or amount' });
        }

        const options = {
            amount: amount * 100, // Razorpay works in paise
            currency,
            receipt: `receipt_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);

        // Store order in MongoDB
        await Payment.create({
            planName,
            amount,
            currency,
            orderId: order.id,
            status: 'created',
        });

        console.log(`[Razorpay] Order Initialized: ${order.id} for ${planName}`);
        
        res.status(200).json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            key_id: process.env.RAZORPAY_KEY_ID // Send public key to frontend
        });
    } catch (err) {
        console.error(`[Razorpay] Order Creation Failed: ${err.message}`);
        res.status(500).json({ error: `System Order Error: ${err.message}` });
    }
};

// 2. Verify Payment
export const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planName } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
             return res.status(400).json({ error: 'Missing verification data' });
        }

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'RAZORPAY_KEY_SECRET')
            .update(body.toString())
            .digest('hex');

        if (expectedSignature === razorpay_signature) {
            // Payment is valid
            const payment = await Payment.findOneAndUpdate(
                { orderId: razorpay_order_id },
                { 
                    paymentId: razorpay_payment_id,
                    signature: razorpay_signature,
                    status: 'captured',
                    updatedAt: new Date()
                },
                { new: true }
            );

            console.log(`[Razorpay] Verification Successful: ${razorpay_payment_id}`);
            res.status(200).json({ success: true, message: 'Payment verified and captured.', plan: planName });
        } else {
            console.error(`[Razorpay] Verification Failure: Invalid Signature`);
            res.status(400).json({ success: false, error: 'Signature mismatch. Payment compromised.' });
        }
    } catch (err) {
        console.error(`[Razorpay] System Verification Error: ${err.message}`);
        res.status(500).json({ error: `System Verification Fault: ${err.message}` });
    }
};
