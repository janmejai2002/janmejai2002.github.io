# W7 Owned-Audience Capture — Channel Comparison

**Goal (from `docs/PLAN-2026-12.md`):** Convert readers of `/tracker/` and `/blog/*` into an owned audience with one promise — **"one claim audited per week"** — using a single, zero-server-cost capture component (`AudienceCapture.astro`).

**Context for `janmejai.in`:**
- Static Astro 5 site hosted on GitHub Pages (`zero` backend, `zero` database, `zero` server runtime).
- Existing structured feeds already live in the repo:
  - `/tracker/feed.xml` (`site/src/pages/tracker/feed.xml.ts`) — emits one RSS item per audited claim with subject, status, verdict, claim text, evidence summary, link to full analysis, and primary sources.
  - `/rss.xml` (`site/src/pages/rss.xml.js`) — emits full blog posts.
- Target audience: applied-AI engineers, enterprise AI buyers/evaluators, technical consultants, and researchers (India + global).

---

## 1. Side-by-Side Comparison

| Dimension | Buttondown (Email) | WhatsApp Channel | Telegram Channel |
|---|---|---|---|
| **Setup effort** | **Low (15 min):** Create account, configure custom sending domain DNS (SPF/DKIM), copy embed form action URL into `AudienceCapture.astro`. | **Very Low (5 min):** Create Channel in WhatsApp Business/personal app, copy `https://whatsapp.com/channel/...` invite link. | **Very Low (5 min):** Create public Channel in Telegram, set handle (`t.me/...`), copy invite link. |
| **Ongoing weekly effort** | **Low (5–10 min/week)** manual send from Markdown, or **Zero** if automated via GitHub Actions + Buttondown API (`$0`) or Buttondown RSS-to-email add-on (`$9/mo`). | **Low (5 min/week):** Copy-paste short claim summary + `/tracker/claim/<id>/` link into WhatsApp. No native RSS integration. | **Very Low (0–5 min/week):** Native bot API (`sendMessage`) or IFTTT/GitHub Action can post directly from `/tracker/feed.xml` at `$0`. |
| **Deliverability & reach** | **High & durable:** Lands in primary/updates inbox if SPF/DKIM are set; open rates are measurable; subscriber list is **exportable CSV** (true ownership). | **Mixed / opaque:** Zero inbox clutter, high mobile visibility for Indian users, *but* WhatsApp Channels live inside the "Updates" tab (muted by default, easy to miss, no push unless user opts in) and **cannot be exported**. | **High for active users, niche reach:** Instant push notifications, clean link previews, **bot-automatable**, *but* lower mainstream adoption among enterprise AI buyers outside crypto/dev niches, and **subscribers cannot be exported** as emails. |
| **RSS-to-email / automation** | Native RSS-to-email exists as a **$9/mo add-on**. However, the **free tier includes API access**, so a tiny GitHub Action triggered on `/tracker/feed.xml` changes can create/send drafts at **$0/mo**. | **No native RSS.** Requires WhatsApp Business API / third-party bridge (violates zero-server-cost / adds maintenance). | **Free & native via Bot API.** A 20-line GitHub Action or RSS bot can post new `/tracker/feed.xml` entries automatically at **$0/mo**. |
| **Zero-server-cost fit** | **Excellent:** Standard HTML `<form method="post" action="https://buttondown.com/api/emails/embed-subscribe/...">` works on static GitHub Pages with **zero client JS** and **$0 hosting**. Free tier covers **up to 100 subscribers**. | **Excellent on-site:** Just a static `<a>` link. Zero JS, zero forms, zero cost. | **Excellent on-site:** Just a static `<a>` link (or optional Telegram bot). Zero JS, zero cost. |
| **Audience fit (`janmejai.in`)** | **Best overall:** Enterprise AI practitioners, researchers, and consultants read long-form audits and primary-source citations in email/desktop browsers, forward emails internally, and expect a newsletter from an evidence desk. | **Good secondary for India/B-school:** High daily usage in India (especially B-school / interview-news readers), weak for desktop research workflows and external link-sharing/forwarding. | **Narrow:** Strong among hardcore devs/OSS communities, weak for enterprise buyers and consulting/B-school readers. |
| **Portability / ownership** | **Full ownership:** Exportable email list (`CSV`), custom domain sender, independent of any social platform's algorithm. | **Platform-locked:** Meta owns the graph; no subscriber export, no open/click telemetry per subscriber. | **Platform-locked:** Telegram owns the graph; only aggregate view counts, no subscriber export. |

---

## 2. Recommendation

### Primary channel: **Buttondown (Email)**
Buttondown is the clear winner for `janmejai.in`'s "one claim audited per week" promise:

1. **True owned audience:** Unlike WhatsApp or Telegram Channels, an email list is exportable and platform-independent. It directly satisfies W7's goal ("Convert readers into an owned audience").
2. **Zero-server-cost & zero-JS-bloat:** Buttondown accepts a plain HTML `<form method="post">` on a static GitHub Pages site. No API keys in client code, no serverless functions, no client-side JavaScript bundle.
3. **Free up to 100 subscribers (covers W7's initial `≥ 25` milestone at `$0`):**
   - You do **not** need the `$9/mo` RSS-to-email add-on at launch.
   - Sending one short weekly email manually in Buttondown's Markdown editor takes ~5 minutes, *or* a GitHub Action can read `/tracker/feed.xml` and post via Buttondown's free-tier API.
4. **Best format for evidence-desk content:** Claims, verdicts (`holds` / `partly` / `walked back` / `unsupported`), and primary-source links read cleanly in email and are easy for engineers/buyers to forward to colleagues.

### Optional secondary (later, only if needed): **WhatsApp Channel**
If `janmejai.in` later wants a mobile-first broadcast for the `/news/` B-school interview archive or Indian readers, a WhatsApp Channel can be linked separately without touching the primary email capture. Do **not** split the primary W7 CTA across two channels—one capture component, one destination, one promise.

---

## 3. Activation Checklist (Owner-Only)

`site/src/components/AudienceCapture.astro` is built and defaults to `channel="disabled"` so nothing renders on the live site until you choose and configure the destination.

To activate Buttondown when W2/W3 traffic is ready:
1. Create a free Buttondown account (username e.g. `waibisabi`) and verify your custom sending domain (`janmejai.in`) DNS records.
2. Copy your embed subscribe endpoint:
   `https://buttondown.com/api/emails/embed-subscribe/<username>`
3. Pass `channel="buttondown"` and `actionUrl="https://buttondown.com/api/emails/embed-subscribe/<username>"` to `<AudienceCapture />` on `/tracker/` and post footers.
4. *(If choosing WhatsApp or Telegram instead)*: pass `channel="whatsapp"` or `channel="telegram"` with the channel's `https://` invite URL as `actionUrl`.
