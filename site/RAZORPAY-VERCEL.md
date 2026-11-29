# Razorpay + Vercel serverless checkout

This repository is an Astro static site hosted on GitHub Pages. The payment API in `api/` must be deployed separately to Vercel; GitHub Pages cannot run these functions.

## Vercel project

1. Create a Vercel project from this repository.
2. Set **Root Directory** to `site` and include files outside the root directory if Vercel asks.
3. Deploy the branch `feature/razorpay-vercel-checkout` for preview only. Do not connect production domain or promote this deployment yet.
4. Set the following Environment Variables for Preview (and later Production only after approval):

| Variable | Example / purpose |
|---|---|
| `RAZORPAY_KEY_ID` | Test key ID from Razorpay; never a secret |
| `RAZORPAY_KEY_SECRET` | Newly rotated test secret; server-side only |
| `APP_ORIGIN` | `https://janmejai.in` |
| `RAZORPAY_PRODUCT_CATALOG` | JSON map of product IDs to server-controlled amounts in paise |

Example catalog (replace with actual approved products/prices):

```json
{
  "sample-product": {
    "name": "Sample digital product",
    "description": "Test checkout only",
    "amount": 100,
    "currency": "INR"
  }
}
```

Do not configure a real product or price until its terms, fulfilment and refund policy are ready. The API rejects unknown product IDs and amounts below 100 paise. Browser requests never set the amount.

5. Deploy a Preview and test with Razorpay test credentials and test payment methods. Only then consider mapping a dedicated API subdomain (for example, `api.janmejai.in`) to Vercel. DNS changes require separate owner approval.

## API

- `POST /api/create-order` — accepts `{ "product_id": "..." }`, looks up the server-side catalog, and creates a Razorpay order.
- `POST /api/verify-payment` — accepts the three Razorpay checkout fields and validates the HMAC-SHA256 signature with a timing-safe comparison.

The API returns a cryptographically verified payment result, but this initial implementation does **not** persist orders, grant entitlements, or provide durable payment state. Do not treat a browser callback as fulfilment authority. Before selling real products, add a Razorpay webhook with signature verification and idempotent persistence (or another trusted order store), then reconcile payment status server-to-server.

## Add a checkout button to a product page

Import the reusable component into an Astro page:

```astro
---
import RazorpayCheckout from '../components/RazorpayCheckout.astro';
---
<RazorpayCheckout productId="sample-product" apiBase="https://YOUR-VERCEL-PREVIEW-DOMAIN" />
```

The Vercel API origin must be exact and configured in `APP_ORIGIN`. The component loads Razorpay Standard Checkout, creates the order, opens the modal, handles dismiss/failure, and calls the verification endpoint. The browser receives only the public Key ID and never the Key Secret.

## Manual verification checklist

- [ ] Rotate the previously exposed test secret; never reuse it.
- [ ] Configure Vercel Preview environment variables; never commit `.env`.
- [ ] Deploy Preview and confirm `POST /api/create-order` rejects missing/unknown product IDs and creates a test order for a catalog product.
- [ ] Confirm the Checkout modal opens and dismiss/failure states display correctly.
- [ ] Confirm valid signature returns `verified: true`; altered signature returns HTTP 400.
- [ ] Confirm the deployed site can reach the API with the exact origin/CORS configuration.
- [ ] Add webhook + persistence before granting access or delivering paid goods.
- [ ] Keep live credentials and Production environment disabled until separately approved.
