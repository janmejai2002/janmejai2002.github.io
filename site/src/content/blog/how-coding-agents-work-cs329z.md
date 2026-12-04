---
title: 'How Coding Agents Work: Why Frontier Models Consumed the Harness'
description: 'Stanford CS329Z Lecture 15 traces coding agents from SWE-agent''s 12.47% ACI jump and Agentless''s USD 0.34 workflows to 100-line mini-swe-agent at >74% Verified.'
pubDate: 2026-12-04
publishedAt: '2026-12-04T10:30:03.257Z'
track: talks
question: 'Why did coding harnesses shrink from hundreds of thousands of lines to 100-line bash loops like mini-swe-agent?'
heroImage: '../../assets/art/how-coding-agents-work-cs329z-light.webp'
heroImageDark: '../../assets/art/how-coding-agents-work-cs329z-dark.webp'
heroAlt: 'Minimal geometric schematic showing a tall dashed grid of legacy ACI wrappers compressing into a compact 100-line bash core with a vermilion hanko cursor and three output artifact blocks.'
readingTime: '6 min read'
notionId: '42cced67-050a-8101-a073-d9a5bd01e887'
---
<div class="tldr">

## Executive TL;DR

- Stanford lecturer John Yang defines a coding agent as a `ReAct` loop instantiated for a terminal CLI, issuing bash commands and reading standard output ([Stanford CS329Z Lecture 15](https://www.youtube.com/watch?v=kx6314HoVPI)).
- Moving from `CodeBLEU` text similarity to execution-based benchmarks (`HumanEval`, `InterCode`, `SWE-bench`) unlocked iterative debugging, yet early chat models failed until `SWE-agent`'s custom Agent-Computer Interface lifted full SWE-bench resolution from 1.31 percent to 12.47 percent.
- Workflow pipelines like `Agentless` briefly matched open-source agents at USD 0.34 per issue versus USD 3.34 for agent loops, before multi-harness RL closed the gap ([arXiv 2407.01489](https://arxiv.org/abs/2407.01489)).
- Frontier labs now post-train models across `Codex`, `Claude Code`, `SWE-agent`, and `OpenCode` simultaneously, letting weights absorb linter and file-viewing habits so a 100-line bash harness (`mini-swe-agent`) scores over 74 percent on SWE-bench Verified ([mini-swe-agent](https://github.com/swe-agent/mini-swe-agent)).
- Next-generation evaluations (`Terminal-Bench 4.0`, `ProgramBench`, `SWE-sweep`) treat code as an action space to build end-to-end digital artifacts and proactively hunt bugs without human issue prompts.

</div>

## 1. The Core Argument in Three Sentences

Coding agents evolved from fragile chat models wrapped in heavy, hand-engineered scaffolding into minimalist bash loops because frontier labs backpropagated harness interventions directly into model weights. In 2024, custom file editors, 100-line file viewers, and automatic linter rollbacks in `SWE-agent` were essential stopgaps to prevent models from breaking syntax or gaslighting themselves on empty terminal output. Once labs post-trained checkpoints across multiple competing scaffolds simultaneously, models absorbed those behaviors natively, shrinking viable harnesses to 100 lines of Python while shifting benchmarks toward whole-artifact creation and proactive bug discovery.

## 2. Five Timestamped Inflection Points

### [00:05:00] Defining a Coding Agent as ReAct in the Terminal

Strip away marketing and UI wrappers, and every production coding agent shares the same core loop. Yang strips the definition down to a `ReAct` cycle wired to a Unix shell:

> "coding agent I would define as basically a react setup but instantiated like for the terminal right so if you guys remember like from the terminal bench guest lecture or the sweet bench guest lecture um this concept of like the environment is a CLI and you know the model issues bash actions and it receives standard output as observations"

### [00:22:20] Why Surface-Form Code Similarity (`CodeBLEU`) Fails

Early neural coding benchmarks scored generated functions using n-gram overlap against a human reference patch. Yang explains why surface-form similarity collapsed in favor of execution-based unit testing:

> "code similarity doesn't really matter right like I think this is probably quite obvious to everyone in the room uh but this was a fairly like meaningful pivot about six 5 to 6 years ago which is that like similar code is not necessarily correct code right like the code can be very similar but if it's missing a semicolon in Python it's just as good as like broken"

### [00:48:50] Early Harnesses Served as Stopgaps for Chat Models

When Yang's team first plugged `GPT-3.5` into a raw terminal for `SWE-bench`, running `rm -rf` returned empty stdout, causing the chat-trained model to assume an angry user was giving it the silent treatment. He frames early Agent-Computer Interfaces (`SWE-agent`) as protective wrappers around unadapted weights:

> "you kind of like try the language model in a new setting you find out it's like not good for some set of reasons like usually it's because like it doesn't have the right actions or it's not ingesting the observation properly The harness is almost like sort of the first level of defense uh against this right you use the harness to apply interventions"

### [01:09:50] How Multi-Harness Post-Training Absorbs the Harness

By 2026, frontier labs train coding models on `SWE-bench` rollouts across `Codex`, `Claude Code`, `SWE-agent`, and `OpenCode` so weights generalize across any bring-your-own harness. Yang describes how this training loop collapses complex scaffolding:

> "the model is almost kind of like consuming the harness And I think this is like a theme that you might see continues to appear over time which is the harness um is almost like a stop gap for something that the model doesn't do well Um but then when you do enough post-training all of those sort of stop gaps and issues you can kind of backrop them into then the model being very good at it"

### [01:17:10] Shifting from Bug-Fix Patches to Code as an Artifact Engine

With `SWE-bench Verified` largely saturated above 90 percent, static GitHub issue resolution no longer differentiates frontier capabilities. Pointing to `Terminal-Bench 4.0` and `ProgramBench`, Yang reframes code as a universal action layer:

> "don't think about eval as still in the regime of like oh my code is broken can the model make it not break um and write sort of resolve unit tests I think it's much more interesting to think hey is there a route from like code to like an artifact like for example could you code a movie"

## 3. What Was Claimed vs. What Benchmarks Prove

Published papers across the 2024–2026 coding agent timeline corroborate Yang's arc from heavy scaffolding to minimalist bash loops and test-time compute. In the original `SWE-agent` paper (`arXiv 2405.15793`, NeurIPS 2024), holding GPT-4 Turbo weights constant while swapping in an ACI (100-line file viewer, unified search, and edit-time linter rollback) lifted resolution on the full 2,294-task SWE-bench set from 1.31 percent to 12.47 percent (`286/2,294`), and boosted SWE-bench Lite from 11.00 percent to 18.00 percent ([SWE-agent Analysis](https://blog.csdn.net/Stray_Lambs/article/details/166733899)). Crucially, 51.7 percent of trajectories still suffered at least one failed edit, dropping final recovery odds from 90.5 percent to 57.2 percent.

Cost benchmarks also explain why deterministic workflows temporarily competed with agents. `Agentless` (`arXiv 2407.01489`) replaced open-ended tool loops with a fixed localization, repair, and validation pipeline, resolving 27.33 percent (and later 32.00 percent) of SWE-bench Lite issues at USD 0.34 per issue compared to USD 3.34 for open-source agents, a 10x cost edge ([arXiv 2407.01489](https://arxiv.org/abs/2407.01489); [Hugging Face](https://huggingface.co/papers/2407.01489)). Meanwhile, Stanford's `CodeMonkeys` (`arXiv 2501.14723`) showed that scaling parallel and serial test-time trajectories with model-generated tests solved 57.4 percent of SWE-bench Verified (`66.2%` ensemble) on a USD 2,300 budget, or roughly USD 4.60 per issue ([arXiv 2501.14723](https://arxiv.org/abs/2501.14723)).

Once frontier labs folded terminal habits into RL post-training, the pendulum swung back decisively. `mini-swe-agent` strips the harness down to roughly 100 lines of Python with bash as its sole tool and still scores above 74 percent on SWE-bench Verified while starting far faster than full-featured clients ([mini-swe-agent GitHub](https://github.com/swe-agent/mini-swe-agent)).

## 4. What This Changes for Applied Engineers

1. **Default to a 100-line bash loop before building custom file-edit tools.** Modern frontier models already know how to inspect files via `wc -l`, `head`, `tail`, and `rg`; only add custom editors or linters if ablations on smaller open-weight models show syntax recovery failures.
1. **Return explicit status strings on silent shell commands.** Never pass an empty string back to the model after `rm`, `mkdir`, or `mv` succeeds; emit a clear `(no standard output, exit 0)` marker so models never hallucinate silent failures.
1. **Let models synthesize disposable helper scripts on the fly.** Following `live-swe-agent`, encourage agents to write temporary Python scripts inside the container to batch five repetitive grep or refactor steps into one turn.
1. **Evaluate proactive bug hunting alongside ticket resolution.** Move internal evals beyond pre-written issue descriptions (`SWE-sweep` style) to test whether your agent can audit a repository, reproduce latent defects, and verify fixes independently.

## Sources

- [How Coding Agents Work: SWE-agent & Claude Code | Stanford CS329Z Lecture 15 with John Yang](https://www.youtube.com/watch?v=kx6314HoVPI)
- [mini-swe-agent: The 100-Line AI Software Engineering Agent - GitHub](https://github.com/swe-agent/mini-swe-agent)
- [Agentless: Demystifying LLM-based Software Engineering Agents (arXiv 2407.01489)](https://arxiv.org/abs/2407.01489)
- [Agentless Paper Summary & Cost Benchmarks - Hugging Face](https://huggingface.co/papers/2407.01489)
- [CodeMonkeys: Scaling Test-Time Compute for Software Engineering (arXiv 2501.14723)](https://arxiv.org/abs/2501.14723)
- [SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering (NeurIPS 2024 Analysis)](https://blog.csdn.net/Stray_Lambs/article/details/166733899)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

Minimal geometric diagram on warm paper showing the compression of coding agent scaffolding: on the left, a tall multi-layered dashed grid of legacy ACI wrappers (file editors, linters, search tools) funnels through a crisp horizontal trajectory line into a compact, heavy-bordered 100-line bash core sealed with a vermilion hanko cursor, which projects outward to three solid artifact blocks on the right. No text, no labels, strict paper, ink, border, and hanko palette.
-->
