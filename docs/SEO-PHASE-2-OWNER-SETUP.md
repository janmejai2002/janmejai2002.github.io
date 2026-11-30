# SEO Phase 2 & 3 — Owner Account & Credential Setup

This runbook covers the manual account and credential steps required to move `https://janmejai.in` from passive sitemap polling to automated search telemetry, AI-citation tracking, and crawler visibility. Completing Parts A, B, and D unlocks weekly Google Search Console and Bing Webmaster telemetry in GitHub Actions using non-expiring credentials; optional Part C adds Cloudflare edge caching and AI Crawl Control telemetry in front of GitHub Pages.

## Summary Checklist

| Step | Account | Time Estimate | What It Unlocks |
|---|---|---|---|
| Part A: GSC Service Account | Google Cloud + Search Console | ~10 min | Unattended Search Analytics & URL Inspection API access |
| Part B: Bing Webmaster API Key | Bing Webmaster Tools | ~5 min | Programmatic Bing search stats & Copilot/ChatGPT grounding counts |
| Part C: Cloudflare Free (Optional) | Cloudflare + Domain Registrar | ~15 min | `AI Crawl Control` bot counts, edge caching, Full (strict) SSL |
| Part D: GitHub Actions Secrets | GitHub (`janmejai2002.github.io`) | ~5 min | Unattended CI access to `GSC_SA_JSON` and `BING_WEBMASTER_API_KEY` |
| Part E & F: Handoff & Verification | Local terminal + consoles | ~5 min | Verified access ready for the agent to wire Phase 2/3 workflows |

---

## Part A — Google Search Console Service Account

Google Cloud creates the service account identity, and Google Search Console grants it property access. Do **not** assign any Cloud IAM roles in Google Cloud Console.

- [ ] 1. Open `Google Cloud Console` and create or select a project.
- [ ] 2. Enable the **Google Search Console API** in that project (verify exact API-enablement menu path in the vendor console).
- [ ] 3. Navigate to `Google Cloud Console > IAM & Admin > Service Accounts > Create service account`.
- [ ] 4. Enter a descriptive service account name only, skip all Cloud IAM role steps, and finish creation.
- [ ] 5. Open the new service account at `Google Cloud Console > IAM & Admin > Service Accounts > <service-account> > Keys > Add key > Create new key > JSON`, and download the JSON key file. Keep this file outside the Git repository.
- [ ] 6. Copy the `client_email` value from the JSON file (format: `name@project-id.iam.gserviceaccount.com`).
- [ ] 7. Open `Google Search Console > Property (sc-domain:janmejai.in) > Settings > Users and permissions > Add user` (you must already be a Property Owner).
- [ ] 8. Paste `client_email` and choose the permission level:
  - **Restricted (least privilege, recommended):** Sufficient to read Performance data and run URL Inspection.
  - **Full:** Required only if automation will also submit or manage sitemaps.
- [ ] 9. Keep the existing DNS TXT verification record for `sc-domain:janmejai.in` intact.

**Common failure modes if the service account cannot see the property:**
- The access was added to a URL-prefix property instead of the domain property `sc-domain:janmejai.in`.
- The Google Search Console API is not enabled on the project that owns the service account.
- The user invite was just added (wait a minute for propagation).

**Google Search Console API Quotas:**

| Endpoint | Limit | Notes |
|---|---|---|
| Search Analytics | 25,000 rows per request | `rowLimit` defaults to 1,000; paginate with `startRow` |
| Search Analytics | 50,000 rows per day per search type | Daily ceiling across requests |
| Search Analytics | 1,200 queries per minute per site | Per-minute rate cap |
| URL Inspection | 2,000 per day; 600 per minute per site | Strict daily inspection cap |

The downloaded JSON key does not expire and requires no human re-login. Never commit it to Git.

**Done when:** `client_email` appears under `Google Search Console > Settings > Users and permissions` with `Restricted` (or `Full`) access, and you hold the downloaded JSON key locally.

---

## Part B — Bing Webmaster API Key

Bing's index feeds Microsoft Copilot and grounds several ChatGPT search results, making this key critical for GEO citation telemetry.

- [ ] 1. Sign in at `https://www.bing.com/webmasters` using a Microsoft, Google, or Facebook account.
- [ ] 2. Add and verify `https://janmejai.in` (or use the Google Search Console import path available in the console; verify exact import label in the vendor console).
- [ ] 3. Navigate to `Bing Webmaster Tools > Settings (gear icon, top right) > API Access`.
- [ ] 4. Accept the API terms if prompted (first-time setup only).
- [ ] 5. Select `API Key > Generate API Key` and copy the generated key. Note that only **one** API key can be generated per user.

**Done when:** One API key is visible under `Bing Webmaster Tools > Settings > API Access` and `https://janmejai.in` is verified in the property list.

---

## Part C — Cloudflare Free (Optional)

Putting Cloudflare in front of `janmejai.in` changes DNS only, not the Git repository; GitHub Pages continues publishing to the same domain.

- [ ] 1. Create a free Cloudflare account and run `Cloudflare > Add site` for `janmejai.in`.
- [ ] 2. Review imported DNS records before changing nameservers. Ensure these records survive intact:
  - The GitHub Pages custom-domain verification TXT record.
  - The Google Search Console `sc-domain:janmejai.in` DNS TXT verification record.
  - All MX, SPF, DKIM, and DMARC mail records (do not modify mail records).
- [ ] 3. Ensure web traffic records for `janmejai.in` are proxied (orange cloud) in Cloudflare (verify exact DNS tab path in the vendor console).
- [ ] 4. Update your domain registrar's nameservers to the Cloudflare nameservers provided during setup.
- [ ] 5. Set SSL/TLS encryption mode to `Full (strict)` in Cloudflare (verify exact SSL/TLS submenu in the vendor console), and keep `Enforce HTTPS` enabled in GitHub Pages settings.
- [ ] 6. Open `Cloudflare > AI Crawl Control` (`Overview`, `Crawlers`, and `Metrics` tabs) and configure crawler rules.

> [!WARNING]
> **AI Bot Class Defaults Must Match `site/public/robots.txt`**
> Cloudflare has moved toward blocking AI "Training" and "Agent" traffic by default. This site deliberately allows search/retrieval agents (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`, `Bingbot`) and blocks training-only crawlers (`GPTBot`, `ClaudeBot`, `CCBot`, `Applebot-Extended`, `Bytespider`). After enabling Cloudflare, set **Search** and **Agent** classes to **Allow** and **Training** to **Disallow** (block individual crawlers via `Cloudflare > AI Crawl Control > Crawlers > Action > Block`). On the free plan, crawlers are detected by user-agent string only and `Metrics` shows only the last 24 hours.

**Done when:** Cloudflare shows `janmejai.in` active with `Full (strict)` SSL, proxied orange-cloud DNS, intact TXT/MX records, and AI Crawl Control set to allow Search/Agent classes and disallow Training.

**Rollback:** Revert the nameservers at your domain registrar back to your previous DNS provider's nameservers.

---

## Part D — GitHub Actions Secrets

Existing repository secrets already include `NOTION_TOKEN` and `NOTIFY_TOPIC`. Do not overwrite or delete them.

| Secret Name | What It Contains | How It Is Produced |
|---|---|---|
| `GSC_SA_JSON` | Entire Google service-account JSON key on one line | Downloaded in Part A (`Google Cloud Console > IAM & Admin > Service Accounts > Keys`) |
| `BING_WEBMASTER_API_KEY` | Single-user Bing Webmaster API key | Generated in Part B (`Bing Webmaster Tools > Settings > API Access`) |
| `GEMINI_API_KEY` | Google AI Studio API key (for later Phase 3 GEO probe) | Created in Google AI Studio (verify exact key path in the vendor console) |

Add secrets via the GitHub UI or the `gh` CLI:

- **GitHub UI path:** `GitHub > Repository > Settings > Secrets and variables > Actions > New repository secret`.
- **GitHub CLI (`gh`):**
  ```powershell
  # Set GSC_SA_JSON as compact single-line JSON from your downloaded key file
  gh secret set GSC_SA_JSON --body (Get-Content -Raw path\to\sa-key.json | ConvertFrom-Json | ConvertTo-Json -Compress)
  # Or pass a pre-flattened one-line JSON file directly:
  gh secret set GSC_SA_JSON --body-file path\to\sa-key-oneline.json

  # Set Bing Webmaster API key
  gh secret set BING_WEBMASTER_API_KEY --body "YOUR_BING_API_KEY"

  # Optional / Phase 3: Set Gemini API key for weekly Search-grounded GEO probe
  gh secret set GEMINI_API_KEY --body "YOUR_GEMINI_API_KEY"
  ```
- [ ] Confirm secret names (values are never readable back):
  ```powershell
  gh secret list
  ```

**Done when:** `gh secret list` shows `GSC_SA_JSON` and `BING_WEBMASTER_API_KEY` alongside `NOTION_TOKEN` and `NOTIFY_TOPIC`.

---

## Part E — What to Send Back to the Agent

Never paste secret values, JSON key contents, or API keys into chat. Reply only with:

- [ ] Confirmation of which GitHub Actions secrets are set (`GSC_SA_JSON`, `BING_WEBMASTER_API_KEY`, and optionally `GEMINI_API_KEY`).
- [ ] The property/account identifiers to analyse (`https://janmejai.in`, `sc-domain:janmejai.in`, and whether a legacy `janmejai2002.github.io` property should also be queried).
- [ ] Whether Cloudflare is actively proxying `janmejai.in` (`yes` or `no`).

---

## Part F — Verification

- [ ] **Google Search Console:** Confirm in `Google Search Console > Settings > Users and permissions` that the service account `client_email` is listed as `Restricted` (or `Full`). Once `GSC_SA_JSON` is set, the agent will run `site/scripts/search-telemetry.mjs` to query Search Analytics and URL Inspection.
- [ ] **Bing Webmaster API:** Run the documented API-key call shown in `Bing Webmaster Tools > Settings > API Access` (for example `GetUrlSubmissionQuota` with `siteUrl=https://janmejai.in` and `apikey=<YOUR_KEY>`; verify the exact endpoint URL in the vendor console) and confirm an HTTP 200 JSON response.
- [ ] **Cloudflare (if enabled):** Run `curl -I https://janmejai.in/` and confirm `server: cloudflare` appears in the response headers. Allow time for `AI Crawl Control > Metrics` to populate (free plan displays the trailing 24 hours).
- [ ] **GitHub Actions Secrets:** Run `gh secret list` and verify the new secret names appear.

---

## What Changes on the Site Once These Are Live

1. **Weekly search telemetry job:** Phase 2 adds `site/scripts/search-telemetry.mjs` on a weekly GitHub Actions schedule using `GSC_SA_JSON` and `BING_WEBMASTER_API_KEY` to log impressions, clicks, index coverage, and Bing AI citations.
2. **Weekly GEO probe (when `GEMINI_API_KEY` is added):** Phase 3 adds a weekly GitHub Action calling Gemini with `google_search` grounding across `docs/geo-benchmark-prompts.csv`, appending citation results to `docs/geo-citations.csv`.
3. **Bot visibility (if Cloudflare is enabled):** `AI Crawl Control` exposes retrieval-bot crawl counts (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`) alongside edge caching without altering the Astro build or `robots.txt`.

---

## Security and Rollback

- **No secrets in Git:** Never commit the downloaded Google JSON key or API keys. Delete or move the local `.json` key file outside the repo after `gh secret set`.
- **One-click GSC revocation:** Remove the service account email in `Google Search Console > Settings > Users and permissions`, or delete/disable the key or service account in `Google Cloud Console > IAM & Admin > Service Accounts`.
- **Cloudflare rollback:** Revert your registrar nameservers to the previous DNS provider; the GitHub repository and GitHub Pages build pipeline remain unaffected.
- **Bing key rotation:** Because only one API key exists per user, open `Bing Webmaster Tools > Settings > API Access` to revoke/regenerate the key (verify exact rotation button label in the vendor console), then update `BING_WEBMASTER_API_KEY` via `gh secret set BING_WEBMASTER_API_KEY`.
