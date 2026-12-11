---
title: 'Gemini 4 Argon Keynote: 1M Output Tokens and a 63-Day Shelf Life'
description: 'Argon''s 1M-token single-step decode and 77.9% DeepSWE score are real, yet Terminal-Bench 4.1 puts it 14th and Google retires the endpoint 63 days after GA.'
pubDate: 2026-12-11
publishedAt: '2026-12-11T09:41:07.809Z'
track: talks
question: 'What holds up in the Gemini 4 Argon keynote when you check 1M-token costs, Terminal-Bench 4.1, and model lifespans?'
heroImage: '../../assets/art/gemini-4-argon-keynote-1m-tokens-63-day-shelf-life-light.webp'
heroImageDark: '../../assets/art/gemini-4-argon-keynote-1m-tokens-63-day-shelf-life-dark.webp'
heroAlt: 'A geometric diagram on paper comparing a stepped lower reasoning track in ink against an upper hanko beam that fractures at a vertical cutoff line into an offset dashed redirect path.'
readingTime: '7 min read'
notionId: '433ced67-050a-81c8-8528-c5c7ad799b00'
---
<div class="tldr">

## Executive TL;DR

- Google DeepMind's [Gemini 4 Argon keynote](https://www.youtube.com/watch?v=Jh6mgf9M06M) centers on single-step 1,000,000-token output decode, automated post-training agents, and a three-to-four-week release cadence.
- Official benchmarks in the [Google DeepMind announcement](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-argon/) report 77.9% on DeepSWE v1.1, 91.7% on LVBench, 68% on CWE-bench v1, and over 300 TiB of fleet memory savings.
- Independent testing on [Terminal-Bench 4.1](https://www.tbench.ai/) places Gemini 4 Argon (high) 14th at 55.5% resolution rate (2.8B tokens, USD 1.1k), behind Gemini 4 Carbon (64.5%) and GPT-6.2 Sol (61.5% at USD 0.3k).
- Standard pricing on [Google AI Studio](https://aistudio.google.com/docs/pricing) doubled on December 1, 2026 to USD 4.00 input and USD 20.00 output per million tokens, making a full 1M-token output cost USD 20.00.
- The [Gemini API deprecation schedule](https://aistudio.google.com/docs/deprecations) retires `gemini-4-argon` on December 15, 2026, just 63 days after its October 13 general release, auto-routing calls to `gemini-4-carbon`.

In the 30-minute [Gemini 4 Argon keynote](https://www.youtube.com/watch?v=Jh6mgf9M06M) on Google for Developers, Logan Kilpatrick interviews Josh Woodward, Melvin Johnson, Sergey Brin, and Tulsee Doshi on how Google built its first Gemini 4 reasoning release. Recorded as Argon rolled out to cyber defenders and internal teams, the talk skips consumer demos to focus on post-training bottlenecks, silent hardware faults, and why 64,000 output tokens failed on hard math and refactoring.

Two months later, public leaderboards, API billing tables, and Google's deprecation calendar let engineers audit every major claim.

</div>

## 1. The Core Argument in Three Sentences

Google DeepMind argues that raising single-step output capacity to 1,000,000 tokens gives reasoning models continuous headroom to finish long-horizon math, kernel migration, and vulnerability patching in one trajectory. Internally, that capability came from pairing a three-to-four-week candidate graduation cycle with agents that monitor training runs, curate data, and feed model outputs into the next generation. For external teams, the keynote frames Argon as the start of an era where inference QPS and evaluation quality replace raw chip counts as the primary constraint on model progress.

## 2. Five Timestamped Inflection Points

### [01:48] Cyber defense with Wiz Scan for Good and Fairwind

The panel opens by noting that external access started with security teams through Google's Fairwind program and Wiz's Scan for Good initiative, saying they had been "working with whiz which is an internal um cyber security company through their scan forgood program to actually already start identifying and patching vulnerabilities across a bunch of critical systems" ([01:48](https://www.youtube.com/watch?v=Jh6mgf9M06M)). The [launch post](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-argon/) confirms Wiz used Argon under Scan for Good to uncover a severe vulnerability exposing personal data in hospital healthcare software worldwide that earlier frontier models missed.

### [02:55] 100,000 internal users and the recursive improvement loop

Sergey Brin credits internal dogfooding and self-assisted research for the jump: "we have like 100,000 amazing engineers who are using the model... before Gemini 4 when we had um flash 3.6 3.7 3.8 eight uh we're starting to get onto that RSI treadmill and now the you know our researchers and the model work hand in hand to make the next version of the model" ([02:55](https://www.youtube.com/watch?v=Jh6mgf9M06M)). At [04:50](https://www.youtube.com/watch?v=Jh6mgf9M06M), Tulsee Doshi adds that the team runs on a "fast three to four week cycle you know every couple of weeks we have candidates every 3 weeks we can graduate some promising ones."

### [05:40] Professional writers marking up AI slop into goldens

Josh Woodward addresses prose quality directly: "there's AI slop everywhere the you know loadbearing phrases to be honest listification all this stuff and so we made a real concerted effort to really try to just stamp that out... we've worked with a bunch of professional writers and they've just been marking up the model output and we turn those into goldens and we climb on that" ([05:40](https://www.youtube.com/watch?v=Jh6mgf9M06M)). Converting line-edited human markups into golden reward signals turned style habits like repetitive list formatting into measurable regressions.

### [10:10] Argon catching silent HBM corruption missed by ECC

Discussing agents monitoring training runs ([08:00](https://www.youtube.com/watch?v=Jh6mgf9M06M)), the panel recounts a hardware bug where hero runs entered bad states. At [10:10](https://www.youtube.com/watch?v=Jh6mgf9M06M), they explain: "one of the engineers actually sent the problem to Argon and it found an actual issue in the hardware we took it back to the hardware team... and they actually went back to the provider and found corrupted HPM... and then the ECC does not catch this corruption" (auto-captioned HPM for high-bandwidth memory, HBM). At [20:50](https://www.youtube.com/watch?v=Jh6mgf9M06M), they note internal post-training teams now ask for 10 to 15 QPS of Argon capacity to generate synthetic data before asking for raw chips.

### [22:45] Single-step 1,000,000 output tokens

Melvin Johnson highlights the jump to "industryleading 1 million output tokens" ([22:45](https://www.youtube.com/watch?v=Jh6mgf9M06M)), adding that on high reasoning effort, "we've actually seen a non-trivial percentage of trajectories hitting that limit on eval" ([24:00](https://www.youtube.com/watch?v=Jh6mgf9M06M)). At [25:15](https://www.youtube.com/watch?v=Jh6mgf9M06M), Sergey Brin clarifies: "when we say now a million output tokens we mean sort of over a single step because our old you know 3.8 flash could do a million tokens so if it does this step then that step." Brin notes that a 1M-token single step targets extreme math problems and could take "half a million seconds that's like a full week or so" ([26:05](https://www.youtube.com/watch?v=Jh6mgf9M06M)).

## 3. What Was Claimed vs. What Benchmarks Prove

Checking the keynote against independent leaderboards, Google's engineering metrics, and live API docs shows genuine capability gains alongside steep operational trade-offs.

| Claim or capability | Keynote framing | Published or independent evidence | Verdict |
| --- | --- | --- | --- |
| Long-horizon coding | Migrates C/C++ repos and optimizes systems | 77.9% on DeepSWE v1.1; 2.7x faster Rust `libgav1` | Verified on Google evals |
| Agentic CLI execution | Frontier coding partner across real tasks | 55.5% ± 2.8% on Terminal-Bench 4.1 (14th place) | Trails newer rivals |
| Cybersecurity defense | Finds bugs missed by prior models | 68% on CWE-bench v1 (tied 1st); Wiz hospital find | Verified |
| 1M-token decode | Enables deep single-step reasoning | Standard output rate doubled to USD 20 per 1M tokens | High cost and latency |
| 3-to-4-week cadence | Graduates candidates every few weeks | GA Oct 13, 2026; shutdown Dec 15, 2026 (63 days) | Verified, high churn |

Google's [September 30 announcement](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-argon/) backs up the internal stories with concrete measurements: 77.9% on DeepSWE v1.1, 51.3% (#1) on Zapier's AutomationBench, 91.7% on LVBench, and a tie for first on CWE-bench v1 at 68%. Across Google's fleet, Argon agents freed over 300 TiB of data-center memory (500 TiB to 1 PiB estimated total savings) and rewrote 32,000 lines of `libgav1` SIMD code into safe Rust running 2.7x faster than the prior Rust port.

Independent benchmarks show how fast the frontier moved afterward. On [Terminal-Bench 4.1](https://www.tbench.ai/), `Gemini 4 Argon(high)` in Antigravity CLI scored 55.5% ± 2.8% across 2.8B tokens at USD 1.1k run cost, ranking 14th. That beat `Gemini 3.8 Flash(high)` at 18.2% ± 3.4% (rank 41, 17.2B tokens, USD 1.8k). Within weeks, however, Argon trailed `Gemini 4 Carbon(high)` at 64.5% ± 3.2% (rank 4, USD 1.4k), `Gemini 4 Neon(xhigh)` at 61.2% ± 2.8% (rank 8, USD 1.9k), and `GPT-6.2 Sol(max)` at 61.5% ± 2.8% using 1.1B tokens for USD 0.3k (rank 7), while `Copilot Fusion(max)` led at 71.2% ± 2.9% (USD 2.0k).

The economics of 1,000,000-token output decode are equally stark. Per [Google AI Studio pricing](https://aistudio.google.com/docs/pricing), `gemini-4-argon` has no Free tier and bills thinking tokens as output. Introductory Paid Tier rates were USD 2.00 input and USD 10.00 output per million tokens through November 30, 2026. On December 1, 2026, standard rates doubled to USD 4.00 input and USD 20.00 output (USD 36.00 output on Priority tier). A single trajectory hitting the 1,000,000-token cap costs USD 20.00 in output alone, and Brin's 500,000-second figure equals 5.79 days of continuous decode at roughly 2 tokens per second.

Doshi's three-to-four-week graduation cadence also produced a 63-day production lifespan for Argon. The [Gemini API deprecations table](https://aistudio.google.com/docs/deprecations) lists `gemini-4-argon` as released on October 13, 2026 and scheduled for shutdown on December 15, 2026, after Google shipped `gemini-4-carbon` (November 10), `gemini-4-hydrogen` (November 12), and `gemini-4-neon` (November 18). On December 15, remaining `gemini-4-argon` requests auto-route to `gemini-4-carbon` at Carbon rates.

## 4. What This Changes for Applied Engineers

1. **Budget for thinking-token ceilings alongside prompt length.** Because `gemini-4-argon` and `gemini-4-carbon` bill reasoning tokens at USD 20.00 per million output tokens on Standard tier ([pricing docs](https://aistudio.google.com/docs/pricing)), an unguarded `high` reasoning setting can turn one loop into a USD 20.00 call. Cap `max_output_tokens` per task class and use Flex or Batch tiers (USD 10.00 output) for offline jobs.
1. **Design evaluation harnesses for 60-day model churn.** A 63-day window between GA launch (October 13) and shutdown (December 15) breaks static prompt tuning. Keep golden eval suites automated to validate silent redirects like `gemini-4-argon` to `gemini-4-carbon` or test faster `gemini-4-neon` (USD 15.00 output) before cutover.
1. **Reserve 1M-token single-step decode for offline verification.** Interactive coding agents rarely need multi-day steps when `GPT-6.2 Sol` (USD 0.3k on Terminal-Bench 4.1) or `Gemini 4 Carbon` resolve more tasks with fewer tokens. Save massive single-step budgets for compiler-verified migrations, proofs, and security audits.

## Sources

- [Gemini 4 Argon: What's new and what's next (Google for Developers)](https://www.youtube.com/watch?v=Jh6mgf9M06M) - Keynote transcript and timestamps `[01:48]` to `[26:15]`
- [Gemini 4 Argon: our next era of frontier intelligence (Google Blog)](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-argon/) - Official DeepSWE v1.1, LVBench, AutomationBench, CWE-bench v1, Wiz, and `libgav1` metrics
- [TERMINAL-BENCH 4.1 Leaderboard](https://www.tbench.ai/) - Independent agent resolution rates, token counts, and run costs
- [Gemini Developer API pricing (Google AI Studio)](https://aistudio.google.com/docs/pricing) - Standard, Batch, Flex, and Priority rates for Argon, Carbon, and Neon
- [Gemini deprecations (Google AI Studio)](https://aistudio.google.com/docs/deprecations) - October 13 release, December 15 shutdown, and auto-routing to `gemini-4-carbon`

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A single-step 1,000,000-token reasoning beam gains continuous depth over segmented 64K-token steps, yet fractures at day 63 when rapid model cadence forces traffic onto a successor track.
- Geometry: Left-to-right calibrated timeline grid (`{{border}}`) holding a segmented multi-step staircase along the bottom (`{{ink}}`) and a single continuous horizontal decode corridor (`{{hanko}}`) above it that hits a vertical 63-day deprecation line (`{{ink}}`) and breaks into a dashed redirect path.
- Accent: {{hanko}}
- Deliberate imperfection: At three-quarters across the plate, the solid `{{hanko}}` decode beam stops abruptly against a vertical hairline and shifts downward into an offset dashed `{{border}}` track, marking the December 15 endpoint cutover.
-->
