---
title: 'Claude 5.6 schema_enforcement_failed Returns 200 and Bills'
description: 'Claude 5.6 can return HTTP 200 with stop_reason schema_enforcement_failed and bill generated tokens. Here is the cross-platform guard and migration rule.'
pubDate: 2026-12-25
publishedAt: '2026-12-25T00:55:19.047Z'
track: technical
question: 'How do I handle schema_enforcement_failed on Claude 5.6 without silent pipeline failures or wasted tokens?'
keywords:
  - 'schema_enforcement_failed'
  - 'Claude 5.6 structured outputs'
  - 'Claude 5.6 vs 5.5 JSON'
  - 'schema_compilation_rate_limit_exceeded'
  - 'Anthropic strict tool use 256'
heroImage: '../../assets/art/claude-5-6-schema-enforcement-failed-200-light.webp'
heroImageDark: '../../assets/art/claude-5-6-schema-enforcement-failed-200-dark.webp'
heroAlt: 'An intact outer rectangular HTTP 200 frame encloses four horizontal API channels, with the bottom channel stopped at an outer wall and the top inner payload box fractured open on its right side in accent blue.'
readingTime: '8 min read'
notionId: '441ced67-050a-815e-ae39-f2b5da86dde9'
---
<div class="tldr">

## Executive TL;DR

- Gate every JSON parse on `stop_reason == "end_turn"` and every strict tool execution on `stop_reason == "tool_use"`, discarding any `schema_enforcement_failed` response before it touches your conversation history. Verify server-tool idempotency, retry once with roughly double `max_tokens`, and route a second failure to logging or human review instead of burning tokens in a loop.
- On models newer than Claude 5.5 (Claude Opus 5.6 and Sonnet 5.6), [Anthropic's Platform docs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/output-that-never-matches) confirm that failed structured outputs and strict tool calls return HTTP 200 with `stop_reason: "schema_enforcement_failed"`, `stop_details: None`, empty or truncated content, and normal token billing.
- Failure signals diverge across surfaces: Amazon Bedrock returns HTTP 400 (or an unreasoned stream error), Message Batches mark failed items as `succeeded`, and OpenAI-compatible wrappers report `finish_reason: "length"`.
- Official Python and TypeScript SDK helpers (`client.messages.parse()`) do not auto-retry `schema_enforcement_failed`; they raise `pydantic.ValidationError` on truncated JSON or return `parsed_output` as `None` without naming the stop reason.
- Upgrading from Claude 5.5 to 5.6 lifts strict tool caps from 20 to 256, removes the explicit 24 optional-parameter and 16 union-type limits, and enforces exact `enum` capitalization, while keeping Anthropic list prices unchanged (USD 4 / USD 20 per million tokens for Opus, USD 2 / USD 10 for Sonnet).

</div>

## What Actually Breaks on Claude 5.6 Across Four API Surfaces

On Claude 5.5 and earlier models (including Claude Fable 5.2 and Claude Mythos Preview), constrained decoding guaranteed that a structured output either matched your JSON Schema or failed at validation time. According to [Anthropic's documentation on later models](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/later-models), models with a version number above 5.5 drop that hard guarantee.

When Claude Opus 5.6 or Sonnet 5.6 cannot satisfy your schema, the direct Messages API does not throw a 4xx or 5xx error. Instead, [Anthropic's failure-handling guide](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/output-that-never-matches) documents that the call finishes with HTTP status `200`, `stop_reason: "schema_enforcement_failed"`, and `stop_details: None`. On streaming requests, the `message_delta` event carries the stop reason.

Inside that HTTP 200 envelope, `content` can be empty or cut short mid-object. For strict tool use (`strict: true`), any failing tool call and all later calls are omitted, while earlier calls may remain and streaming tool blocks can stay open. Because HTTP clients treat 200 as healthy, naive ETL jobs crash downstream.

Worse, the failure signature changes depending on which API surface sits in front of Claude 5.6:

| API Surface | HTTP / Envelope Status | Failure Signal Returned | Primary Silent-Failure Trap |
| --- | --- | --- | --- |
| Direct Messages API | HTTP 200 | `stop_reason: "schema_enforcement_failed"`, `stop_details: None` | HTTP-level retry middleware ignores 200; JSON is empty or truncated |
| Message Batches API | `result.type === "succeeded"` | `stop_reason: "schema_enforcement_failed"` inside item payload | Batch aggregators count failed items as completed rows |
| OpenAI SDK Compatibility | HTTP 200 | `finish_reason: "length"` | Indistinguishable from ordinary `max_tokens` truncation |
| Amazon Bedrock | HTTP 400 (or stream error) | 400 says response could not match schema; stream may omit reason | Code expecting HTTP 200 `stop_reason` crashes on 400 exception |

Those cross-platform differences are confirmed across [Anthropic's Platform docs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/output-that-never-matches) and [BetterToken's Structured Outputs v2 breakdown](https://bettertoken.ai/en/blog/claude-schema-enforcement-failed-structured-outputs-v2/). In official Python and TypeScript SDKs, `client.messages.parse()` never retries on `schema_enforcement_failed`. If the JSON is cut short, it raises `pydantic.ValidationError` without naming the stop reason; if `content` contains no text block, `parsed_output` comes back as `None`.

Even when `stop_reason` is `end_turn`, [Anthropic's later-models guide](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/later-models) flags five silent quirks on 5.6:

- **Invented required values:** Missing evidence for a non-nullable required field can cause fabricated values; keep fields required and allow `null`.
- **Skipped optional fields:** Optional properties may be omitted even when present in the input.
- **One-item arrays:** Arrays can stop after one item when the last property is long free text; place a short required field after it.
- **Server-tool blocks and citations:** Read JSON from the *last* text block (SDK parse helpers read the first), and expect web-search citations to be omitted in JSON.
- **Streaming pauses:** Chunks can pause up to 30 seconds (long strings stream word-by-word after 200 bytes), so set idle timeouts above 30 seconds.

## Claude 5.5 vs. Claude 5.6: The Exact Limits and Billing Trade-Off

Anthropic did not remove the guarantee without offering engineering headroom in return. Claude 5.6 expands schema scale and fixes two long-standing friction points, while introducing stricter pre-generation validation and new compilation quotas.

| Capability or Limit | Claude 5.5 and Earlier (incl. Fable 5.2, Mythos Preview) | Claude 5.6 (Opus 5.6, Sonnet 5.6) | Operational Impact |
| --- | --- | --- | --- |
| Schema-match guarantee | Grammar enforced; zero `schema_enforcement_failed` | Unguaranteed; can stop with `schema_enforcement_failed` | Requires explicit `stop_reason` gating |
| Max strict tools (count) | 20 tools | 256 tools | Enables large multi-tool agents with `strict: true` |
| Optional / union parameter cap (count) | 24 optional / 16 union-type parameters | Explicit caps removed (internal caps + 180 s compile timeout remain) | Supports deeper enterprise extraction schemas |
| `enum` and `const` casing | Capitalization can drift from schema | Exact schema capitalization preserved | Eliminates case-normalization post-processing |
| Nonstandard schema keywords | Generally tolerated or stripped | HTTP 400 naming rejected keyword (e.g., OpenAPI `nullable`, `x-order`) | Raw schemas and MCP strict tools need cleanup |
| List API price (USD per million input / output tokens) | Opus 5.5: USD 4 / USD 20; Sonnet 5.5: USD 2 / USD 10 | Opus 5.6: USD 4 / USD 20; Sonnet 5.6: USD 2 / USD 10 | Same list rate, plus billing on failed responses |

The billing rule in [Anthropic's troubleshooting guide](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting) is explicit: "You're billed for the response." Usage is reported normally on `schema_enforcement_failed`, including inside batch jobs.

Two hidden token sinks amplify that cost. First, [Anthropic recommends setting `max_tokens` to roughly twice your expected output](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/later-models), including thinking tokens, because thinking is enabled by default on many models and output that the API never returns still counts toward `max_tokens` and billing. Second, [the Claude API errors reference](https://platform.claude.com/docs/en/api/errors) adds a pre-generation HTTP 429 error code, `schema_compilation_rate_limit_exceeded` (returned as HTTP 529 on Amazon Bedrock and Google Cloud). If your code injects timestamps, user IDs, or dynamic strings into schema `description` fields, every request looks like a brand-new schema, invalidates the grammar cache, and exhausts your organization's compilation quota.

One important gap remains in the public record: Anthropic calls `schema_enforcement_failed` "rare" across its documentation, yet has published no empirical failure rate for Opus 5.6 or Sonnet 5.6 and has not committed to crediting tokens from failed enforcement responses.

## Defensive Parsing and Retry Rules That Stop Silent Failures

Stopping silent corruption and runaway retry bills requires five concrete rules in your API wrapper:

1. **Call `client.messages.create()` and gate on `stop_reason` first.** Never feed a response straight into `json.loads()` or rely blindly on `client.messages.parse()`. Parse JSON only when `stop_reason == "end_turn"`, and execute strict tool calls only when `stop_reason == "tool_use"`. Treat every other stop reason as a hard rejection.
1. **Discard failed turns completely.** When `stop_reason == "schema_enforcement_failed"`, never execute partial or earlier tool calls from that response and never append the failed assistant message to conversation history. On Message Threads, start a fresh thread via a new `create` request so the failed turn does not poison future prompts.
1. **Check server-tool idempotency before retrying.** Server-side tools (such as web search or remote execution) may have already run before enforcement failed, and retrying can execute them a second time. Only auto-retry when side effects are safe to repeat.
1. **Cap retries at one attempt with doubled `max_tokens` headroom.** Retry once with exponential backoff (and ensure `max_tokens` leaves room for roughly 2x your expected JSON plus thinking). If the second attempt fails, stop burning tokens: check whether the prompt and schema disagree, then route the item to a dead-letter queue or human review.
1. **Keep schemas static and clean.** Strip nonstandard keywords (OpenAPI `nullable`, Pydantic `json_schema_extra`, Zod `.meta()`, custom `x-*` keys) from raw schemas and MCP strict tools, move dynamic hints into the user prompt instead of schema `description` fields, and back off on HTTP 429 (`schema_compilation_rate_limit_exceeded`) or HTTP 529.

A minimal Python guard enforces those rules without hiding `stop_reason` behind a generic validation error:

```python
import json
import time

def extract_strict_json(client, payload, max_retries=1):
    for attempt in range(max_retries + 1):
        resp = client.messages.create(**payload)
        if resp.stop_reason == "end_turn":
            text_blocks = [b.text for b in resp.content if getattr(b, "type", "") == "text"]
            if not text_blocks:
                raise ValueError("Empty content despite end_turn")
            return json.loads(text_blocks[-1])
        if resp.stop_reason == "schema_enforcement_failed":
            if attempt < max_retries:
                time.sleep(2 ** attempt)
                continue
            raise RuntimeError("schema_enforcement_failed after retry; route to dead-letter queue")
        raise RuntimeError(f"Unexpected stop_reason: {resp.stop_reason}")
```

That function reads `text_blocks[-1]` to skip server-tool preamble text and never appends failed turns to `payload["messages"]`.

## Pin or Upgrade: A Practical Decision Rule for Production Pipelines

Anthropic does not reroute pinned Claude 5.5 requests to 5.6, and [Claude 5.5 and earlier never return `schema_enforcement_failed`](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/earlier-models).

- **Stay pinned on Claude 5.5** for high-volume ETL, extraction, or Batch jobs using 20 or fewer strict tools until `stop_reason` gates, dead-letter queues, and 30-second-plus idle timeouts are live.
- **Upgrade to Claude 5.6** once those guards are deployed and you need up to 256 strict tools, schemas beyond 24 optional parameters, or exact `enum` casing.

## Try this in five minutes

You can test whether your current codebase would silently corrupt data on `schema_enforcement_failed` right now for zero API cost using Python on your laptop:

1. Search your repository for `messages.parse`, `json.loads`, and `result.type == "succeeded"` (if you use Message Batches) or `finish_reason` (if you use the OpenAI-compatible layer).
1. Create a 10-line unit test that feeds your parser a mocked HTTP 200 response object with `stop_reason = "schema_enforcement_failed"`, `stop_details = None`, and two payloads: an empty `content = []` list and a truncated JSON string `'{"invoice_id": "INV-104'` (no closing brace).
1. Run your parser against both mocked responses and check whether it raises a clean retryable error, discards the turn from message history, and refuses to run any tool calls.
1. Check your HTTP client's streaming read timeout and `max_tokens` setting: confirm the idle timeout exceeds 30 seconds and `max_tokens` is at least 2x your expected JSON size plus thinking.
1. **How to read the result:** If your test returns `None`, silently logs a batch row as succeeded, crashes with an unhandled `pydantic.ValidationError` that hides `stop_reason`, or retries more than once in an uncapped loop, stay pinned on Claude 5.5 until you add the `stop_reason == "end_turn"` gate. (If you later want a live API check on 5.6, Anthropic documents an impossible recursive schema with `max_tokens` of at least 1,024 that deliberately triggers `schema_enforcement_failed`, though that live call is billed normally.)

## Sources

- [Handling output that never matches a schema - Claude Platform Docs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/output-that-never-matches) - Primary Anthropic reference detailing HTTP 200 with `stop_reason: "schema_enforcement_failed"`, `stop_details: None`, strict tool omission, Bedrock 400 behavior, Batch `succeeded` envelopes, SDK `parse()` exceptions, 4-step recovery, and the recursive test schema.
- [Structured outputs on later models - Claude Platform Docs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/later-models) - Primary Anthropic guide defining the post-5.5 model boundary (Fable 5.2 and Mythos Preview remain earlier models), billing on failed responses, doubling `max_tokens`, 30-second streaming gaps, missing-value fabrication, one-item array quirk, exact enum casing, and last-text-block server-tool parsing.
- [Troubleshooting structured outputs - Claude Platform Docs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting) - Primary Anthropic troubleshooting guide establishing `stop_reason == "end_turn"` and `tool_use` gating, billing confirmation, and complexity reduction strategies.
- [Structured outputs on Claude 5.5 and earlier - Claude Platform Docs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/earlier-models) - Primary Anthropic reference confirming Claude 5.5 and earlier never return `schema_enforcement_failed` while enum capitalization can drift.
- [Claude API errors - Claude Platform Docs](https://platform.claude.com/docs/en/api/errors) - Primary Anthropic API error reference documenting HTTP 429 `schema_compilation_rate_limit_exceeded`.
- [Claude schema_enforcement_failed: Opus 5.6 Structured Outputs v2 - BetterToken](https://bettertoken.ai/en/blog/claude-schema-enforcement-failed-structured-outputs-v2/) - December 24, 2026 technical reference summarizing 5.5 vs. 5.6 limits (20 vs. 256 strict tools, 24 optional and 16 union caps removed, 180-second compile timeout), OpenAI SDK `finish_reason: "length"` mapping, Bedrock/GCP 529 compilation errors, nonstandard keyword 400 rejections, and list token pricing.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A Claude 5.6 response clears the outer HTTP 200 envelope cleanly while its inner JSON schema payload breaks open before closing.
- Geometry: A large double-ruled outer frame representing the HTTP 200 response envelope containing four horizontal API surface channels (Direct, Batch, OpenAI SDK, Bedrock) feeding a rigid schema grid; the bottom channel stops at an external wall (Bedrock HTTP 400), while inside the intact HTTP 200 frame the top structured payload box snaps open along its right edge in mizu with scattered unclosed tokens.
- Accent: {{mizu}}
- Deliberate imperfection: The right wall of the inner JSON payload box fractures open in mizu inside an unbroken HTTP 200 frame, leaving a dangling token dot outside the schema grid.
-->
