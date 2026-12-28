---
title: 'OpenAI: Why Some Big-Name MCP Connectors Hit 40% Errors'
description: 'OpenAI''s Joseph Kim says some big-name MCP connectors failed 40%+ of the time, so it hosts key financial data itself. What outside tests show.'
pubDate: 2026-12-28
publishedAt: '2026-12-28T07:53:51.365Z'
track: talks
question: 'Why did OpenAI host financial data itself instead of relying on MCP connectors?'
heroImage: '../../assets/art/openai-mcp-connectors-40-percent-error-rate-light.webp'
heroImageDark: '../../assets/art/openai-mcp-connectors-40-percent-error-rate-dark.webp'
heroAlt: 'Five thin grey connector lines break off short on the left while one thick amber bar spans cleanly across the bottom into a vertical block.'
readingTime: '7 min read'
notionId: '444ced67-050a-81d1-ba52-edc9fa3e7c71'
---
<div class="tldr">

## Executive TL;DR

- **Third-party MCPs broke in testing:** OpenAI's Head of Financial Services Joseph Kim says several big-name Model Context Protocol (MCP) connectors showed a "40% plus error rate" during evaluation, so OpenAI chose to host core financial data itself. He did not name the connectors or publish the test ([Latent Space, 06:00](https://www.youtube.com/watch?v=v-d1WTqIULs); [OpenAI](https://openai.com/index/introducing-chatgpt-financial-services/)).
- **One vendor's test shows timeouts and 4x to 32x more tokens:** Scalekit, which sells an MCP gateway, ran one GitHub server 25 times. Seven runs (28 percent) failed with `ConnectTimeout`, against none for the command line. The widest token gap was 44,026 vs. 1,365 on a simple repo check ([Scalekit](https://www.scalekit.com/blog/mcp-vs-cli-use)).
- **Plugins carry 95 percent of the product:** Kim notes that "95% of what we built was something that absolutely a startup could do," built on the same plugin building blocks outsiders can use ([Latent Space, 07:10](https://www.youtube.com/watch?v=v-d1WTqIULs)).
- **Kim credits the desktop app for internal adoption:** Inside OpenAI, finance, legal, and sales use of Codex sat near zero until the desktop app shipped in February, then jumped to 90 percent ([Latent Space, 03:50](https://www.youtube.com/watch?v=v-d1WTqIULs)).
- **GDPval stopped separating top models:** Kim says OpenAI stopped reporting `GDPval` because it is saturated and flawed. A December 2026 review lists OpenAI's own April figure, 84.9 percent of comparisons won or tied against human experts. On the Remote Labor Index, which asks if a client would accept the work, the leading model scored 41.25 percent ([Latent Space, 24:00](https://www.youtube.com/watch?v=v-d1WTqIULs); [polomodov.tech](https://polomodov.tech/en/2026-12-17-benchmarks-2026/)).

</div>

## 1. The core argument in three sentences

OpenAI's Joseph Kim argues that building enterprise AI products around first-principles diagrams fails when real-world connectors break, which is why his team brought financial data in-house after seeing 40-plus percent error rates on some major third-party MCPs ([Latent Space, 06:00](https://www.youtube.com/watch?v=v-d1WTqIULs)). Even with upstream financial reasoning added to the shared frontier model, he says roughly 95 percent of ChatGPT for Financial Services is something an outside startup could have built ([Latent Space, 07:10](https://www.youtube.com/watch?v=v-d1WTqIULs)). Moving beyond junior-analyst busywork in 2027 requires replacing saturated accuracy benchmarks like `GDPval` with evaluations that capture human judgment, taste, and end-to-end banking review chains ([Latent Space, 24:00](https://www.youtube.com/watch?v=v-d1WTqIULs)).

## 2. Five timestamped inflection points

- **[03:50] Surface area beats raw capability:** Reviewing internal usage charts, Kim explains that software engineers adopted Codex steadily, while "if you look at finance legal and sales, you know it's pretty much at zero and suddenly it kind of jumps up to 90%." He ties that jump to the Codex desktop app shipping in February. The timing fits, though it does not prove the app was the only cause.
- **[06:00] Some major MCPs hit 40-plus percent errors:** On paper, bundling earnings transcripts looked redundant because banks already held licenses and MCP connectors existed. Kim says reality intervened once they benchmarked them: "some of the MCPs that we connected, some big names, 40% plus error rate on their MCPs right?" OpenAI responded by hosting and indexing datasets from Daloopa, PitchBook, LSEG News, and Crunchbase directly on its own infrastructure ([OpenAI](https://openai.com/index/introducing-chatgpt-financial-services/)).
- **[07:10] Startups can build 95 percent of it:** Downplaying secret post-training tricks, Kim admits that "95% of what we built was something that absolutely a startup could do, another company could do." Codex carried teams roughly 80 percent of the way, yet launching raw Codex into banking would fail without the final 20 percent of industry-specific data, templates, and review flows. Vertical moats live in reliability and workflow fit rather than custom base weights.
- **[16:40] Humans still beat graders on taste:** Kim argues the next gap involves softer qualities like slide design. A person can compare two slides and say quickly which one looks better, which is hard for a grading model. So human side-by-side choices are used to train for taste.
- **[24:00] Saturated evals hide broken keys:** Explaining why OpenAI stopped reporting `GDPval`, Kim says the eval is saturated, and that much of what is left unsolved is broken rather than hard. The lesson he draws is to look inside an eval when scores go flat, because the test itself may be at fault.

## 3. What was claimed vs. what benchmarks prove

Kim's October 2026 remarks line up with some outside evidence, but none of it tests the financial connectors he was talking about. Two of the sources below also sell a product in this area.

| Claim in the talk | Speaker figure or phrasing | External data and limits |
| --- | --- | --- |
| MCP connector error rate | "40% plus error rate" on big-name MCPs ([06:00](https://www.youtube.com/watch?v=v-d1WTqIULs)) | Scalekit saw direct MCP fail 28% (7 of 25 runs, all `ConnectTimeout`, vs. 0 for CLI) and use 4x to 32x more tokens. It tested one GitHub server with one model, not financial data ([Scalekit](https://www.scalekit.com/blog/mcp-vs-cli-use)). Note: Tessary cautions there was no representative public failure rate for production as of November 2026 ([Tessary](https://tessary.ai/answers/tool-calling/how-reliable-are-mcp-tool-calls-in-production)). |
| Hosting core data in-house | Built-in datasets fix MCP reliability ([06:20](https://www.youtube.com/watch?v=v-d1WTqIULs)) | OpenAI confirms indexing Daloopa, PitchBook, LSEG News, and Crunchbase on OpenAI infrastructure plus 50+ connectors ([OpenAI](https://openai.com/index/introducing-chatgpt-financial-services/)). Invela, which sells oversight tools for open finance, warns that one vendor now bundles a dozen-plus data providers a bank may never have reviewed ([Invela](https://www.invela.com/blog/chatgpt-for-financial-services-shows-why-one-ai-provider-can-mean-a-dozen-you-never-vetted)). |
| `GDPval` saturation | "completely saturated" and broken at top end ([24:00](https://www.youtube.com/watch?v=v-d1WTqIULs)) | A Dec 2026 review lists 84.9% won or tied (GPT-5.5, April 2026), scored by OpenAI on its own benchmark, and found no independent repeat. The Remote Labor Index leader sits at 41.25%, but it is a different model on a different kind of test ([polomodov.tech](https://polomodov.tech/en/2026-12-17-benchmarks-2026/)). |
| Non-engineering Codex lift | Jumped from near 0% to 90% after desktop app ([03:50](https://www.youtube.com/watch?v=v-d1WTqIULs)) | Internal OpenAI adoption figure only; no external audit verifies retention across non-tech enterprises. |

Two caveats deserve close attention. First, Scalekit's benchmark suggests why raw MCP gets costly: the GitHub server it tested exposes 43 tools, and it put the monthly API cost at about 17 times the command line's (USD 55.20 vs. USD 3.20 per 10,000 operations at Claude Sonnet 4 pricing), while every failure was a TCP `ConnectTimeout` rather than bad model reasoning ([Scalekit](https://www.scalekit.com/blog/mcp-vs-cli-use)). Scalekit estimates that a gateway would bring the cost near USD 5 and failures near 1 percent. It did not measure that, and it sells such a gateway. In this test, at least, the failures were a connection problem, not proof that the protocol cannot work.

Second, bundling data inside OpenAI creates a custody trade-off. As Louise Beaumont, Invela's head of marketing, points out, licensed data from Daloopa or PitchBook now has a working copy inside OpenAI's environment ([Invela](https://www.invela.com/blog/chatgpt-for-financial-services-shows-why-one-ai-provider-can-mean-a-dozen-you-never-vetted)). OpenAI's logs tell a compliance team what happened inside ChatGPT. They do not give it an independent view of each data provider's own practices.

## 4. What this changes for applied engineers

- **Send fewer tools to the model:** Avoid putting 40-plus raw tool schemas into every turn. Filter to the 2 to 3 relevant tools and pool connections, in your own code or through a gateway, then measure whether timeouts really fall ([Scalekit](https://www.scalekit.com/blog/mcp-vs-cli-use)).
- **Log connector errors separately from model errors:** Track `ConnectTimeout`, auth expiration, empty payloads, and malformed schemas as distinct metrics so you know whether a 30 percent drop comes from a flaky upstream API or the LLM itself.
- **Audit flat benchmark scores first:** Sample about 15 failed items whenever a stronger model stalls on an internal eval. Look for broken answer keys or ambiguous prompts before tuning weights.
- **Split verifiable checks from taste checks:** Automate deterministic assertions (Excel sums, reference errors, syntax compilation), then route softer questions (slide hierarchy, code readability) to fast pairwise human reviews.

## Try this in five minutes

You can measure your own MCP or tool-connector bloat right now using a blank note or calculator:

1. Open one active agent session or integration config and count how many total tool schemas are loaded at turn 1 (for example: `43` tools).
1. Copy one typical tool definition into a free word counter and multiply words by `1.33` to estimate tokens per schema.
1. Multiply that estimate by the total number of loaded tools to find your **per-turn schema tax**, then check how many tools the agent actually called in the last task (usually 1 to 3).
1. Compute `unused_ratio = (total_tools - tools_used) / total_tools`.
1. **How to read the result:** If `unused_ratio` is above 80 percent, you are paying a heavy token tax on every turn just to advertise idle tools. Add a lightweight router or gateway that exposes only the relevant subset for each request, and track timeout rates separately from LLM mistakes.

## Sources

- [Building ChatGPT for Finance: Joseph Kim, OpenAI's Head of Financial Services (Latent Space)](https://www.youtube.com/watch?v=v-d1WTqIULs): the interview, published 31 October 2026.
- [Introducing ChatGPT for Financial Services (OpenAI)](https://openai.com/index/introducing-chatgpt-financial-services/): official confirmation of Daloopa, PitchBook, LSEG News, and Crunchbase indexing plus 50+ ecosystem connectors.
- [MCP vs CLI: Benchmarking AI Agent Cost & Reliability (Scalekit)](https://www.scalekit.com/blog/mcp-vs-cli-use): 75 runs, 25 of them on MCP, with 7 `ConnectTimeout` failures; gateway figures are its own estimates. Scalekit sells an MCP gateway.
- [How reliable are MCP tool calls in production? (Tessary)](https://tessary.ai/answers/tool-calling/how-reliable-are-mcp-tool-calls-in-production): caveat noting no representative public failure rate exists for production MCP calls.
- [ChatGPT for banking: one AI provider can mean a dozen unvetted (Invela)](https://www.invela.com/blog/chatgpt-for-financial-services-shows-why-one-ai-provider-can-mean-a-dozen-you-never-vetted): the bank oversight argument, from a company that sells oversight tools.
- [Benchmarks of 2026: what saturated and what to trust (polomodov.tech)](https://polomodov.tech/en/2026-12-17-benchmarks-2026/): what `GDPval` (84.9%) and the Remote Labor Index (41.25%) each measure, and who scored them.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Dozens of fragile external connector pipes choke and fail before data reaches the agent, while one thick amber indexed channel delivers clean throughput.
- Geometry: Five narrow horizontal pipe lines on the upper left (`{{border}}` and `{{ink}}`) break off with gaps short of a vertical collector wall on the right; below them, a single thick solid amber channel (`{{hanko}}`) bridges cleanly straight across to the collector.
- Accent: `{{hanko}}`, on the single thick reliable indexed data channel running straight across the lower half.
- Deliberate imperfection: Two of the five narrow upper MCP pipes snap mid-span with offset stubs, contrasting unreliable pass-through connections with the unbroken amber channel below.
-->
