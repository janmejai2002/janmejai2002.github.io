# SEO Phase 2 & 3 — Owner Account & Credential Setup

This runbook covers the manual account and credential steps required to move `https://janmejai.in` from passive sitemap polling to automated search telemetry, AI-citation tracking, and crawler visibility. Completing Parts A, B, and D unlocks weekly Google Search Console and Bing Webmaster telemetry in GitHub Actions using non-expiring credentials; optional Part C adds Cloudflare edge caching and AI Crawl Control telemetry in front of GitHub Pages.

## Summary Checklist

| Step | Account | Time Estimate | What It Unlocks |
|---|---|---|---|
| Part 0: Google Cloud project housekeeping | Google Cloud | ~20 min | Frees or avoids using a project slot before Part A |
| Part A: GSC Service Account | Google Cloud + Search Console | ~10 min | Unattended Search Analytics & URL Inspection API access |
| Part B: Bing Webmaster API Key | Bing Webmaster Tools | ~5 min | Programmatic Bing search stats & Copilot/ChatGPT grounding counts |
| Part C: Cloudflare Free (Optional) | Cloudflare + Domain Registrar | ~15 min | `AI Crawl Control` bot counts, edge caching, Full (strict) SSL |
| Part D: GitHub Actions Secrets | GitHub (`janmejai2002.github.io`) | ~5 min | Unattended CI access to `GSC_SA_JSON` and `BING_WEBMASTER_API_KEY` |
| Part E & F: Handoff & Verification | Local terminal + consoles | ~5 min | Verified access ready for the agent to wire Phase 2/3 workflows |

### Direct Links

| Page | Link |
|---|---|
| Google Search Console — Property home | [search.google.com/search-console](https://search.google.com/search-console) (requires signed-in Google session) |
| Google Search Console — Users and permissions (`sc-domain:janmejai.in`) | [Settings → Users and permissions](https://search.google.com/search-console/users?resource_id=sc-domain%3Ajanmejai.in) (requires signed-in Google session) |
| Google Cloud — Create a project | [console.cloud.google.com/projectcreate](https://console.cloud.google.com/projectcreate) (requires signed-in Google session) |
| Google Cloud — Enable Search Console API (one-click) | [Enable API flow](https://console.cloud.google.com/apis/enableflow?apiid=searchconsole.googleapis.com) (requires signed-in Google session) |
| Google Cloud — Search Console API library | [API library page](https://console.cloud.google.com/apis/library/searchconsole.googleapis.com) (requires signed-in Google session) |
| Google Cloud — Service accounts | [IAM & Admin → Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts) (requires signed-in Google session) |
| Google Cloud — IAM & Admin Settings | [IAM & Admin → Settings](https://console.cloud.google.com/iam-admin/settings) (requires signed-in Google session) |
| Google Cloud — Manage resources | [IAM & Admin → Manage resources](https://console.cloud.google.com/iam-admin/projects) (requires signed-in Google session) |
| Google Cloud — Secret Manager | [Security → Secret Manager](https://console.cloud.google.com/security/secret-manager) (requires signed-in Google session) |
| Google Cloud — Cloud Shell | [console.cloud.google.com/cloudshell](https://console.cloud.google.com/cloudshell) (requires signed-in Google session) |
| Google Cloud — Project quota support | [Project quota support](https://support.google.com/cloud/answer/6330231) (requires signed-in Google session) |
| Bing Webmaster Tools — Console | [bing.com/webmasters](https://www.bing.com/webmasters) (requires signed-in Microsoft/Google/Facebook session) |
| Bing Webmaster Tools — API Access | [Settings → API Access](https://www.bing.com/webmasters/apiapplication) (requires signed-in Bing session) |
| Cloudflare — Add site | [Add site](https://dash.cloudflare.com/?to=/:account/add-site) (requires signed-in Cloudflare dashboard) |
| Cloudflare — AI Crawl Control | [AI Crawl Control](https://dash.cloudflare.com/?to=/:account/:zone/ai) (requires signed-in Cloudflare dashboard) |
| GitHub — Repository Actions secrets | [Settings → Secrets and variables → Actions](https://github.com/janmejai2002/janmejai2002.github.io/settings/secrets/actions) (requires signed-in GitHub session; 404s otherwise) |
| GitHub — Repository Pages settings | [Settings → Pages](https://github.com/janmejai2002/janmejai2002.github.io/settings/pages) (requires signed-in GitHub session; 404s otherwise) |
| Google AI Studio — API keys | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) (requires signed-in Google session) |

---

## Part 0 — If you are at the Google Cloud project limit

> [!WARNING]
> **Shutting down a project does NOT free a slot today.**
> A project continues to count toward your project quota until it is **permanently deleted**, which happens **30 days** after you shut it down. If your goal is to run Part A now, the fastest route is **not** deletion: use an existing project. Part A needs only one project with the Search Console API enabled — creating a new project is optional, not required. Deletion is the right move only for projects you genuinely no longer need, and it pays off in 30 days.

**Three ways out, in order of speed:**
1. **Reuse an existing project (fastest):** Open the [New Project page](https://console.cloud.google.com/projectcreate) to see how many projects you have remaining, or select an existing project directly in Part A and enable the Search Console API there.
2. **Request a quota increase:** Request a higher project limit through Cloud support via [Google Cloud project quota support](https://support.google.com/cloud/answer/6330231) (see [Resource Manager limits](https://docs.cloud.google.com/resource-manager/docs/limits) and [IAM & Admin Quotas](https://console.cloud.google.com/iam-admin/quotas)).
3. **Shut down truly unused projects and wait out the 30 days:** Audit what is inside each candidate first (see [Deleting and restoring projects](https://docs.cloud.google.com/resource-manager/docs/delete-restore-projects)).

**Pre-deletion audit (export before shutting anything down):**
- [ ] **Enabled APIs:** `gcloud services list --enabled --project PROJECT_ID` — records active services so you know what relies on the project.
- [ ] **Service accounts:** `gcloud iam service-accounts list --project PROJECT_ID` (download any key still needed with `gcloud iam service-accounts keys create key.json --iam-account SA_EMAIL`) — prevents losing automation credentials.
- [ ] **API keys:** `gcloud services api-keys list --project PROJECT_ID` — identifies API keys that will stop working after shutdown.
- [ ] **Secret Manager values:** `gcloud secrets list --project PROJECT_ID` then `gcloud secrets versions access latest --secret SECRET_NAME --project PROJECT_ID` (or check [Secret Manager](https://console.cloud.google.com/security/secret-manager)) — exports secret payloads, which cannot be recovered after permanent deletion.
- [ ] **Cloud Storage buckets:** `gcloud storage cp --recursive gs://BUCKET ./backup/BUCKET` (or inspect [Cloud Storage](https://console.cloud.google.com/storage/browser)) — backs up bucket data before early purge.
- [ ] **Billing and live OAuth clients:** Review [Billing](https://console.cloud.google.com/billing) for active charges and confirm no live app depends on an **OAuth** client in the project. OAuth client IDs and secrets live only inside the project and **cannot be exported** (moving one requires creating a new OAuth client and updating the app).

**Shut down or restore within 30 days:**
- [ ] **Shut down an unused project:** In Console via [IAM & Admin > Settings](https://console.cloud.google.com/iam-admin/settings) (`select project > Shut down > type the project ID > Shut down anyway`) or [Manage resources](https://console.cloud.google.com/iam-admin/projects) (`select project > Delete > type the project ID > Shut down`), or in [Cloud Shell](https://console.cloud.google.com/cloudshell) via [`gcloud projects delete`](https://docs.cloud.google.com/sdk/gcloud/reference/projects/delete) (`gcloud projects delete PROJECT_ID`). Track status with `gcloud projects describe PROJECT_ID` (`lifecycleState: DELETE_REQUESTED`).
- [ ] **Restore within 30 days (if needed):** In Console via [Manage resources](https://console.cloud.google.com/iam-admin/projects) (`Project picker > select the organization > "Resources pending deletion" > Restore`), or via [`gcloud projects undelete`](https://docs.cloud.google.com/sdk/gcloud/reference/projects/undelete) (`gcloud projects undelete PROJECT_ID`).

**Shutdown and restore caveats:**
- **Billing:** Billing is disconnected on shutdown and is **not** automatically re-linked after a restore.
- **Cloud Storage:** Buckets may be purged sooner than 30 days (7 days with soft delete, or immediately if soft delete is off); do not rely on the recovery window for bucket data.
- **OAuth & service recovery:** After a restore, OAuth clients can take 1 to 3 days to work again, and other services up to 36 hours.
- **Project ID permanence:** Once a project is permanently deleted, that project ID can never be used again.
- **Project liens:** Project liens can block deletion until removed.

**Done when:** You have either reused an existing project (or confirmed remaining quota on the [New Project page](https://console.cloud.google.com/projectcreate)), requested a quota increase, or audited and shut down unused projects.

---

## Part A — Google Search Console Service Account

Google Cloud creates the service account identity, and Google Search Console grants it property access. Do **not** assign any Cloud IAM roles in Google Cloud Console.

- [ ] 1. Open [Google Cloud Console](https://console.cloud.google.com/projectcreate) and create or select a project.
- [ ] 2. Enable the **[Google Search Console API](https://console.cloud.google.com/apis/enableflow?apiid=searchconsole.googleapis.com)** in that project (or open the [API library page](https://console.cloud.google.com/apis/library/searchconsole.googleapis.com); verify exact API-enablement menu path in the vendor console).
- [ ] 3. Navigate to [Google Cloud Console > IAM & Admin > Service Accounts > Create service account](https://console.cloud.google.com/iam-admin/serviceaccounts).
- [ ] 4. Enter a descriptive service account name only, skip all Cloud IAM role steps, and finish creation.
- [ ] 5. Open the new service account at [Google Cloud Console > IAM & Admin > Service Accounts > <service-account> > Keys > Add key > Create new key > JSON](https://console.cloud.google.com/iam-admin/serviceaccounts), and [download the JSON key file](https://cloud.google.com/iam/docs/keys-create-delete). Keep this file outside the Git repository.
- [ ] 6. Copy the `client_email` value from the JSON file (format: `name@project-id.iam.gserviceaccount.com`).
- [ ] 7. Open [Google Search Console > Property (sc-domain:janmejai.in) > Settings > Users and permissions > Add user](https://search.google.com/search-console/users?resource_id=sc-domain%3Ajanmejai.in) (you must already be a Property Owner).
- [ ] 8. Paste `client_email` and choose the [permission level](https://support.google.com/webmasters/answer/7687615):
  - **Restricted (least privilege, recommended):** Sufficient to read Performance data and run URL Inspection.
  - **Full:** Required only if automation will also submit or manage sitemaps.
- [ ] 9. Keep the existing DNS TXT verification record for `sc-domain:janmejai.in` intact.

**Common failure modes if the service account cannot see the property:**
- The access was added to a URL-prefix property instead of the domain property `sc-domain:janmejai.in` (check in [Google Search Console](https://search.google.com/search-console)).
- The [Google Search Console API](https://console.cloud.google.com/apis/library/searchconsole.googleapis.com) is not enabled on the project that owns the service account.
- The user invite was just added (wait a minute for propagation).

**[Google Search Console API Quotas](https://developers.google.com/webmaster-tools/limits):**

| Endpoint | Limit | Notes |
|---|---|---|
| [Search Analytics](https://developers.google.com/webmaster-tools/v1/searchanalytics/query) | 25,000 rows per request | `rowLimit` defaults to 1,000; paginate with `startRow` |
| Search Analytics | 50,000 rows per day per search type | Daily ceiling across requests |
| Search Analytics | 1,200 queries per minute per site | Per-minute rate cap |
| [URL Inspection](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect) | 2,000 per day; 600 per minute per site | Strict daily inspection cap |

The downloaded JSON key does not expire and requires no human re-login. Never commit it to Git.

**Done when:** `client_email` appears under [Google Search Console > Settings > Users and permissions](https://search.google.com/search-console/users?resource_id=sc-domain%3Ajanmejai.in) with `Restricted` (or `Full`) access, and you hold the downloaded JSON key locally.

---

## Part B — Bing Webmaster API Key

Bing's index feeds Microsoft Copilot and grounds several ChatGPT search results, making this key critical for GEO citation telemetry.

- [ ] 1. Sign in at [https://www.bing.com/webmasters](https://www.bing.com/webmasters) using a Microsoft, Google, or Facebook account.
- [ ] 2. Add and verify `https://janmejai.in` (or use the Google Search Console import path available in the console; verify exact import label in the vendor console).
- [ ] 3. Navigate to [Bing Webmaster Tools > Settings (gear icon, top right) > API Access](https://www.bing.com/webmasters/apiapplication) (see [Microsoft's API-key instructions](https://learn.microsoft.com/en-us/bingwebmaster/getting-access)).
- [ ] 4. Accept the API terms if prompted (first-time setup only).
- [ ] 5. Select [API Key > Generate API Key](https://www.bing.com/webmasters/apiapplication) and copy the generated key. Note that only **one** API key can be generated per user.

**Done when:** One API key is visible under [Bing Webmaster Tools > Settings > API Access](https://www.bing.com/webmasters/apiapplication) and `https://janmejai.in` is verified in the property list.

---

## Part C — Cloudflare Free (Optional)

Putting Cloudflare in front of `janmejai.in` changes DNS only, not the Git repository; GitHub Pages continues publishing to the same domain.

- [ ] 1. Create a free Cloudflare account and run [Cloudflare > Add site](https://dash.cloudflare.com/?to=/:account/add-site) (requires a signed-in dashboard; see [add-site documentation](https://developers.cloudflare.com/fundamentals/manage-domains/add-site/)) for `janmejai.in`.
- [ ] 2. Review imported DNS records before changing nameservers. Ensure these records survive intact:
  - The [GitHub Pages custom-domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) verification TXT record.
  - The Google Search Console `sc-domain:janmejai.in` DNS TXT verification record.
  - All MX, SPF, DKIM, and DMARC mail records (do not modify mail records).
- [ ] 3. Ensure web traffic records for `janmejai.in` are proxied (orange cloud) in Cloudflare (verify exact DNS tab path in the vendor console).
- [ ] 4. Update your [domain registrar's nameservers](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/) to the Cloudflare nameservers provided during setup.
- [ ] 5. Set SSL/TLS encryption mode to [Full (strict)](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/) in Cloudflare (verify exact SSL/TLS submenu in the vendor console), and keep `Enforce HTTPS` enabled in [GitHub Pages settings](https://github.com/janmejai2002/janmejai2002.github.io/settings/pages) (requires signed-in GitHub session).
- [ ] 6. Open [Cloudflare > AI Crawl Control](https://dash.cloudflare.com/?to=/:account/:zone/ai) (requires a signed-in dashboard; `Overview`, `Crawlers`, and `Metrics` tabs) and configure crawler rules (see [AI Crawl Control setup](https://developers.cloudflare.com/ai-crawl-control/get-started/)).

> [!WARNING]
> **AI Bot Class Defaults Must Match `site/public/robots.txt`**
> Cloudflare has moved toward blocking AI "Training" and "Agent" traffic by default. This site deliberately allows search/retrieval agents (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`, `Bingbot`) and blocks training-only crawlers (`GPTBot`, `ClaudeBot`, `CCBot`, `Applebot-Extended`, `Bytespider`). After enabling Cloudflare, set **Search** and **Agent** classes to **Allow** and **Training** to **Disallow** (block individual crawlers via [Cloudflare > AI Crawl Control > Crawlers > Action > Block](https://developers.cloudflare.com/ai-crawl-control/features/manage-ai-crawlers/)). On the free plan, crawlers are detected by user-agent string only and `Metrics` shows only the last 24 hours.

**Done when:** Cloudflare shows `janmejai.in` active with `Full (strict)` SSL, proxied orange-cloud DNS, intact TXT/MX records, and AI Crawl Control set to allow Search/Agent classes and disallow Training.

**Rollback:** Revert the nameservers at your domain registrar back to your previous DNS provider's nameservers.

---

## Part D — GitHub Actions Secrets

Existing repository secrets already include `NOTION_TOKEN` and `NOTIFY_TOPIC`. Do not overwrite or delete them.

| Secret Name | What It Contains | How It Is Produced |
|---|---|---|
| `GSC_SA_JSON` | Entire Google service-account JSON key on one line | Downloaded in Part A ([Google Cloud Console > IAM & Admin > Service Accounts > Keys](https://console.cloud.google.com/iam-admin/serviceaccounts)) |
| `BING_WEBMASTER_API_KEY` | Single-user Bing Webmaster API key | Generated in Part B ([Bing Webmaster Tools > Settings > API Access](https://www.bing.com/webmasters/apiapplication)) |
| `GEMINI_API_KEY` | Google AI Studio API key (for later Phase 3 GEO probe) | Created in [Google AI Studio](https://aistudio.google.com/apikey) (verify exact key path in the vendor console) |

> **Restrict the Gemini key to one API.** An *unrestricted* key returns `400 API_KEY_INVALID` from
> `generativelanguage.googleapis.com`, which reads like a broken key. Restricted to that service it
> works immediately:
> `gcloud services api-keys create --display-name="waibi-geo-probe" --api-target=service=generativelanguage.googleapis.com --project PROJECT_ID`

Add secrets via the GitHub UI or the `gh` CLI:

- **GitHub UI path:** [GitHub > Repository > Settings > Secrets and variables > Actions > New repository secret](https://github.com/janmejai2002/janmejai2002.github.io/settings/secrets/actions) (requires signed-in GitHub session; see [GitHub Actions secrets documentation](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions)).
- **GitHub CLI ([`gh`](https://cli.github.com/manual/gh_secret_set)):**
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

- [ ] **Google Search Console:** Confirm in [Google Search Console > Settings > Users and permissions](https://search.google.com/search-console/users?resource_id=sc-domain%3Ajanmejai.in) that the service account `client_email` is listed as `Restricted` (or `Full`). Once `GSC_SA_JSON` is set, the agent will run `site/scripts/search-telemetry.mjs` to query Search Analytics and URL Inspection.
- [ ] **Bing Webmaster API:** Run the documented API-key call shown in [Bing Webmaster Tools > Settings > API Access](https://www.bing.com/webmasters/apiapplication) (for example `GetUrlSubmissionQuota` with `siteUrl=https://janmejai.in` and `apikey=<YOUR_KEY>`; verify the exact endpoint URL in the vendor console; see [Microsoft's API-key instructions](https://learn.microsoft.com/en-us/bingwebmaster/getting-access)) and confirm an HTTP 200 JSON response.
- [ ] **Cloudflare (if enabled):** Run `curl -I https://janmejai.in/` and confirm `server: cloudflare` appears in the response headers. Allow time for [AI Crawl Control > Metrics](https://dash.cloudflare.com/?to=/:account/:zone/ai) to populate (free plan displays the trailing 24 hours).
- [ ] **GitHub Actions Secrets:** Run `gh secret list` and verify the new secret names appear.

---

## What Changes on the Site Once These Are Live

1. **Weekly search telemetry job:** Phase 2 adds `site/scripts/search-telemetry.mjs` on a weekly GitHub Actions schedule using `GSC_SA_JSON` and `BING_WEBMASTER_API_KEY` to log impressions, clicks, index coverage, and Bing AI citations.
2. **Weekly GEO probe (when `GEMINI_API_KEY` is added):** Phase 3 adds a weekly GitHub Action calling Gemini with `google_search` grounding across `docs/geo-benchmark-prompts.csv`, appending citation results to `docs/geo-citations.csv`.
3. **Bot visibility (if Cloudflare is enabled):** `AI Crawl Control` exposes retrieval-bot crawl counts (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`) alongside edge caching without altering the Astro build or `robots.txt`.

---

## Security and Rollback

- **No secrets in Git:** Never commit the downloaded Google JSON key or API keys. Delete or move the local `.json` key file outside the repo after `gh secret set`.
- **One-click GSC revocation:** Remove the service account email in [Google Search Console > Settings > Users and permissions](https://search.google.com/search-console/users?resource_id=sc-domain%3Ajanmejai.in), or delete/disable the key or service account in [Google Cloud Console > IAM & Admin > Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts).
- **Cloudflare rollback:** Revert your registrar nameservers to the previous DNS provider; the GitHub repository and GitHub Pages build pipeline remain unaffected.
- **Bing key rotation:** Because only one API key exists per user, open [Bing Webmaster Tools > Settings > API Access](https://www.bing.com/webmasters/apiapplication) to revoke/regenerate the key (verify exact rotation button label in the vendor console), then update `BING_WEBMASTER_API_KEY` via `gh secret set BING_WEBMASTER_API_KEY`.
