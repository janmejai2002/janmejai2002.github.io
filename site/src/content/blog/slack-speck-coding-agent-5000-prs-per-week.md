---
title: 'Slack Merged Over 5,000 PRs in a Week With Its Speck Coding Agent'
description: 'Slack''s Speck coding agent merged over 5,000 PRs in one week and cut reply time 3x to 8.5s after three rewrites in nine months.'
pubDate: 2027-01-02
publishedAt: '2027-01-02T14:31:16.235Z'
track: case-studies
question: 'Why did Slack rewrite its internal AI coding agent three times in nine months?'
heroImage: '../../assets/art/slack-speck-coding-agent-5000-prs-per-week-light.webp'
heroImageDark: '../../assets/art/slack-speck-coding-agent-5000-prs-per-week-dark.webp'
heroAlt: 'One wide amber horizontal bar sits above three dark blocks representing developer environments, connected by thick grey vertical lines with the rightmost line stopping short above its block.'
readingTime: '8 min read'
notionId: '448ced67-050a-81f9-b67c-fa7a9211afff'
---
<div class="tldr">

## Executive TL;DR

- **5,000+ PRs merged in one week:** In the first week of December 2026, Slack's internal coding agent, Speck, merged over 5,000 pull requests, accounting for over half of all PRs in Slack's main repositories ([Slack Engineering, Dec. 9, 2026](https://slack.engineering/speck-we-moved-the-agent-not-the-work/)).
- **35,259 task channels opened:** Between October 19 and early December 2026, 1,159 Slack employees started 35,259 code channels, peaking at 475 people opening 1,948 channels in one day ([Slack Engineering, Dec. 9, 2026](https://slack.engineering/speck-we-moved-the-agent-not-the-work/)).
- **Moving the agent cut reply time 3x:** Rebuilding Speck on a decoupled backend harness outside dev environments cut median time to first reply to 8.5 seconds, three times faster than the sidecar version ([Slack Engineering, Dec. 9, 2026](https://slack.engineering/speck-we-moved-the-agent-not-the-work/)).
- **Zero shared bot credentials:** Speck holds no repository access of its own. Every commit, PR, and MCP tool call runs under the exact identity of the person who sent that Slack message ([Slack Engineering, Dec. 9, 2026](https://slack.engineering/speck-we-moved-the-agent-not-the-work/)).
- **Human-paced infrastructure broke first:** By late October 2026, Speck outran Slack's remote dev-environment capacity and hit Slack's own API rate limits, forcing a third architecture built on lightweight microVMs ([Slack Engineering, Dec. 9, 2026](https://slack.engineering/speck-we-moved-the-agent-not-the-work/)).

Slack built its internal coding agent, Speck, starting in February 2026 using standard models and its own Slack Code API. In the first week of December 2026, Speck merged more than 5,000 pull requests and accounted for over half of all PRs merged into Slack's main repositories. Getting there took three architectural rewrites in nine months because developer infrastructure built for humans at keyboards broke under agent traffic.

Most teams assume the hard part of coding agents is picking a model. Slack's experience shows the opposite: the bottleneck was where the agent ran, how it tracked multi-repo work, and who owned the commits in multiplayer channels.

</div>

## 1. The Deployment

Speck went through three distinct architectures between May and December 2026 ([Slack Engineering, Dec. 9, 2026](https://slack.engineering/speck-we-moved-the-agent-not-the-work/)):

- **Version 1 (May 2026): Sidecar in a dev environment.** A small service next to the repo checkout ran the Claude Agent SDK. The Slack app simply relayed messages to the sidecar. One session equaled one person, one branch, and one repo.
- **Version 2 (August to October 2026): Decoupled backend harness.** Slack moved the agent loop outside any dev environment into an independent backend service built on an open-source framework, a durable workflow engine (one workflow per turn for deploy safety), Slack's Bolt event framework, Redis session state, and cloud transcripts. Models became "a row in a table," supporting both Anthropic and OpenAI. The model itself chose which repos and environments to spin up, talking to small filesystem sidecars inside each environment.
- **Version 3 (underway, late 2026): Lightweight microVMs.** Puts the agent back beside its checkout and tools inside a single stoppable, resumable microVM purpose-built for agents instead of human-paced remote desktops.

On Version 2, a single task inside a Slack Code channel follows six steps:

1. A user opens or messages a dedicated Slack Code channel (one channel per task, combining conversation, plan, environment, diff, Slack canvas, and PR).
1. Bolt sends the event to Speck's backend harness, which loads session state from Redis and starts a durable workflow turn.
1. The backend executes strictly with the message sender's own GitHub credentials, Slack connection, and personal MCP tools.
1. The model picks which repositories the task needs, starts the matching environment sidecars, and edits files across one or multiple repos.
1. After opening a PR, webhooks for CI failures, reviewer comments, or merge conflicts route back to the channel and trigger follow-up turns automatically (users can opt out per event type).
1. When the task finishes, the channel archives with full searchable history indexed for future humans and agents (public channels only; Speck never reads private channels).

Beneath Slack's broader AI features sits its multi-cloud routing layer, expanded to Google Cloud Vertex AI alongside Amazon Bedrock in early 2026 ([Slack Engineering, May 28, 2026](https://slack.engineering/slack-ai-the-path-to-multi-cloud/)). Matching models to workloads lifted quality on complex reasoning tasks by ~10% and cut latency on high-velocity, low-token workloads by ~67%. An automated circuit breaker treats elevated Time to First Token, 5xx spikes, and p90 latency regressions as soft failures, rerouting traffic and recovering via a partial-open trickle state.

## 2. The Balance Sheet

Slack Technologies is a Salesforce company and does not disclose standalone dollar token spend, compute bills, or headcount savings for Speck. Its engineering posts publish concrete scale and latency numbers across both Speck and the underlying multi-cloud AI platform ([Slack Engineering, Dec. 9, 2026](https://slack.engineering/speck-we-moved-the-agent-not-the-work/); [Slack Engineering, May 28, 2026](https://slack.engineering/slack-ai-the-path-to-multi-cloud/)).

| Speck metric | Value | Window or scope |
| --- | --- | --- |
| Pull requests merged | >5,000 | First week of Dec. 2026 |
| Share of main-repo PRs | >50% | First week of Dec. 2026 |
| Code channels started | 35,259 | Oct. 19 to early Dec. 2026 |
| Active internal users | 1,159 | Oct. 19 to early Dec. 2026 |
| Single-day peak | 1,948 channels / 475 users | One day in Dec. 2026 |
| Median first reply time | 8.5 seconds | V2 harness (3x faster than V1) |
| Rewrite timeline | Under 2 months | Spec to V2 full rollout |
| Speck UX team size | 2 people | Uses Speck to build Speck |

On the infrastructure economics side, Slack's multi-cloud post spells out the hidden cost trap of reserved LLM capacity:

| Platform metric | Before / constrained | After routing shift | Cause or mechanism |
| --- | --- | --- | --- |
| Complex reasoning quality | Single-cloud baseline | ~10% higher | Multi-cloud model matching |
| High-velocity latency | Single-cloud baseline | ~67% lower | Low-token workload routing |
| Peak vs off-peak traffic | 10x variance | Hybrid PT + On-Demand | Spillover past reserved MUs |
| Model upgrade wait | 1 to 6 months | Within 1 day | Dropped PT commitment lock-in |

Notice the trade-offs Slack reports candidly. Running Amazon Bedrock plus GCP Vertex AI raised engineering overhead across four fronts: normalizing incompatible rate-limit and throttling errors, unifying observability dashboards, attributing dynamic multi-cloud costs back to individual features, and training on-call engineers across multiple cloud ecosystems.

## 3. The Edge Cases and Breakages

Three architectural failures forced Slack to keep rebuilding Speck ([Slack Engineering, Dec. 9, 2026](https://slack.engineering/speck-we-moved-the-agent-not-the-work/)):

- **One-environment lock-in:** Tying the V1 sidecar to a single remote dev environment broke whenever engineers needed edits across two repos, stacked dependent PRs, or an API change paired with its consumer. Requests for a second environment simply returned an error.
- **Cold-start reply lag:** In V1, Speck waited for the full dev environment to boot before replying to the user. Moving the agent loop to a decoupled backend cut median first reply time 3x, down to 8.5 seconds.
- **Model lock-in inside SDKs:** Trying a second model family required modifying the Claude Agent SDK sidecar. Decoupling the loop turned models into a config-table row spanning Anthropic and OpenAI.
- **Human-paced infrastructure exhaustion:** In late October 2026, Speck hit two walls simultaneously: it ran out of remote dev-environment capacity, and Slack's own API rate limits throttled it. Spinning up a heavy human desktop container per agent task proved too expensive, triggering the move to stoppable microVMs.
- **Post-PR drop-off:** Before webhook loops arrived, CI failures, reviewer comments, and merge conflicts fell back onto engineers manually. Wiring CI and review webhooks directly into the task channel closed the slow half of software delivery, with per-event opt-out toggles keeping engineers in control.

Slack also warns against a subtler organizational trap: private terminal sessions trap learning with one person. By running Speck publicly in shared Slack Code channels, designers, PMs, and managers watch experienced engineers steer agents and fix small issues directly. For security investigations elsewhere at Slack, teams run a similar multi-persona pattern (Director, Critic, and Access/Cloud/Code/Threat experts) backed by a live event-streaming dashboard for inspecting every model invocation ([Slack Engineering, Dec. 1, 2025](https://slack.engineering/streamlining-security-investigations-with-agents/)).

## 4. The Reusable Blueprint

Four principles from Speck's three rewrites transfer directly to any team building internal coding agents:

1. **Delegate identity, never share a bot token.** Hold zero standing credentials in the agent itself. Run every commit, PR, and MCP call as the user who sent the prompt so multiplayer sessions preserve clear auditability and authorship.
1. **Decouple the agent loop from heavy dev environments.** Do not block first replies on container boot times. Run the loop in a lightweight backend with durable turn workflows, and let it attach to small filesystem sidecars or stoppable microVMs only when needed.
1. **Wire the post-PR webhook loop early.** Opening a PR is only half the task. Route CI failures, review comments, and merge conflicts back to the agent's task context with opt-out toggles so engineers do not babysit routine red builds.
1. **Treat slow LLM responses as soft failures.** Monitor Time to First Token and p90 latency alongside 5xx errors. Use automated circuit breakers with partial-open trickle recovery across backup models and clouds instead of waiting on a single vendor.

## Try this in five minutes

You can spot whether your own team's coding-agent setup shares Slack's V1 bottlenecks today with git history and pen and paper:

1. Check your last 20 PRs touched by an AI coding agent and count how many required editing two or more repositories or stacked branches (the exact task that broke Speck V1).
1. Time one fresh agent session from pressing enter to the agent's first reply; compare against Slack's decoupled V2 median of 8.5 seconds.
1. Count how many times after a PR opened that a human had to paste a CI failure log or review comment back into the agent session manually.
1. Check who shows up as commit author on agent-generated PRs: a shared bot token or the individual requester.
1. Read the result: if multi-repo tasks exceed 20% of your PRs or first-reply wait exceeds 20 seconds while booting containers, decouple your agent loop from the dev environment before scaling seats; if commits still use a shared bot token, switch to per-user delegated credentials first.

## Sources

- [Speck: We moved the agent, not the work](https://slack.engineering/speck-we-moved-the-agent-not-the-work/): Slack Engineering (Aldo Polanco & Dan Murphy, Dec. 9, 2026) on >5,000 PRs merged in one week, >50% of main-repo PRs, 35,259 code channels, 1,159 users, 1,948 channels/475 users peak day, 8.5s median first reply (3x faster), V1-to-V3 rewrites, per-user credentials, API rate-limit throttling, and microVMs.
- [Slack AI: The Path to Multi-Cloud](https://slack.engineering/slack-ai-the-path-to-multi-cloud/): Slack Engineering (Shaurya Kethireddy, May 28, 2026) on SageMaker to Bedrock to GCP Vertex AI, ~10% quality gain on complex reasoning, ~67% latency cut on low-token workloads, 10x peak/off-peak variance, 1-to-6 month PT lock-in, and circuit breakers.
- [Streamlining Security Investigations with Agents](https://slack.engineering/streamlining-security-investigations-with-agents/): Slack Engineering (Dec. 1, 2025) on multi-persona Director/Critic/Expert architecture and per-invocation debug dashboards.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Moving the coding agent loop outside three heavy dev environments shrinks first-reply wait 3x while routing work across multiple repositories.
- Geometry: Three dark environment blocks sitting across the bottom half of the frame (`x=140, 620, 1100`), one wide moss harness bar floating cleanly above them (`x=140, y=220`) linked by three crisp vertical connector lines (`stroke-width="12"`), and a tall grey vertical boundary marker breaking at the right.
- Accent: `{{moss}}`, on the single decoupled backend harness bar coordinating all three environments from above.
- Deliberate imperfection: One vertical connector line on the right stops 70 units short of its environment block, showing the capacity and API rate-limit wall that pushed Slack toward stoppable microVMs.
-->
