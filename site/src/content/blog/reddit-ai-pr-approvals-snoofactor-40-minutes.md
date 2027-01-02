---
title: 'Reddit Cut PR Merges to 40 Minutes With 30.4% AI-Only Approvals'
description: 'Reddit''s Snoofactor bot approves 30.4% of merged PRs alone, cutting median merge time from 11 hours to 40 minutes via deterministic gates.'
pubDate: 2027-01-02
publishedAt: '2027-01-02T14:31:20.323Z'
track: case-studies
question: 'Can an AI bot safely approve pull requests without a human reviewer?'
heroImage: '../../assets/art/reddit-ai-pr-approvals-snoofactor-40-minutes-light.webp'
heroImageDark: '../../assets/art/reddit-ai-pr-approvals-snoofactor-40-minutes-dark.webp'
heroAlt: 'Two large dark blocks representing 11-hour and 19-hour human review waits face a tall grey policy gate with a gap near the top, and beyond it sits one small amber block representing 40-minute AI-approved merges.'
readingTime: '7 min read'
notionId: '444ced67-050a-81c6-bb6c-ee255229e34a'
---
<div class="tldr">

## Executive TL;DR

- **AI-only approvals hit 30.4%:** Snoofactor grew from 0.5% of merged pull requests (PRs) in mid-June 2026 to 30.4% in the latest week reported ([Reddit Engineering](https://www.reddit.com/r/RedditEng/comments/1y3wbkw/we_let_ai_approve_prs_at_reddit_heres_what/)).
- **Merge times fell to 40 minutes:** PRs approved solely by Snoofactor hit a 40-minute median merge time after ready-for-review, versus 11 hours for human-only approvals ([Reddit Engineering](https://www.reddit.com/r/RedditEng/comments/1y3wbkw/we_let_ai_approve_prs_at_reddit_heres_what/)).
- **First-review wait collapsed:** Ninety percent (p90) of PRs received a first review in under 1 minute during Q3 2026, down from 19 hours in Q2 2026 ([Reddit Engineering](https://www.reddit.com/r/RedditEng/comments/1y3wbkw/we_let_ai_approve_prs_at_reddit_heres_what/)).
- **Deterministic gates block risk:** A separate policy engine enforces `REDDITOWNERS` ownership, SOX exclusions, and commit-SHA pinning. Auto-approval never equals auto-merge or auto-deploy ([Reddit Engineering](https://www.reddit.com/r/RedditEng/comments/1y3wbkw/we_let_ai_approve_prs_at_reddit_heres_what/)).
- **Inference scale protects margins:** Gazette Inference serves over 4 trillion predictions daily with 100x+ per-GPU gains on a heavy ads ranker, supporting a 91.5% gross margin on $895.0 million in Q3 2026 revenue ([Reddit Engineering](https://www.reddit.com/r/RedditEng/comments/1y9la6o/building_reddits_inference_platform_for_ai_at/); [SEC Ex 99.2](https://www.sec.gov/Archives/edgar/data/1713445/000171344526000114/exhibit992q326.htm)).
- **Key safety numbers stay unpublished:** Company-wide SEV0 and SEV1 counts stayed flat through October 2026, yet isolated revert rates and per-review token costs remain unmeasured ([Reddit Engineering](https://www.reddit.com/r/RedditEng/comments/1y3wbkw/we_let_ai_approve_prs_at_reddit_heres_what/)).

Reddit let an AI bot act as sole approver on 30.4% of merged pull requests inside five months. The speedup did not come from trusting a language model with merge rights. It came from pairing narrow AI reviewers with a deterministic policy engine that blocks ambiguity and drops stale approvals.

Most engineering teams treat AI code review as either noisy advisory comments or risky auto-merges. Reddit built a third lane: Snoofactor's approval counts only when code owners, risk ceilings, and commit hashes align.

</div>

## 1. The Deployment

Reddit split automated review across three services so a model failure cannot bypass repository rules ([Reddit Engineering](https://www.reddit.com/r/RedditEng/comments/1y3wbkw/we_let_ai_approve_prs_at_reddit_heres_what/)).

- **Snoofactor:** The AI review engine grounded in internal docs and repo rules. It runs specialized reviewer personas, including `General` and `GoStyle`, on every diff.
- **Diffit:** The internal code-review UI with inline AI chat. It tracks accept, edit, and dismiss rates for bot comments.
- **Code Lifecycle:** A deterministic policy engine evaluating `REDDITOWNERS` (Reddit's extension of GitHub's `CODEOWNERS`).

Every PR passes seven fixed steps before an AI approval can post:

1. Code Lifecycle checks changed paths against `REDDITOWNERS` and compliance tags to verify AI-only eligibility.
1. Snoofactor runs specialized personas in parallel with the diff and internal coding rules.
1. Each persona returns severity-labeled findings plus risk and complexity ratings.
1. A conservative aggregator takes the highest risk and complexity rating across all personas. One cautious reviewer cannot be averaged out.
1. Eligibility gates require low risk, low-to-medium complexity, and zero medium- or high-severity findings. Minor low-severity notes do not block.
1. Code Lifecycle confirms the author owns the changed paths and no SOX or sensitive-path rule demands a human.
1. Before posting `APPROVE`, the bot embeds the reviewed commit SHA in metadata and confirms it matches the live PR head.

On failure, Snoofactor emits `REQUEST_CHANGES` (withholding approval without placing a hard GitHub veto blocking human owners) or `NEEDS_HUMAN` with machine-readable reason codes. On example commit `1337c0d`, it posted `APPROVED` 38 seconds after the PR opened.

This sits atop Reddit's Gazette Inference platform, which serves over 4 trillion predictions per day across Feed, Notifications, Search, and Ads ([Reddit Engineering](https://www.reddit.com/r/RedditEng/comments/1y9la6o/building_reddits_inference_platform_for_ai_at/)). In two years, prediction volume grew 4x, parameter counts grew 4x, and input data grew up to 5x.

Moving Home Feed ranking from CPUs to GPUs cut serving costs 10x. Rewriting the Gazette Inference Service (GIS) processed 500-row requests 11.5x faster with 44x fewer memory allocations. Packing 600+ features into contiguous buffers (`Sixpacks`) lifted per-GPU throughput 7x and cut p99 latency over 50%. AOTInductor (`AOTI`), layer fusion, and TF32/BF16 pushed gains past 100x per-GPU throughput on one heavy ads ranker.

## 2. The Balance Sheet

Reddit does not disclose Snoofactor's token bill in SEC filings. Its Q3 2026 shareholder letter (Exhibit 99.2, October 29, 2026) shows how its cloud-backed AI footprint shapes company margins ([SEC Ex 99.2](https://www.sec.gov/Archives/edgar/data/1713445/000171344526000114/exhibit992q326.htm)).

| Metric (USD millions) | Q3 2025 | Q3 2026 | YoY change |
| --- | --- | --- | --- |
| Revenue | 584.9 | 895.0 | +53% |
| Cost of revenue | 52.5 | 75.8 | +44% |
| R&D expense | 196.4 | 263.5 | +34% |
| Operating income | 138.5 | 261.6 | +89% |
| Adjusted EBITDA | 236.6 | 402.3 | +70% |
| Operating cash flow | 185.6 | 363.8 | +96% |

Gross margin reached 91.5%, up 50 basis points from 91.0% a year earlier. Operating cash flow hit $363.8 million (40.6% margin) while capital expenditures stayed at $1.2 million (0.1% of revenue) because Reddit uses third-party cloud infrastructure. Free cash flow reached $362.6 million, with $3.0 billion in cash and marketable securities. Q3 2025 Adjusted EBITDA and operating cash flow are back-calculated from reported YoY percentages (`+70%` and `+96%`).

Engineering velocity shifted across both code review and model serving:

| Engineering metric | Before | After | Scope |
| --- | --- | --- | --- |
| AI-only merged PRs | 0.5% | 30.4% | Weekly share |
| Median merge time | 11 hours | 40 minutes | Ready-for-review |
| First review p90 | 19 hours | Under 1 minute | Q2 vs Q3 2026 |
| GIS 500-row speed | 1x | 11.5x | Throughput |
| GIS allocations | 1x | 44x fewer | Per request |
| Content enforcement | 58 hours | 5 seconds | Median time |

The 11-hour to 40-minute gap carries a selection-bias caveat. Eligible PRs are low-risk edits by code owners; human-only PRs include cross-team changes, SOX paths, and complex refactors. The gap proves faster clearance on routine work, not a 16.5x speedup on hard engineering.

Meanwhile, search referrals pose a commercial threat. Q3 2026 `DAUq` rose 12% to 130.3 million, yet US `DAUq` slipped 2% to 50.7 million while international grew 24% to 79.6 million ([SEC Ex 99.2](https://www.sec.gov/Archives/edgar/data/1713445/000171344526000114/exhibit992q326.htm)). Over 1 million search referrals vanished per week on average in October 2026, prompting guidance that Q4 `DAUq` could fall low double-digit percent.

## 3. The Edge Cases and Breakages

Reddit names clear limits where AI approvals stop ([Reddit Engineering](https://www.reddit.com/r/RedditEng/comments/1y3wbkw/we_let_ai_approve_prs_at_reddit_heres_what/)):

- **Stale approval drift:** Pushing a new commit invalidates prior reviews. Snoofactor pins the reviewed commit SHA in metadata and dismisses old bot approvals on every push.
- **SOX and sensitive paths:** Restricted files automatically fail eligibility and emit `NEEDS_HUMAN`. Models cannot override policy files.
- **Veto lock-in:** `REQUEST_CHANGES` withholds bot approval without a hard GitHub block, so human owners can still ship during incidents.
- **Reviewer optimism bias:** Taking the maximum risk and complexity score prevents majority voting from masking one specialist's warning.

Engineers replying on Reddit's thread flagged four gaps not yet quantified:

1. **Isolated revert rates:** Company-wide SEV0 and SEV1 incidents stayed flat through October 2026, yet aggregate counts hide minor regressions. Reddit published no revert or bugfix-follow-up rates for AI-approved merges.
1. **PR-splitting gaming:** A 40-minute fast lane versus an 11-hour queue encourages slicing risky changes into smaller diffs below the complexity gate.
1. **Token economics:** Without per-PR token spend, outside teams cannot verify ROI against wait-time savings.
1. **Prompt injection:** Crafted PR descriptions or comments could try to sway risk scores unless cleanly isolated from reviewer instructions.

On Gazette Inference, profiling lag was the main bottleneck. `Gazette Benchmarks` (automated GPU profiling with AI summaries mapping CUDA kernels to code) cut deploy checks from hours or a full day to minutes and more than doubled daily serving deploys ([Reddit Engineering](https://www.reddit.com/r/RedditEng/comments/1y9la6o/building_reddits_inference_platform_for_ai_at/)).

## 4. The Reusable Blueprint

Four patterns transfer directly to other engineering teams:

1. **Separate judgment from permission.** Let models produce findings and risk scores. Keep ownership, compliance, and merge gates inside deterministic files like `CODEOWNERS`.
1. **Aggregate worst-case ratings.** Run narrow reviewer personas and take the maximum risk rating across all of them. Never average warnings away.
1. **Pin approvals to commit SHAs.** Record the reviewed hash in metadata and expire approvals on every push. Keep auto-approval separate from auto-merge and auto-deploy.
1. **Pair speed with defect metrics.** Log isolated revert rates, follow-up fix PRs, and token cost per merged change alongside queue latency from day one.

## Try this in five minutes

Test Reddit's gating rules on your repository today using `git` and a spreadsheet or pen and paper:

1. Pull your last 20 merged PRs and write down hours from ready-for-review to merge plus changed file count.
1. Tag any PR touching billing, auth, migrations, infra config, or files outside the author's folder ownership as `NEEDS_HUMAN`.
1. Count how many remaining PRs stay small enough for a low-risk, low-to-medium complexity filter and compute that percentage.
1. Compare your eligible share to Reddit's 30.4% benchmark, and your routine wait time to Reddit's 11-hour human baseline versus 40-minute AI-approved median.
1. Read the result: below 15% eligible, fix `CODEOWNERS` before buying an AI reviewer. Above 25% with multi-hour wait times (Reddit's p90 was 19 hours before dropping under 1 minute), pilot shadow-mode reviews with commit-SHA pinning.

## Sources

- [We Let AI Approve PRs at Reddit. Here's What Happened.](https://www.reddit.com/r/RedditEng/comments/1y3wbkw/we_let_ai_approve_prs_at_reddit_heres_what/): Reddit Engineering (Natalie Swan, Nov. 23, 2026) on Snoofactor, Diffit, Code Lifecycle, 30.4% share, 40-minute vs 11-hour merges, 19-hour to under 1-minute p90, commit `1337c0d`, SOX exclusions, and flat SEV0/SEV1 trends.
- [Building Reddit's Inference Platform for AI at Scale](https://www.reddit.com/r/RedditEng/comments/1y9la6o/building_reddits_inference_platform_for_ai_at/): Reddit Engineering (Cedric Blondeau, Dec. 1, 2026) on Gazette Inference, 4T+ predictions/day, 11.5x GIS speedup, 44x fewer allocations, 7x Sixpacks throughput, 100x+ AOTI/fusion gain, and Gazette Benchmarks.
- [Reddit Q3 2026 Shareholder Letter (Exhibit 99.2)](https://www.sec.gov/Archives/edgar/data/1713445/000171344526000114/exhibit992q326.htm): SEC filing (Oct. 29, 2026) on $895.0M revenue, 91.5% gross margin, $363.8M operating cash flow, $1.2M CapEx, 130.3M DAUq, 58-hour to 5-second enforcement, and October search referral drop.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Deterministic policy gates separate the tall 11-hour human-review wait from the compact 40-minute AI-approved merge bar that now clears 30.4% of routine PRs.
- Geometry: Large left-to-right blocks spanning the frame: a wide dark 11-hour human-review block (`x=140`), a tall 19-hour p90 column (`x=500`), a vertical grey policy gate slab (`x=840`), one compact moss bar for the 40-minute AI-approved lane (`x=1060`), and a flat under-1-minute baseline strip (`x=1340`).
- Accent: `{{moss}}`, on the single 40-minute AI-approved bar sitting cleanly past the policy gate.
- Deliberate imperfection: The gate slab has an intentional 100-unit gap near the top representing the 30.4% routine lane passing without a human approver, while the lower wall stays solid to block risky and SOX-regulated PRs.
-->
