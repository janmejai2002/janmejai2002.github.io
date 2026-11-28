# INFERENCE HQ — Project Context

**Status:** Baseline established; implementation gated  
**Last updated:** 2026-11-29  
**Production repository:** `janmejai2002/janmejai2002.github.io`  
**Publishing repository:** `janmejai2002/inference-compendium`

## Mission

Build a lean, trustworthy, globally accessible commercial publishing and learning business around INFERENCE, using wAIbi-sabi as the public editorial, discovery and acquisition surface. Preserve the existing Astro/GitHub Pages publishing system wherever possible. Do not introduce paid infrastructure without a validated need.

## Product and ownership

- INFERENCE is a 36-unit applied-AI compendium across seven business domains.
- The project is co-authored by Janmejai Singh Minhas and Chaitanya Sharma.
- Both co-authors intend to commercialise INFERENCE.
- Commercialisation does not replace the need for a signed agreement defining copyright, licensing, revenue share, costs, decision rights, updates, refunds, tax handling, withdrawal and dispute resolution.
- The paid manuscript currently exists in the public `inference-compendium` repository. This is a known IP exposure and migration prerequisite.

## Confirmed commercial decisions (2026-11-29)

1. Commercial intent: **confirmed by the user as agreed by both co-authors**.
2. Paid-source migration: **approved in principle**; move paid source to a private repository.
3. Global Full Edition price: **US$49**, retaining the current storefront price.
4. Do not change production code or production configuration during the baseline/documentation phase.

## Current product ladder (code baseline; confirm before gateway setup)

The current `site/src/data/inference.ts` storefront baseline includes:
- Domain track: ₹499 / US$19
- Full Edition: ₹1,999 / US$49
- Placement Accelerator: ₹3,499 / US$79
- Campus enquiries routed separately

Treat this source file as the current implementation baseline, not as proof that every offer, tax treatment or fulfilment promise is commercially approved.

## Existing web assets

- wAIbi-sabi Astro 5 site deployed through GitHub Pages from `site/`.
- INFERENCE storefront: `/inference/`.
- Free reader: `/inference/read/`.
- Glossary: `/inference/glossary/`.
- Campus licensing: `/inference/campus/`.
- Multi-product catalogue: `/products/`.
- Advisory funnel: `/advisory/`.
- Supporting blog, news archive, AI claims tracker and prompt-caching calculator.

## Operating principles

- Audit before implementation; source of truth is the current repository, not stale strategy documents.
- No direct commits to production `main` for project changes; use branches and reviewed pull requests.
- No payment launch before signed co-author agreement, rights review, provider approval and tested fulfilment.
- Never commit secrets, private customer data, paid manuscript content or live credentials to the public repository.
- Keep editorial independence and commercial disclosure boundaries explicit.
- Every milestone needs acceptance criteria, tests, rollback and a named decision owner.
- No production code, DNS, payment, hosting or repository-visibility changes are authorised by this baseline documentation PR.

## Source-of-truth hierarchy

1. Current production code and deployment configuration for what is implemented.
2. Signed co-author and provider agreements for legal/commercial rights and obligations.
3. Approved HQ decision log for product and business choices.
4. Strategy documents as proposals, not implementation evidence.
5. Analytics/provider dashboards for live operational metrics (not yet independently verified in this source audit).
