import { randomUUID } from 'node:crypto';
import { readJson, requirePost, setCors } from './_lib/http.js';

function getProduct(productId) {
  let catalog;
  try {
    catalog = JSON.parse(process.env.RAZORPAY_PRODUCT_CATALOG || '{}');
  } catch {
    throw new Error('RAZORPAY_PRODUCT_CATALOG must be valid JSON');
  }
  const product = catalog[productId];
  if (!product || !Number.isSafeInteger(product.amount) || product.amount < 100) return null;
  return product;
}

export default async function handler(req, res) {
  if (setCors(req, res) || !requirePost(req, res)) return;
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return res.status(500).json({ error: 'Payment service is not configured' });

  try {
    const { product_id: productId } = await readJson(req);
    if (typeof productId !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(productId)) {
      return res.status(400).json({ error: 'A valid product_id is required' });
    }
    const product = getProduct(productId);
    if (!product) return res.status(400).json({ error: 'Unknown product or invalid server-side price' });

    const auth = Buffer.from(keyId + ':' + keySecret).toString('base64');
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { Authorization: 'Basic ' + auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: product.amount,
        currency: product.currency || 'INR',
        receipt: 'web_' + randomUUID().replaceAll('-', '').slice(0, 24),
        notes: { product_id: productId },
      }),
    });
    if (response.status === 401 || response.status === 403) {
      return res.status(401).json({ error: 'Razorpay rejected the configured API credentials' });
    }
    if (!response.ok) {
      const detail = await response.text();
      console.error('Razorpay order creation failed:', response.status, detail.slice(0, 500));
      return res.status(502).json({ error: 'Unable to create payment order' });
    }
    const order = await response.json();
    return res.status(200).json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: keyId,
      name: product.name || 'Janmejai',
      description: product.description || 'Purchase',
    });
  } catch (error) {
    console.error('Create-order request failed:', error.message);
    return res.status(400).json({ error: 'Invalid order request' });
  }
}
