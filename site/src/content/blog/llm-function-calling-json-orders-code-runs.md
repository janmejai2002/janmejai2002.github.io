---
title: 'LLM Function Calling Outputs JSON Orders, Your Code Runs Them'
description: 'LLM function calling emits structured JSON orders, not executed code. Native schemas cut 15-25% ReAct parse errors near zero and 40% fewer wrong-tool calls.'
pubDate: 2026-12-16
publishedAt: '2026-12-16T03:15:10.040Z'
track: basics
question: 'How does LLM function calling work under the hood if the model itself never actually runs your code?'
keywords:
  - LLM function calling explained
  - how AI tool use works
  - constrained decoding JSON tools
  - menu order serve pattern
  - OpenAI Claude Gemini tools
heroImage: '../../assets/art/llm-function-calling-json-orders-code-runs-light.webp'
heroImageDark: '../../assets/art/llm-function-calling-json-orders-code-runs-dark.webp'
heroAlt: 'A two-chamber diagram separated by a solid vertical line, with three stacked schema blocks on the left, a tilted plum order ticket stopped at the boundary, and concentric execution rings on the right returning a dashed arc.'
readingTime: '8 min read'
notionId: '438ced67-050a-81aa-8822-ec1136b0d386'
---
<div class="tldr">

## Executive TL;DR

- Language models never touch your database, file system, or APIs: as [AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools) explains, the model emits a JSON order (`{"name": "edit_file", "arguments": {...}}`) and your own application code executes it.
- Before native function calling arrived in June 2023, prompt-based ReAct loops suffered 15-25% JSON parse failures from missing quotes, hallucinated commas, and invented tool names ([AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools)).
- Native `tools` definitions carry a real token tax: 10 tools averaging 100 tokens per schema add 1,000 input tokens to every API call ([Propelius Technologies](https://propelius.tech/blogs/function-calling-vs-tool-use-ai-agents/)).
- Adding explicit boundary rules inside sibling tool descriptions (such as stating which tool is NOT for orders) cuts wrong-tool selections by roughly 40% ([AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools)).
- Parallel tool calls can shrink three sequential 800 ms lookups from 2.4 s down to ~0.8 s, but mutating actions need serialization (`parallelizable=False` plus a prompt rule cut dependent-parallel mistakes from 7.1% to 0.4% in a [CallSphere eval](https://callsphere.ai/blog/parallel-tool-calling-openai-agents-sdk-eval)).

</div>

## The biggest myth: LLMs never run your tools

When an AI coding assistant edits a file or checks live weather, it looks as if the model reached straight into your laptop or queried an external server. Nothing of the sort happens inside the neural network. A large language model is a stateless text-and-token predictor running on a remote GPU cluster: it has zero network sockets to your database, zero shell access, and zero permission to run code on your machine.

What the model actually produces is a structured request. As [AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools) puts it, "The model only outputs JSON - your code executes." When you ask an assistant to fix a bug, the model outputs a JSON blob such as `{"name": "edit_file", "arguments": {...}}`, and a regular program on your side parses that JSON, runs the function, and sends the result back.

Think of a restaurant kitchen. You (the user) tell the waiter (the LLM) what you want for dinner. The waiter cannot cook, light a stove, or open the walk-in fridge. Instead, the waiter writes a standardized order ticket and clips it to the pass. Your application code is the kitchen: it reads the ticket, checks whether the ingredients exist, cooks the dish, and hands the plated result back to the waiter so the waiter can explain it to you.

That separation is why function calling is safe to wire into real software. Because your code sits between the model's JSON order and every real side effect, you control authentication, rate limits, parameter validation, and human approval before a single database row changes.

### Why prompt hacks failed before native tool schemas

Before June 2023, developers faked tool use with plain-text prompting patterns like ReAct, instructing models in the system prompt to print `Action:` and `Action Input:` blocks. In practice, that brittle formatting broke constantly. According to [AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools), JSON parse failures ran 15-25% because models dropped closing quotes, added trailing commas, invented tool names that did not exist, or forgot the output format entirely in long conversations.

OpenAI shipped native function calling in June 2023, added the `tools` parameter and parallel calls in November 2023, and Anthropic and Google followed in 2024 ([AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools)). By moving tool definitions out of free-form prose and into a dedicated API parameter trained into the model, parse failures dropped to near zero.

## Menu, Order, Serve: inside the 5-step tool-calling loop

Every major provider implements the same round-trip protocol, which [AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools) summarizes as Menu, Order, Serve. In code, a single user question that needs live data takes two full trips to the LLM API:

1. **Send the Menu and the prompt.** Your application sends the user's message alongside a `tools` array containing JSON Schemas (each with a function `name`, a `description`, and typed `parameters` such as `location` for a `get_weather` tool, as shown in the [OpenAI function calling guide](https://developers.openai.com/api/docs/guides/function-calling)).
1. **Model returns an Order.** Instead of answering in plain prose, the model pauses generation and emits a structured tool-call object containing the function name, JSON arguments, and a unique `call_id` ([OpenAI API](https://developers.openai.com/api/docs/guides/function-calling)).
1. **Your code validates and executes.** Your application inspects the function name, parses the arguments, checks permissions, and runs the real local function or external API call.
1. **Serve the result with matching `call_id`.** Your code appends a tool-output message keyed to the exact `item.call_id` so the model knows which request produced which answer ([OpenAI API](https://developers.openai.com/api/docs/guides/function-calling)).
1. **Model writes the final answer (or orders again).** On the second API call, the model reads the returned data and either answers the user in natural language or emits another JSON order if more information is needed.

Here is how that loop looks in minimal Python, including a `max_steps` cap so a confused model cannot spin forever:

```python
import json

def run_tool_loop(client, messages, tools, handlers, max_steps=10):
    for step in range(max_steps):
        response = client.responses.create(
            model="gpt-4.1",
            input=messages,
            tools=tools,
        )
        tool_calls = [item for item in response.output if item.type == "function_call"]
        if not tool_calls:
            return response.output_text

        messages.extend(response.output)
        for call in tool_calls:
            args = json.loads(call.arguments)
            result = handlers[call.name](**args)
            messages.append({
                "type": "function_call_output",
                "call_id": call.call_id,
                "output": json.dumps(result),
            })
    raise RuntimeError("Exceeded max_steps tool-call limit")
```

Notice two subtle provider differences when you move this pattern across APIs. First, in OpenAI's API, `arguments` arrives as a serialized JSON string that your code must parse with `json.loads` or `JSON.parse`, whereas Anthropic's Claude interleaves prose and `tool_use` objects inside a single content array ([AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools)). Second, an entire autonomous agent is fundamentally this ~60-line loop running until the model stops emitting tool calls or hits your step cap ([AI Builder Club Agents Guide](https://www.aibuilderclub.com/blog/ai-agents)).

### The hidden token and latency bill

Putting a menu of tools in every request is not free. Because the model is stateless, your application must resend the full `tools` schema array on every turn of the conversation. As [Propelius Technologies](https://propelius.tech/blogs/function-calling-vs-tool-use-ai-agents/) notes, an agent wired with 10 tools averaging 100 tokens per schema pays 1,000 extra input tokens on every single API call.

Keeping the system prompt and `tools` definitions identical from turn to turn helps offset that cost. When the prefix stays stable across requests, prompt caching can cut cached input token costs by 90% ([AI Builder Club Agents Guide](https://www.aibuilderclub.com/blog/ai-agents)).

## How schemas, enums, and parallel calls cut errors near zero

Native function calling works reliably because JSON Schema constrains what the model can emit. Three schema mechanics do most of the heavy lifting:

| Mechanism | What it controls | Failure mode it prevents |
| --- | --- | --- |
| `enum` list | Locks a field to fixed strings like `["celsius", "fahrenheit"]` | Stops `"Celsius"`, `"C"`, and `"celsius"` drift ([AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools)) |
| `strict: true` + `required` | Sets `additionalProperties: false` and forces every listed key | Prevents invented fields such as hallucinated `slot_id` values ([Parallel docs](https://docs.parallel.ai/integrations/openai-tool-calling), [CallSphere](https://callsphere.ai/blog/parallel-tool-calling-openai-agents-sdk-eval)) |
| `tool_choice` mode | Forces `auto`, `required`/`any`, a named tool, or `none` | Guarantees extraction or blocks tools on final summary turns ([AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools)) |
| `parallel_tool_calls` | Allows or blocks multiple orders in one turn | Cuts multi-lookup latency, or blocks unsafe concurrent writes ([CallSphere](https://callsphere.ai/blog/parallel-tool-calling-openai-agents-sdk-eval)) |

When a user asks for the weather in two cities or needs data from two independent endpoints, parallel tool calling delivers a large speed boost. Three sequential 800 ms lookups take 2.4 s end-to-end, whereas issuing all three in one turn drops wall-clock latency to roughly 0.8 s ([CallSphere](https://callsphere.ai/blog/parallel-tool-calling-openai-agents-sdk-eval)).

Parallelism backfires, however, when Step B depends on the output of Step A, or when a tool mutates state. In an internal evaluation on `gpt-4.1-2025-04-14` reported by [CallSphere](https://callsphere.ai/blog/parallel-tool-calling-openai-agents-sdk-eval), marking a booking tool `parallelizable=False` and adding an explicit prompt rule ("Never call `book_appointment` in the same turn as a lookup") cut dependent-parallel mistakes from 7.1% down to 0.4%. Without that prompt rule, the mistake rate stayed at 2.3% even with `parallelizable=False` declared in code.

## Writing tool descriptions and guardrails your code can trust

Most tool-calling bugs in production are not model failures; they are ambiguous menus. When two tools share similar names or overlapping parameter names like `id` or `user_id`, the model guesses between them.

Treat every tool `description` as prompt engineering rather than dry API documentation ([AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools)). Four rules keep the model on track:

1. **Draw explicit boundaries between sibling tools.** Tell the model when NOT to call a function, such as `"Look up customer profile by email. NOT for orders - use get_order."` According to [AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools), adding explicit boundary lines cuts wrong-tool selections by roughly 40%.
1. **Cap parameters at 5 to 8 per tool.** Bloated tools with 20 optional flags confuse argument selection; split broad actions into focused functions and `enum` every finite choice ([AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools)).
1. **Return actionable errors, not bare failure strings.** If a tool fails on a bad city name or missing record, return structured context such as `{"error": "City not found. Try a major city name."}` so the model can self-correct on the next turn ([Propelius Technologies](https://propelius.tech/blogs/function-calling-vs-tool-use-ai-agents/)). Distinguish recoverable errors (invalid input) from unrecoverable ones (missing permissions) and cap retries at 2-3 attempts ([AI Builder Club](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools)).
1. **Enforce step caps and deduplication in your own loop.** In OpenAI's Responses API, `max_tool_calls` caps built-in tool calls inside a single response, while your own application must enforce turn limits across custom functions ([OpenAI API](https://developers.openai.com/api/docs/guides/function-calling)). Setting a ceiling of 10 to 15 tool calls per user turn and rejecting identical back-to-back calls prevents runaway token bills when a tool keeps failing ([Propelius Technologies](https://propelius.tech/blogs/function-calling-vs-tool-use-ai-agents/)).

The mental model stays simple even as agents grow more complex: the LLM is the waiter reading the menu and writing JSON tickets, and your code is the kitchen that validates, executes, caps, and serves every order.

## Sources

- [Function Calling: How LLMs Use Tools](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools) - AI Builder Club: Menu, Order, Serve model, 15-25% ReAct parse failures, JSON Schema enums, ~40% reduction in wrong-tool calls from boundary rules, and retry/error patterns
- [Function calling | OpenAI API](https://developers.openai.com/api/docs/guides/function-calling) - OpenAI API Documentation: `get_weather` schema example, `call_id` round-trip matching, and `max_tool_calls` vs application turn limits
- [Parallel Tool Calling in the OpenAI Agents SDK](https://callsphere.ai/blog/parallel-tool-calling-openai-agents-sdk-eval) - CallSphere: 2.4 s sequential vs ~0.8 s parallel latency math, and `gpt-4.1-2025-04-14` eval dropping dependent-parallel mistakes from 7.1% to 0.4%
- [Function Calling vs Tool Use in AI Agents](https://propelius.tech/blogs/function-calling-vs-tool-use-ai-agents/) - Propelius Technologies: 1,000-token schema overhead for 10 tools, 10-15 max call limits, and recoverable error messages
- [AI Agents Guide](https://www.aibuilderclub.com/blog/ai-agents) - AI Builder Club: ~60-line agent loop, `max_steps` caps, and 90% prompt caching savings on stable tool prefixes

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: The model emits a structured JSON order ticket across a boundary, while your application code executes the work and returns the result.
- Geometry: Left vertical column of three stacked menu schema cards connected by dashed lines to a central order ticket slot in plum, separated by a solid vertical execution boundary from a right-hand code execution chamber with three gear-like concentric rings and a return arc back to the model.
- Accent: `{{plum}}`
- Deliberate imperfection: One plum order ticket sits slightly tilted and stopped short of the execution boundary, showing that the model can only write the order and cannot cross into execution itself.
-->
