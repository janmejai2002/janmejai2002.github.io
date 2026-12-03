---
title: 'Thinking Tokens Let Reasoning AI Use Scratchpaper Before Answering'
description: 'Hidden reasoning tokens act as private scratchpaper and can multiply billed output by 21x, turning a 300-token answer into 6,300 billed tokens.'
pubDate: 2026-12-03
publishedAt: '2026-12-03T01:23:18.695Z'
track: basics
question: 'Why do reasoning AI models pause for seconds to "think," and why do those hidden tokens multiply your bill?'
keywords:
  - Reasoning Models Explained
  - Thinking Tokens Cost
  - Test-Time Compute Basics
  - AI Scratchpad Mental Model
heroImage: '../../assets/art/thinking-tokens-reasoning-ai-scratchpaper-cost-light.webp'
heroImageDark: '../../assets/art/thinking-tokens-reasoning-ai-scratchpaper-cost-dark.webp'
heroAlt: 'Geometric diagram of a tall dashed container packed with plum scratchpaper ticks on the left funneling into a tiny visible output block on the right, all enclosed by a single billing frame.'
readingTime: '6 min read'
notionId: '42bced67-050a-810c-988d-c80f5dbcee14'
---
<div class="tldr">

## Executive TL;DR

- Reasoning models such as OpenAI's `gpt-6.2-astra` and `gpt-6.1-terra` generate internal **reasoning tokens** before outputting a visible reply, using that pause to plan steps, weigh alternatives, and think between tool calls ([OpenAI Reasoning Guide](https://developers.openai.com/api/docs/guides/reasoning)).
- Even though reasoning tokens never appear in the final answer text, they count toward output usage and are billed at the output token rate, meaning a short visible reply can cost far more than its displayed length suggests ([OpenAI Help Center](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens)).
- In a worked example, if a model writes `6,000` hidden thinking tokens to produce a `300`-token visible answer, total billed output reaches `6,300` tokens, or `21x` the visible text (`1 token` is roughly `4 characters` or `0.75 words`, per [OpenAI Help Center](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens)).
- Developers control that thinking budget with `reasoning.effort` (`none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`) and `reasoning.mode` (`standard` vs. `pro`) on OpenAI, or `budget_tokens` and `adaptive` `output_config.effort` on Claude ([OpenAI Reasoning Guide](https://developers.openai.com/api/docs/guides/reasoning), [Claude Extended Thinking](https://platform.claude.com/docs/en/build-with-claude/extended-thinking)).

</div>

Reasoning models pause to generate hidden **thinking tokens**, a private scratchpaper for planning steps and checking math before emitting a visible reply. Because hidden thinking tokens are billed at the output token rate, writing 6,000 thinking tokens for a 300-token answer turns your bill into 6,300 tokens (21x higher).

## The twenty-second pause: what AI actually does while "thinking"

When you ask a standard chat model a question, words begin streaming across your screen almost immediately. When you ask a reasoning model a hard question, the interface often sits silent for ten or twenty seconds before printing a single sentence.

During that pause, the model is not frozen or waiting on a slow server. It is generating **reasoning tokens**, an internal stream of text that the model produces for itself before it starts writing the answer you see ([OpenAI Reasoning Guide](https://developers.openai.com/api/docs/guides/reasoning)). OpenAI describes these models (`gpt-6.2-astra`, `gpt-6.1-terra`, `gpt-6-luna`, `gpt-5.5`, and `gpt-5.4`) as models trained to think before they answer, using reasoning tokens to plan, inspect alternative paths, and recover from ambiguous instructions ([OpenAI Reasoning Guide](https://developers.openai.com/api/docs/guides/reasoning)).

In multi-step workflows, that pause can also happen multiple times inside one request. Modern reasoning models support interleaved thinking between tool calls: the model thinks, calls a search or database tool, reads the result, thinks again to check whether the data makes sense, and only then writes the final response ([OpenAI Reasoning Guide](https://developers.openai.com/api/docs/guides/reasoning)). Every extra cycle adds seconds to the clock and tokens to the run.

## Mental math vs. scratchpaper: why writing hidden notes boosts accuracy

To see why that pause improves answers, compare mental math to working on scratchpaper. If someone asks you to multiply `347` by `89` in your head and blurt out the first digit immediately, you have to hold every intermediate carry in working memory while speaking. One slip ruins the answer. If you are handed a blank sheet of paper first, you can write down partial products, spot a mistake, cross it out, and read off only the final number.

Language models face a stricter version of that constraint. Every token a model emits takes one forward pass through its neural network, and the model cannot look ahead to edit a sentence after printing it. Without scratchpaper, a standard model has to commit to its first words immediately and hope the rest of the logic holds together.

By giving the model hidden reasoning tokens, AI labs give it scratchpaper inside the same forward-pass mechanism. On Claude, Anthropic's extended thinking mode explicitly allocates an internal thinking block where the model works through edge cases before emitting the user-facing response ([Claude Extended Thinking](https://platform.claude.com/docs/en/build-with-claude/extended-thinking)). Similarly, AWS Bedrock's Claude integration exposes `thinking` configuration so applications can let the model reason privately before answering ([AWS Bedrock Extended Thinking](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-messages-extended-thinking.html)).

| Concept | Standard Chat Model | Reasoning Model | Source |
| --- | --- | --- | --- |
| Pre-answer behavior | Streams visible words right away | Generates hidden reasoning tokens first | [OpenAI Reasoning Guide](https://developers.openai.com/api/docs/guides/reasoning) |
| Error recovery | Must talk its way forward from early tokens | Can test and discard paths in private notes | [OpenAI Reasoning Guide](https://developers.openai.com/api/docs/guides/reasoning) |
| Tool-use loop | Fixed call and reply | Interleaved thinking between tool calls | [OpenAI Reasoning Guide](https://developers.openai.com/api/docs/guides/reasoning) |
| Billing visibility | Billed output matches visible text | Billed output includes hidden thinking tokens | [OpenAI Help Center](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens) |

## The 21x invisible bill: how hidden thinking tokens multiply your cost

Here is where teams get surprised on their monthly API invoice. Because reasoning tokens are discarded or summarized rather than printed as normal reply text, a three-paragraph answer looks cheap on screen. Behind the scenes, the billing meter counts every token the model wrote on its scratchpaper.

OpenAI's token accounting documentation states this directly: reasoning tokens are not visible as answer text, yet they count toward output usage and are billed as output tokens, meaning a short visible answer can consume far more tokens than its displayed text suggests ([OpenAI Help Center](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens)). As a baseline unit, `1 token` equals roughly `4 characters` of English text, or about `0.75 words`, so `100 tokens` is roughly `75 words` ([OpenAI Help Center](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens)).

Consider a concrete arithmetic example. Suppose you ask a reasoning model to audit a contract clause and return a crisp `300`-token summary (about `225` words). Before writing that summary, the model spends `6,000` hidden reasoning tokens checking cross-references and ruling out false interpretations:

`total_billed_output = 6000 + 300 = 6300`

Divide `6,300` total billed output tokens by the `300` tokens you actually see on screen, and your output bill is `21x` what the visible answer alone would imply. Because output tokens cost more per million than input tokens on frontier APIs, letting a model think at maximum effort on routine prompts turns a minor formatting job into an expensive compute run.

Both OpenAI and Anthropic give developers knobs to cap that spend. On OpenAI, `reasoning.effort` ranges across `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, and `max`, alongside `reasoning.mode` (`standard` vs. `pro`, where `pro` does more work and incurs higher token costs), while `gpt-6.2-astra` and `gpt-6.2-sol` reject `none` because reasoning is always active ([OpenAI Reasoning Guide](https://developers.openai.com/api/docs/guides/reasoning)). On Claude, manual extended thinking accepts a hard `budget_tokens` cap (for example, `10,000`), whereas newer models such as `Fable 5.2` and `Mythos 5.2` use `adaptive` thinking steered by `output_config.effort` ([Claude Extended Thinking](https://platform.claude.com/docs/en/build-with-claude/extended-thinking)).

## When to skip thinking: three rules for picking fast vs. reasoning models

You do not want a mathematician spending twenty seconds on scratchpaper just to alphabetize a grocery list. Use three practical rules to decide when hidden thinking tokens earn their keep and when to dial `reasoning.effort` down or switch to a fast non-reasoning model:

1. **Skip or minimize thinking for extraction, formatting, and short rewrites**: If the input already contains the answer, such as pulling invoice dates into JSON, translating a paragraph, or summarizing a clean transcript, set `reasoning.effort` to `none` or `minimal` (or pick a fast non-reasoning model) so you do not pay a `21x` scratchpaper tax for straightforward text transformation ([OpenAI Reasoning Guide](https://developers.openai.com/api/docs/guides/reasoning)).
1. **Use `low` or `medium` effort for everyday coding and multi-step tool workflows**: When an assistant needs to inspect a schema, call two APIs, and format a report, moderate thinking catches parameter mismatches between tool calls without burning `high` or `max` token budgets ([OpenAI Reasoning Guide](https://developers.openai.com/api/docs/guides/reasoning)).
1. **Reserve `high`, `xhigh`, `max`, or explicit `budget_tokens` for irreversible, high-stakes logic**: Complex debugging, legal or financial clause reconciliation, and tricky mathematical derivations justify `10,000`-token thinking budgets because one wrong assumption costs far more than a few cents of extra output ([Claude Extended Thinking](https://platform.claude.com/docs/en/build-with-claude/extended-thinking)).

Once you see reasoning tokens as billed scratchpaper rather than free background magic, the twenty-second pause makes complete sense. You are paying for the model's private rough draft so that its public final draft gets the logic right on the first try.

Further reading: [what a token is and how AI billing counts it](/blog/what-is-a-token-ai-billing/), [test-time compute scaling](/blog/test-time-compute-scaling-frontier/), and the [prompt caching calculator](/tools/prompt-caching-calculator/). More in the [how AI models work](/topics/ai-basics/) and [LLM costs](/topics/llm-costs/) hubs.

## Sources

- [Reasoning models : OpenAI API](https://developers.openai.com/api/docs/guides/reasoning): reasoning tokens definition, `gpt-6.2-astra` / `gpt-6.1-terra` / `gpt-6-luna` / `gpt-5.5` / `gpt-5.4` models, interleaved thinking, `reasoning.effort` levels, and `reasoning.mode` (`standard` vs. `pro`)
- [Understanding and counting tokens : OpenAI Help Center](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens): confirmation that reasoning tokens are hidden from answer text yet count toward output usage and billing, plus the `1 token` ≈ `4 characters` (`0.75 words`) rule
- [Building with extended thinking : Claude Platform Docs](https://platform.claude.com/docs/en/build-with-claude/extended-thinking): `budget_tokens` manual caps (e.g., `10,000`) and `adaptive` thinking with `output_config.effort` on `Fable 5.2` and `Mythos 5.2`
- [Extended thinking : AWS Bedrock User Guide](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-messages-extended-thinking.html): Bedrock Claude `thinking` configuration for private pre-answer reasoning

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A tiny visible answer sits at the end of a massive hidden column of billed scratchpaper ticks.
- Geometry: A tall vertical ledger of dense horizontal `{{plum}}` scratchpaper ticks inside a dashed hidden container on the left, funneling into one small solid visible-answer block on the far right.
- Accent: {{plum}}
- Deliberate imperfection: One oversized `{{plum}}` billing frame wraps around both the hidden scratchpaper stack and the tiny visible block, showing that the meter counts the entire hidden stack.
-->
