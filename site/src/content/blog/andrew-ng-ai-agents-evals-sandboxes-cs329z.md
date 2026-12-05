---
title: 'Andrew Ng on AI Agents: Evals, Sandboxes, and Jagged Intelligence'
description: 'Andrew Ng and Diyi Yang break down eval-driven agent development, why Ng stopped reviewing code by eye, and why unguarded chatbots cut exam scores 17%.'
pubDate: 2026-12-05
publishedAt: '2026-12-05T08:21:39.707Z'
track: talks
question: 'When can teams skip eye-review for sandboxed tests, and where does jagged intelligence keep humans in charge?'
heroImage: '../../assets/art/andrew-ng-ai-agents-evals-sandboxes-cs329z-light.webp'
heroImageDark: '../../assets/art/andrew-ng-ai-agents-evals-sandboxes-cs329z-dark.webp'
heroAlt: 'Minimal geometric schematic showing tall solid verifiable-task bars alternating with low dashed judgment-task bars on the left, paired with a vermilion-gated sandbox frame on the right.'
readingTime: '6 min read'
notionId: '42dced67-050a-8129-8eff-fb3e5434c767'
---
<div class="tldr">

## Executive TL;DR

- Andrew Ng argues that disciplined error analysis and eval-driven development separate teams shipping production agents from teams stuck at 80 percent prototype accuracy ([Stanford CS329Z Fireside Chat](https://www.youtube.com/watch?v=aDHf1r6ZZRA)).
- Early projects require quick, sandboxed prototypes to expose real failure modes like undocumented API rate limits, before shifting into golden datasets and CI regression suites.
- Because reinforcement learning with verifiable rewards (`RLVR`) targets deterministic checkers, intelligence remains jagged: AI excels at unit-tested code while lagging on open-ended architecture and business judgment.
- Ng has stopped writing and reviewing most code by eye, relying on hard directory sandboxes and tests, while Diyi Yang warns that AI-reviewing-AI without formal guarantees risks silent vulnerabilities.
- Standard chatbots harm skill acquisition by enabling cognitive offloading: UPenn's field study found unguarded GPT-4 practice cut closed-book exam scores by 17 percent ([PNAS 2025](https://www.pnas.org/doi/10.1073/pnas.2422633122)).

</div>

## 1. The Core Argument in Three Sentences

Building reliable AI agents requires mastering two opposing engineering gears: launching fast, sandboxed prototypes to uncover empirical failures, then locking in golden evaluation sets and CI regression tests to climb from 80 percent to production reliability. Because modern post-training accelerates wherever automated verifiers exist, AI capability is deeply jagged, leaving software architecture trade-offs, product judgment, and organizational know-how firmly in human hands. To prevent human bottlenecks without sacrificing safety, engineers must pair deterministic filesystem sandboxes and concise code generation with learning workflows that preserve human judgment instead of offloading it to chatbots.

## 2. Five Timestamped Inflection Points

### [00:03:00] Mastering Both Quick Prototypes and Golden Eval Sets

Teams routinely fail at one of two extremes: either tweaking prompts endlessly in `Codex` or `Claude Code` without regression suites, or over-engineering enterprise specs before running a single prompt. Ng maps the transition across project maturity:

> "in an early stage project you should be building quick and dirty prototypes and then in a late stage project you should be building golden sets and very rigorous eval you know CI regression testing and it turns out that the best practice evolves in a continuous way from the quick and dirty let's just try look at it fix something change the prompt to then using these frankly slower but more rigorous processes"

### [00:16:00] Jagged Intelligence Splits Verifiable Tasks from Judgment Tasks

AI breakthroughs in Olympiad math and competitive coding tempt leaders to extrapolate across every white-collar role. Ng explains why automated RL gyms widen the gap between verifiable domains and ambiguous decision-making:

> "intelligence is jagged uh meaning AI is really good at some things and really bad at other things that people would have thought if you can do this why can't you do that right so we we know that intelligence artificial intelligence is jagged and I think that the gap between AI performance on verifiable tasks um things like writing code and proving math theorems things with an objective right answer they can often be verified automatically compared to AI's performance ments on unverifiable tasks or judgment tasks i think that gap is bigger than most people appreciate"

### [00:23:00] Why Standard AI Chatbots Degrade Human Learning

While chatbots boost immediate workplace productivity, both Ng and Yang warn that frictionless answers erode the mental reps needed to build engineering judgment. Ng cites controlled classroom evidence on skill atrophy:

> "AI chatbots are terrible for learning um and I think as the he alluded I think we know this intuitively you know even in a university context um students that use AI chatbots have high homework scores but lower close book final exam scores right we all know this and it's because cognitive offloading to a chatbot which is a technical term for getting a chatbot to think for you means you learn and retain much less"

### [00:29:40] Stopping Manual Code Review in Favor of Hard Sandboxes

When coding agents emit thousands of lines of code in minutes, line-by-line human inspection becomes the primary throughput bottleneck. Ng admits he gave up manual code review in favor of strict directory sandboxes and automated tests:

> "I've actually sorry I've given up reviewing code by eye because you know long ago actually it is not even recent because my AI systems generate so much code if I had to review even a minuscule fraction of it it's just I become such a massive bottleneck"

At [00:31:30], he grounds that trust in deterministic isolation:

> "even though I had low confidence in the OM you know not doing weird things um I knew in that instance it couldn't do anything bad because of deterministic codebased sort of uh um uh sandboxing"

### [00:43:00] Token-Burn Incentives Across Provider Harnesses

Yang notes that coding agents produce far longer patches than human experts for identical bugs, inflating review and context overhead. Ng points out a misaligned business incentive behind verbose agent loops:

> "one unfortunate effect is that um a lot of number of AI companies have actually have an incentive to get us to use more tokens and so I think it was Satier that said uh use a different harness uh than your AI model provider"

## 3. What Was Claimed vs. What Benchmarks Prove

External empirical studies validate Ng's warnings on learning loss and jaggedness while giving weight to Yang's caution on skipping human code review. The UPenn Wharton randomized trial cited at [00:23:30] (`Bastani et al., PNAS 2025`) tracked nearly 1,000 high school students across ~50 math classes: students using an unguarded `GPT Base` interface scored 48 percent higher during assisted practice, yet scored 17 percent worse than the no-AI control group on subsequent closed-book exams, whereas a scaffolded `GPT Tutor` mitigated that learning loss ([PNAS 2025](https://www.pnas.org/doi/10.1073/pnas.2422633122); [PubMed](https://pubmed.ncbi.nlm.nih.gov/40560616/)).

On the code-review debate between Ng and Yang (`[00:29:40]` vs. `[00:33:30]`), production pull-request audits show why deterministic unit tests alone are risky without security and readability gates. CodeRabbit's analysis of 470 open-source pull requests found AI-authored PRs averaged 10.83 issues versus 6.45 for human PRs (1.7x higher overall), with 75 percent more logic and correctness bugs, 2.74x higher security vulnerabilities, and ~8x more excessive I/O operations ([CodeRabbit](https://www.coderabbit.ai/blog/state-of-ai-vs-human-code-generation-report)). Similarly, Veracode's Spring 2026 testing found that 45 percent of 80 unguided AI coding tasks introduced a known security flaw, while Tenet Security's June 2026 `agentjacking` validation achieved an 85 percent exploitation rate against coding agents ingesting poisoned Sentry error reports ([CodeRabbit Security](https://www.coderabbit.ai/blog/introducing-coderabbit-security)).

Finally, independent analyses of Reinforcement Learning with Verifiable Rewards (`RLVR`) confirm Ng's thesis on jagged intelligence (`[00:16:00]`): capability spikes dramatically wherever automated unit tests or math checkers exist, while stalling on ambiguous system-design and product judgment tasks ([KDnuggets](https://www.kdnuggets.com/jagged-intelligence-why-ai-is-brilliant-one-minute-and-clueless-the-next); [Cyboflow](https://cyboflow.com/blog/the-cyboflow-thesis)).

## 4. What This Changes for Applied Engineers

1. **Shift from quick prototypes to golden CI sets at the 80% ceiling.** Use fast sandboxed prototypes to discover undocumented API limits and missing tools, then freeze a 100-to-500-case golden regression suite to push accuracy from 80 percent to 98 percent.
1. **Enforce filesystem sandboxes and static security scanners before skipping eye-review.** Restrict agent write permissions to scoped working directories, and run automated SAST and secret scanners alongside unit tests to catch the 2.74x vulnerability spike in AI PRs.
1. **Decouple your coding harness from your model vendor.** Evaluate third-party or open-source harnesses against vendor-bundled CLIs on tokens-per-resolved-task and patch conciseness so verbose loops do not inflate your API bill.
1. **Automate human-known workflows first and invest in judgment.** Start with step-by-step processes humans already perform so error analysis pinpoints exact step deviations, while deliberately practicing architecture trade-offs without AI crutches.

## Sources

- [Andrew Ng on Building AI Agents | Stanford CS329Z Fireside Chat with Andrew Ng & Diyi Yang](https://www.youtube.com/watch?v=aDHf1r6ZZRA)
- [Generative AI without guardrails can harm learning: Evidence from high school mathematics (PNAS 2025)](https://www.pnas.org/doi/10.1073/pnas.2422633122)
- [State of AI vs Human Code Generation Report - CodeRabbit](https://www.coderabbit.ai/blog/state-of-ai-vs-human-code-generation-report)
- [Introducing CodeRabbit Security (Veracode & Agentjacking Data)](https://www.coderabbit.ai/blog/introducing-coderabbit-security)
- [Jagged Intelligence: Why AI Is Brilliant One Minute and Clueless the Next - KDnuggets](https://www.kdnuggets.com/jagged-intelligence-why-ai-is-brilliant-one-minute-and-clueless-the-next)
- [The Cyboflow Thesis: Jagged Intelligence and RLVR](https://cyboflow.com/blog/the-cyboflow-thesis)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

Minimal geometric diagram on warm paper illustrating jagged intelligence and deterministic sandboxing: on the left, tall solid ink columns (verifiable coding and math tasks) alternate starkly with low dashed hollow columns (unverifiable judgment tasks); on the right, a heavy-bordered sandbox frame encloses generated code blocks behind a vermilion hanko guardrail bar. No text, no labels, strict paper, ink, border, and hanko palette.
-->
