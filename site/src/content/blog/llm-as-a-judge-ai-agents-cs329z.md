---
title: 'LLM-as-a-Judge for AI Agents: Biases, pass^k, and Trace Graders'
description: 'Stanford CS329Z Lecture 13 breaks down unit tests, MT-Bench position bias (65% GPT-4 consistency), Length-Controlled AlpacaEval, and pass@k vs pass^k metrics.'
pubDate: 2026-12-04
publishedAt: '2026-12-04T10:36:26.680Z'
track: talks
question: 'When do unit tests, human panels, and LLM judges break down on multi-turn agents, and how do you calibrate them?'
heroImage: '../../assets/art/llm-as-a-judge-ai-agents-cs329z-light.webp'
heroImageDark: '../../assets/art/llm-as-a-judge-ai-agents-cs329z-dark.webp'
heroAlt: 'Minimal geometric schematic showing two unequal response bars in forward order on top and swapped order below, calibrated across a central vermilion hanko fulcrum.'
readingTime: '6 min read'
notionId: '42bced67-050a-8124-b07f-fb69894f9865'
---
<div class="tldr">

## Executive TL;DR

- Stanford lecturer John Yang splits agent verification into three regimes (programmatic unit tests, human panels, and LLM-as-a-Judge) and warns that no single grader fits every task ([Stanford CS329Z Lecture 13](http://www.youtube.com/watch?v=J61-q-mk9y0)).
- Reporting raw mean scores across multiple agent rollouts hides variance: `pass@k` measures whether a hard task is solved at least once, whereas `pass^k` measures whether an enterprise agent succeeds every single time.
- Unit tests stay cheap and deterministic, yet forcing them onto open-ended tasks makes prompts overly prescriptive unless you raise verification one abstraction level up to compiled CLI binaries (`ProgramBench`).
- Pairwise LLM judges suffer from severe position bias, verbosity bias, and self-preference: GPT-4 stays consistent in only 65 percent of order-swapped MT-Bench pairs without few-shot prompting ([arXiv 2306.05685](https://arxiv.org/pdf/2306.05685)).
- Extending judges from text outputs to interactive agentic trajectories (`WebVoyager`, `Agent-as-a-Judge`) catches UI and multi-step failures that static tests miss, though out-of-the-box trajectory graders remain noisy.

</div>

## 1. The Core Argument in Three Sentences

Choosing how to grade an AI agent forces a three-way trade-off between the determinism of unit tests, the nuance of human experts, and the scalability of LLM-as-a-Judge. Because multi-turn agents behave non-deterministically even at temperature zero and often break rigid test assertions with valid alternative solutions, naive averaging and brittle regex checks distort real capability. Reliable evaluation requires matching rollout aggregation (`pass@k` vs. `pass^k`) to deployment risk, debiasing LLM judges for position and length, and moving agentic verification up to behavioral or interactive trace checks.

## 2. Five Timestamped Inflection Points

### [00:13:46] Choosing `pass@k` vs. `pass^k` Based on Deployment Risk

Multi-turn agents rarely produce identical trajectories across retries, making single-run scores misleading. Yang contrasts `HumanEval`'s `pass@k` against `tau-bench`'s `pass^k` to show why metric choice must match product risk:

> "they chose to report pass K which is to account for variance and also because they care about the model simply solving the coding task at least once they don't care about sort of how reliable it is now if you use this metric in like a customer service setting that's going to be terrible right because you don't want your model to just succeed at least once on a user query you want it to succeed reliably given the same user query"

### [00:20:49] Lifting Unit Tests One Abstraction Level Up

Strict unit tests often inspect internal class or function signatures, rejecting valid architectural refactors. Using `ProgramBench` as an example, Yang shows how testing compiled CLI executables preserves determinism without dictating internal code structure:

> "in the setting with program bench you're not constraining on the implementation anymore you're saying like hey you can I I am just at a higher order of abstraction that is where I'm sort of doing my verification i'm not doing verification against what your codebase looks like i'm doing verification against what your codebase compiles into"

### [00:26:19] The Tug-of-War Between Prescriptive Prompts and Unit Tests

On white-collar tasks like `GDPval` financial spreadsheets or PowerPoint decks, writing deterministic pytest assertions forces authors to hardcode exact filenames and column letters in the prompt. Yang explains why human or LLM judges break that deadlock:

> "by virtue of making the verification for unit testing work your problem statement suddenly becomes super prescriptive so this sort of like tugofwar between the prescriptiveness of the problem statement and then sort of the comprehensiveness of the unit test you can kind of break out of it by having a human judge"

### [00:54:22] Position Bias in Pairwise LLM Judges

Swapping `Assistant A` and `Assistant B` in a pairwise prompt should never flip a rational verdict, yet LLM judges systematically favor the first slot. Yang flags order-swap consistency as a baseline diagnostic for any automated judge:

> "based on whether it's answer A or answer B this the A or B itself uh leads to sort of like uh inconsistencies in the judgment right so uh position bias of different language model judges that they've applied uh uh consistency is the percentage of cases where like when you swap the results like A becomes B B becomes A the model still answers with sort of like the like it's consistent in this preference"

### [01:09:37] Why Out-of-the-Box Trajectory Judges Fail on Agent Traces

As benchmarks shift toward `Agent-as-a-Judge`, teams hope a frontier VLM can watch screenshots or shell logs and grade success without handwritten unit tests. Citing computer-use trajectory studies, Yang notes that zero-shot trace grading still underperforms:

> "what this paper showed and this is um also kind of revealed in some of the coding agent trajectories as well um is that models are actually not particularly good out of the box at determining given a trajectory did the model sort of succeed at the task right so this kind of judgment against trajectory stuff did not work as well uh as we thought immediately"

## 3. What Was Claimed vs. What Benchmarks Prove

Published evaluation studies quantify both the severity of LLM judge biases and the cost of fixing them. In the foundational `MT-Bench` paper (`arXiv 2306.05685`), GPT-4 achieved only 65.0 percent order-swap consistency under a zero-shot pairwise prompt (versus 46.2 percent for GPT-3.5 and 23.8 percent for Claude-v1); adding three few-shot examples lifted GPT-4 consistency to 77.5 percent while multiplying API token costs by 4x ([arXiv 2306.05685](https://arxiv.org/pdf/2306.05685); [CASRAI](https://casrai.org/guides/llm-as-a-judge)). The same study measured self-enhancement bias (GPT-4 gave itself a 10 percent higher win rate and Claude-v1 gave itself a 25 percent boost), a 91.3 percent repetitive-list verbosity failure rate on GPT-3.5 and Claude-v1, and a 70 percent math-grading failure rate that dropped to 15 percent only when using a reference-guided judge.

Regression-based debiasing confirms Yang's point about `AlpacaEval` length bias. In *Length-Controlled AlpacaEval* (`arXiv 2404.04475`, COLM 2024), conditioning a generalized linear model on zero length difference removed verbosity gaming and raised Spearman rank correlation with human Chatbot Arena ratings from 0.94 to 0.98 ([arXiv 2404.04475](https://arxiv.org/abs/2404.04475)).

On the deterministic coding side, empirical audits corroborate `The SWE-bench Illusion` cited at [00:09:27]: weak partial test suites and pre-training memorization inflate static issue-resolution scores when agents recall prior commits or bypass unrun repository tests ([OpenReview SWE-Bench+](https://openreview.net/pdf/f39d33e424d2af8ca2a6e1380c41eddfcaa49122.pdf)). Similarly, multi-agent `Agent-as-a-Judge` surveys (`arXiv 2508.02994`) warn that while step-by-step trace grading aligns more closely with humans on multi-step artifacts, it introduces higher compute overhead and shared-backbone bias when the judge shares weights with the evaluated agent ([arXiv 2508.02994](https://arxiv.org/html/2508.02994v1)).

## 4. What This Changes for Applied Engineers

1. **Report `pass@k` or `pass^k` alongside mean scores.** Use `pass@k` for research and hard debugging tasks where one clean patch matters, and `pass^k` for customer-facing workflows where a 75 percent single-turn rate drops to 42 percent across three steps.
1. **Swap positions and use a cross-family, reference-guided judge.** Run every pairwise comparison in both `(A, B)` and `(B, A)` orders (marking flips as ties), supply a reference answer for math or code checks, and pick a judge from a different model family than the agent under test.
1. **Control for response length and test with `Autometrics` on niche domains.** Strip verbosity bias via length-controlled scoring, and bootstrap custom rubric judges from small pools of expert human labels when off-the-shelf prompts miss domain nuance.
1. **Grade compiled behavior before touching raw code style.** Whenever unit tests are feasible, assert against compiled outputs, CLI flags, or final database state (`tau-bench` style) so prompts stay concise and agents keep full architectural freedom.

## Sources

- [LLM-as-a-Judge: How to Grade AI Agents | Stanford CS329Z Lecture 13 with John Yang](http://www.youtube.com/watch?v=J61-q-mk9y0)
- [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (arXiv 2306.05685)](https://arxiv.org/pdf/2306.05685)
- [LLM-as-a-Judge: Biases, Validation, Reporting - CASRAI](https://casrai.org/guides/llm-as-a-judge)
- [Length-Controlled AlpacaEval: A Simple Way to Debias Automatic Evaluators (arXiv 2404.04475)](https://arxiv.org/abs/2404.04475)
- [SWE-Bench+: Enhanced LLM Coding Benchmark & The SWE-Bench Illusion - OpenReview](https://openreview.net/pdf/f39d33e424d2af8ca2a6e1380c41eddfcaa49122.pdf)
- [When AIs Judge AIs: The Rise of Agent-as-a-Judge Evaluation (arXiv 2508.02994)](https://arxiv.org/html/2508.02994v1)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

Minimal geometric diagram on warm paper illustrating pairwise LLM judge position-swap calibration: in the top register, two unequal horizontal response bars (long verbose bar on the left, compact bar on the right) are skewed toward the left slot; in the bottom register, the two bars are swapped and routed through a central vermilion hanko tie-breaker fulcrum that balances the verdict. No text, no labels, strict paper, ink, border, and hanko palette.
-->
