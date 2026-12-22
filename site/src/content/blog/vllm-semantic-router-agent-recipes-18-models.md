---
title: 'vLLM Semantic Router Ships 9 Agent Recipes and 18 Models'
description: 'vLLM Semantic Router''s recipes.vllm-sr.ai ships 9 stateful agent recipes, 5 model tiers, 18 open decision models, and 189/189 checks across 7 coding harnesses.'
pubDate: 2026-12-22
publishedAt: '2026-12-22T01:21:25.845Z'
track: technical
question: 'How do I route each turn of a coding agent session to the right model without hand-writing custom proxy logic?'
keywords:
  - vLLM Semantic Router
  - recipes.vllm-sr.ai
  - agentic routing
  - multi-model routing
  - System One API
heroImage: '../../assets/art/vllm-semantic-router-agent-recipes-18-models-light.webp'
heroImageDark: '../../assets/art/vllm-semantic-router-agent-recipes-18-models-dark.webp'
heroAlt: 'A vertical sequence of agent turn nodes on the left feeds into a central octagonal gate that distributes paths across five horizontal model-tier rails on the right, with a mizu staircase stepping upward at a broken retry point and a flat housekeeping track pinned along the bottom rail.'
readingTime: '8 min read'
notionId: '43eced67-050a-81b5-bc1c-ddb0ad5fa49b'
---
<div class="tldr">

## Executive TL;DR

- On December 21, 2026, the vLLM Semantic Router team launched `recipes.vllm-sr.ai`, packaging 9 routing recipes across 5 categories and 5 model tiers (`Free`, `Fast`, `General`, `Strong`, `Max`) that start in one command with `vllm-sr serve --recipe` ([vLLM Blog](https://vllm.ai/blog/2026-12-21-vllm-sr-recipes)).
- Unlike stateless single-prompt routers, recipes track session state: plans go to strong models, implementation to general models, failed turns escalate effort first then tier, tool loops stay pinned to their instruction's model, and housekeeping calls (titles, compactions) route to cheap models without moving the step ([vLLM Blog](https://vllm.ai/blog/2026-12-21-vllm-sr-recipes)).
- Seven coding agent harnesses (Claude Code, Codex, OpenCode, OpenClaw, Antigravity, DeepSeek Harness, and Pi) share a single 12-check contract passing 189 of 189 configuration checks across all 9 recipes and 3 styles ([vLLM Blog](https://vllm.ai/blog/2026-12-21-vllm-sr-recipes)).
- Teams that do not want a full gateway can run Engine mode to serve any of 18 open decision models (Decision 3.x and Vela 3.x) standalone via the `/v1/systemone` API, defaulting to `vela3.1-fast` (1.93B, 15 GiB) on CPU and `d3-flash` (8.39B, 16.8 GB BF16) on GPU ([Vela 3.0 Docs](https://vllm-sr.ai/docs/model-runtime/supported-models/vela-3/overview/), [vLLM Recipes](https://recipes.vllm.ai/vllm-sr/d3-flash)).
- Gap to verify in your own lab: the December 21 launch post does not publish end-to-end token savings or p99 decision-model latency on CPU versus GPU, and notes a deeper architecture post on agent-native routing is still forthcoming ([vLLM Blog](https://vllm.ai/blog/2026-12-21-vllm-sr-recipes)).

Running a frontier model on every turn of a coding agent burns budget fast, yet bolting a naive prompt classifier onto an OpenAI-compatible proxy usually breaks within an hour. A coding session is not a sequence of independent questions. One turn asks for an architectural plan, the next six turns execute bash and file-edit tool loops, a follow-up says "that broke the test, try again," and in the background the harness fires hidden requests to generate a sidebar title or compact context.

On December 21, 2026, Xunzhuo Liu and the vLLM Semantic Router team launched `recipes.vllm-sr.ai` to replace hand-written per-harness proxy rules with inspectable, schema-checked routing recipes ([vLLM Blog](https://vllm.ai/blog/2026-12-21-vllm-sr-recipes)). One command starts the Router, its local decision model, and a setup Dashboard with no credentials required up front.

</div>

## Why Single-Prompt Routing Breaks on Real Agent Sessions

Stateless routers inspect one message at a time and pick a model from a static score. In a real coding harness, that design fails in three specific ways:

1. **Tool loops drift mid-task:** When an agent edits three files and runs pytest across four tool turns, a stateless classifier sees short tool outputs ("exit code 0", "file updated") and downgrades the model mid-loop, causing schema errors or lost reasoning context.
1. **Retries stay stuck on the weak tier:** A user reply like "that's wrong" looks short and cheap to a length- or complexity-based classifier, so a naive proxy sends the retry right back to the small model that just failed.
1. **Housekeeping pollutes state:** Harnesses like Claude Code and Codex inject invisible system calls for session titles and context compaction. If a proxy treats those as normal turns, either a frontier model wastes tokens summarizing a title or the housekeeping call resets the session's escalation state.

vLLM Semantic Router v0.5 (Ariadne, released December 2, 2026) removed Envoy from the serving path so the Go router serves the inference API directly and delegates all model classification to a bundled model runtime ([GitHub](https://github.com/vllm-project/semantic-router), [Model Runtime Design](https://github.com/vllm-project/semantic-router/blob/main/src/model-runtime/docs/design.md)). The December 21 recipes release builds stateful session policies directly on top of that runtime.

## Inside the Nine Recipes, Five Levels, and Escalation Rules

Each of the nine routing recipes (grouped across five categories, from Software Engineering to Research and Private Assistant) maps a session's turns onto five model levels: `Free`, `Fast`, `General`, `Strong`, and `Max` ([vLLM Blog](https://vllm.ai/blog/2026-12-21-vllm-sr-recipes)).

For a Software Engineering session, a turn moves through six deterministic steps:

1. The connected harness emits a turn along with session metadata.
1. The Router's decision model classifies the instruction and separates user work from harness housekeeping calls.
1. The recipe maps the decision to an initial level and effort setting: plans and reviews start at `Strong`, implementation starts at `General`, and quick questions land on `Fast` or `Free`.
1. If the user rejects an answer and asks for a retry, the recipe escalates one step upward, raising reasoning effort first before climbing to the next model level.
1. An approval holds the current step, and any active tool loop stays pinned to the model that started its parent instruction.
1. Session titles and context compactions route straight to cheap models and never advance or reset the session's step state.

Privacy-sensitive teams get a stricter containment rule in the **Private Assistant** recipe: everyday and private work stay on local lower levels, only hard or failed general tasks climb to stronger models, and any private instruction (or follow-up turn after a private instruction) is locked to the lower levels so it never leaks to cloud endpoints ([vLLM Blog](https://vllm.ai/blog/2026-12-21-vllm-sr-recipes)).

Every recipe ships with three recommendation styles that pre-fill the five levels, and teams can swap any individual slot in the Dashboard or `config.yaml`:

| Deployment Style | Model Sources | Typical Use Case | Trade-Off |
| --- | --- | --- | --- |
| Open Weights (default) | Local vLLM models on own GPUs (e.g., small Gemma up to Kimi K3) | Full data sovereignty and predictable hardware cost | Requires local GPU capacity for `Strong` and `Max` tiers |
| Closed Models | Anthropic, OpenAI, and Google vendor APIs | Zero GPU ops; fast onboarding | Per-token API spend and external data egress |
| Hybrid AI | Local models for everyday work; Claude and GPT in the cloud for hard turns | Cuts cloud bill while keeping frontier escalation | Requires managing both local endpoints and cloud keys |

Startup takes two commands for local testing, with keys stored only inside your local instance and every configured model verified via a live test call before activation ([vLLM Blog](https://vllm.ai/blog/2026-12-21-vllm-sr-recipes)):

```bash
curl -fsSL https://vllm-sr.ai/install.sh | bash -s -- --channel dev
vllm-sr serve --recipe software-engineering
vllm-sr connect claude-code --check
```

The Dashboard also exposes a `Try routing` simulator that displays which decision and step a prompt triggers without firing live model calls, and the same recipe config deploys to Docker or Kubernetes.

## Router Mode vs. Engine Mode: Picking the Right Footprint

Not every engineering team wants another gateway in front of its LLM traffic. vLLM Semantic Router splits its footprint into **Router mode** (the full stateful agent proxy) and **Engine mode** (a standalone decision-model server).

In Engine mode, one command serves any of 18 open decision models from the Decision 3.x and Vela 3.x families at a pinned revision with no credentials:

```bash
vllm-sr serve vllm-sr/vela3.1-fast -e --platform cpu
```

External apps or existing API gateways query `/v1/systemone` for labels (`choice`), yes-or-no checks (`noul`), numeric ratings (`score`), and token spans (`span`) without generating free-form text ([vLLM Recipes](https://recipes.vllm.ai/vllm-sr/d3-flash)). Five ready-made judgment sets ship with request snippets in curl, Python, and TypeScript: **Agent turn reading**, **Guardrails** (jailbreak, safety, and personal-data spans), **Image and video moderation**, **Request intent**, and **Answer scoring** on a four-level scale ([vLLM Blog](https://vllm.ai/blog/2026-12-21-vllm-sr-recipes)).

Choosing between CPU and GPU decision models depends on your memory budget and whether you need multimodal scoring:

| Decision Model | Default Role | Params | Memory Footprint | Supported Inputs & Outputs |
| --- | --- | --- | --- | --- |
| `vllm-sr/vela3.1-pico-150m` | Ultra-light CPU | 0.153B | 2 GiB | Text; choice, noul, span |
| `vllm-sr/vela3.1-fast` | Default CPU | 1.93B | 15 GiB | Text; choice, noul, span |
| `vllm-sr/vela3-lite` | Small GPU multimodal | 0.903B | 4 GiB | Text, image, video; choice, noul, score, span |
| `vllm-sr/d3-flash` | Default GPU | 8.39B | 16.8 GB BF16 | Text, image (262K ctx); up to 64 questions/req |
| `vllm-sr/vela3-turbo` | Heavy GPU | 27.6B | 72 GiB | Text, image, video; choice, noul, score, span |

Sources: [Vela 3.0 Docs](https://vllm-sr.ai/docs/model-runtime/supported-models/vela-3/overview/), [d3-flash Recipe](https://recipes.vllm.ai/vllm-sr/d3-flash).

On GPU, `d3-flash` uses an 8.39B Qwen3.5 backbone with bidirectional full attention and an FP32 answer-code readout (chunked prefill and prefix caching are off by design). On an AMD MI300X, vLLM verified 414 of 416 decisions matching the checkpoint runtime (with 2 near-ties) at 2.2x the baseline server's requests per second under 64 concurrent clients ([d3-flash Recipe](https://recipes.vllm.ai/vllm-sr/d3-flash)). Note that a `vela3` span question reads targets up to 32,768 tokens in windows and fails longer targets with `scan_budget_exceeded` ([Vela 3.0 Docs](https://vllm-sr.ai/docs/model-runtime/supported-models/vela-3/overview/)).

## Seven Harnesses, 189 Checks, and What Remains Unverified

Coding agent harnesses diverge wildly in how they structure subagents, tool calls, and headers. Instead of maintaining seven brittle forks, `recipes.vllm-sr.ai` enforces one **12-check harness contract**: single-command connection and self-check, session/subagent/housekeeping detection, backend API passthrough, and full recipe validation ([vLLM Blog](https://vllm.ai/blog/2026-12-21-vllm-sr-recipes)).

All seven harnesses currently hold `Supported` status: **Claude Code**, **Codex**, **OpenCode**, **OpenClaw**, **Antigravity**, **DeepSeek Harness**, and **Pi**. Every combination of 9 recipes across 3 recommendation styles and 7 harnesses passes `vllm-sr connect`'s configuration check: **189 of 189** (`9 x 3 x 7 = 189`). Because all recipes, styles, models, and harness contracts live as schema-validated files under `recipes/` in `vllm-project/semantic-router`, teams can add a custom recipe or internal harness via pull request with probe tests checked in CI.

Before rolling this into production, benchmark three gaps that the December 21 announcement leaves open:

- **End-to-end token savings:** The launch post does not report real-world cost reductions across multi-hour coding sessions; savings depend heavily on how often your team triggers retries that climb from `General` to `Strong` or `Max`.
- **CPU vs. GPU p99 routing latency:** While CPU, CUDA, and ROCm runtimes are validated (with XPU and MPS still marked unvalidated in the model-runtime design doc), the launch post does not publish p50/p99 decision latency for `vela3.1-fast` on CPU under concurrent agent loops ([Model Runtime Design](https://github.com/vllm-project/semantic-router/blob/main/src/model-runtime/docs/design.md)).
- **Agent-native routing internals:** The vLLM team noted that a follow-up deep-dive post covering the agent-native routing design behind these recipes is still coming, so inspect the checked-in `recipes/` YAML probes directly before trusting default thresholds on sensitive repositories.

For teams already running Claude Code or Codex against a single frontier endpoint, start in `Hybrid AI` mode with `vllm-sr serve --recipe software-engineering` and run `vllm-sr connect <harness> --check` in staging first. If you already operate a custom LiteLLM or Envoy gateway and only need fast local classification or PII spans, skip Router mode and deploy `vela3.1-fast` or `d3-flash` in Engine mode behind `/v1/systemone`.

## Sources

- [Introducing recipes.vllm-sr.ai: Ready-to-Run Routing for Your Agents, on Any Model and Any Hardware](https://vllm.ai/blog/2026-12-21-vllm-sr-recipes) - December 21, 2026 launch details: 9 recipes in 5 categories, 5 model tiers, 3 styles, escalation and Private Assistant rules, 7 supported harnesses, 12-check contract (189/189 passes), 18 open decision models, Engine mode, and 5 judgment sets.
- [Vela 3.0 Model Runtime Documentation](https://vllm-sr.ai/docs/model-runtime/supported-models/vela-3/overview/) - Exact parameter counts, memory requirements (2 GiB to 72 GiB), supported question types, and 32,768-token span scan window for the Vela 3.x family.
- [vllm-sr/d3-flash Recipe](https://recipes.vllm.ai/vllm-sr/d3-flash) - Decision 3.0 GPU default specs (8.39B Qwen3.5 backbone, 16.8 GB BF16 weights, MI300X 414/416 parity and 2.2x RPS at 64 clients, `/v1/systemone` request limits).
- [vLLM Semantic Router Model Runtime Design](https://github.com/vllm-project/semantic-router/blob/main/src/model-runtime/docs/design.md) - Bundled runtime architecture, Go router without cgo, validated (CPU, CUDA, ROCm) vs. unvalidated (XPU, MPS) accelerator status.
- [vllm-project/semantic-router GitHub Repository](https://github.com/vllm-project/semantic-router) - v0.5 Ariadne release timeline, standalone mode, and `vllm-sr connect` CLI workflow.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Stateful session routing steers each agent turn across five model tiers, escalating retries one step up while pinning housekeeping calls flat on the cheapest rail.
- Geometry: On the left, a vertical spine of incoming agent turns enters a central octagonal decision gate drawn in ink; five parallel horizontal tier rails (`Free` at bottom to `Max` at top) extend rightward in border hairlines; a stepped mizu staircase climbs across the upper rails for plans and retries, while a flat bypass line runs directly along the bottom rail for housekeeping calls.
- Accent: `{{mizu}}`
- Deliberate imperfection: At the middle tier, one horizontal flow line snaps cleanly and steps upward in a bold mizu riser to mark a failed-turn escalation, while a small un-escalated housekeeping pulse remains isolated on the bottom rail below the break.
-->
