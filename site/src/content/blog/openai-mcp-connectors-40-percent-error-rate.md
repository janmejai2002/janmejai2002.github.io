---
title: 'OpenAI: Why Big-Name MCP Connectors Hit a 40% Error Rate'
description: 'OpenAI''s Joseph Kim says big-name MCPs hit 40%+ errors; Scalekit logged 28% timeouts and 32x token bloat, forcing OpenAI to bundle financial data.'
pubDate: 2026-12-28
publishedAt: '2026-12-28T07:53:51.365Z'
track: talks
question: 'Why did OpenAI replace third-party MCP connectors after hitting 40% errors?'
heroImage: '../../assets/art/openai-mcp-connectors-40-percent-error-rate-light.webp'
heroImageDark: '../../assets/art/openai-mcp-connectors-40-percent-error-rate-dark.webp'
heroAlt: 'Five thin grey connector lines break off short on the left while one thick amber bar spans cleanly across the bottom into a vertical block.'
readingTime: '7 min read'
notionId: '444ced67-050a-81d1-ba52-edc9fa3e7c71'
---
<div class="tldr">

## Executive TL;DR

- **Third-party MCPs broke in testing:** OpenAI's Head of Financial Services Joseph Kim says several big-name Model Context Protocol (MCP) connectors showed a "40% plus error rate" during evaluation, forcing OpenAI to license and host core financial data directly ([Latent Space, 06:00](https://www.youtube.com/watch?v=v-d1WTqIULs); [OpenAI](https://openai.com/index/introducing-chatgpt-financial-services/)).
- **Independent tests show timeouts and 32x bloat:** Scalekit's 75-run benchmark saw direct MCP fail 28 percent of the time (7/25 `ConnectTimeout` errors vs. 0 for CLI) while consuming up to 44,026 tokens vs. 1,365 tokens for CLI on a simple repo check ([Scalekit](https://www.scalekit.com/blog/mcp-vs-cli-use)).
- **Plugins carry 95 percent of the product:** Kim notes that "95% of what we built was something that absolutely a startup could do," built on ChatGPT's plugin primitives rather than proprietary weight edits ([Latent Space, 07:10](https://www.youtube.com/watch?v=v-d1WTqIULs)).
- **Desktop packaging drove internal adoption:** Inside OpenAI, finance, legal, and sales use of Codex sat near zero until the desktop app shipped in February, then jumped to 90 percent ([Latent Space, 03:50](https://www.youtube.com/watch?v=v-d1WTqIULs)).
- **GDPval stopped separating top models:** Kim says OpenAI stopped reporting `GDPval` for GPT-6 Astra because it is saturated and flawed; a December 2026 audit confirms `GDPval` hit 84.9 percent while the Remote Labor Index stayed at 41.25 percent ([Latent Space, 24:00](https://www.youtube.com/watch?v=v-d1WTqIULs); [polomodov.tech](https://polomodov.tech/en/2026-12-17-benchmarks-2026/)).

</div>

## 1. The core argument in three sentences

OpenAI's Joseph Kim argues that building enterprise AI products around first-principles diagrams fails when real-world connectors break, which is why his team bundled and indexed financial data in-house after observing 40-plus percent error rates on major third-party MCPs ([Latent Space, 06:00](https://www.youtube.com/watch?v=v-d1WTqIULs)). Even with upstream financial reasoning added to the shared frontier model, he says roughly 95 percent of ChatGPT for Financial Services relies on the same plugin primitives available to outside startups ([Latent Space, 07:10](https://www.youtube.com/watch?v=v-d1WTqIULs)). Moving beyond junior-analyst busywork in 2027 requires replacing saturated accuracy benchmarks like `GDPval` with evaluations that capture human judgment, taste, and end-to-end banking review chains ([Latent Space, 24:00](https://www.youtube.com/watch?v=v-d1WTqIULs)).

## 2. Five timestamped inflection points

- **[03:50] Surface area beats raw capability:** Reviewing internal usage charts, Kim explains that software engineers adopted Codex steadily, while "if you look at finance legal and sales, you know it's pretty much at zero and suddenly it kind of jumps up to 90%." That jump coincided with shipping the Codex desktop app in February rather than a sudden model leap. Capability alone stalls when non-engineers face terminal friction.
- **[06:00] Major MCPs hit 40-plus percent errors:** On paper, bundling earnings transcripts looked redundant because banks already held licenses and MCP connectors existed. Kim says reality intervened once they benchmarked them: "some of the MCPs that we connected, some big names, 40% plus error rate on their MCPs right?" OpenAI responded by hosting and indexing datasets from Daloopa, PitchBook, LSEG News, and Crunchbase directly on its own infrastructure ([OpenAI](https://openai.com/index/introducing-chatgpt-financial-services/)).
- **[07:10] Startups can build 95 percent of it:** Downplaying secret post-training tricks, Kim admits that "95% of what we built was something that absolutely a startup could do, another company could do." Codex carried teams roughly 80 percent of the way, yet launching raw Codex into banking would fail without the final 20 percent of industry-specific data, templates, and review flows. Vertical moats live in reliability and workflow fit rather than custom base weights.
- **[16:40] Humans still beat graders on taste:** Factual errors are dropping, so Kim argues the next gap involves softer qualities like slide design and maintainable Excel models. "A human can look at two slides and within seconds say this one looks better," he says, whereas a grading model burns reasoning tokens measuring pixel offsets and still guesses wrong. Pairwise human preference models remain practical for aesthetic and structural judgment.
- **[24:00] Saturated evals hide broken keys:** Explaining why GPT-6 Astra omitted `GDPval` scores, Kim says "we know that the eval is completely saturated and that the pieces that are not saturated are essentially broken." He highlights an investigation bias: teams celebrate high scores without auditing them, and inspect evals only when a stronger model stalls. Auditing those flat financial scores uncovered flawed answer keys and underspecified prompts.

## 3. What was claimed vs. what benchmarks prove

Comparing Kim's October 2026 remarks against independent measurements highlights real protocol friction alongside the compliance trade-offs of moving third-party data onto one vendor's servers.

| Claim in the talk | Speaker figure or phrasing | External data and limits |
| --- | --- | --- |
| MCP connector error rate | "40% plus error rate" on big-name MCPs ([06:00](https://www.youtube.com/watch?v=v-d1WTqIULs)) | Scalekit's 75-run test saw direct MCP fail 28% (7/25 `ConnectTimeout` vs. 0 for CLI) and burn 44,026 vs. 1,365 tokens (32x) ([Scalekit](https://www.scalekit.com/blog/mcp-vs-cli-use)). Note: Tessary cautions no representative industry-wide production failure rate exists yet ([Tessary](https://tessary.ai/answers/tool-calling/how-reliable-are-mcp-tool-calls-in-production)). |
| Hosting core data in-house | Built-in datasets fix MCP reliability ([06:20](https://www.youtube.com/watch?v=v-d1WTqIULs)) | OpenAI confirms indexing Daloopa, PitchBook, LSEG News, and Crunchbase on OpenAI infrastructure plus 50+ connectors ([OpenAI](https://openai.com/index/introducing-chatgpt-financial-services/)). Invela warns one vendor now hides a dozen-plus unvetted data dependencies ([Invela](https://www.invela.com/blog/chatgpt-for-financial-services-shows-why-one-ai-provider-can-mean-a-dozen-you-never-vetted)). |
| `GDPval` saturation | "completely saturated" and broken at top end ([24:00](https://www.youtube.com/watch?v=v-d1WTqIULs)) | A Dec 2026 audit lists `GDPval` at 84.9% (GPT-5.5, April 2026; no Dec figure) while the harder Remote Labor Index sits at 41.25% ([polomodov.tech](https://polomodov.tech/en/2026-12-17-benchmarks-2026/)). |
| Non-engineering Codex lift | Jumped from near 0% to 90% after desktop app ([03:50](https://www.youtube.com/watch?v=v-d1WTqIULs)) | Internal OpenAI adoption figure only; no external audit verifies retention across non-tech enterprises. |

Two caveats deserve close attention. First, Scalekit's benchmark reveals why raw MCP breaks: every conversation injected 43 tool definitions into context, creating a 17x monthly API cost multiplier (USD 55.20 vs. USD 3.20 per 10,000 operations at Claude Sonnet 4 pricing), while every failure was a TCP `ConnectTimeout` rather than bad model reasoning ([Scalekit](https://www.scalekit.com/blog/mcp-vs-cli-use)). Filtering schemas through a gateway dropped cost near USD 5 and failure rates toward 1 percent. That means MCP reliability is largely an infrastructure problem, not proof that the protocol cannot work.

Second, bundling data inside OpenAI creates a custody trade-off. As compliance analyst Louise Beaumont points out at Invela, copying Daloopa or PitchBook records onto OpenAI's servers puts a separate working copy between the provider and the bank ([Invela](https://www.invela.com/blog/chatgpt-for-financial-services-shows-why-one-ai-provider-can-mean-a-dozen-you-never-vetted)). If a figure goes stale or a licensing dispute occurs, the bank's compliance team inherits an indirect audit trail it did not negotiate individually.

## 4. What this changes for applied engineers

- **Put a gateway in front of MCP servers:** Never dump 40-plus raw tool schemas into every user turn or open fresh TCP connections per session. Filter to the 2 to 3 relevant tools and pool connections so transient timeouts do not look like model hallucinations ([Scalekit](https://www.scalekit.com/blog/mcp-vs-cli-use)).
- **Log connector errors separately from model errors:** Track `ConnectTimeout`, auth expiration, empty payloads, and malformed schemas as distinct metrics so you know whether a 30 percent drop comes from a flaky upstream API or the LLM itself.
- **Audit flat benchmark scores first:** Follow Kim's warning about investigation bias by sampling 15 failed items whenever a stronger model stalls on an internal eval. Expect broken answer keys or ambiguous prompts before tuning weights.
- **Split verifiable checks from taste checks:** Automate deterministic assertions (Excel sums, reference errors, syntax compilation), then route softer questions (slide hierarchy, code readability) to fast pairwise human reviews.

## Try this in five minutes

You can measure your own MCP or tool-connector bloat right now using a blank note or calculator:

1. Open one active agent session or integration config and count how many total tool schemas are loaded at turn 1 (for example: `43` tools).
1. Copy one typical tool definition into a free word counter and multiply words by `1.33` to estimate tokens per schema.
1. Multiply that estimate by the total number of loaded tools to find your **per-turn schema tax**, then check how many tools the agent actually called in the last task (usually 1 to 3).
1. Compute `unused_ratio = (total_tools - tools_used) / total_tools`.
1. **How to read the result:** If `unused_ratio` is above 80 percent, you are paying a heavy token tax on every turn just to advertise idle tools. Add a lightweight router or gateway that exposes only the relevant subset for each request, and track timeout rates separately from LLM mistakes.

## Sources

- [Building ChatGPT for Finance: Joseph Kim, OpenAI's Head of Financial Services (Latent Space)](https://www.youtube.com/watch?v=v-d1WTqIULs): primary interview transcript and timestamps.
- [Introducing ChatGPT for Financial Services (OpenAI)](https://openai.com/index/introducing-chatgpt-financial-services/): official confirmation of Daloopa, PitchBook, LSEG News, and Crunchbase indexing plus 50+ ecosystem connectors.
- [MCP vs CLI: Benchmarking AI Agent Cost & Reliability (Scalekit)](https://www.scalekit.com/blog/mcp-vs-cli-use): 75-run benchmark showing 28% MCP `ConnectTimeout` failures, 44,026 vs. 1,365 token bloat, and gateway mitigation figures.
- [How reliable are MCP tool calls in production? (Tessary)](https://tessary.ai/answers/tool-calling/how-reliable-are-mcp-tool-calls-in-production): caveat noting no representative public failure rate exists for production MCP calls.
- [ChatGPT for banking: one AI provider can mean a dozen unvetted (Invela)](https://www.invela.com/blog/chatgpt-for-financial-services-shows-why-one-ai-provider-can-mean-a-dozen-you-never-vetted): governance and data-custody analysis of indexed third-party copies.
- [Benchmarks of 2026: what saturated and what to trust (polomodov.tech)](https://polomodov.tech/en/2026-12-17-benchmarks-2026/): `GDPval` 84.9% saturation vs. Remote Labor Index 41.25% comparison.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Dozens of fragile external connector pipes choke and fail before data reaches the agent, while one thick amber indexed channel delivers clean throughput.
- Geometry: Five narrow horizontal pipe lines on the upper left (`{{border}}` and `{{ink}}`) break off with gaps short of a vertical collector wall on the right; below them, a single thick solid amber channel (`{{hanko}}`) bridges cleanly straight across to the collector.
- Accent: `{{hanko}}`, on the single thick reliable indexed data channel running straight across the lower half.
- Deliberate imperfection: Two of the five narrow upper MCP pipes snap mid-span with offset stubs, contrasting unreliable pass-through connections with the unbroken amber channel below.
-->
