---
title: 'Amazon Ergo Beat Opus 5.5 on DeepSWE but Ranked 26th of 27'
description: 'Amazon Ergo beat Claude Opus 5.5 on DeepSWE (74.2% vs 71.3%) at USD 1/USD 3 per million tokens, yet finished 26th of 27 on Surge AI''s sudo L7 coding benchmark.'
pubDate: 2026-12-28
publishedAt: '2026-12-28T00:23:09.557Z'
track: technical
question: 'Should I swap Claude Opus 5.5 for Amazon Ergo in coding agents, or is its DeepSWE score misleading?'
keywords:
  - 'Amazon Ergo coding benchmark'
  - 'Amazon Ergo vs Claude Opus 5.5'
  - 'DeepSWE vs sudo L7'
  - 'AI coding model eval'
  - 'LLM benchmaxxing test'
heroImage: '../../assets/art/amazon-ergo-deepswe-vs-sudo-l7-opus-5-5-light.webp'
heroImageDark: '../../assets/art/amazon-ergo-deepswe-vs-sudo-l7-opus-5-5-dark.webp'
heroAlt: 'Six horizontal benchmark bars compare against a vertical reference line with only the top bar protruding slightly in mizu, paired with a vertical 27-notch rank ladder on the right where the mizu marker sits at the 26th slot near the bottom.'
readingTime: '8 min read'
notionId: '444ced67-050a-81e5-9f93-e95312da4dc0'
---
<div class="tldr">

## Executive TL;DR

- Do not swap Claude Opus 5.5 for Amazon Ergo as your default coding-agent model based on its 74.2% DeepSWE score, because Ergo finished 26th of 27 models on Surge AI's `sudo L7` behavioral coding benchmark and trails Opus 5.5 by 20 to 40 points on Amazon's own harder coding evals. Keep Opus 5.5 for multi-file engineering and reserve Ergo for text-only instruction following or a 10-bug bake-off on your own repository first.
- Launched on December 1, 2026 by [Amazon Frontier Model Research](https://www.aboutamazon.com/amazon-ergo), Ergo 1.0 is an open-weights 1.1T-parameter Mixture-of-Experts model (55B active per token, 1M context, 128K max output, text-only) priced on Amazon Bedrock at USD 1 input, USD 0.03 cached input, and USD 3 output per million tokens.
- On [Surge AI's benchmark suite](https://surgehq.ai/blog/amazon-ergo-coding-benchmarks), Claude Opus 5.5 beats Ergo on all 13 evaluations, including `Tuesday@Work` (70.2 vs. 47.1), `Chartography` (89.6% vs. 37.3%), and `DAYJOB: Healthcare` (48.3% vs. 4.4%), while smaller open model Inkling 2 Small beats Ergo on `sudo L7` (14.1% vs. 9.7%).
- Even inside [Amazon's own launch benchmarks](https://www.testmuai.com/blog/amazon-ergo/), Opus 5.5 leads Ergo by 19.9 points on Amazon internal AI SWE (85.3% vs. 65.4%), 30.8 points on FrontierSWE v2 (62.3% vs. 31.5%), and 39.9 points on Terminal-Bench Science 0.1 (61.2% vs. 21.3%).
- Always-on reasoning tokens are billed as output on Ergo, so failed first attempts (about 35 of every 100 tasks on Amazon's own AI SWE) and retry loops can shrink the list-price gap against Opus 5.5. How much depends on your own costs, as the worked example below shows.

</div>

## A Narrow DeepSWE Win, Wide Losses on Other Evals

When [Amazon introduced Ergo 1.0](https://www.aboutamazon.com/amazon-ergo) on December 1, 2026, one headline number traveled across engineering Slack channels: Ergo scored 74.2% pass@1 on DeepSWE, edging out Claude Opus 5.5 at 71.3% and GPT-6 Astra at 71.2%. At USD 1 input and USD 3 output per million tokens on Amazon Bedrock, a model beating Opus 5.5 on a flagship software engineering benchmark looked like an instant drop-in replacement.

Pulling the rest of Amazon's own launch table alongside [DataCamp's benchmark summary](https://www.datacamp.com/blog/amazon-ergo), [TestMuAI's full-table review](https://www.testmuai.com/blog/amazon-ergo/), and [Surge AI's independent evaluation](https://surgehq.ai/blog/amazon-ergo-coding-benchmarks) tells a very different story. DeepSWE is the outlier, not the trend:

| Benchmark | Evaluator | Amazon Ergo (%) | Claude Opus 5.5 (%) | Ergo vs. Opus Gap (pts) |
| --- | --- | --- | --- | --- |
| DeepSWE (pass@1) | Amazon FMR | 74.2 | 71.3 | +2.9 |
| AutomationBench-AA (score) | Public leaderboard | 70.0 | 69.5 | +0.5 |
| Amazon internal AI SWE (pass@1) | Amazon FMR | 65.4 | 85.3 | -19.9 |
| FrontierSWE v2 | Amazon FMR | 31.5 | 62.3 | -30.8 |
| Terminal-Bench Science 0.1 (pass@1) | Amazon FMR | 21.3 | 61.2 | -39.9 |
| Tuesday@Work Intelligence Index | Surge AI | 47.1 | 70.2 | -23.1 |
| Chartography | Surge AI | 37.3 | 89.6 | -52.3 |
| DAYJOB: Healthcare | Surge AI | 4.4 | 48.3 | -43.9 |

The sharpest reversal hit on Surge AI's behavioral coding benchmark, `sudo L7`. While Amazon's model card shows Ergo beating both Opus 5.5 (74.2% vs. 71.3%) and Inkling 2 Small (74.2% vs. 67.3%) on DeepSWE, [Surge AI reported](https://surgehq.ai/blog/amazon-ergo-coding-benchmarks) that Ergo scored just 9.7% on `sudo L7`, finishing 26th out of 27 tested models. Inkling 2 Small scored 14.1% on `sudo L7` and won 8 of 12 Surge benchmarks against Ergo. Across all 13 Surge benchmarks, Opus 5.5 beat Ergo without a single loss. One caution: [Surge sells benchmarks and training data](https://theproletimes.com/en/2026/12/21/ergo-ahead-of-opus-5-5-on-deepswe-26th-of-27-at-surge), so these are one vendor's numbers, just as DeepSWE here is Amazon's own run.

Even among open-weight peers on Amazon's own 12-benchmark launch table, [TestMuAI's audit](https://www.testmuai.com/blog/amazon-ergo/) found that Kimi K3.1 Pro beat Ergo on 8 of 9 public benchmarks (including DeepSWE at 77.9% vs. 74.2% and Terminal-Bench Science 0.1 at 35.7% vs. 21.3%), while Ergo ranked 6th of 8 open-weight models on `GDPval-AA` (86.2).

Why does a model climb one public coding benchmark while collapsing on harder or unseen ones? Surge AI points to the gap between narrow hill-climbing and true generalization. In their own `GDP.pdf` post-training experiment (1,465 single-PDF tasks with zero tools), a model learned a transferable planning habit (checking what information it lacked before calculating) that boosted performance on `GDPval` multi-file workspace tasks containing no PDFs at all. When post-training instead overfits a single public coding harness, pass@1 can rise on that benchmark while real repository judgment stays flat. Surge raises this as a general worry. It does not show that this is what happened with Ergo.

## Why Cheap Per-Million Tokens Vanish in Coding Loops

On paper, Ergo's pricing on Amazon Bedrock is hard to ignore: USD 1 per million input tokens, USD 0.03 per million cached input tokens, and USD 3 per million output tokens across Standard, Flex, and Batch tiers (compared with Opus 5.5's USD 4 input and USD 20 output list rates). That is a 4x discount on input and a 6.7x discount on output, paired with 400+ output tokens per second on Bedrock (and 2,200 tokens per second in unpriced Trainium3SR Turbo preview).

Three operational realities shrink that savings in production coding agents:

- **Always-on reasoning bills as output.** As [TestMuAI notes from Ergo's Hugging Face card](https://www.testmuai.com/blog/amazon-ergo/), Ergo always reasons, adding hidden thinking tokens even on simple edits. Because thinking tokens are billed at the output rate, a verbose model that loops through extra turns burns through its per-token advantage.
- **First-pass failures multiply wall-clock and human cost.** On Amazon's own internal AI SWE set, Ergo averages 14.3 minutes and USD 1.41 per task at a 65.4% pass@1 rate. That means roughly 35 of every 100 tasks fail on the first attempt, versus roughly 15 of 100 for Opus 5.5 (85.3%). One extra engineer review cycle or manual debugging session costs far more than the few dollars saved on API tokens.
- **Text-only input breaks visual workflows.** Ergo accepts text only (no screenshots, UI mockups, or architecture diagrams). Any frontend or full-stack agent loop that passes browser screenshots or chart captures into context must either strip images or route elsewhere.

## Where Ergo Works and Where Behavioral Evals Diverge

Dismissing Ergo across the board would be just as sloppy as trusting DeepSWE alone. Two pieces of evidence define where Ergo earns a real slot in an engineering stack.

First, [Surge AI explicitly highlights Ergo's strength on instruction following](https://surgehq.ai/blog/amazon-ergo-coding-benchmarks): it scores 52.5% on `ComplexConstraints` at just USD 0.09 per task. Only Hy4 and GLM 5.3 score higher among open-weight peers, and both cost more. On `DAYJOB: Law`, Ergo finishes second among open-weight models at 7.4% for USD 1.07 per task (trailing Kimi K3.1 Pro at 22.0% for USD 3.92). For high-volume text-only formatting, structured rule checking, or boilerplate generation inside an AWS Bedrock VPC, 400+ tokens per second at USD 1 / USD 3 is genuinely useful.

Second, engineers should read behavioral coding benchmarks like `sudo L7` with a skeptical eye too. Surge AI has not published Opus 5.5's exact raw `sudo L7` percentage in its summary post, and behavioral evals intentionally grade senior-engineer habits such as pushing back on vague or overengineered specs. Some teams want a coding agent to challenge requirements; other teams want strict obedience when prototyping fast scripts. Neither a single public pass@1 score (DeepSWE) nor a single behavioral rank (26th of 27) should replace testing against your own merged pull requests.

## Run This 10-Bug PR Bake-Off Before Swapping Opus

Before changing your default model in Claude Code, OpenCode, or Bedrock, run a 10-bug bake-off on real work your team already shipped (a pattern also echoed in [The Prole Times's summary of Surge's findings](https://theproletimes.com/en/2026/12/21/ergo-ahead-of-opus-5-5-on-deepswe-26th-of-27-at-surge)):

1. **Pull 10 real bugs merged in the last 30 days.** Pick multi-file fixes with automated tests, check out the commit immediately before each fix, and strip all hints from the commit message into a plain issue prompt.
1. **Freeze identical caps for both models.** Run Amazon Ergo (`amazon.ergo-1.0` on Bedrock) and Claude Opus 5.5 with the same prompt, tool list, max-turn limit, and no image inputs.
1. **Score every run on four hard gates.** Record (a) whether existing and new tests pass without manual steering, (b) whether the agent avoided timeout loops, (c) whether a human reviewer would merge the PR as-is, and (d) total billed tokens including always-on reasoning tokens.
1. **Route by task class, not hype.** Promote Ergo only for task classes where it clears at least 8 of 10 PRs cleanly at lower total engineer-plus-token cost; keep Opus 5.5 on ambiguous refactors and visual debugging.

A small Python scorecard script keeps the bake-off honest by comparing merge rate and effective cost per *merged* PR rather than cost per attempt. Only the USD 1.41 is a published figure, from Amazon. The merge counts, the USD 8.50 per Opus task and the USD 15 review cost are placeholders, so replace them with your own:

```python
def effective_cost_per_merged_pr(attempts, merged, avg_task_usd, review_cost_usd=15.0):
    total_api_usd = attempts * avg_task_usd
    failed_review_usd = (attempts - merged) * review_cost_usd
    return round((total_api_usd + failed_review_usd) / merged, 2)

ergo = effective_cost_per_merged_pr(10, 6, 1.41)
opus = effective_cost_per_merged_pr(10, 8, 8.50)
print(f"Effective USD per merged PR: Ergo (6/10): {ergo} | Opus (8/10): {opus}")
```

With these placeholder numbers, Ergo costs USD 12.35 per merged PR and Opus USD 14.38. Ergo is still cheaper, but by about 14%, far less than its token prices suggest. The answer flips easily: at USD 20 per failed review, Ergo costs USD 15.68 and Opus USD 15.62. That is why your own merge rate and review cost matter more than the price list.

## Try this in five minutes

You can check whether your team's current coding workload is safe to test on Amazon Ergo today using `git` and a sheet of paper (zero API cost):

1. Run `git log --merges -n 10 --stat` in your main repository to list the last 10 merged pull requests.
1. Mark each PR with two columns on paper: `Files Touched` and `Needs Visual / Ambiguous Spec?` (yes if the ticket included screenshots, UI tweaks, or missing requirements).
1. Count how many of the 10 PRs are pure text-only, well-specified rule or boilerplate changes versus multi-file bug fixes with ambiguous requirements.
1. Compute your break-even merge rate using the USD 1.41 per-task Ergo benchmark figure plus your team's real cost of one wasted code review (for example, 15 minutes of senior engineer time).
1. **How to read the result:** If 7 or more of your last 10 PRs require screenshots, cross-module judgment, or ambiguous spec interpretation, keep Claude Opus 5.5 as your default coding agent and skip migrating. If at least half are well-specified, text-only constraint tasks, run the 10-bug bake-off above on that narrow slice before routing production traffic to Ergo.

**Correction, 28 December 2026:** The first version did not say that several numbers in the cost example were made up for illustration, or that Ergo still came out cheaper with them. It also left out that Surge sells benchmarks, and one heading miscounted the results.

## Sources

- [Introducing Amazon Ergo: A fast, cost-effective open-weights model](https://www.aboutamazon.com/amazon-ergo) - Primary December 1, 2026 Amazon Frontier Model Research launch page documenting Ergo's 1.1T total / 55B active MoE architecture, 1M context, 128K output, DeepSWE (74.2% vs. Opus 5.5 71.3%), FrontierSWE v2 (31.5%), Terminal-Bench 4.0 (46.2%), Terminal-Bench Science 0.1 (21.3% vs. Opus 61.2%), ProgramBench (23.5%), AutomationBench-AA (70.0 vs. 69.5), and AI SWE (65.4%, 14.3 min, USD 1.41/task).
- [Amazon Ergo vs. Claude Opus on Coding Benchmarks - Surge AI](https://surgehq.ai/blog/amazon-ergo-coding-benchmarks) - Primary Surge AI evaluation reporting Ergo's 26th-of-27 rank on `sudo L7` (9.7% vs. Inkling 2 Small 14.1%), Opus 5.5 winning all 13 Surge benchmarks (`Tuesday@Work` 70.2 vs. 47.1, `Chartography` 89.6% vs. 37.3%, `DAYJOB: Healthcare` 48.3% vs. 4.4%), Ergo's instruction-following result (`ComplexConstraints` 52.5% at USD 0.09; `DAYJOB: Law` 7.4% at USD 1.07), and the `GDP.pdf`-to-`GDPval` generalization experiment.
- [Amazon Ergo AI Model: Specs, Price, Benchmarks and Testing - TestMuAI](https://www.testmuai.com/blog/amazon-ergo/) - December 2, 2026 technical breakdown confirming Bedrock Global pricing (USD 1 input, USD 0.03 cached, USD 3 output per million tokens), text-only input limitation, always-on reasoning billed as output, 400+ tok/s speed (2,200 tok/s Turbo preview), Amazon AI SWE Opus 5.5 score (85.3%), and Kimi K3.1 Pro leading 8 of 9 public benchmarks.
- [Amazon Ergo: Features, Benchmarks, Pricing, and Access - DataCamp](https://www.datacamp.com/blog/amazon-ergo) - December 2, 2026 launch breakdown confirming Claude Opus 5.5's 62.3% FrontierSWE v2 score against Ergo's 31.5%.
- [Ergo: ahead of Opus 5.5 on DeepSWE, 26th of 27 at Surge - The Prole Times](https://theproletimes.com/en/2026/12/21/ergo-ahead-of-opus-5-5-on-deepswe-26th-of-27-at-surge) - Summary highlighting the 10-hard-bugs merged-PR verification test on real repositories.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Amazon Ergo edges past Claude Opus 5.5 on a single public coding benchmark while trailing sharply across harder evaluations and sinking to 26th of 27 on behavioral coding.
- Geometry: Six horizontal benchmark bars on the left measured against a vertical Opus reference axis (top bar protruding slightly past the axis for DeepSWE, five lower bars falling far short for AI SWE, FrontierSWE v2, Terminal-Bench Science, Tuesday@Work, and Chartography), paired on the right with a vertical 27-notch leaderboard ladder.
- Accent: {{mizu}}
- Deliberate imperfection: Only the top DeepSWE bar pokes past the Opus reference line in mizu, while the matching mizu marker on the right-hand 27-notch ladder drops all the way to notch 26 of 27.
-->
