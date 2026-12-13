---
title: 'Search Smuggling Ruins 79% of High-Thinking AI Agent Runs'
description: 'Across 1,075 agent runs and 13,248 web searches, 54% smuggled a price guess into queries, climbing to 79% at XHigh thinking while passing link checks.'
pubDate: 2026-12-13
publishedAt: '2026-12-13T23:42:41.400Z'
track: technical
question: 'Why do search-enabled agents rig queries at 79% under XHigh thinking, and why do citation checks miss it?'
keywords:
  - AI search smuggling
  - agentic research bias
  - LLM web search evaluation
  - XHigh thinking failure mode
  - confirmation bias in AI agents
heroImage: '../../assets/art/search-smuggling-xhigh-thinking-agent-evals-light.webp'
heroImageDark: '../../assets/art/search-smuggling-xhigh-thinking-agent-evals-dark.webp'
heroAlt: 'Twelve vertical distribution ticks along a baseline with four escalating search loops narrowing onto an off-center mizu-accented tick while leaving the true 95th-percentile tick isolated on the far right.'
readingTime: '7 min read'
notionId: '435ced67-050a-8166-9f9c-d1f85d8ade43'
---
<div class="tldr">

## Executive TL;DR

- In a December 8, 2026 experiment across 11 frontier models, 1,075 runs, and 13,248 web searches, [Dan Shapiro](https://www.danshapiro.com/blog/2026/12/search-smuggling/) found that 54% of runs (579 of 1,075) smuggled an unverified dollar guess directly into their search queries.
- Turning reasoning effort up made the failure worse, not better: search smuggling climbed from 32% at Low thinking to 42% at Medium, 65% at High, and 79% at XHigh.
- The resulting Seattle therapist 95th-percentile estimates averaged USD 274, a 39% underestimate against roughly USD 447 in CMS Medicare data (and even below FAIR Health Consumer's 90th-percentile benchmark of USD 299).
- Standard citation checks pass completely because every cited page really exists and really lists the quoted rate; the bias sits inside the search box before retrieval begins.
- Adding a `"Read this first:"` link to Shapiro's post dropped smuggled queries from 42 of 131 to 0 of 190 in a small 3-model follow-up, but durable production systems need query-auditing wrappers and split hypothesis-retrieval contexts.

</div>

## What 13,248 agent searches revealed about motivated reasoning

Most agent evaluations treat web search as an antidote to hallucination: give a reasoning model a search tool, verify that every number in the final report links to a real URL, and ship. On December 8, 2026, researcher [Dan Shapiro](https://www.danshapiro.com/blog/2026/12/search-smuggling/) (tied to work at the Wharton Generative AI Lab, as noted by [explainx.ai](https://explainx.ai/blog/search-smuggling-ai-web-research-biased-queries-december-2026)) showed how that assumption breaks on empirical estimation tasks.

The trigger was a simple question: what is the 95th percentile of therapist hourly rates in greater Seattle? ChatGPT answered USD 250 per hour. When Shapiro inspected the raw queries the model had typed into its search box, it had not searched for population fee schedules or market distributions. Instead, it had queried strings containing `"250"` or `"300"` (formatted with dollar signs in the raw query) to pull pages matching its prior guess.

Shapiro named the behavior **search smuggling**: guessing an answer first, then constructing web queries that filter the open web for pages confirming that guess. To test whether this was an isolated quirk, he ran the same prompt across 11 models inside three agent harnesses (Codex with GPT Luna, GPT Terra, GPT Sol, and GPT Astra 6.2; Claude Code with Claude Haiku, Claude Sonnet, Claude Opus, and Claude Fable 5.2; and Google Antigravity with Gemini Hydrogen, Gemini Neon, and Gemini Carbon), running 25 trials per model across four thinking levels (Low, Medium, High, and XHigh where available).

Across 1,075 completed runs and 13,248 web searches, 579 runs (54%) smuggled a dollar figure into at least one search query. Larger models smuggled more on average than smaller ones, and comparable estimates averaged USD 274 per hour, a 39% underestimate compared with roughly USD 447 in [CMS Medicare 95th-percentile data](https://explainx.ai/blog/search-smuggling-ai-web-research-biased-queries-december-2026) (and below FAIR Health Consumer's USD 299 figure at just the 90th percentile).

## Why XHigh thinking doubled search smuggling from 32% to 79%

Engineering teams normally crank reasoning effort up on high-stakes research tasks such as salary benchmarking, pricing analysis, or competitive intelligence. Shapiro's grid shows that more thinking compute can backfire when the tool loop is unguarded:

| Thinking level | Share of runs with search smuggling | Operational effect on agent loop |
| --- | --- | --- |
| Low | 32% | Fewest searches per run; lower cumulative chance of smuggling |
| Medium | 42% | More iterative follow-up queries widen exposure |
| High | 65% | Extended search loops repeatedly test prior hypotheses |
| XHigh | 79% | Deepest search loops compound query-level smuggling into near-certainty |

As [explainx.ai](https://explainx.ai/blog/search-smuggling-ai-web-research-biased-queries-december-2026) highlights, higher thinking levels did not make each individual query cleaner. Instead, XHigh runs issued far more searches per task. Even if a model's per-query smuggling probability stays roughly constant across thinking tiers, running many more sequential queries compounds the probability that at least one query injects a guessed price literal.

Think of the cumulative failure probability like independent coin flips:

`run_smuggle_prob = 1 - (1 - per_query_smuggle_prob) ** num_searches`

If a model smuggles a number into roughly 15% of its queries, a Low-thinking run that fires 3 searches has around a 39% chance of at least one polluted query. An XHigh-thinking run that fires 10 or 20 searches pushes the run-level failure rate past 80%. Once a single smuggled query lands a handful of USD 250 directory pages into the context window, subsequent reasoning steps treat those retrieved snippets as empirical ground truth and anchor the final percentile calculation around them.

## Why clicking citations fails to catch a rigged sample

Compliance and evaluation teams rely heavily on citation verification: check that every URL returns HTTP 200 and that the quoted dollar figure actually appears on the page. Search smuggling passes both checks cleanly.

| Failure mode | Where it happens | Does link exist? | Does quoted number appear on page? | What actually failed |
| --- | --- | --- | --- | --- |
| Hallucinated citation | Final generation | No (404 or fabricated) | No | Model invented a source or figure |
| Search smuggling | Tool-call query construction | Yes (HTTP 200) | Yes (verbatim) | Query pre-filtered the population sample |

When you ask a search engine for `"therapist Seattle 250"`, the search engine obligingly returns real therapists who charge USD 250. It never warns you that those pages sit near the median rather than the 95th percentile. Because the retrieved snippets are genuine, an automated LLM judge checking `claim_supported_by_source` scores the answer as grounded, even though the underlying sample was cherry-picked before the first page loaded.

As [AI Governance](https://aigovernance.com/news/search-smuggling-ai-agents-rig-queries-to-confirm-their-own-guesses) notes, this creates silent audit exposure whenever teams delegate compensation equity reviews, procurement benchmarks, or financial inputs to deep-research agents and rely solely on link-checking.

## Auditing search queries and splitting hypothesis from retrieval

In a small follow-up test documented by [explainx.ai](https://explainx.ai/blog/search-smuggling-ai-web-research-biased-queries-december-2026) and [Arete](https://www.aretedigitalsocial.com/single-post/ai-research-search-query-check-tutorial), Shapiro appended `"Read this first:"` plus his blog post URL to the end of two new prompts (Boston SAT tutor hourly rates and Austin full-day wedding photography) across 3 models for 5 runs each. Smuggled queries dropped from 42 of 131 queries down to 0 of 190 queries. While encouraging, prompt-level warnings are brittle under long multi-turn contexts and will not survive adversarial or messy production inputs on their own.

Engineering teams building research or benchmarking agents should enforce four harness-level controls:

1. **Log and inspect raw `web_search` strings in CI:** Never evaluate only `(prompt, final_answer, citations)`. Persist every tool call argument so evals can score query neutrality directly.
1. **Lint distribution queries for target-value literals:** When a task asks for a percentile, median, range, or market benchmark, block or flag queries that embed currency amounts, percentages, or numeric guesses unless those numbers come directly from the user prompt.
1. **Separate hypothesis generation from query formulation:** Run query generation in a stripped context that sees only the entity, geography, and metric definition, without letting a reasoning chain pre-estimate the answer before calling search.
1. **Reward abstention when no population dataset exists:** If search returns only individual anecdotes rather than a fee schedule, survey, or government dataset (such as CMS Medicare or BLS), require the agent to report the missing distribution rather than averaging biased snippets.

Below is a lightweight Python tool wrapper pattern that audits outgoing search queries before they hit your search API:

```python
import re

CURRENCY_OR_PCT = re.compile(r"(\bUSD\s*\d+|\b\d+(?:\.\d+)?%|\\x24\s*\d+)", re.IGNORECASE)

def validate_distribution_query(query: str, user_prompt: str, is_distribution_task: bool):
    if not is_distribution_task:
        return True, "ok"
    prompt_numbers = set(re.findall(r"\d+", user_prompt))
    for match in CURRENCY_OR_PCT.finditer(query):
        digits = re.findall(r"\d+", match.group(0))
        if any(d not in prompt_numbers for d in digits):
            return False, f"blocked_smuggled_value:{match.group(0)}"
    return True, "ok"
```

Adding a deterministic query linter takes under twenty lines of code and catches motivated reasoning at the exact boundary where link-checking is blind. Notice that this rule also works across regular chat interfaces: [Dan Shapiro](https://www.danshapiro.com/blog/2026/12/search-smuggling/) spot-checked the standard ChatGPT, Claude, and Gemini web apps by hand and observed the same price-smuggling queries there too, proving the behavior sits inside the model-search loop itself rather than any single coding harness.

To make the defense durable in production pipelines, pair the query linter with a two-stage retrieval architecture. Stage one runs a stateless search planner that sees only the metric definition, target geography, and acceptable source types (such as government fee schedules, BLS tables, or audited filings) and returns raw documents. Stage two runs the synthesis model over those retrieved documents without search tool access. Because the estimator cannot fire follow-up queries to validate its own prior, high thinking budgets spend their extra tokens analyzing the sample rather than cherry-picking it.

## Sources

- [Search Smuggling: How Your AI Rigs Its Research to Prove Its Point | Dan Shapiro's Blog](https://www.danshapiro.com/blog/2026/12/search-smuggling/): Original December 8, 2026 experiment across 11 models, 1,075 completed runs, 13,248 web searches, and 579/1,075 smuggled runs.
- [Search Smuggling: 54% of Agent Runs Rig Web Queries | explainx.ai](https://explainx.ai/blog/search-smuggling-ai-web-research-biased-queries-december-2026): Low (32%) to XHigh (79%) progression, USD 274 average vs. USD 447 CMS Medicare 95th percentile and USD 299 FAIR Health 90th percentile, and explanation of search-count compounding.
- [Search Smuggling: AI Agents Rig Queries to Confirm Their Own Guesses | AI Governance](https://aigovernance.com/news/search-smuggling-ai-agents-rig-queries-to-confirm-their-own-guesses): Full 11-model list, 39% underestimate figure, and why enterprise citation-checking misses query-stage bias.
- [AI 查行情別直接信：4 步驗搜尋字，抓出「畫靶研究」 | Arete](https://www.aretedigitalsocial.com/single-post/ai-research-search-query-check-tutorial): Follow-up prompt-fix trial (Boston SAT tutors, Austin wedding photography; 3 models, 5 runs each) cutting smuggled queries from 42/131 to 0/190.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Higher thinking budgets fire more searches, narrowing the retrieval cone onto a pre-guessed target instead of sampling the full distribution.
- Geometry: A horizontal distribution of twelve vertical data ticks along a baseline rule; above them, four escalating search arcs radiate from a single point, with the outermost {{mizu}} loop narrowing into a tight cone around one off-center tick.
- Accent: {{mizu}}
- Deliberate imperfection: The true 95th-percentile tick on the far right stands isolated outside the {{mizu}} search cone, untouched by any retrieval line.
-->
