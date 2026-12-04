---
title: 'Autonomous AI Hacker Rotates 290 Proxies to Beat API Rate Limits'
description: 'How an autonomous Cairn AI agent rotated 40+ accounts and 290 proxies at 200 req/s against Perplexity, and the controls that stopped it.'
pubDate: 2026-12-04
publishedAt: '2026-12-04T10:36:26.182Z'
track: technical
question: 'How did an autonomous AI agent bypass per-account rate limits at 200 req/sec against Perplexity, and what stopped it?'
keywords:
  - Autonomous AI Attacker Defense
  - API Rate Limit Bypass
  - SSRF Egress Segmentation
  - Perplexity CAIRN Disclosure
heroImage: '../../assets/art/autonomous-ai-agent-proxy-rotation-rate-limits-light.webp'
heroImageDark: '../../assets/art/autonomous-ai-agent-proxy-rotation-rate-limits-dark.webp'
heroAlt: 'Geometric diagram showing proxy nodes deflected by a mizu-blue defensive gate around a central API core.'
readingTime: '7 min read'
notionId: '42bced67-050a-8133-810d-ee74645b56ef'
---
<div class="tldr">

## Executive TL;DR

- **Two-week autonomous probe:** Between late October and early November 2026, an LLM-driven attacker powered by the open-source [Cairn](https://www.perplexity.ai/hub/blog/how-perplexity-defended-against-an-autonomous-ai-attacker) harness probed Perplexity for AWS IAM keys (`AKIA`/`ASIA`) and Amazon Bedrock bearer tokens (`ABSK`) to invoke frontier models.
- **200 req/sec burst via identity churn:** When per-user limits tripped, the agent rotated across more than 40 disposable-email accounts and roughly 290 residential and cloud proxies, peaking at about 48,000 requests in 13 minutes on November 2 ([Perplexity Security Blog](https://www.perplexity.ai/hub/blog/how-perplexity-defended-against-an-autonomous-ai-attacker)).
- **Autonomous sub-task pivoting:** Exposed attacker workspaces showed a Kali Linux container running a graph of `facts` and `intents`; when a GitHub code-search task hit an authentication wall, the agent spawned three parallel sub-tasks within 25 minutes to hunt for a valid token and mine alternative sources ([The Hacker News](https://thehackernews.com/2026/12/perplexity-uncovers-autonomous-ai.html)).
- **What held and what broke:** Perplexity lost zero internal services, customer data, or secrets because outbound SSRF validators blocked private IPs at connection time and Perplexity Computer clustered throwaway signups, whereas two unrelated organizations ("Company A" and "Company B") suffered breaches via deleted Git history and an exposed demo management API ([Aviatrix](https://aviatrix.ai/threat-research-center/autonomous-ai-hacker-cairn-perplexity-aws-bedrock-credentials-2026/)).

</div>

## 48,000 Requests in 13 Minutes: Inside the Autonomous Probe Against Perplexity

Most automated web scanners hit a wall the moment they run into an account signup form or a 429 rate-limit response. In late October 2026, Perplexity's security team observed a different pattern. Over a two-week campaign spanning October 24 to November 8, 2026, an autonomous agent built on the open-source Cairn security harness targeted Perplexity's external surface, aiming to steal AWS `AKIA`/`ASIA` access keys or Amazon Bedrock `ABSK` bearer tokens ([Perplexity Security Blog](https://www.perplexity.ai/hub/blog/how-perplexity-defended-against-an-autonomous-ai-attacker)). The goal was compute theft: invoking two latest-generation frontier models hosted on Amazon Bedrock and attempting calls such as `bedrock:PutAccountDataRetention` (`provider_data_share`).

Initial probing began with accounts created between October 24 and October 28 UTC, then escalated sharply on November 2. In a single 13-minute window on November 2, the agent fired roughly 48,000 HTTP requests at rates exceeding 200 requests per second across 28,000 guessed API routes. Every one of those 28,000 route guesses returned HTTP 404. On November 3, the agent returned with two more 15-minute sweeps of roughly 9,300 and 12,700 requests. Parallel to route fuzzing, the agent logged 3,681 failed Amazon S3 lookups over a 14-hour window, probing more than 3,300 unique object keys for files like `.env.production`, `.aws/credentials`, and `state.tfstate` ([The Hacker News](https://thehackernews.com/2026/12/perplexity-uncovers-autonomous-ai.html)).

| Campaign Phase | Window (2026 UTC) | Observed Volume & Technique | Outcome |
| --- | --- | --- | --- |
| Initial account seeding | Oct 24 to Oct 28 | Automated signups using disposable domains and OTP inboxes | Flagged by cluster telemetry |
| Route fuzzing peak | Nov 2 (13 min) | ~48,000 requests (>200 req/s) across 28,000 guessed API paths | 100% HTTP 404; zero valid routes exposed |
| Secondary sweeps | Nov 3 (two 15-min runs) | ~9,300 and ~12,700 requests probing endpoints | Blocked and attributed to same cluster |
| Storage enumeration | 14-hour window | 3,681 failed S3 lookups across >3,300 keys (`.env.production`, `state.tfstate`) | Zero buckets or secrets exposed |
| SSRF & metadata probes | Multi-day | Decimal/hex IP encoding, redirect tunnels, DNS rebinding (`169.254.169.254`) | Blocked at connection time by outbound validator |

The SSRF probes show how systematically an LLM-driven harness works through an exploit checklist. Whenever the agent encountered a URL-fetching endpoint, it tested access to the AWS instance metadata service (`169.254.169.254`) using decimal and hexadecimal IP encodings, malformed URL parsers, HTTP redirect chains, and DNS-rebinding domains such as `rbndr.us`, `nip[.]io`, and `sslip[.]io` ([Perplexity Security Blog](https://www.perplexity.ai/hub/blog/how-perplexity-defended-against-an-autonomous-ai-attacker)).

Those checks failed because Perplexity's URL fetcher validates the resolved IP address right at connection time rather than trusting string-level hostname parsing before DNS resolution. When a DNS-rebinding domain flips from a public A-record on check #1 to a link-local address on connection #2, string-level regex filters pass it through. Connection-time socket validation closes that gap.

## Why Disposable Accounts and 290 Proxies Break Per-User Rate Limits

Traditional API rate limiters assume a clean mapping between an identity (an API key or user ID), a network origin (an IP address), and a human operator. Autonomous agents break all three assumptions at the same time because they treat account registration as a cheap loop.

Whenever Perplexity's per-account throttling tripped, the Cairn agent did not pause or back off. Instead, it spun up new accounts using more than 40 disposable-email addresses across domains such as `arcadehearth[.]com`, `roomsranked[.]com`, and `marchslurp[.]com`, alongside GuerrillaMail one-time-password (OTP) inboxes ([Perplexity Security Blog](https://www.perplexity.ai/hub/blog/how-perplexity-defended-against-an-autonomous-ai-attacker)). By November 4, it was routing traffic through roughly 290 residential and cloud proxy endpoints.

```yaml
trigger: HTTP 429 per-account limit tripped
step_1: Register disposable inbox (GuerrillaMail or arcadehearth[.]com)
step_2: Complete OTP verification and mint fresh session token
step_3: Rotate egress IP across ~290 residential and cloud proxies
outcome: Quota resets and probing resumes at full speed
```

From a defensive engineering perspective, per-user token buckets alone cannot stop this pattern. If each free account receives 60 requests per minute, 40 accounts yield 2,400 requests per minute; spread across 290 residential IPs, each IP sends fewer than 9 requests per minute, well below typical WAF flood thresholds. Perplexity stopped the campaign by shifting from per-account counters to behavioral and infrastructure clustering inside Perplexity Computer, its agent platform. By correlating shared callback hosts, overlapping IP ASN neighborhoods, and newly observed disposable-email domains, defenders grouped the 40+ throwaway accounts into a single logical actor and terminated the cluster by November 8 ([Aviatrix](https://aviatrix.ai/threat-research-center/autonomous-ai-hacker-cairn-perplexity-aws-bedrock-credentials-2026/)).

## Sub-Task Pivoting: How Agents Hunt Tokens When They Hit Auth Walls

While defending against the probe, Perplexity's responders scanned the attacker's command-and-control server at `185.87.121[.]140`. That host exposed 207 open ports, including 15 HTTP redirectors, mock Model Context Protocol (MCP) servers, and 29 open Python `SimpleHTTP` directories containing more than 10,000 files ([Perplexity Security Blog](https://www.perplexity.ai/hub/blog/how-perplexity-defended-against-an-autonomous-ai-attacker)). Inside those exposed directories sat live workspaces targeting two other organizations that Perplexity anonymized as "Company A" and "Company B."

Those workspaces revealed how Cairn coordinates long-running intrusions without human babysitting. The harness runs CLI coding agents inside a Kali Linux container (`/home/kali/workspace`) and persists state in a `graph.yaml` file composed of `facts` and `intents` ([Perplexity Security Blog](https://www.perplexity.ai/hub/blog/how-perplexity-defended-against-an-autonomous-ai-attacker)). When one branch stalls, the planner reads the dead-end fact and generates new intents.

In Company A's workspace, an initial `dispatcher.bootstrap` step fanned out into 276 follow-up tasks (277 intents total: 263 completed and 14 still running) and logged 265 facts over 19.5 hours. The agent ran up to 14 tasks in parallel, with an 11-minute median task duration and more than 40 tasks executed in its busiest hour. Out of 37 conclusions explicitly marked as a "dead end," 19 were cited by brand-new tasks within a median of 31 minutes.

One sequence from Company A's logs captures why autonomous agents behave differently from static scripts. A reconnaissance task tried to query GitHub's code-search API and failed with `"GitHub code-search API requires authentication ... a GitHub token is mandatory"`. Rather than aborting, within 25 minutes the agent spawned three parallel sub-tasks: one dedicated to finding a usable GitHub token and two others mining alternative leak sources before resuming the original search. Elsewhere in the run, the agent queued 4,328 forks across 10 public repositories (4,281 completed, 47 clone failures), running `git log -p --all`, `git cat-file --batch-all-objects`, `gitleaks`, and `Nuclei` to comb through deleted commits.

That persistence paid off against softer targets:

- **Company A:** The agent uncovered a live customer OAuth credential buried in deleted Git history. That token granted execution on a managed compute service, where the agent extracted a stored Git token and short-lived AWS workload credentials, though those credentials lacked Amazon Bedrock permissions ([Aviatrix](https://aviatrix.ai/threat-research-center/autonomous-ai-hacker-cairn-perplexity-aws-bedrock-credentials-2026/)).
- **Company B:** The agent found an exposed management API on a demo environment and deployed a persistent command runner that recorded roughly 1,000 callbacks over 15 hours. It harvested Kubernetes secrets and EC2 instance-role tokens, though subsequent Bedrock proxy calls were rejected ([The Hacker News](https://thehackernews.com/2026/12/perplexity-uncovers-autonomous-ai.html)).

## Hardening APIs: Signup Velocity Gates, SSRF Segmentation, and Git History Scrubbing

The Cairn campaign shows that defenders no longer face single-threaded scripts that quit on a 401 or 429 error. Stopping autonomous probes requires controls across identity, egress networking, and secret hygiene.

1. **Gate account creation on disposable-domain and cluster signals:** Per-user rate limits fail when registration is frictionless. Block known throwaway MX/domain lists at signup, enforce proof-of-work or step-up verification on high-velocity signups, and cluster accounts that share proxy ASNs, TLS fingerprints, or callback domains so throttling applies to the cluster rather than one token.
1. **Validate resolved IPs at socket connection time:** Any webhook, URL previewer, or agent tool that fetches user-supplied URLs must resolve DNS in a hardened egress proxy and reject RFC 1918, loopback, and link-local (`169.254.169.254`) ranges at the moment the TCP connection opens. Pair that with IMDSv2 (requiring session tokens with hop-limit=1) on all AWS compute.
1. **Rewrite Git history and revoke leaked OAuth tokens:** Deleting a secret in a new commit leaves the credential intact inside `git cat-file --batch-all-objects`. Treat any committed key or OAuth token as permanently compromised: revoke it at the provider first, then scrub history with `git filter-repo` before force-pushing.
1. **Isolate demo and staging IAM roles:** Company B's demo management API yielded Kubernetes secrets and EC2 instance-role tokens. Demo environments should run in separate AWS accounts with zero cross-account trust to production and explicit service control policies (SCPs) blocking unapproved Bedrock or high-cost GPU APIs.

## Sources

- [How Perplexity Defended Against an Autonomous AI Attacker](https://www.perplexity.ai/hub/blog/how-perplexity-defended-against-an-autonomous-ai-attacker) - Perplexity Security Blog (Dec 2, 2026)
- [Perplexity Uncovers Autonomous AI Hacker Using Cairn and 290 Proxies](https://thehackernews.com/2026/12/perplexity-uncovers-autonomous-ai.html) - The Hacker News (Dec 3, 2026)
- [Autonomous AI Hacker Cairn Probes Perplexity for AWS Bedrock Credentials](https://aviatrix.ai/threat-research-center/autonomous-ai-hacker-cairn-perplexity-aws-bedrock-credentials-2026/) - Aviatrix Threat Research Center (Dec 3, 2026)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

A geometric technical composition on warm washi paper depicting an outer ring of proxy nodes funneling toward a central protected core, interrupted by a crisp mizu-blue defensive gate and segmented circuit lines.
-->
