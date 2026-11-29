/**
 * Search-engine ownership verification tokens.
 *
 * These are public by design — they appear in the page source of every site
 * that uses them, and they prove ownership only to whoever already controls
 * this repository. They are not secrets and do not belong in GitHub Secrets.
 *
 * ── How to fill these in ────────────────────────────────────────────────────
 *
 * Google Search Console: the canonical site is now https://janmejai.in.
 * The owner verified the new domain property through DNS. The HTML verification
 * token below is retained for any legacy URL-prefix property that still uses it;
 * it is not a substitute for DNS verification of the new domain property.
 *
 * Bing Webmaster Tools: the canonical site is now https://janmejai.in.
 * Keep the existing meta token for any property that still relies on it, and
 * ensure the Bing site property and API connection point to the new host.
 *
 * An empty string renders no tag at all, which is the correct default.
 */

export const GOOGLE_SITE_VERIFICATION = 'p0b2exN0HT0XuhCK0iFkliuB2OZiIy2VhNDTYWKQS1M';
export const BING_SITE_VERIFICATION = '8AE472167560C6B10D02A15F64EA2389';

/**
 * Umami Cloud analytics (cookieless, ~1.5 KB script, has a read API a routine
 * can query later for the topic feedback loop). Like the tokens above, the
 * website ID is public by design — it appears in the page source of every
 * Umami-instrumented site.
 *
 * ── How to fill this in (cloud.umami.is, account already created) ──────────
 *   1. Log in → Settings (gear icon) → Websites → open the existing site.
 *   2. Confirm its configured domain is janmejai.in; update the dashboard
 *      property if it still says janmejai2002.github.io.
 *   3. The website row shows **Edit → Tracking code**; copy the
 *      `data-website-id` value (a UUID) into UMAMI_WEBSITE_ID below.
 *   4. Commit, deploy, open the live site once, and the dashboard starts
 *      counting.
 *
 * An empty string renders no script at all, which is the correct default.
 */
export const UMAMI_WEBSITE_ID = 'df2f7d8f-549a-412b-a2d5-be4d82ab4426';

/**
 * Microsoft Clarity analytics (session recordings, heatmaps, scroll depth).
 * Configured via Bing Webmaster Tools integration.
 */
export const CLARITY_PROJECT_ID = 'zep5vkb77s';

// Google is verified twice over, deliberately: the meta tag above and the file
// at public/googlea1340fe9bfe1e41a.html, which deploys to the site root. Either
// alone is sufficient. Google's instruction is not to remove the file even
// after verification succeeds, so it stays — and having both means a future
// refactor of the <head> cannot silently un-verify the property.
