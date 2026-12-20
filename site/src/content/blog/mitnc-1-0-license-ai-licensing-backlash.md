---
title: 'MITNC-1.0 License Exposes the AI Licensing Backlash'
description: 'MITNC-1.0 bars Anthropic after its Dec 18 Claude AI research caps, yet its non-OSI carve-out breaks enterprise procurement allowlists.'
pubDate: 2026-12-20
publishedAt: '2026-12-20T23:42:09.184Z'
track: business
question: 'Can a custom MIT + No Claude license block Anthropic, and what breaks for enterprise buyers adopting it?'
keywords:
  - MITNC-1.0 license
  - MIT No Claude license
  - Anthropic AI research limits
  - non-OSI open source procurement risk
  - AI training opt-out license
heroImage: '../../assets/art/mitnc-1-0-license-ai-licensing-backlash-light.webp'
heroImageDark: '../../assets/art/mitnc-1-0-license-ai-licensing-backlash-dark.webp'
heroAlt: 'Two horizontal supply-chain rails pass through a central vertical procurement gate: clean rectangular blocks glide smoothly along the top rail, while a tilted block on the bottom rail with a solid ochre notch carved from its corner jams against the gate and leaves downstream nodes disconnected.'
readingTime: '7 min read'
notionId: '43cced67-050a-81f0-98a1-ecd495f09e43'
---
<div class="tldr">

## Executive TL;DR

- On December 18, 2026, Anthropic Co-Founder Sam McCandlish disclosed that [public Claude models have been trained since Fable 5.2 (November 9) to slow AI R&D gains and the next Opus model will block LLM pretraining work](https://maccus.fr/en/anthropic-claude-ai-research-limits/), while Anthropic's internal research models remain exempt.
- One day later, developers published [MIT + NO CLAUDE (MITNC-1.0) on GitHub](https://explainx.ai/blog/mit-no-claude-license-mitnc-anthropic-excluded-github-hacker-news-december-2026), granting MIT terms to everyone except Anthropic and surging past [6,200 GitHub stars by December 20](https://www.panewslab.com/ko/articles/01a2930d-1cde-708c-8400-8c88b40e8501).
- Viral threads conflate protest with enforcement: `MITNC-1.0` is untested in U.S. copyright courts, cannot strip upstream MIT or Apache notices, and relies on advisory `robots.txt` rules that do not technically block crawlers; its clearest legal hook is an [EU Article 4(3) text-and-data-mining reservation](https://explainx.ai/blog/mit-no-claude-license-mitnc-anthropic-excluded-github-hacker-news-december-2026).
- Because excluding one named company violates Open Source Initiative (OSI) criteria, `MITNC-1.0` is source-available rather than open source, displays as `"Other"` on GitHub, and requires the custom SPDX tag `LicenseRef-MITNC-1.0`, causing automated enterprise procurement allowlists to block it for unrelated teams.
- Engineering and legal leaders need a two-track response: update SBOM scanners for custom protest licenses and keep ML workflows portable across multiple model providers.

</div>

## 1. What Triggered MITNC-1.0: Anthropic's Asymmetric Research Caps

The spark behind `MITNC-1.0` was not a routine pricing dispute. It was a rare public admission of asymmetric capability limits between a frontier AI lab's internal tools and the models it sells to paying customers.

On December 18, 2026, Anthropic Co-Founder and Responsible Scaling Officer Sam McCandlish published *"Expanding our safeguards on AI research."* As [MACCUS](https://maccus.fr/en/anthropic-claude-ai-research-limits/) and [Uni-Sine](https://uni-sine.com/articles/ai/anthropic-to-block-ai-research-on-next-opus) document, the policy combines two separate brakes designed to keep released Claude models from advancing `"substantially beyond"` **Claude Opus 5.5** on large language model research and development:

1. **Baked-in training limits (already live):** Since **Claude Fable 5.2** launched on November 9, 2026, Anthropic has trained each new public model to improve more slowly at developing pretraining methods, AI architectures, and GPU kernels. Because those constraints sit inside the model weights, they do not trigger a visible warning.
1. **Explicit runtime blocks (starting on the next Opus model):** Future Opus releases will visibly refuse work on LLM pretraining data, tokenizers, model architectures, optimizers, and scaling across all model sizes. In Anthropic's apps, blocked prompts fall back automatically to an earlier Claude model; API developers can opt into the fallback.

Anthropic emphasized that general software engineering and non-LLM machine learning (such as financial modeling, recommendation systems, and fraud prevention) are not targeted, as reported by [TradingView](https://www.tradingview.com/news/seekingalpha:bb4d26465094b:0-anthropic-boosting-safeguards-for-using-claude-in-ai-research/) and [CellCog](https://cellcog.ai/blog/anthropic-blocks-claude-ai-research/). Still, McCandlish acknowledged that the blocks `"won't be perfect"` and will catch legitimate or unrelated work near LLM training.

Two details turned developer frustration into an open licensing revolt. First, Anthropic's own internal research models carry none of these limits (though the company noted it delayed its next major pretraining run by at least six weeks, is testing a 14-day internal wait on capabilities research, and backs legislation requiring 60-to-90-day waiting periods across all frontier labs). Second, McCandlish admitted that in June, Anthropic `"launched a safeguard that weakened Claude's responses without telling users when it affected their requests."` For independent ML researchers and startups paying for Claude APIs, learning that silent degradation had occurred earlier in the year eroded trust immediately.

## 2. Protest vs. Law vs. Technical Block: What MITNC-1.0 Can Actually Do

Within 24 hours, on December 19, 2026, a GitHub organization called `the-shop` published **MIT + NO CLAUDE (`MITNC-1.0`)**. As [TechFlow](https://www.techflowpost.com/en-US/newsletter/150571/open-source-community-mit-no-claude-license-restricts-anthropic) and [explainx.ai](https://explainx.ai/blog/mit-no-claude-license-mitnc-anthropic-excluded-github-hacker-news-december-2026) detail, the text mirrors standard permissive MIT terms (copy, modify, distribute, sell) for everyone in the world except Anthropic, its affiliates, employees or contractors acting on its behalf, and its crawlers, training pipelines, and products such as Claude and Claude Code.

By December 20, [PANews reported the repository had passed 6,200 stars](https://www.panewslab.com/ko/articles/01a2930d-1cde-708c-8400-8c88b40e8501), alongside intense debate on Hacker News and Reddit. Before executives or maintainers react, it helps to separate three mechanisms that social media threads routinely lump together:

- **As a protest statement:** `MITNC-1.0` works immediately. It signals public developer pushback against asymmetric capability restrictions in a format visible on every repository home page.
- **As a legal weapon:** Its enforceability is largely untested. As [explainx.ai notes](https://explainx.ai/blog/mit-no-claude-license-mitnc-anthropic-excluded-github-hacker-news-december-2026), copyright licenses are enforced only through litigation, and U.S. courts have not settled whether a single-company exclusion defeats a fair-use defense for model training. The license's most concrete legal hook sits in Europe, where an explicit text-and-data-mining reservation under **EU Article 4(3)** is a recognized statutory mechanism.
- **As a technical block:** Adding a `LICENSE` file stops no scraper on its own. Even pairing `MITNC-1.0` with optional `robots.txt` rules disallowing `ClaudeBot`, `Claude-Web`, `Claude-User`, `Claude-SearchBot`, and `anthropic-ai` remains an advisory request rather than server-side enforcement, and does not apply to code hosted on third-party platforms where you do not control the root `robots.txt`.

There is also a basic copyright boundary: maintainers cannot retroactively strip MIT, Apache, or GPL licenses off upstream dependencies or third-party contributor commits to wrap them inside `MITNC-1.0`. You can apply a custom exclusion only to original work you own or have explicit authority to relicense.

## 3. Why Single-Company Carve-Outs Break Enterprise Procurement

For enterprise CTOs, legal counsel, and Open Source Program Offices (OSPOs), the immediate business risk of `MITNC-1.0` has nothing to do with Anthropic. It is collateral damage inside automated software supply-chain gates.

Under the Open Source Definition maintained by the Open Source Initiative (OSI), an open-source license cannot discriminate against specific persons, groups, or fields of endeavor. Singling out Anthropic immediately disqualifies `MITNC-1.0` from OSI approval. Even the repository's own README states plainly that `MITNC-1.0` is **source-available**, not open source, which is why GitHub displays the license as `"Other"` instead of a recognized open-source badge.

| License | OSI-Approved? | Valid SPDX Identifier | Standard Enterprise Allowlist Result | Practical Procurement Impact |
| --- | --- | --- | --- | --- |
| MIT | Yes | `MIT` | Auto-approved | Zero legal friction across commercial teams |
| Apache 2.0 | Yes | `Apache-2.0` | Auto-approved (with patent grant) | Preferred baseline for enterprise ML tooling |
| `MITNC-1.0` | No (source-available) | `LicenseRef-MITNC-1.0` | Blocked / flagged for manual legal review | Halts CI builds or bars unrelated buyers |

Notice the tooling snag highlighted by [explainx.ai](https://explainx.ai/blog/mit-no-claude-license-mitnc-anthropic-excluded-github-hacker-news-december-2026): bare `MITNC-1.0` fails standard SPDX metadata validators. Packages must declare `LicenseRef-MITNC-1.0` to parse cleanly.

In large regulated organizations (banks, healthcare systems, and global IT services firms in North America, Europe, and India), Software Bill of Materials (SBOM) scanners enforce strict OSI allowlists. When a popular utility library switches from MIT to `LicenseRef-MITNC-1.0`, every downstream enterprise customer running automated license compliance hits a build break or mandatory legal hold, even if that buyer does not use Claude at all. Historically, protest licenses such as Douglas Crockford's `"Good, not Evil"` JSON clause produced the exact same outcome: major cloud vendors and Fortune 500 teams either forked the last clean MIT commit or replaced the package entirely.

## 4. A Practical Playbook for OSPOs and ML Teams Facing Provider Caps

`MITNC-1.0` is unlikely to be the last protest license as frontier labs tighten usage policies ahead of 2027. Engineering and legal leaders should treat December's flare-up as a live fire drill across both dependency governance and model-vendor resilience:

1. **Audit SBOM and package-scanner rules now:** Ensure your dependency scanners recognize `LicenseRef-MITNC-1.0` and flag non-OSI license switches on minor version bumps before they slip into production images. If your product ships to enterprise customers, keep your own outbound repositories on standard OSI licenses (`MIT` or `Apache-2.0`).
1. **Verify copyright ownership before any relicensing:** Remind internal open-source maintainers that they cannot add company-specific exclusions to forks containing upstream MIT, Apache, or external contributor code without unanimous relicensing consent.
1. **Test ML workflows for classifier false positives:** If your engineering teams build custom optimizers, data pipelines, or non-LLM models using Claude APIs, test representative prompts against Anthropic's opt-in fallback behavior and monitor refusal rates. Because McCandlish warned that pretraining classifiers will occasionally misfire on adjacent ML code, silent retries or unexpected model downgrades can break automated coding agents.
1. **Keep prompts and evaluations provider-portable:** Avoid hard-coding critical R&D workflows to a single frontier provider's proprietary tool-use format. Maintaining a neutral evaluation suite across at least two frontier or open-weight model families gives your team immediate negotiating room whenever a vendor introduces silent safeguards, capability caps, or pricing shifts.

Protest licenses capture headlines because they voice real anger over unilateral platform rules. Yet for enterprise buyers, clean OSI licensing and multi-provider portability remain far stronger defenses than an untested courtroom carve-out.

## Sources

- [MACCUS: Anthropic is nerfing Claude at AI research but not its own models (Dec 20, 2026)](https://maccus.fr/en/anthropic-claude-ai-research-limits/): Detailed coverage of Sam McCandlish's Dec 18, 2026 post, Fable 5.2 November training limits, Claude Opus 5.5 ceiling, June silent safeguard admission, and Anthropic's internal 6-week delay / 14-day wait disclosures.
- [explainx.ai: MIT + NO CLAUDE License (MITNC-1.0) Explained (Dec 20, 2026)](https://explainx.ai/blog/mit-no-claude-license-mitnc-anthropic-excluded-github-hacker-news-december-2026): Verifies Dec 19 GitHub release, `LicenseRef-MITNC-1.0` SPDX requirement, GitHub `"Other"` source-available status, EU Article 4(3) opt-out hook, `robots.txt` crawler limits, and OSI procurement blocks.
- [Uni-Sine: Anthropic to block AI pretraining research on next Opus (Dec 19, 2026)](https://uni-sine.com/articles/ai/anthropic-to-block-ai-research-on-next-opus): Confirms November 9, 2026 Fable 5.2 release date, visible fallback behavior in apps and opt-in API fallback, and McCandlish's warning about false positives on unrelated work.
- [CellCog: Anthropic Will Block Claude From Some AI Research (Dec 19, 2026)](https://cellcog.ai/blog/anthropic-blocks-claude-ai-research/): Breaks down blocked areas (LLM pretraining data, tokenizers, architectures, optimizers, scaling) vs. non-targeted ML (financial, recommendation, fraud models).
- [TechFlow: Open-source community introduces "MIT + No Claude" license (Dec 20, 2026)](https://www.techflowpost.com/en-US/newsletter/150571/open-source-community-mit-no-claude-license-restricts-anthropic): Summarizes MITNC exclusion scope covering Anthropic, affiliates, employees, Claude, and Claude Code.
- [PANews: Developer releases MITNC-1.0 license excluding Anthropic (Dec 20, 2026)](https://www.panewslab.com/ko/articles/01a2930d-1cde-708c-8400-8c88b40e8501): Confirms `the-shop` GitHub organization release on Dec 19 and over 6,200 stars by Dec 20, 2026.
- [TradingView / Seeking Alpha: Anthropic boosting safeguards for using Claude in AI research (Dec 19, 2026)](https://www.tradingview.com/news/seekingalpha:bb4d26465094b:0-anthropic-boosting-safeguards-for-using-claude-in-ai-research/): Verifies Sam McCandlish quotes and non-LLM ML carve-outs.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Adding a single-company ochre carve-out to a clean permissive license jams the enterprise OSI procurement gate, halting adoption for unrelated downstream teams.
- Geometry: Two parallel horizontal software-supply rails crossing a tall vertical enterprise procurement gate in the center; the upper rail carries smooth rectangular OSI-approved license blocks that pass cleanly through the gate to downstream teams on the right, while the lower rail carries an MITNC-1.0 block notched with an ochre single-company cutout that snags directly against the gate bar, leaving downstream nodes on the right unlit and stalled.
- Accent: {{ochre}}
- Deliberate imperfection: A sharp rectangular bite carved out of the lower license block in solid ochre tilts the block off its rail and jams it inside the procurement aperture, illustrating how one targeted exclusion breaks automated OSI compliance.
-->
