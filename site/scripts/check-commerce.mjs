/**
 * Guards the product catalogue against implying that enquiry links are live checkout.
 * Run by the production build and directly with: npm run test:commerce
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ADVISORY_PACKAGES,
  PRODUCTS,
  PRODUCTS_FAQS,
  getAdvisoryPackageHref,
  getProductInquiryUrl,
} from '../src/data/products.ts';

const here = dirname(fileURLToPath(import.meta.url));
const productPage = readFileSync(join(here, '../src/pages/products/index.astro'), 'utf8');
const faqText = PRODUCTS_FAQS.map(({ question, answer }) => `${question}\n${answer}`).join('\n');
const enquiryLanguage = /enquir|ask about|discuss/i;
const prohibitedPurchaseLanguage = /\b(?:buy|purchase|order|checkout|pay now|book now)\b/i;

assert.match(faqText, /does not currently process online payments/i,
  'product FAQ must disclose that online payment is not enabled');
assert.match(faqText, /indicative INR and USD reference prices/i,
  'product FAQ must describe displayed currency prices as indicative');
assert.doesNotMatch(faqText, /buyers check out in INR|pay in USD through Merchant-of-Record/i,
  'product FAQ must not claim payment rails are live');
assert.doesNotMatch(JSON.stringify(PRODUCTS), /GST-compliant invoice|GST-compliant institutional invoice/i,
  'catalogue must not promise GST-compliant invoicing without a confirmed supplier and tax process');
assert.match(faqText, /No bundled INFERENCE cohort licence/i,
  'product FAQ must not promise an INFERENCE bundle before rights clearance');

for (const product of PRODUCTS) {
  for (const currency of ['INR', 'USD']) {
    const url = getProductInquiryUrl(product.id, currency);
    assert.match(url, /^mailto:/i,
      `${product.id} ${currency} action should remain an email enquiry until an approved payment integration exists`);
    const label = currency === 'INR' ? product.ctaLabelInr : product.ctaLabelUsd;
    assert.match(label, enquiryLanguage,
      `${product.id} ${currency} CTA must clearly describe an enquiry`);
    assert.doesNotMatch(label, prohibitedPurchaseLanguage,
      `${product.id} ${currency} CTA must not imply checkout or a completed purchase`);
  }
}

for (const item of ADVISORY_PACKAGES) {
  assert.match(item.ctaLabel, /enquir/i,
    `${item.id} advisory CTA must clearly describe an enquiry`);
  assert.match(getAdvisoryPackageHref(item.id, 'INR'), /^mailto:/i,
    `${item.id} advisory action should remain a scope enquiry`);
}

assert.match(productPage, /Enquiry catalogue · Indicative INR &amp; USD pricing/,
  'catalogue heading must distinguish indicative pricing from checkout');
assert.match(productPage, /online payment is not currently enabled/i,
  'catalogue must visibly disclose that online payment is disabled');
assert.match(productPage, /data-cta-action="inquiry"/,
  'analytics must classify the primary CTA as an enquiry');
assert.doesNotMatch(productPage, /@type': 'Offer'|availability: 'https:\/\/schema\.org\/InStock'/,
  'enquiry-only catalogue must not emit purchasable / InStock structured offers');
assert.doesNotMatch(productPage, /Razorpay INR · Global USD MoR/,
  'catalogue must not claim configured payment rails');

console.log('check-commerce: enquiry wording, pricing disclosure, rights-gated bundle copy and structured data passed');
