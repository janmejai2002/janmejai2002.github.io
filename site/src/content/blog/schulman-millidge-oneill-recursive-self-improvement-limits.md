---
title: 'John Schulman, Beren Millidge, and Charlie O''Neill on RSI Limits'
description: 'John Schulman, Beren Millidge, and Charlie O''Neill debate why RL entropy collapse and a millionfold sample-efficiency gap block recursive self-improvement.'
pubDate: 2026-12-15
publishedAt: '2026-12-15T11:21:08.242Z'
track: talks
question: 'Why do frontier RL models hit a wall on messy real-world work despite 17-hour benchmark horizons?'
heroImage: '../../assets/art/schulman-millidge-oneill-recursive-self-improvement-limits-light.webp'
heroImageDark: '../../assets/art/schulman-millidge-oneill-recursive-self-improvement-limits-dark.webp'
heroAlt: 'Concentric circular rings tightening around an off-center crimson hanko circle, with a broken outer dashed ring representing the sim-to-real gap.'
readingTime: '6 min read'
notionId: '437ced67-050a-8192-b5c3-f00edec489d4'
---
<div class="tldr">

## Executive TL;DR

- **The jagged capability loop:** John Schulman argues that AI labs repeatedly mistake narrow benchmark jumps for AGI because models still stall where judgment, self-checking, and messy context matter.
- **Millionfold sample-efficiency gap:** Beren Millidge estimates that weight updates in current models remain roughly a millionfold less sample-efficient than human learning, forcing labs to rely on data-center simulations that fail when tasks require live human interaction.
- **Cumulative vs. non-stationary work:** Charlie O'Neill separates cumulative tasks like training scripts (friendly to RL) from non-stationary domains like legal or corporate work that shift faster than context windows can track.
- **Benchmark reality check:** [METR's Time Horizon 1.1](https://metr.org/time-horizons/) places early frontier checkpoints around a 17-hour 50% horizon on clean tasks, yet warns that measurements above 16 hours saturate the suite and that real-world tacit context cuts effectiveness sharply.
- **Entropy collapse verified:** [2026 RLVR research](https://arxiv.org/pdf/2605.11491) confirms that policy entropy decays toward zero in GRPO training when entropy-decreasing updates outnumber exploratory ones, though [boundary-gating studies](https://arxiv.org/html/2606.15455v1) show this stems from overtraining on already-solved prompts.

</div>

## 1. The Core Argument in Three Sentences

Scaling reinforcement learning over verifiable environments pushed AI past pre-training diminishing returns, yet it has not triggered recursive self-improvement because real-world engineering is bottlenecked by messy, non-stationary context. Models can now solve multi-hour self-contained coding and math tasks in simulated sandboxes, but weight-update sample inefficiency and weak self-verification prevent them from learning continuously on the job like human colleagues. Until labs close the sim-to-real transfer gap and curb RL entropy collapse from narrow verifiers, frontier releases will keep producing impressive demos paired with modest 1.4x to 2x workplace productivity gains.

## 2. Five Timestamped Inflection Points

- **[02:02] Judgment Bottlenecks Behind the AGI Mirage:** John Schulman explains why every frontier launch triggers premature AGI claims that fade within weeks: `"you end up getting bottlenecked by the places where the model is weaker and where it has worse judgment or the models can't check themselves well enough"`. Even when an agent writes code far faster than a human, engineers cannot compound that speed 100x if they must constantly audit edge-case judgment failures.
- **[03:52] RL as a Discontinuity, Not Infinite Takeoff:** Comparing LLM scaling to Moore's Law, Charlie O'Neill notes `"we had this pre-training scaling law and then that was kind of hitting the diminishing returns and then we came up with RL and solved that"`. Just as semiconductor scaling needed discrete breakthroughs like EUV lithography to stay linear on a log plot, sustaining AI progress beyond current RL environments may require an architectural leap that existing LLMs cannot easily invent on their own.
- **[46:40] The Millionfold Weight-Update Efficiency Gap:** Beren Millidge identifies sample efficiency as the deepest technical blocker to self-improving agents running businesses or court cases: `"in terms of weight updates the sample efficiency of weight updates they just seem way far behind humans right like plausibly millionfold behind humans"`. Because labs need thousands of rollouts per skill, they depend on simulated data-center environments that break down whenever a task requires real-time negotiation with humans.
- **[48:12] Cumulative Coding vs. Non-Stationary Reality:** O'Neill distinguishes why AI research might automate faster than white-collar office work: `"the real world and the reason people are thinking so much about continue learning is it's not really a cumulative task"`. A training pipeline can lock in discoveries like Mixture of Experts or GRPO in Python scripts, whereas a legal associate or enterprise engineer operates inside shifting org charts, unwritten rules, and changing stakeholder incentives.
- **[86:45] RL Diversity Loss and Model Monoculture:** Schulman warns that post-training narrows creative breadth even as it sharpens constraint satisfaction: `"the diversity of their outputs is a lot lower after RL and they sort of develop these ticks"`. Because open-weight teams also distill heavily from Claude and a few frontier judges, models across the ecosystem increasingly converge on identical phrasing, character names, and stylistic crutches.

## 3. What Was Claimed vs. What Benchmarks Prove

| Claim in Debate (`PrSf7IOYu-I`) | Speaker Framing | What Primary Benchmarks & Papers Show |
| --- | --- | --- |
| **Long-horizon tasks hit a messiness wall** | Clean sandbox tasks scale fast, but real-world tacit context limits productivity uplift | [METR Time Horizons](https://metr.org/time-horizons/): 50% horizon reaches ~17 hr on early checkpoints, but tasks are self-contained and measurements above 16 hr are unreliable; worker survey shows 1.4x-2x median value gain |
| **RL collapses output entropy** | Schulman sees lower output diversity and stylistic ticks; Millidge blames simple verifiers | [OPEFO (arXiv:2605.11491)](https://arxiv.org/pdf/2605.11491): GRPO policy entropy drops toward zero early in training because entropy-decreasing token updates outweigh exploratory updates |
| **Pass@k drop means narrow capacity or overtraining** | Millidge argues entropy collapse is a data and judge artifact, not a flaw of RL itself | [BBG (arXiv:2606.15455v1)](https://arxiv.org/html/2606.15455v1): Under `n = 8` rollouts, small non-zero success saturates `Pass@256`; aggregate high-`k` `Pass@k` decline reflects overtraining on already-solved problems |
| **Sample-efficiency gap blocks continual learning** | Millidge estimates ~1,000,000x gap in weight-update efficiency vs. human development | [METR Methodology](https://metr.org/time-horizons/): Benchmarks explicitly exclude prior-context learning, confirming current evaluations test zero-shot contractor work instead of multi-month organizational onboarding |

Primary 2026 benchmarks largely validate the panel's skepticism. [METR's Time Horizon 1.1 documentation](https://metr.org/time-horizons/) emphasizes that its 2-hour to 17-hour task durations model what a skilled contractor with zero prior project context can finish from a crisp spec, leaving out the messy Slack threads, undocumented legacy code, and interpersonal coordination that dominate real engineering. Even on those clean tasks, METR flags that its current suite loses reliability above 16 hours because too few benchmark items sit in that upper tail, and its survey of 349 technical workers shows a median 1.4x to 2x value gain (far short of 100x autonomous takeoff).

On the training side, two independent arXiv studies confirm why Schulman and Millidge split over RL entropy collapse. [Token-level entropy-flow analysis](https://arxiv.org/pdf/2605.11491) proves mathematically that standard GRPO drives policy entropy toward zero unless updates are explicitly reweighted between entropy-increasing (`S+`) and entropy-decreasing (`S-`) tokens. Meanwhile, [Bayesian Boundary Gating](https://arxiv.org/html/2606.15455v1) backs Millidge's defense of RL as a method: RLVR genuinely expands the reasoning boundary when training budgets avoid wasting rollouts on already-solved prompts, meaning monoculture and brittle ticks come from lazy reward design and repetitive LLM-as-a-judge rubrics.

## 4. What This Changes for Applied Engineers

1. **Audit your tasks for "contractor cleanliness" before deploying autonomous agents.** If a workflow requires unwritten organizational context, shifting stakeholder preferences, or multi-week state, treat public 16-hour benchmark numbers as upper bounds and keep a human in the loop for spec translation and review.
1. **Stop distilling and grading with a single frontier judge.** Using one model family as both synthetic data generator and reward grader bakes its stylistic ticks and failure modes into your fine-tuned weights. Rotate diverse verifiers, prefer deterministic execution checks (unit tests, type checkers, schema validators), and track `Pass@k` alongside `Pass@1`.
1. **Separate cumulative automation from non-stationary workflows.** Invest heavily in RL or scripted agent loops where gains compound permanently in code (compiler passes, SQL optimization, CI repair). For non-stationary workflows like customer escalation or legal review, invest in structured retrieval and explicit state files instead of chasing online weight updates.
1. **Build internal 20-task "messy evals" with tacit context.** Public suites intentionally strip out prior conversation history and repository quirks; your internal evals should include them so you measure real judgment bottlenecks before rolling an agent out to a full team.

## Sources

1. [AI researchers debate how close we are to recursive self-improvement (Dwarkesh Patel)](https://www.youtube.com/watch?v=PrSf7IOYu-I)
1. [Task-Completion Time Horizons of Frontier AI Models (METR)](https://metr.org/time-horizons/)
1. [Understanding and Preventing Entropy Collapse in RLVR with On-Policy Entropy Flow Optimization (arXiv:2605.11491)](https://arxiv.org/pdf/2605.11491)
1. [Understanding Diversity Collapse in RLVR via the Lens of Overtraining (arXiv:2606.15455)](https://arxiv.org/html/2606.15455v1)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Reinforcement learning sharpens reasoning inside clean simulated boundaries, yet output entropy collapses toward a narrow monoculture before bridging the messy real-world gap.
- Geometry: Concentric circular rings representing expanding time horizons that tighten inward toward an off-center hanko core, intersected by a broken outer arc marking the sim-to-real boundary.
- Accent: hanko
- Deliberate imperfection: The outermost dashed ring breaks open on the upper-right quadrant, reflecting that clean benchmark horizons fail to close around non-stationary real-world work.
-->
