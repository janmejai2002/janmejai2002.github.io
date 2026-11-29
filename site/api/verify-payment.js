import { createHmac, timingSafeEqual } from 'node:crypto';
import { readJson, requirePost, setCors } from './_lib/http.js';

export default async function handler(req, res) {
  if (setCors(req, res) || !requirePost(req, res)) return;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return res.status(500).json({ error: 'Payment service is not configured' });

  try {
    const body = await readJson(req);
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body;
    if ([orderId, paymentId, signature].some((value) => typeof value !== 'string' || value.length === 0)) {
      return res.status(400).json({ error: 'Missing payment verification fields' });
    }
    if (orderId.length > 100 || paymentId.length > 100 || !/^[a-f0-9]{64}$/i.test(signature)) {
      return res.status(400).json({ error: 'Invalid payment verification fields' });
    }

    const expected = createHmac('sha256', secret).update(orderId + '|' + paymentId).digest();
    const supplied = Buffer.from(signature, 'hex');
    if (supplied.length !== expected.length || !timingSafeEqual(expected, supplied)) {
      return res.status(400).json({ verified: false, error: 'Payment signature verification failed' });
    }
    return res.status(200).json({ verified: true, order_id: orderId, payment_id: paymentId });
  } catch (error) {
    console.error('Payment verification request failed:', error.message);
    return res.status(400).json({ error: 'Invalid verification request' });
  }
}
