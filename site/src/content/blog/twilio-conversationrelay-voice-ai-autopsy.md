---
title: 'Twilio Voice AI Autopsy: Dead-Air TTS Failures and 49.2% Margins'
description: 'Twilio grew Q3 2026 revenue 20% to $1.56B at a 49.2% non-GAAP gross margin, while ConversationRelay failover rules target 1,115ms turn gaps and dead-air bugs.'
pubDate: 2026-12-12
publishedAt: '2026-12-12T23:24:29.730Z'
track: case-studies
question: 'How do you keep a cascaded voice AI agent under 1,115ms and recover when TTS drops mid-call?'
heroImage: '../../assets/art/twilio-conversationrelay-voice-ai-autopsy-light.webp'
heroImageDark: '../../assets/art/twilio-conversationrelay-voice-ai-autopsy-dark.webp'
heroAlt: 'Geometric diagram of a four-stage voice AI pipeline under a 1,115ms latency caliper where the third text-to-speech stage drops into a flat gap, routed around by a moss failover arc to a backup block with a three-tick retry cap.'
readingTime: '8 min read'
notionId: '434ced67-050a-81ed-b849-ca9e3c20ed7b'
---
<div class="tldr">

## Executive TL;DR

- Twilio reported [$1.56B in Q3 2026 revenue](https://www.twilio.com/en-us/press/releases/twilio-announces-third-quarter-2026-results) (+20% year-over-year reported, +16% organic), with Voice growing over 20%, [$369.6M in free cash flow](https://www.sec.gov/Archives/edgar/data/1447669/000144766926000106/twlo-20261029.htm), and non-GAAP gross margin slipping 90 basis points to 49.2%.
- Twilio's cascaded voice architecture ([ConversationRelay](https://www.twilio.com/en-us/blog/developers/best-practices/guide-core-latency-ai-voice-agents)) budgets a 1,115ms target mouth-to-ear turn gap (1,400ms upper limit), including 350ms for speech recognition/synthesis and 375ms for LLM time-to-first-token.
- In production, mid-call text-to-speech (TTS) failures leave the call connected with [dead silence](https://www.twilio.com/en-us/blog/developers/best-practices/conversation-relay-failover): ConversationRelay does not drop the call automatically, so the application WebSocket server must catch error codes (`64111`, `64112`, `64114`) and trigger provider failover capped at two or three retries.
- On live customer volume, [Car Finance 247](https://investors.twilio.com/static-files/7f468de7-8d16-4581-9a85-38e5b317f3ab) ran roughly 288,000 conversations through its Twilio-powered AI assistant with 1.6x higher approved-lead progression.

</div>

## 1. The Deployment

Voice agents fail differently from text chatbots because silence is an error state. In a browser chat window, a two-second pause looks normal. On a live phone call, every extra hundred milliseconds of delay between speech-to-text (STT), model inference, tool calls, and text-to-speech (TTS) makes callers talk over the bot or hang up.

Twilio splits its voice AI stack around [ConversationRelay](https://www.twilio.com/en-us/blog/developers/best-practices/voice-ai-agent-reference-architecture), a managed orchestration layer that sits between Twilio's telephony network and the customer's agent runtime. Rather than forcing every builder to run an audio-native speech-to-speech model over raw Media Streams, ConversationRelay handles audio buffering, turn detection, interruption handling, STT, and TTS so any text LLM can drive a phone call over a WebSocket. Switching between ConversationRelay and raw bidirectional Media Streams later requires an extensive rewrite, so Twilio treats that choice as a day-one architectural fork.

A live inbound call through Twilio's [production reference architecture](https://www.twilio.com/en-us/blog/developers/best-practices/voice-ai-agent-reference-architecture) moves through seven steps per turn:

1. A caller dials a Twilio number, and Twilio requests TwiML from the application's webhook, which returns a `<ConversationRelay>` verb inside a `<Connect>` block with an explicit `action` URL for failover.
1. ConversationRelay opens a WebSocket to the application server (hosted near Twilio's edge, such as on AWS Fargate), transcribes caller audio via a named third-party STT provider (Deepgram or Google), and uses prosodic and semantic cues for turn endpointing.
1. The application server receives the JSON transcript, pulls state from a fast persistence layer (such as DynamoDB), and passes input guardrails before calling the conversational LLM.
1. For real-time speech, Twilio targets [375ms LLM time-to-first-token (TTFT)](https://www.twilio.com/en-us/blog/developers/best-practices/guide-core-latency-ai-voice-agents) (750ms upper limit), reserving heavier reasoning models for asynchronous background tasks.
1. If the model needs external data, it calls enterprise tools with strict per-tool timeouts and a spoken fallback; exact steps like payment confirmations or disclosures run as scripted deterministic blocks rather than free-form generation.
1. The server streams text chunks back over the WebSocket, where ConversationRelay synthesizes speech via a selected TTS provider (Google, Amazon, or ElevenLabs) targeting a [1,115ms mouth-to-ear turn gap](https://www.twilio.com/en-us/blog/developers/best-practices/guide-core-latency-ai-voice-agents) (885ms platform turn gap, with median ConversationRelay synthesis latency under 0.5 seconds).
1. Twilio Conversation Orchestrator logs the turn, Conversation Intelligence scores live escalation risk, and Voice Insights records a per-turn latency breakdown across network, STT, application logic, and TTS.

To shave latency at launch without hurting accuracy, Twilio pairs aggressive endpointing with a [graceful abort path](https://www.twilio.com/en-us/blog/developers/best-practices/guide-core-latency-ai-voice-agents): if the system guesses a caller finished speaking too early, it aborts the downstream LLM and TTS stream cleanly, saving several hundred milliseconds compared with waiting for full silence timers.

## 2. The Balance Sheet

Twilio's Q3 2026 results (furnished in its [October 29, 2026 Form 8-K](https://www.sec.gov/Archives/edgar/data/1447669/000144766926000106/twlo-20261029.htm) for the quarter ended September 30, 2026) show strong top-line acceleration and record free cash flow, paired with slight gross margin compression from carrier fees and multi-provider routing.

| Metric | Q3 2026 Actual | Context or Benchmark | Source |
| --- | --- | --- | --- |
| Total revenue | $1.56B | +20% YoY reported; +16% organic | [Twilio Q3 2026 Release](https://www.twilio.com/en-us/press/releases/twilio-announces-third-quarter-2026-results) |
| Voice and Messaging growth | Voice +20%+ / Msg +24% | Messaging includes 7 pts carrier fees | [Twilio Q3 2026 Release](https://www.twilio.com/en-us/press/releases/twilio-announces-third-quarter-2026-results) |
| Non-GAAP gross margin | 49.2% | $767.8M non-GAAP GP (-90 bps YoY) | [Twilio Q3 2026 Release](https://www.twilio.com/en-us/press/releases/twilio-announces-third-quarter-2026-results) |
| GAAP operating income | $148.6M | +263% YoY ($84.5M in Q2 2026) | [Twilio Q3 2026 Release](https://www.twilio.com/en-us/press/releases/twilio-announces-third-quarter-2026-results) |
| Non-GAAP operating income | $325.7M | 21% non-GAAP operating margin | [Twilio Q3 2026 Release](https://www.twilio.com/en-us/press/releases/twilio-announces-third-quarter-2026-results) |
| Free cash flow | $369.6M | Record quarter ($352.6M in Q2 2026) | [Twilio Q3 2026 Release](https://www.twilio.com/en-us/press/releases/twilio-announces-third-quarter-2026-results) |
| Dollar-Based Net Expansion | 114% | Up from 109% YoY (116% in Q2 2026) | [Twilio Q3 2026 Release](https://www.twilio.com/en-us/press/releases/twilio-announces-third-quarter-2026-results) |
| Mouth-to-ear latency target | 1,115ms (1,400ms max) | 885ms platform gap; 375ms LLM TTFT | [Twilio Core Latency Guide](https://www.twilio.com/en-us/blog/developers/best-practices/guide-core-latency-ai-voice-agents) |

The margin math reflects Twilio's position as an infrastructure tollbooth rather than a pure-play model host. Non-GAAP operating margin reached 21% and free cash flow hit $369.6M in Q3 2026, yet gross margin stays under 50% (49.2%, down 90 bps year-over-year) because telephony carrier fees and pass-through communications costs sit directly in cost of goods sold.

For builders running agents on top of Twilio, the hidden infrastructure costs sit in capacity reservations and multi-vendor speech pipelines. Twilio's AWS reference blueprint notes that on-demand LLM APIs spike voice latency, pushing production teams toward [provisioned throughput](https://www.twilio.com/en-us/blog/developers/tutorials/product/reference-architecture-aws-conversationrelay-voice-ai-app) on AWS Bedrock or cross-region inference profiles. On top of LLM tokens and Twilio per-minute voice charges, every ConversationRelay session pays a separate STT vendor and TTS vendor, while also requiring legal review of Twilio's Predictive and Generative AI/ML Features Addendum. When tuned for business outcomes rather than raw latency alone, the conversion lift can justify the stack: in [Twilio's Q2 2026 earnings deck](https://investors.twilio.com/static-files/7f468de7-8d16-4581-9a85-38e5b317f3ab), automotive fintech Car Finance 247 reported that its AI assistant handled roughly 288,000 customer conversations and progressed engaged callers to approved leads at 1.6x the rate of non-engaged callers.

## 3. The Edge Cases and Breakages

Twilio's November 2026 failover and reference-architecture guides document five concrete ways production voice AI agents break under live call load:

1. **Silent mid-call TTS dead air.** ConversationRelay depends on third-party STT and TTS providers. During traffic spikes like Black Friday or provider degradation, a TTS service can fail mid-call. When that happens, [the call stays connected and the caller hears silence](https://www.twilio.com/en-us/blog/developers/best-practices/conversation-relay-failover). ConversationRelay does not terminate the session automatically; the customer's WebSocket server must catch the error event, send an `end` message with `handoffData`, and return new `<ConversationRelay>` TwiML pointing to a backup TTS provider.
1. **Misleading session statuses and missing action URLs.** At startup, ASR failures return `ErrorCode=64114` and TTS failures return `64111` or `64112`. Mid-call, some failures report `SessionStatus=ended` while still carrying a non-zero `ErrorCode`. Applications that check only `SessionStatus` miss the failure, and applications that omit an `action` URL on `<Connect>` fall straight through to whatever TwiML verb follows instead of failing over.
1. **Infinite failover loops.** Naive retry logic that switches STT or TTS providers on every error can ping-pong a broken call indefinitely. Twilio instructs builders to carry an explicit attempt counter inside the `action` URL and [cap failovers at two or three tries](https://www.twilio.com/en-us/blog/developers/best-practices/voice-ai-agent-reference-architecture) before routing out.
1. **Slow tool calls and context amnesia.** An agent hitting a 500ms latency target still fails the business goal if a slow CRM lookup leaves dead air or if the model asks for details the caller already gave. As Twilio's evaluation guide notes, ["Can my customers successfully place orders" matters more than "did my agent respond in under 500ms"](https://www.twilio.com/en-us/blog/developers/evaluating-voice-ai-agents). Every tool needs a hard timeout and a spoken filler or fallback.
1. **Transcript PII sprawl.** Voice agents copy transcripts across application logs, LLM providers, and analytics stores. Once PII lands in log aggregators, it is nearly impossible to purge, yet over-redacting transcripts strips the context needed for QA. Teams must pick a single system of record on day one and enforce what happens if a PII check goes down (storing a placeholder and withholding the handoff summary while still transferring the caller).

Twilio's human escalation path relies on call control handoff rather than silent drops. When an agent hits its two-to-three failover cap, reaches ConversationRelay concurrency limits, fails identity verification repeatedly, or sees escalation risk flagged by Conversation Intelligence, the runtime closes the ConversationRelay session with structured `handoffData` and routes the live call through Twilio Studio or Flex to a human queue or fraud desk.

## 4. The Reusable Blueprint

Engineering teams building real-time voice or multi-provider AI agents can copy four patterns directly from Twilio's production stack:

- **Watch error codes, not just session status, and cap failovers.** Never assume an orchestration layer will hang up or reroute when a downstream TTS or STT vendor stalls mid-turn. Listen for provider error events on the WebSocket, pass state via `handoffData`, and cap provider swaps at two or three attempts before transferring to a human.
- **Budget latency per hop with graceful aborts.** Set explicit upper limits per stage (350ms STT/TTS, 375ms LLM TTFT, 1,115ms mouth-to-ear) and use provisioned model capacity for live audio turns. Pair aggressive turn endpointing with an abort signal so false starts do not lock the pipeline.
- **Script exact steps and bound every tool call.** Never let a conversational model improvise payment read-outs, legal disclosures, or verification math. Run deterministic steps as scripted blocks, and wrap every external API call in a timeout with a spoken fallback.
- **Measure task completion above raw milliseconds.** Keep per-turn technical latency dashboards for debugging, but gate releases on end-to-end workflow simulation and business completion rates (such as an 80%+ resolution threshold) using OpenTelemetry GenAI traces.

## Sources

- [Twilio Announces Third Quarter 2026 Results](https://www.twilio.com/en-us/press/releases/twilio-announces-third-quarter-2026-results): Q3 2026 revenue ($1.56B, +20% YoY), Voice +20%+ YoY, 49.2% non-GAAP gross margin, $325.7M non-GAAP operating income, $369.6M FCF, and 114% DBNER.
- [Twilio Form 8-K (October 29, 2026)](https://www.sec.gov/Archives/edgar/data/1447669/000144766926000106/twlo-20261029.htm): SEC filing furnishing Q3 2026 financial results for the quarter ended September 30, 2026.
- [Twilio Q2 2026 Earnings Results Presentation](https://investors.twilio.com/static-files/7f468de7-8d16-4581-9a85-38e5b317f3ab): Car Finance 247 AI assistant (~288,000 conversations, 1.6x approved-lead progression) and Q2 2026 metrics.
- [Best Practices for Conversation Relay Provider Failover](https://www.twilio.com/en-us/blog/developers/best-practices/conversation-relay-failover): Silent mid-call TTS dead-air bug, startup error codes (`64111`, `64112`, `64114`), `ErrorCode` vs. `SessionStatus`, and `<Connect>` `action` URL failover.
- [How to Build a Production Voice AI agent: A Reference Architecture](https://www.twilio.com/en-us/blog/developers/best-practices/voice-ai-agent-reference-architecture): ConversationRelay vs. Media Streams fork, 2-to-3 failover cap, tool timeouts, PII transcript sprawl, and human handoff.
- [A Guide to Core Latency in AI Voice Agents (Cascaded Edition)](https://www.twilio.com/en-us/blog/developers/best-practices/guide-core-latency-ai-voice-agents): 1,115ms mouth-to-ear target (1,400ms upper limit), 375ms LLM TTFT target, and graceful endpointing aborts.
- [How Do You Know if Your Voice AI Agents are Working?](https://www.twilio.com/en-us/blog/developers/evaluating-voice-ai-agents): Business completion rate (>80% target) vs. sub-500ms latency metrics and instruction hierarchy.
- [ConversationRelay Architecture on AWS using Fargate and Bedrock](https://www.twilio.com/en-us/blog/developers/tutorials/product/reference-architecture-aws-conversationrelay-voice-ai-app): Provisioned LLM capacity vs. on-demand latency and multi-vendor TTS setup.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A 1,115ms cascaded voice turn breaks into dead air when the TTS stage drops mid-call, forcing a capped moss failover arc to a backup speech engine.
- Geometry: Four sequential stage blocks (STT, LLM TTFT, TTS, Audio) inside a 1,115ms top caliper, with the third TTS block cracked open into a flat silent line and a moss bypass arc jumping to a backup block underneath before hitting a 3-tick retry cap.
- Accent: {{moss}}
- Deliberate imperfection: The primary TTS block opens into an empty flat gap along the main call line, showing the dead-air state that persists unless the WebSocket server sends an explicit handoff.
-->
