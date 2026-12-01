# Google developer benefits — what this account has, and what to do with it

Checked live on 2026-12-01 at `https://me.developers.google.com/benefits` and
`console.cloud.google.com/billing/013D25-216F24-653DF7/credits`, signed in as
`janmejai2002@gmail.com`. This file replaces the open PLAN-NEXT item
"inventory Google free-tier and AI Pro entitlements".

## 1. What is actually on the account

The account is on the **Google Developer Program — Premium plan**.

| Benefit | Detail | Worth to the blog |
|---|---|---|
| **Gen AI & Cloud credits** | **8 grants × ₹952.30, ₹7,594 unspent.** Each grant: "Google Developer Program premium benefit — CREDIT_TYPE_MONTHLY", usage scope **"all of Google Cloud Platform and Google Maps APIs"**, 100% remaining | The money. Covers the Gemini API, and any Cloud service we ever need |
| Credit expiry | Jan 29 2027 · Jul 1 2027 · Jul 29 2027 ×2 · Aug 29 2027 · Sep 29 2027 · Oct 29 2027 · Nov 29 2027 | **The binding constraint.** The grants die on a schedule whether or not we use them |
| Monthly Google Skills credits | 35 credits/month for courses and labs | Owner learning only. Not automatable, nothing to ship |
| Gemini in documentation & tools | AI chat over developers.google.com docs | Occasional dev aid; no CI role |
| Preferred access to private previews | Invitations to try unreleased products | Genuine editorial angle: first-hand posts about unreleased Google tooling beat rewrites of press releases |
| NVIDIA Community / Gemini credits | Badge + learning path + additional Gemini credits | Worth claiming; extra headroom on the same wallet |
| Communities, events, badges, docs bookmarks | — | Low value for a static blog |

**Verification note:** Cloud Billing currently shows *"Account verification under review. This process may take a few days."* The billing account works, but credits and paid APIs could be restricted if that review fails — do not build a dependency on the credits before it clears.

## 2. The wallet confusion, written down once

There are **two** funding paths and they are not the same thing:

- **Cloud credits** (this page, ₹7,594): applied against charges on billing account
  `acc1card`, scope "all of Google Cloud Platform".
- **AI Studio prepay** (the ₹500 added on 2026-12-01): what the Gemini API actually
  drew from when it returned `402 prepayment credits are depleted`.

The GEO probe currently runs on the **prepay** wallet. Whether the Cloud credits
would also have covered it is unresolved — the clean test is to let prepay run dry
once and watch whether requests `402` again or bill against the credits. Until then:
prepay is the working path, credits are the safety net.

## 3. What to spend the credits on

The arithmetic matters: the account receives ₹952/month and spends roughly ₹1/month
on the GEO probe. **Credits accumulate faster than this blog can consume them**, so
the question is never "can we afford it" — it is "what durable artefact justifies the
call". Every job below must commit something to the repo or it is waste.

### Do these, in this order

1. **Claim verification across the tracker (highest value).** The 45 tracker claims
   are the site's differentiator and none of them has been independently re-checked
   since publication. Run each claim's number through Gemini with `google_search`
   grounding, record whether the primary source still says what we say it says, and
   write the result into the tracker as a `verified` field plus a drift list. A
   tracker that catches its own drift is the whole product.
2. **Answer-first coverage audit for the 139 posts.** For each post, check whether a
   40–60 word direct answer sits in the first 100 words. Generate candidates only for
   the ones that fail, and put them through the same review as the eight CTR rewrites.
   Measurable: `docs/research/<date>-answer-gaps.md` + posts fixed.
3. **Entity grounding.** Wikidata QIDs for the companies and people named in the
   case-studies and talks tracks, so `Person.sameAs` / `about` / `mentions` stop being
   LinkedIn + GitHub. This is the JSON-LD item we could not finish because the repo
   held no identifiers.
4. **Internal-link gaps.** Which of the 139 posts never link to `/tracker/` or the
   calculator. A list, then a linking pass.

### Do not spend them on

- Bulk AI-written posts. Volume is not the bottleneck (185 impressions / 94 days is).
- Image generation — the artwork is hand-authored SVG and deliberately so.
- Anything whose output nobody can check. The blog's argument is that its numbers are
  verifiable; model output that never gets re-verified undercuts it.

## 4. Rules

- **Credits expire.** The first grant dies 2027-01-29. Finish the claim-verification
  pass before then; do not bank credits for a rainy day.
- **Nothing expiring goes into CI.** The existing rule stands: unattended automation
  uses only non-expiring credentials (service-account JSON, API keys). Credits are a
  funding source, not a credential.
- **Every credit-funded job commits an artefact.** No artefact, no job.
- **The ₹500 Cloud budget stays** as the tripwire above these credits.

## 5. How to re-check

```powershell
# Grants and balances
start https://console.cloud.google.com/billing/013D25-216F24-653DF7/credits/all
# Program benefits and plan tier
start https://me.developers.google.com/benefits
# What the probe has actually consumed
gh run list --workflow=geo-probe.yml --limit 5
```
