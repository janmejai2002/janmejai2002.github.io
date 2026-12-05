---
title: 'Salesforce Meters Outside AI Agents Up to $0.10 Per Action in 2027'
description: 'Salesforce meters external Claude, ChatGPT, and Copilot agents at USD 0.01 to USD 0.10 per action in 2027. How CFOs can audit Flow triggers.'
pubDate: 2026-12-05
publishedAt: '2026-12-05T22:47:55.709Z'
track: business
question: 'How will Salesforce''s USD 0.01 to USD 0.10 per-action Flex Credit pricing affect enterprises running Claude or Copilot?'
keywords:
  - Salesforce Agent Pricing
  - Flex Credits MCP Billing
  - External AI Agent Tolls
  - Enterprise SaaS Double Metering
heroImage: '../../assets/art/salesforce-external-ai-agent-pricing-flex-credits-light.webp'
heroImageDark: '../../assets/art/salesforce-external-ai-agent-pricing-flex-credits-dark.webp'
heroAlt: 'Geometric diagram showing an external AI action passing a metered ochre gate and expanding 10x when hitting a trigger block.'
readingTime: '6 min read'
notionId: '42dced67-050a-81d4-93c0-e6c93a64f027'
---
<div class="tldr">

## Executive TL;DR

- **Two-tier external agent model:** On December 2, 2026, Salesforce split external AI access into **Personal Agents** (drawing from edition-pooled monthly allowances at no added fee) and **Enterprise Agents** (metered in Flex Credits at USD 0.01 per standard action and USD 0.10 per advanced action) ([The Futurum Group](https://futurumgroup.com/insights/salesforce-agent-pricing-meters-outside-ai/)).
- **Mandatory registration starts December 8, 2026:** Every outside agent connecting via the Salesforce MCP Server, custom MCP servers, or APIs must register and identify itself on every call, with existing personal agents required to register by March 8, 2027 and enterprise agent general availability set for February 2027 ([The Futurum Group](https://futurumgroup.com/insights/salesforce-agent-pricing-meters-outside-ai/)).
- **10x Flow and Apex multiplier:** Any single-object update by an enterprise agent jumps from USD 0.01 (2 Flex Credits) to USD 0.10 (20 Flex Credits) whenever it fires a record-triggered Flow or Apex trigger ([Plative](https://plative.com/insights/blog/salesforce-mcp-pricing-what-enterprise-ai-will-really-cost/)).
- **Double-metering exposure:** Because organizations already pay OpenAI, Anthropic, or Microsoft for LLM tokens, Flex Credits create a second SaaS meter on the system of record, requiring pre-February Flow audits and contract price caps ([Salesforce Ben](https://www.salesforceben.com/salesforce-finally-confirms-new-agent-and-mcp-pricing/)).

</div>

## The New SaaS Tollbooth: How Salesforce Meters Claude, ChatGPT, and Copilot

For the past two years, enterprise AI budgets focused almost entirely on model tokens and seat licenses. On December 2, 2026, the same day it reported Q3 FY27 earnings, Salesforce published pricing and packaging for outside AI agents ("Claudeforce," "ChatGPTforce," and "Copilotforce") connecting through the Salesforce MCP Server, custom MCP servers, or APIs ([The Futurum Group](https://futurumgroup.com/insights/salesforce-agent-pricing-meters-outside-ai/)).

The announcement settles a debate that began in September 2026, when Salesforce first signaled it would meter agentic MCP calls. Rather than charging every user, Salesforce divided outside agents into two commercial buckets ([Growigami](https://growigami.com/news/salesforce-agent-pricing)):

| Agent Category | Identity & Scope | Pricing & Allowance | Rollout & Registration |
| --- | --- | --- | --- |
| **Personal Agents** | Signs in as an individual user with their permissions | Included in Starter, Pro Suite, Enterprise, Unlimited, Core, Advanced, and Max via pooled monthly allowances | GA Dec 8, 2026; existing agents must register by March 8, 2027 |
| **Enterprise Agents** | Acts autonomously across the org or company-wide | Metered via Flex Credits: USD 0.01 (2 credits) standard; USD 0.10 (20 credits) advanced | GA Feb 2027; metering begins after 30 days' written notice |
| **Agentic Security Tiers** | Mandatory identification on every MCP/API request | Basic included in eligible editions; Premium included in Max/Shield or sold as add-on | Premium Agentic Security GA Jan 2027 |

For individual employee assistants, most deployments will stay under included caps. Salesforce reports that users among its top 1,000 MCP beta customers average fewer than 200 actions per month, well below the 500 actions per user pooled in Enterprise and Unlimited editions (Core and Advanced include 10x that allowance, and Max includes 25x) ([The Futurum Group](https://futurumgroup.com/insights/salesforce-agent-pricing-meters-outside-ai/)). Discover and Describe calls are free within fair-use limits, failed requests on Salesforce's side are excluded, and Salesforce's own Agentforce, Slackbot, Fin, and Qualified remain priced separately ([Growigami](https://growigami.com/news/salesforce-agent-pricing)).

This split also aligns with buyer preferences and Salesforce's edition-upgrade strategy. In Futurum's 2H 2026 Enterprise Applications Decision-Maker Survey (n=645), 42.3% of buyers preferred per-user, per-month pricing for generative AI features, ahead of consumption-based billing (36.6%) and outcome pricing (21.1%) ([The Futurum Group](https://futurumgroup.com/insights/salesforce-agent-pricing-meters-outside-ai/)). By bundling generous Personal Agent pools into Core, Advanced, and Max tiers, Salesforce turns outside AI demand into an edition-upgrade engine: its premium license mix, led by Max, grew nearly 30% quarter over quarter to roughly 6% of Sales and Service Cloud seats in Q3 FY27.

## The 10x Trigger Cliff: Why Flow and Apex Calls Turn USD 0.01 Into USD 0.10

The financial shock sits inside the **Enterprise Agent** tier. At published list pricing, a standard action (one create, read, update, or delete operation on a single Salesforce object) consumes 2 Flex Credits, or **USD 0.01**. An advanced action (multi-object work, business process APIs, or **any call that fires a Flow or Apex trigger**) consumes 20 Flex Credits, or **USD 0.10** ([Plative](https://plative.com/insights/blog/salesforce-mcp-pricing-what-enterprise-ai-will-really-cost/)).

In a clean sandbox, a simple field update looks like a one-cent standard action. In a tenured enterprise Salesforce org, core objects such as `Account`, `Opportunity`, and `Case` often carry years of record-triggered Flows, validation automations, and Apex triggers. When an external enrichment or triage agent updates a single `Opportunity` field and inadvertently trips a downstream Flow, that single API call immediately bills at **USD 0.10** instead of **USD 0.01**.

At 1,000,000 monthly updates, that hidden trigger turns a USD 10,000 line item into a **USD 100,000** monthly bill for identical business work ([The Futurum Group](https://futurumgroup.com/insights/salesforce-agent-pricing-meters-outside-ai/)).

Governance requirements add another budget variable. Every outside agent must register and identify itself on every call, with Basic Agentic Security included in eligible editions and **Premium Agentic Security** (adding timeline tracing, conversational audit, and OpenTelemetry streaming) arriving in January 2027 inside Max and Shield or as a paid add-on ([The Futurum Group](https://futurumgroup.com/insights/salesforce-agent-pricing-meters-outside-ai/)). For regulated enterprises, security telemetry becomes an unavoidable companion cost to autonomous agent scale.

## Double-Metering Math: Paying Both the AI Lab and Your System of Record

Salesforce's policy highlights a broader 2027 enterprise shift: systems of record are moving from "free API access for human apps" to "per-action tollbooths for outside AI agents." Weekly calls to Salesforce's MCP servers grew more than 6x quarter over quarter in Q3 FY27, prompting Salesforce to close the loophole where autonomous agents ran under shared integration users at traditional API limits ([The Futurum Group](https://futurumgroup.com/insights/salesforce-agent-pricing-meters-outside-ai/)).

For CFOs and CIOs, this introduces **double-metering** ([Salesforce Ben](https://www.salesforceben.com/salesforce-finally-confirms-new-agent-and-mcp-pricing/)). When a revenue operations team runs an external Claude or ChatGPT workflow:

1. **LLM token bill:** The enterprise pays Anthropic, OpenAI, or Microsoft for reasoning tokens, prompt context, and MCP tool orchestration.
1. **System-of-record action bill:** The enterprise then pays Salesforce Flex Credits for every read, write, and Flow cascade executed inside the CRM.

Consider a realistic mid-market example: an autonomous lead-enrichment agent processing 10,000 leads per month, where each lead triggers three Flow-backed updates (company enrichment, territory routing, and owner notification). At USD 0.10 per Flow-triggered action, those 30,000 advanced actions cost **USD 3,000 per month** in Salesforce Flex Credits *on top of* the underlying LLM API bill and existing CRM seat licenses.

## The Pre-February Audit: Registering Agents and Capping Action Burn

Salesforce explicitly notes that current Flex Credit rates remain subject to change and that metering will only begin after at least 30 days' written notice ([Growigami](https://growigami.com/news/salesforce-agent-pricing)). Before Enterprise Agents reach general availability in February 2027, CIOs and RevOps leaders should complete four concrete steps:

1. **Inventory every API and MCP bot:** Map all external scripts, middleware connectors, and LLM tools currently authenticating against Salesforce under shared integration users. Presenting an AI agent as a standard non-agentic integration to bypass registration is explicitly prohibited.
1. **Separate personal vs. enterprise identities:** Route human-assisted rep queries (such as pre-call account summaries in Claude or Copilot) through individual user OAuth tokens so they draw from the included Personal Agent pool rather than metered Flex Credits.
1. **Audit Flow and Apex triggers on agent-touched objects:** Have CRM architects inspect `Account`, `Contact`, `Lead`, `Opportunity`, and `Case` automations. Refactor non-critical Flows or batch external writes into dedicated staging objects so routine enrichment does not trigger 10x advanced-action billing.
1. **Negotiate Flex Credit bundles and notice protections:** Because Salesforce has revised Agentforce pricing multiple times since launch, treat USD 0.01 and USD 0.10 as an opening baseline. Bundle Flex Credit pools into Q4 renewals and push for longer rate-change notice periods and hard monthly spend caps.

## Sources

- [Salesforce Agent Pricing Meters Outside AI](https://futurumgroup.com/insights/salesforce-agent-pricing-meters-outside-ai/) - The Futurum Group (Dec 4, 2026)
- [Salesforce MCP Pricing Calculator: What Enterprise AI Will Really Cost](https://plative.com/insights/blog/salesforce-mcp-pricing-what-enterprise-ai-will-really-cost/) - Plative (Dec 5, 2026)
- [Salesforce Finally Confirms New Agent and MCP Pricing](https://www.salesforceben.com/salesforce-finally-confirms-new-agent-and-mcp-pricing/) - Salesforce Ben (Dec 3, 2026)
- [Salesforce Agent Pricing: Claude, ChatGPT and Copilot Costs](https://growigami.com/news/salesforce-agent-pricing) - Growigami (Dec 4, 2026)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

A geometric editorial composition on warm washi paper depicting an external agent stream passing through a metered ochre tollgate that splits into a small one-cent standard block and a ten-times taller Flow-triggered block.
-->
