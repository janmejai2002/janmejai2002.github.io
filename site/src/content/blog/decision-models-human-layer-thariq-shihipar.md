---
title: 'Beyond Dark Software Factories: Decision Models and the /human Layer'
description: 'Thariq Shihipar explains why "bash is all you need" failed, how /human spec folders tame vibe coding, and why decision models run 10x faster.'
pubDate: 2026-12-07
publishedAt: '2026-12-07T08:36:40.042Z'
track: talks
question: 'Why did "bash is all you need" break down, and how do /human spec folders and decision models reshape coding agents?'
heroImage: '../../assets/art/decision-models-human-layer-thariq-shihipar-light.webp'
heroImageDark: '../../assets/art/decision-models-human-layer-thariq-shihipar-dark.webp'
heroAlt: 'Minimal geometric schematic contrasting a multi-step dashed autoregressive token loop on top with a single-forward-pass solid beam feeding a vermilion hanko four-choice probability array below.'
readingTime: '6 min read'
notionId: '42fced67-050a-811c-9a78-c81329f9e10c'
---
<div class="tldr">

## Executive TL;DR

- Former Claude Code engineer Thariq Shihipar (now at OpenAI) argues that 2026 industrialized software factories at scale, yet the next wave restores human feedback loops to eliminate un-dogfooded slop ([Latent Space](http://www.youtube.com/watch?v=Qe9d9dWyED0)).
- Shihipar reverses his earlier "bash is all you need" and "React is all you need" predictions: stronger models generalize across MCP, skills, and direct Figma computer-use inside human workflows.
- To stop prompt-and-wait game and app prototypes from becoming opaque, he separates a WebAssembly or agent-owned engine from a `/human` scripting folder with strict linting rules that read like live specs.
- Shihipar flags `Decision Models` (`OpenAI Decisions API` with `gpt-6-luna` and `Jev`) as underused inside agent harnesses because one forward pass already encodes zero-entropy routing choices.
- OpenAI's Decisions API evaluates up to 400 fixed-choice questions per request at roughly 150 ms to 200 ms, running about 10x faster than standard generative API calls ([OpenAI Docs](https://developers.openai.com/api/docs/guides/decisions); [OpenRouter](https://openrouter.ai/openai/gpt-6-luna-decisions)).

</div>

## 1. The Core Argument in Three Sentences

Although 2026 proved that autonomous software factories can ship code at unprecedented volume, removing humans entirely from the build loop produces technically functional software that nobody actually wants to use. As frontier models grow more general, they no longer force developers into alien bash-only or React-only interfaces, allowing builders to combine agent-owned engines with readable `/human` scripting layers for rapid taste iteration. At the runtime layer, pairing full reasoning models with single-forward-pass `Decision Models` eliminates wasteful autoregressive token decoding on predictable routing and game-state checks.

## 2. Five Timestamped Inflection Points

### [00:05:40] Why "Bash Is All You Need" and "React Is All You Need" Were Wrong

Shihipar opens by auditing his own missed predictions from a year ago, when early agent limits made CLI commands and React components feel like universal bottlenecks. As models widened their multimodal and tool-use competence, they adapted to existing human craft tools:

> "what I feel like I was wrong about was that that the models would only do know how to do one things one way and it' be kind of like this weird alien thing you know you're like Oh like now we're just writing everything in bash and like you know like or XML or whatever. Yeah yeah whatever and like that was wrong and that like actually the models as they get more general will just be able to work in whatever format you want and including drawing in Figma"

### [00:07:30] The `/human` Folder Turns Code Into Readable Live Specs

While vibe-coding an isometric fighting game, Shihipar found that hidden model assumptions broke his intuition whenever he playtested new builds. His fix splits agent-maintained engine code from a tightly linted `/human` scripting directory:

> "I write a scripting language um that is like uh it's a folder it's like a human folder you know that's why I call it like/human and then there's like a scripting language there where the linting rules for that folder are very different they're like you know high density of comments no single character variable names um like just um a bunch of like things to like make it feel or a limited length of lines and things like that and the goal is for each of these files to feel like specs you know but they're real code"

### [00:09:00] Software Factory (Revolution) vs. Craft Quality (Renaissance)

Industry messaging around dark factories treats software solely as an efficiency race. Shihipar contrasts mass-produced reliability against high-craft iteration where marginal polish drives product adoption:

> "AI is both uh like a industrial revolution and a renaissance you know and so the industrial revolution like you know when you think about that you're like oh efficiency you know what I mean like reliability like standard level of quality right and in a renaissance you're like Oh like every marginal level of quality is is useful you know what I mean and valuable right"

### [00:19:00] Agent Harnesses Are Underutilizing Decision Models

Whenever Shihipar starts a new codebase today, he explicitly seeds the project with `Decision Model` documentation so the coding agent does not default to training custom classifiers or burning chat completions on closed-set choices:

> "I think decision models are very cool you know what I mean like I I think that this is like um I think probably like the hardnesses are underutilizing decision models right now often times what I do when I start a new project is I'm like Oh please research uh what a decision model is and write docs on Jev or whatever and here's my like you know Jev API key or my like Luna decision model."

### [00:22:30] Zero-Entropy Routing Needs One Forward Pass, Not Autoregressive Loops

Generating JSON prose for a three-way classification forces one sequential GPU decode pass per output token. Grounding the architectural shift in interpretability, Shihipar explains why one forward pass suffices when answers are known upfront:

> "you know from interp that after one forward pass of the weights the model knows like a lot of information you know what I mean and that like um in you know like many cases... you are just like decoding a bunch of extra words for kind of for no reason if you know the answer is like here's a dict of here's an array of killers just tell me which one it is"

## 3. What Was Claimed vs. What Benchmarks Prove

Platform documentation, latency telemetry, and public SEC filings substantiate both Shihipar's architectural claims and the economic pressures behind them. OpenAI's official `Decisions API` documentation confirms that `gpt-6-luna` evaluates text, JSON, and images against up to 400 named fixed-choice or rubric questions per request, running roughly 10x faster than the generative `Responses API` ([OpenAI Docs](https://developers.openai.com/api/docs/guides/decisions)). Independent gateway benchmarks on OpenRouter measure `GPT-6 Luna Decisions` P50 latency at `0.20s` (with launch reports around `150 ms` versus `1.6 s` for standard calls), while technical breakdowns show how restricted softmax and `[MASK]` pointer readouts eliminate multi-token decode overhead ([OpenRouter](https://openrouter.ai/openai/gpt-6-luna-decisions); [Vishal Mysore](https://medium.com/@visrow/decision-model-vs-language-model-openais-decisions-api-laya-and-the-new-breed-of-decision-models-76d490038a22); [Promact Infotech](https://promactinfo.com/blogs/openais-decisions-api-why-the-next-ai-model-your-agents-need-doesnt-write-a-single-word/)).

At the same time, the podcast hosts' pushback at [00:24:15] holds: decision models lack multi-step chain-of-thought reasoning (`System 2`), making them ideal for high-frequency routing and confidence gating (`0.0–1.0` probability thresholds) while still requiring escalation to full reasoning models on novel multi-hop failures.

Finally, Anthropic's late-2026 IPO filings corroborate the rapid adoption referenced at [00:38:40]: Anthropic's S-1/A reports 9M 2026 revenue surging 1,206.2 percent year-on-year to USD 33.2 billion (with Q3 2026 hitting USD 17.0 billion) driven heavily by `Claude Code` and `Claude Cowork`, yet operating expenses reached USD 34.5 billion alongside USD 895.4 billion in long-term compute commitments ([SEC EDGAR S-1/A](https://www.sec.gov/Archives/edgar/data/2130357/000162828026068676/anthropicpbc-sx1ax1.htm); [SEC-API Analysis](https://sec-api.io/insights/anthropic-ant-s-1-and-s-1-a-ipo-filings-analysis-q3-2026-revenue-17-0bn-and-895bn-compute-commitments)).

## 4. What This Changes for Applied Engineers

1. **Create a `/human` layer with strict readability lints.** Keep complex WebAssembly or boilerplate engine internals agent-managed, while isolating game rules, business policies, and UX hooks inside a comment-dense, short-line folder that reads like an executable spec.
1. **Replace chat-model routers with single-pass `Decision Models`.** Route support triage, tool selection, and guardrail checks through `POST /v1/decisions` (`gpt-6-luna`) or `Jev`, using returned probability scores to escalate low-confidence edge cases to reasoning models.
1. **Seed project docs with new inference primitives on day one.** Coding agents do not discover brand-new APIs like `Decisions` or `WebAssembly` hooks reliably from pre-training alone; drop concise reference docs into your repo before kicking off builds.
1. **Dogfood ephemeral prototypes during construction.** Build throwaway interactive tools and playtest them yourself mid-loop to catch "technically valid but boring" defaults before shipping.

## Sources

- [The Revolution vs The Renaissance - Thariq Shihipar, OpenAI (Latent Space)](http://www.youtube.com/watch?v=Qe9d9dWyED0)
- [Decisions API Guide - OpenAI API Documentation](https://developers.openai.com/api/docs/guides/decisions)
- [GPT-6 Luna Decisions: Latency & Benchmarks - OpenRouter](https://openrouter.ai/openai/gpt-6-luna-decisions)
- [Decision Model vs Language Model: OpenAI's Decisions API, Laya, and Jev - Medium](https://medium.com/@visrow/decision-model-vs-language-model-openais-decisions-api-laya-and-the-new-breed-of-decision-models-76d490038a22)
- [OpenAI's Decisions API: Why the Next AI Model Doesn't Write a Single Word - Promact Infotech](https://promactinfo.com/blogs/openais-decisions-api-why-the-next-ai-model-your-agents-need-doesnt-write-a-single-word/)
- [Anthropic, PBC Form S-1/A-1 Filing - SEC EDGAR](https://www.sec.gov/Archives/edgar/data/2130357/000162828026068676/anthropicpbc-sx1ax1.htm)
- [Anthropic S-1 and S-1/A Filings Analysis: Q3 2026 Revenue & Compute Commitments - SEC-API.io](https://sec-api.io/insights/anthropic-ant-s-1-and-s-1-a-ipo-filings-analysis-q3-2026-revenue-17-0bn-and-895bn-compute-commitments)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

Minimal geometric diagram on warm paper contrasting sequential autoregressive token decoding against single-forward-pass decision routing: in the top register, a long dashed chain of sequential token blocks loops before reaching an output; in the bottom register, a single solid horizontal pass drives straight through one ink layer block into a crisp four-choice vermilion hanko probability array. No text, no labels, strict paper, ink, border, and hanko palette.
-->
