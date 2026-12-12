---
title: 'DocuSign MCP Autopsy: HTTP 200 Silent Breakage and 17.4% IAM ARR'
description: 'DocuSign grew IAM to 17.4% of ARR on $896.9M Q3 FY27 revenue and 3x MCP accounts, while CI trajectory evals caught HTTP 200 silent agent failures.'
pubDate: 2026-12-12
publishedAt: '2026-12-12T00:52:31.724Z'
track: case-studies
question: 'How do you stop an enterprise MCP agent from returning HTTP 200 while silently skipping real contract actions?'
heroImage: '../../assets/art/docusign-mcp-iam-silent-breakage-autopsy-light.webp'
heroImageDark: '../../assets/art/docusign-mcp-iam-silent-breakage-autopsy-dark.webp'
heroAlt: 'Geometric diagram of three solid ink request blocks and a fourth hollow dashed moss block along a horizontal rail, with the expected final action bar dropped below the line and caught by a right-hand verifier gate.'
readingTime: '7 min read'
notionId: '434ced67-050a-81b5-b11f-d6d3ab8dcc9d'
---
<div class="tldr">

## Executive TL;DR

- DocuSign reported [$896.9M in Q3 FY27 revenue](https://www.stocktitan.net/sec-filings/DOCU/10-q-docusign-inc-quarterly-earnings-report-86419fd2334b.html) (+10% year-over-year) for the quarter ended October 31, 2026, with [$330.7M in free cash flow](https://investor.docusign.com/news-and-events/press-releases/news-details/2026/Docusign-Announces-Third-Quarter-Fiscal-2027-Financial-Results-Company-Increases-Fiscal-Year-2027-Guidance-for-Revenue-ARR-and-IAMs-Percentage-of-Total-ARR/default.aspx) (37% margin) and a 15.6% GAAP operating margin.
- Intelligent Agreement Management (IAM) reached [17.4% of total ARR](https://www.stocktitan.net/sec-filings/DOCU/10-q-docusign-inc-quarterly-earnings-report-86419fd2334b.html) (up from 10.8% in January 2026), while [MCP monthly active accounts tripled](https://investor.docusign.com/news-and-events/press-releases/news-details/2026/Docusign-Announces-Third-Quarter-Fiscal-2027-Financial-Results-Company-Increases-Fiscal-Year-2027-Guidance-for-Revenue-ARR-and-IAMs-Percentage-of-Total-ARR/default.aspx) and Iris/Agent Studio accounts grew over 10x between July and October 2026.
- During its 2026 rollout, DocuSign's engineering team hit [HTTP 200 silent breakage](https://www.docusign.com/blog/developers/making-mcp-reliable-and-safe-in-production): the MCP server returned healthy status codes while the agent skipped required mutations like `cancelWorkflowInstance` and still wrote confident summaries.
- To harden production, DocuSign gated ambiguous flows with deterministic routing, moved structured inputs into guided MCP Apps, tagged free-text agreement fields as untrusted, and extended Promptfoo with a four-assertion CI trajectory harness.

</div>

## 1. The Deployment

Agreements carry strict state transitions. Unlike a generic Q&A bot, an agent that sends envelopes, cancels workflows, or extracts renewal obligations cannot guess which template or action a user meant. DocuSign spent 2026 turning its Intelligent Agreement Management (IAM) platform into an agent-accessible layer across two surfaces: native Iris agents inside IAM ([Agent Studio and Workflow Builder](https://www.docusign.com/blog/developers/momentum-26-agentic-agreement-workflows)) and the generally available [Docusign MCP Server](https://www.docusign.com/blog/developers/docusign-mcp-server-general-availability) for external AI assistants including Claude, ChatGPT, Gemini, and Copilot.

The MCP Server launched in closed beta with Claude in February 2026 and reached general availability on [September 30, 2026](https://www.docusign.com/blog/developers/making-mcp-reliable-and-safe-in-production). Rather than forcing teams to implement full REST API schemas upfront, the stateless server (`https://mcp-d.docusign.com/mcp`) reuses existing Integration Keys (IK), OAuth 2.0 authentication, and user permission scopes.

A live external agent request through the DocuSign MCP Server moves through six steps:

1. An admin enables MCP access per account (`Admin > Integrations > MCP Connections`), and the user authenticates via OAuth so the stateless server acts strictly with that user's existing permissions and nothing more.
1. The AI client sends a natural-language request (such as sending an agreement or checking pending signers) to DocuSign's regional MCP endpoint (hosted in the US, EU, Australia, Canada, or Japan).
1. On ambiguous requests, a [routing tool (`resolveEnvelopeSendMethod`)](https://www.docusign.com/blog/developers/making-mcp-reliable-and-safe-in-production) forces explicit disambiguation by returning three concrete choices (use an existing template, upload a local file, or provide a URL) instead of letting the model pick one at random.
1. Once intent is clear, an [MCP App](https://www.docusign.com/blog/developers/making-mcp-reliable-and-safe-in-production) renders an interactive guided UI inside the chat client for structured fields and local file uploads, keeping critical parameters out of free-form model prose.
1. Before any mutating call executes, the host AI assistant prompts the user for human approval, while free-text agreement fields returned to the model are [marked as untrusted in tool schemas](https://www.docusign.com/blog/developers/docusign-mcp-server-general-availability) so injected text is treated as data rather than instructions.
1. Every code change to the MCP server runs in CI through an extended [Promptfoo evaluation harness](https://www.docusign.com/blog/developers/making-mcp-reliable-and-safe-in-production) that checks tool sequence, allowed tool set, step count, and a cross-family LLM rubric against direct API ground truth.

Inside IAM itself, [Agreement Manager](https://www.docusign.com/blog/developers/agreement-data-actionable-insights-docusign-iam) indexes completed contracts and uses Iris to extract structured fields (parties, renewal dates, obligations, SLAs), while the Docusign CLI lets developers test extraction accuracy against ground-truth contracts before promoting configurations to production.

## 2. The Balance Sheet

DocuSign's Q3 FY27 results (for the quarter ended October 31, 2026) show a high-margin cash engine using AI-native IAM and MCP integrations to re-accelerate recurring revenue without eroding gross margin.

| Metric | Q3 FY27 Actual | Context or Benchmark | Source |
| --- | --- | --- | --- |
| Total revenue | $896.9M | +10% YoY ($2.603B 9M revenue) | [Q3 FY27 10-Q](https://www.stocktitan.net/sec-filings/DOCU/10-q-docusign-inc-quarterly-earnings-report-86419fd2334b.html) |
| GAAP / Non-GAAP gross margin | 80.6% / 82.5% | Up from 79.2% / 81.8% YoY | [Q3 FY27 Release](https://investor.docusign.com/news-and-events/press-releases/news-details/2026/Docusign-Announces-Third-Quarter-Fiscal-2027-Financial-Results-Company-Increases-Fiscal-Year-2027-Guidance-for-Revenue-ARR-and-IAMs-Percentage-of-Total-ARR/default.aspx) |
| GAAP / Non-GAAP operating margin | 15.6% / 33.4% | Up from 10.4% / 31.4% YoY | [Q3 FY27 Release](https://investor.docusign.com/news-and-events/press-releases/news-details/2026/Docusign-Announces-Third-Quarter-Fiscal-2027-Financial-Results-Company-Increases-Fiscal-Year-2027-Guidance-for-Revenue-ARR-and-IAMs-Percentage-of-Total-ARR/default.aspx) |
| Free cash flow | $330.7M | 37% FCF margin ($915.9M 9M FCF) | [Q3 FY27 Release](https://investor.docusign.com/news-and-events/press-releases/news-details/2026/Docusign-Announces-Third-Quarter-Fiscal-2027-Financial-Results-Company-Increases-Fiscal-Year-2027-Guidance-for-Revenue-ARR-and-IAMs-Percentage-of-Total-ARR/default.aspx) |
| IAM share of total ARR | 17.4% | Up from 10.8% (Jan 2026); 19-20% Q4 guide | [Q3 FY27 10-Q](https://www.stocktitan.net/sec-filings/DOCU/10-q-docusign-inc-quarterly-earnings-report-86419fd2334b.html) |
| MCP active accounts | 3x growth | Tripled from July to October 2026 | [Q3 FY27 Release](https://investor.docusign.com/news-and-events/press-releases/news-details/2026/Docusign-Announces-Third-Quarter-Fiscal-2027-Financial-Results-Company-Increases-Fiscal-Year-2027-Guidance-for-Revenue-ARR-and-IAMs-Percentage-of-Total-ARR/default.aspx) |
| Iris and Agent Studio accounts | >10x growth | July to October 2026 active accounts | [Q3 FY27 Release](https://investor.docusign.com/news-and-events/press-releases/news-details/2026/Docusign-Announces-Third-Quarter-Fiscal-2027-Financial-Results-Company-Increases-Fiscal-Year-2027-Guidance-for-Revenue-ARR-and-IAMs-Percentage-of-Total-ARR/default.aspx) |
| Cash and Q3 buybacks | $971.8M / $274.7M | Also acquired Suplari in Nov 2026 | [Q3 FY27 Release](https://investor.docusign.com/news-and-events/press-releases/news-details/2026/Docusign-Announces-Third-Quarter-Fiscal-2027-Financial-Results-Company-Increases-Fiscal-Year-2027-Guidance-for-Revenue-ARR-and-IAMs-Percentage-of-Total-ARR/default.aspx) |

The margin structure stands out compared with companies hosting heavy inference on their own GPU clusters. DocuSign expanded GAAP gross margin by 140 basis points year-over-year (to 80.6%) and lifted GAAP operating margin by 520 basis points (to 15.6%), while generating $1.038B in nine-month operating cash flow. Part of that cost discipline comes from architecture: when customers connect Claude, ChatGPT, or Gemini via the stateless MCP Server, the external AI client pays the conversational token bill while DocuSign meters IAM subscriptions and controls API calls.

Even inside its own evaluation pipeline, DocuSign tracks token usage, cost, and latency on [every Promptfoo CI run](https://www.docusign.com/blog/developers/making-mcp-reliable-and-safe-in-production) so engineers can trim prompt overhead without degrading task completion. On the commercial side, management raised full-year FY27 revenue guidance to roughly $3.515B (+9% YoY) and expects IAM to reach [19% to 20% of total ARR](https://investor.docusign.com/news-and-events/press-releases/news-details/2026/Docusign-Announces-Third-Quarter-Fiscal-2027-Financial-Results-Company-Increases-Fiscal-Year-2027-Guidance-for-Revenue-ARR-and-IAMs-Percentage-of-Total-ARR/default.aspx) exiting Q4 FY27, backed by the November 2026 acquisition of procurement-intelligence vendor Suplari.

## 3. The Edge Cases and Breakages

DocuSign's engineering postmortem on hardening its MCP server documents four concrete production failure modes that traditional REST API monitoring misses:

1. **HTTP 200 silent breakage.** A healthy MCP server can hide broken agent behavior. As DocuSign's engineering manager wrote, every API trace looks clean and returns `HTTP 200`, yet the model picked the wrong tool, passed bad arguments, or stopped one step short. In one documented test, a user asked the agent to cancel a workflow instance. The agent queried the instances, identified the right target, and wrote a confident, plausible summary, [but never called `cancelWorkflowInstance`](https://www.docusign.com/blog/developers/making-mcp-reliable-and-safe-in-production). Standard uptime checks saw zero errors; only trajectory assertions caught the missing write call.
1. **Ambiguous parameter guessing.** When users gave underspecified commands like "send an agreement for signature," early models guessed which send mechanism or template to invoke. DocuSign had to interrupt free-form reasoning with `resolveEnvelopeSendMethod` and move complex field entry into guided MCP Apps so the model could not hallucinate envelope metadata.
1. **Prompt injection inside contract text.** Agreements contain arbitrary free-text clauses written by external counterparties. Without isolation, an agent reading a counterparty's document could follow hidden instructions embedded in a contract field. DocuSign's security suite tests prompt injection, tool poisoning, overly broad tool exposure, and auth manipulation on every CI commit, and its tool schemas [tag free-text agreement fields as untrusted](https://www.docusign.com/blog/developers/docusign-mcp-server-general-availability).
1. **Data residency and language boundaries.** While the MCP Server runs in regional hosting (US, EU, Australia, Canada, and Japan), DocuSign explicitly warns that once agreement data returns to an external AI assistant, that third-party client's data-handling terms govern it. In addition, the GA server is English-only (non-English quality depends entirely on the connected LLM) and is [not yet available for FedRAMP Government accounts](https://www.docusign.com/blog/developers/docusign-mcp-server-general-availability).

DocuSign's human escalation and boundary controls split responsibility cleanly between the assistant and the agreement platform. Built-in clients like Claude and ChatGPT prompt the user before executing state-changing MCP tools, while custom agents and scheduled jobs are required to implement their own approval gate before invoking writes. Inside IAM's [Agent Studio and Workflow Builder](https://www.docusign.com/blog/developers/momentum-26-agentic-agreement-workflows), actions are logged and routed through human-in-the-loop approvals, and an enterprise admin can disable MCP connections across an entire account from a single toggle.

## 4. The Reusable Blueprint

Engineering leads exposing enterprise APIs to MCP clients or building workflow agents can apply four patterns from DocuSign's production rollout:

- **Assert tool trajectories, not HTTP status codes.** An `HTTP 200` on read calls followed by a polite summary is the most common silent failure in tool-using agents. Check four assertions in CI on every prompt or tool change: expected tool sequence, strict allowed-tool allowlist (fail on extra tools), step-count budget (fail on retry loops), and a cross-family LLM rubric graded against direct API ground truth.
- **Force explicit routing on ambiguous writes.** Never let an LLM guess between templates, local files, or URLs on a state-changing request. Return a small, enumerated choice tool (like `resolveEnvelopeSendMethod`) that pauses and asks the user.
- **Move structured forms out of model prose into guided UI.** When a workflow needs exact fields, dates, or file uploads, render an interactive form component inside the chat surface instead of asking the model to serialize every parameter from memory.
- **Mark external document fields untrusted and shift security into CI.** Treat every counterparty string inside a retrieved record as untrusted data in the tool schema, and run prompt-injection and tool-poisoning test cases in the same automated pipeline as functional evals before formal penetration testing.

## Sources

- [Docusign Announces Third Quarter Fiscal 2027 Financial Results](https://investor.docusign.com/news-and-events/press-releases/news-details/2026/Docusign-Announces-Third-Quarter-Fiscal-2027-Financial-Results-Company-Increases-Fiscal-Year-2027-Guidance-for-Revenue-ARR-and-IAMs-Percentage-of-Total-ARR/default.aspx): Q3 FY27 margins (80.6% GAAP / 82.5% non-GAAP GM, 15.6% / 33.4% op margin), $330.7M FCF, 3x MCP and >10x Iris/Agent Studio account growth, and Suplari acquisition.
- [Docusign Q3 FY27 Form 10-Q Summary (EDGAR Dec 4, 2026)](https://www.stocktitan.net/sec-filings/DOCU/10-q-docusign-inc-quarterly-earnings-report-86419fd2334b.html): $896.9M Q3 revenue (+10% YoY), $110.6M net income, $2.603B 9M revenue, and IAM at 17.4% of total ARR (up from 10.8%).
- [How We Made the Docusign MCP Server Production-Ready](https://www.docusign.com/blog/developers/making-mcp-reliable-and-safe-in-production): HTTP 200 silent breakage (`cancelWorkflowInstance` skipped), `resolveEnvelopeSendMethod` routing, guided MCP Apps, 4-assertion Promptfoo CI harness, and shift-left security cases.
- [Docusign MCP Server: General Availability and Getting Started](https://www.docusign.com/blog/developers/docusign-mcp-server-general-availability): Stateless server permissions, admin kill switch, untrusted free-text schema tagging, regional hosting, English-only GA, and FedRAMP exclusion.
- [How Developers Can Build Agentic Agreement Workflows on Docusign IAM](https://www.docusign.com/blog/developers/momentum-26-agentic-agreement-workflows): Agent Studio, Workflow Builder human-in-the-loop approvals, and Docusign CLI ground-truth extraction testing.
- [How to Turn Agreement Data into Actionable Insights with Docusign IAM](https://www.docusign.com/blog/developers/agreement-data-actionable-insights-docusign-iam): Agreement Manager indexing and structured extraction pipeline.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Four read calls return HTTP 200 across the top bus while the final write action drops out as a hollow gap, showing silent agent breakage behind a clean status trace.
- Geometry: Three solid ink checkpoint blocks and a fourth hollow dashed moss block aligned along a horizontal request rail, with a dropped solid moss bar below the rail and a CI verifier gate bracket at the right edge.
- Accent: {{moss}}
- Deliberate imperfection: The fourth action block sits empty on the main rail while the actual `cancelWorkflowInstance` bar drops disconnected underneath, illustrating a skipped mutation inside an HTTP 200 trace.
-->
