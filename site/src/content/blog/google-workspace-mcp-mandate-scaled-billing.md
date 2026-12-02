---
title: 'Google Sets Feb 1, 2027 MCP Deadline and Metered Billing for AI Agents'
description: 'Google Workspace MCP servers are GA with a 5,000/day Standard cap, Feb 1, 2027 REST throttling for agents, and Apr 1 first-request Scaled billing.'
pubDate: 2026-11-30
publishedAt: '2026-11-30T09:04:12.579Z'
track: business
question: 'What does Google''s Feb 1, 2027 Workspace MCP mandate mean for enterprise AI vendor contracts and API bills?'
keywords:
  - Google Workspace MCP Mandate
  - Enterprise AI Agent Billing
  - Workspace AI Tools Addendum
  - SaaS Agent Quota Cap
heroImage: '../../assets/art/google-workspace-mcp-mandate-scaled-billing-light.webp'
heroImageDark: '../../assets/art/google-workspace-mcp-mandate-scaled-billing-dark.webp'
heroAlt: 'A regular grid of 8 by 4 small ink circles on a paper ground. One position in the grid is not filled in — it is drawn only as a dashed outlined circle in a single accent colour.'
readingTime: '6 min read'
notionId: '423ced67-050a-8128-91b3-e94d17228947'
---
<div class="tldr">

## Executive TL;DR

- On November 24, 2026, Google made Workspace Model Context Protocol (MCP) servers and the Workspace CLI generally available, giving enterprises roughly ten weeks before February 1, 2027 when AI agents calling Workspace REST APIs directly will be throttled to Standard Tier quotas ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers); [Google Workspace Updates](https://workspaceupdates.googleblog.com/2026/11/mcp-servers-cli-standardized-usage-tiers-now-available.html)).
- Standard Tier MCP access requires no billing account and allows up to **5,000 requests per day, per project, per product** across Gmail, Calendar, Drive, Docs, Sheets, Slides, Chat, and Tasks, which Google estimates covers over 99 percent of active developers yet fails multi-tenant SaaS bots serving thousands of employees ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)).
- On April 1, 2027, **Scaled Tier** billing takes effect: unlike REST APIs (which retain daily no-charge allowances), Scaled Tier Gmail, Calendar, and Drive MCP servers have **zero free daily allowance** and bill from the very first `2xx` request ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)).
- Taking effect February 1, 2027, Google's [Workspace AI Tools Addendum](https://workspace.google.com/terms/ai-tools/) bans post-disconnect data retention, limits derived Technical Information storage to 30 days, prohibits systematic probing, and forbids model training or distillation on Workspace data.

</div>

Starting February 1, 2027, Google throttles AI agents calling Workspace REST APIs directly to 5,000 requests per day per project—forcing multi-tenant SaaS bots serving thousands of workers onto hosted MCP servers—and bans post-disconnect data retention, 30-day-plus metadata storage, and model training. Then on April 1, 2027, Scaled Tier Gmail, Calendar, and Drive MCP calls lose their free daily cushion and bill from the first 2xx request, threatening renewal pass-throughs.

## The ten-week countdown: why Google cut off direct REST access for agents

For years, enterprise SaaS vendors and internal automation teams built AI email assistants, meeting schedulers, and Drive search bots on top of standard Google Workspace REST APIs at zero marginal API cost. On November 24, 2026, Google closed that open-ended era with a two-stage platform shift ([Google Workspace Updates](https://workspaceupdates.googleblog.com/2026/11/mcp-servers-cli-standardized-usage-tiers-now-available.html); [Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)).

First, Google made hosted **Workspace MCP servers** (`gmailmcp.googleapis.com`, `drivemcp.googleapis.com`, `calendarmcp.googleapis.com`, plus Docs, Sheets, Slides, Chat, and Tasks) and the official Workspace CLI generally available. Second, Google set hard enforcement deadlines: starting **February 1, 2027**, any AI agent or similar access tool fetching Workspace data must route through Google's hosted MCP servers rather than calling REST APIs directly, or else face automatic throttling down to Standard Tier quotas regardless of which billing tier the project selected ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)).

Two months later, on **April 1, 2027**, billing and quota enforcement begins across all Google Cloud projects. Projects that exceed Standard limits without opting into the Scaled Tier (or attesting to the internal-use exception for non-agent REST traffic) will automatically revert to Standard Tier rate limits ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)). Note that for Google Cloud Support customers, Workspace APIs remain excluded from variable support-fee calculations until at least December 2027 ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)).

## The 99 percent illusion: why multi-tenant enterprise bots hit the 5,000-request wall

Google notes in its [quota guide](https://developers.google.com/workspace/guides/quota-usage-tiers) that fewer than 1 percent of active Google Workspace developers will need to leave the free Standard Tier. That statistic holds for solo developers and single-user scripts, yet it creates a dangerous blind spot for enterprise CIOs and SaaS procurement teams.

| Access tier / path | Daily quota & billing rule | Who qualifies | Key enterprise catch |
| --- | --- | --- | --- |
| **Standard Tier (MCP & REST)** | Up to 5,000 MCP requests/day per project, per product; USD 0 ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)) | Any Google Cloud project (default) | Multi-request MCP tools count as multiple calls; zero quota increases allowed |
| **Standard + Internal-Use Exception** | Higher per-project REST quotas; USD 0 ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)) | Internal-only org apps (no external OAuth) | Explicitly excludes MCP server quota increases; REST only |
| **Scaled Tier (MCP from Apr 1, 2027)** | Billed from the first `2xx` request on Gmail, Calendar, Drive MCP; REST keeps daily free threshold ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)) | Projects with linked Cloud Billing account | Whole-project opt-in removes free MCP allowance for every service in that project |
| **Legacy Agent on Direct REST (from Feb 1, 2027)** | Hard-throttled to Standard Tier quotas regardless of billing status ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)) | Non-migrated AI agents | Violates Feb 1, 2027 Workspace AI Tools Addendum mandate |

Consider a straightforward capacity calculation for a mid-sized enterprise deploying a third-party AI inbox triage or meeting-prep assistant to 2,000 employees. Suppose the agent runs 25 Gmail read or search operations per employee per workday. That equals **50,000 requests per day** inside the vendor's shared multi-tenant Google Cloud project, which is **10x above** the 5,000-request daily Standard MCP ceiling. Worse, Google warns that some MCP tools count as multiple requests under the hood because they execute multiple API calls ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)).

Once that SaaS vendor enrolls its Cloud project in the Scaled Tier to lift quotas, the free 5,000-request cushion vanishes completely: every single Gmail, Calendar, and Drive MCP call is metered across four pricing buckets (`Light`, `Medium`, `Plus`, and `Premium`) from the first successful request starting April 1, 2027 ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)). While Google has not yet published final dollar rate cards for those buckets, vendors facing new variable COGS will attempt to pass those metered bills back to enterprise buyers at renewal.

## Reading the AI Tools Addendum: four rules binding every vendor connected to Gmail

Alongside metered billing, Google published the [Workspace AI Tools Addendum](https://workspace.google.com/terms/ai-tools/) (effective February 1, 2027), which turns informal security expectations into enforceable API terms. Any AI agent, AI harness, or third-party service connecting to Workspace APIs or MCP servers is bound by four strict prohibitions ([Workspace AI Tools Addendum](https://workspace.google.com/terms/ai-tools/)):

1. **Zero post-disconnect retention:** Vendors cannot retain any user data or derived "Google Technical Information" (such as vector embeddings, memory indexes, user profiles, or organizational graphs) after a customer disconnects the tool or revokes access.
1. **30-day cap on derived technical metadata:** Even while connected, vendors cannot store Google Technical Information for more than 30 days, and may process it only to fulfill active, user-authorized tasks.
1. **Ban on systematic scraping or probing:** Agents cannot systematically probe or scrape Workspace APIs, MCP endpoints, or skills beyond what a specific user-authorized task requires.
1. **Strict ban on training and competing products:** Vendors cannot use Workspace user data or derived technical information for model training, fine-tuning, evaluation dataset building, or model distillation, nor to build a competing product.

Crucially, Section 4 of the Addendum states that Google bears zero responsibility or liability if a third-party AI tool trains on user data or compromises credentials, and Section 3 empowers Google to immediately sever access if it suspects a violation ([Workspace AI Tools Addendum](https://workspace.google.com/terms/ai-tools/)).

## Your pre-February audit: finding unflagged service accounts and capping Scaled bills

IT administrators and procurement leaders have ten weeks before February 1, 2027 to inventory every AI integration touching Gmail, Drive, and Calendar. Complete four steps before the holiday freeze:

1. **Export and classify all OAuth 2.0 clients:** Review Google Cloud Console OAuth clients and flag agentic apps with `Use this client for an AI-powered agent` (`is_agentic`), keeping traditional deterministic scripts on separate OAuth clients ([Google Workspace Updates](https://workspaceupdates.googleblog.com/2026/11/mcp-servers-cli-standardized-usage-tiers-now-available.html)).
1. **Audit domain-wide delegation service accounts manually:** Automated OAuth client flags miss legacy service accounts granted domain-wide delegation in the Workspace Admin Console, as well as desktop computer-use agents operating through browser sessions. Inventory those connections by service-account email and user-agent telemetry.
1. **Run the Workspace API usage Dashboard and Cost estimator:** Check 30-day projected usage across internal Cloud projects in the new Google Cloud Console tabs ([Google Developers](https://developers.google.com/workspace/guides/quota-usage-tiers)). For internal-only non-agent REST apps, have a Workspace super admin enable the free internal-use exception; for high-volume internal MCP agents, isolate them into dedicated Cloud projects so opting one project into the Scaled Tier does not strip free Standard MCP allowances from other workloads.
1. **Lock vendor pass-through clauses before renewal:** Before signing or renewing any SaaS AI assistant contract in 2027, ask every vendor three written questions:

- Will you complete migration to Google Workspace MCP servers before February 1, 2027, and absorb Scaled Tier MCP API fees inside our existing seat price?
- Do your architecture and deletion pipelines purge all vector embeddings, memory indexes, and user profiles immediately upon disconnect and cap technical metadata at 30 days per the Workspace AI Tools Addendum?
- Can you prove your agent does not route corporate Gmail or Drive data into evaluation datasets, fine-tuning runs, or model distillation?

## Sources

- [Usage tiers and quotas for Google Workspace APIs and MCP servers](https://developers.google.com/workspace/guides/quota-usage-tiers) : Official Google Developers documentation detailing May 1, 2026, Nov 24, 2026, Feb 1, 2027, and Apr 1, 2027 milestones, Standard 5,000/day MCP cap, Scaled first-request MCP billing, four pricing buckets (`Light`, `Medium`, `Plus`, `Premium`), internal-use exception rules, and <1% developer threshold.
- [Simplifying agent access while keeping organizations in control: MCP servers, CLI, standardized usage tiers, and admin policies](https://workspaceupdates.googleblog.com/2026/11/mcp-servers-cli-standardized-usage-tiers-now-available.html) : November 24, 2026 Google Workspace Updates announcement on MCP/CLI general availability, `is_agentic` OAuth client flag, and admin migration steps.
- [Workspace AI Tools Addendum](https://workspace.google.com/terms/ai-tools/) : Legal terms effective February 1, 2027 defining `AI Agents`, `Google Technical Information` (vector embeddings, memory indexes), 30-day retention cap, post-disconnect deletion, and training/distillation prohibitions.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Unmetered direct REST paths for AI agents are closing on February 1, funneling traffic through a metered MCP tollgate where free quotas drop to zero on Scaled projects.
- Geometry: Multiple parallel horizontal REST lanes on the left converging at a vertical February 1 deadline wall, with a single upper MCP channel passing through a metered gate on the right.
- Accent: {{ochre}}
- Deliberate imperfection: Below the MCP channel, the legacy REST lanes hit the vertical wall in {{ochre}} and shrink to a throttled trickle, while the Scaled MCP lane sheds its baseline buffer.
-->
