# Google Cloud & Search Console Entitlements Audit

**Audited:** 2026-12-03 (signed in as `janmejai2002@gmail.com`)

## 1. Active Production Project

- **`wAIbi-sabi pipeline` (`gen-lang-client-0393518573`, #`506641109061`)**
  - **Billing:** Linked to `acc1card` (`013D25-216F24-653DF7`).
  - **Enabled APIs (3):** Gemini API (`generativelanguage.googleapis.com`), Google Search Console API (`searchconsole.googleapis.com`), Telemetry API (`telemetry.googleapis.com`).
  - **Service Account:** `waibi-publisher@gen-lang-client-0393518573.iam.gserviceaccount.com` (`wAIbi publisher (Search Console telemetry)`, Key `00552442b467b8d8b34f3f0930443c952714bd53`, created Nov 30, 2026).

## 2. Dormant / Legacy Projects (Billing Disabled, Zero Recent Traffic)

- **`Generative Language Client` (`gen-lang-client-0203288627`, #`905950435247`):** Billing disabled; Gemini API only; no service accounts. Safe to delete/ignore.
- **`myprojkeys` (#`956858615822`):** Billing disabled; 23 APIs enabled (Vertex AI / BigQuery / Cloud SQL / Storage / Dataplex); `vertex-express@myprojkeys.iam.gserviceaccount.com` (no keys).
- **`iomt-healthband` (#`985969466856`):** Billing disabled; 35 APIs enabled (Firebase / App Engine / BigQuery); default App Engine & Firebase Admin SDK service accounts (no keys).

## 3. Google Search Console (`search.google.com`)

- `sc-domain:janmejai.in`: `waibi-publisher@gen-lang-client-0393518573.iam.gserviceaccount.com` has **Full** permission.
- `https://janmejai2002.github.io/`: `waibi-publisher@gen-lang-client-0393518573.iam.gserviceaccount.com` is **already configured with Full** permission.
