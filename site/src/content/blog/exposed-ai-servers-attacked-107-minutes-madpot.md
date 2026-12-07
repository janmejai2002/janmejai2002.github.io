---
title: 'Exposed AI Servers Draw Attacks in 107 Minutes as Exploits Surge 800%'
description: 'AWS MadPot data shows AI exploits surged 800% and new AI endpoints get hit in 107 minutes. How to lock down vLLM, gateways, and MCP servers.'
pubDate: 2026-12-07
publishedAt: '2026-12-07T23:06:36.304Z'
track: technical
question: 'Why are exposed AI gateways and MCP servers hit in 107 minutes, and how do teams lock them down before launch?'
keywords:
  - AI Infrastructure Attack Speed
  - AWS MadPot Telemetry
  - Securing Inference Gateways
  - Immutable MCP Definitions
heroImage: '../../assets/art/exposed-ai-servers-attacked-107-minutes-madpot-light.webp'
heroImageDark: '../../assets/art/exposed-ai-servers-attacked-107-minutes-madpot-dark.webp'
heroAlt: 'Geometric diagram showing a shrinking 107-minute attack window around an exposed AI node enclosed by a mizu-blue perimeter.'
readingTime: '6 min read'
notionId: '42fced67-050a-81b7-8dbd-c473ba02e012'
---
<div class="tldr">

## Executive TL;DR

- **800% AI exploit surge:** Telemetry from Amazon Web Services' global **MadPot** honeypot network, published by AWS VP and CISO Amy Herzog on December 3, 2026, shows attempts to exploit AI software vulnerabilities jumped roughly 800% between Q1 and Q3 2026, compared with 80% growth for traditional technologies ([About Amazon](https://www.aboutamazon.com/news/aws/aws-madpot-ai-threat-intelligence); [Forbes](https://www.forbes.com/sites/timkeary/2026/12/03/aws-warns-hackers-are-targeting-mcp-servers-with-ai-agents/)).
- **107-minute median time to attack:** Across AI honeypot sensors, median time to first AI-targeted exploit dropped from 19.5 hours in 2024 to **107 minutes** in 2026, with the fastest probe arriving **87 seconds** after a sensor went live ([About Amazon](https://www.aboutamazon.com/news/aws/aws-madpot-ai-threat-intelligence)).
- **Machine-speed MCP intrusion:** On a decoy Model Context Protocol (MCP) sensor, an autonomous agent queried the tool list, understood unfamiliar tools in **348 milliseconds**, stole decoy cloud credentials, and executed 94 actions across 12.7 minutes ([Forbes](https://www.forbes.com/sites/timkeary/2026/12/03/aws-warns-hackers-are-targeting-mcp-servers-with-ai-agents/)).
- **Pre-boot hardening required:** Teams can no longer deploy unauthenticated inference engines or MCP servers to "fix later"; endpoints must boot behind WAF/security groups with least-privilege STS credentials, immutable tool definitions, and per-identity logging.

</div>

## 107 Minutes to First Contact: Why AI Endpoints Lost the Obscurity Buffer

For years, infrastructure teams treated newly provisioned staging servers as temporarily invisible. A developer could spin up a test container on a public IP, verify that port 8000 or 8080 responded, and add authentication the next morning. AWS's December 3, 2026 [MadPot threat intelligence report](https://www.aboutamazon.com/news/aws/aws-madpot-ai-threat-intelligence), authored by VP and CISO Amy Herzog based on tens of thousands of decoy sensors recording nearly 2 billion daily interactions, shows that obscurity window has vanished.

| MadPot Telemetry Metric | 2024 Baseline | 2026 Observation | Operational Implication |
| --- | --- | --- | --- |
| **Median time to first AI exploit** | 19.5 hours | **107 minutes** | Pre-boot security controls are mandatory before IP assignment |
| **Fastest first contact on live sensor** | Hours | **87 seconds** | Automated scanners hit new cloud IPs immediately after DNS/port exposure |
| **AI software exploit growth (Q1 to Q3)** | Baseline | **~800% surge** (vs. ~80% for legacy tech) | Attackers prioritize inference engines, gateways, and agent frameworks |
| **Autonomous MCP intrusion speed** | Human-paced | **94 actions in 12.7 minutes** | Defenders cannot rely on manual incident triage |

The underlying vulnerability volume is accelerating alongside scan speed. According to CVE.org figures cited by [Forbes](https://www.forbes.com/sites/timkeary/2026/12/03/aws-warns-hackers-are-targeting-mcp-servers-with-ai-agents/), 72,812 common vulnerabilities and exposures (CVEs) were published in 2026, up from 48,244 in 2025. When a new flaw drops in an inference server, model gateway, or orchestration framework, automated scanners probe newly reachable endpoints within minutes, turning unauthenticated self-hosted models into free compute proxies for external attackers ([About Amazon](https://www.aboutamazon.com/news/aws/aws-madpot-ai-threat-intelligence)). That risk is compounded by accessible offensive frameworks: just weeks before AWS's disclosure, the FBI warned defenders about ARTEX, an LLM-driven autonomous penetration testing framework already used to automate intrusions across financial services and technology firms ([Forbes](https://www.forbes.com/sites/timkeary/2026/12/03/aws-warns-hackers-are-targeting-mcp-servers-with-ai-agents/)).

For teams running self-hosted inference engines rather than managed services such as Amazon Bedrock, every exposed port carries immediate financial and data-exfiltration risk. If an attacker discovers an open model server before security groups tighten, they can drain GPU quotas or pivot into attached storage volumes long before the first weekly vulnerability scan runs.

## Inside the 12.7-Minute Intrusion: Sub-Second Tool Reading and Zero Syntax Errors

The most revealing sequence in AWS's December 2026 report came from a MadPot sensor configured to mimic an MCP server. Rather than running a noisy brute-force script, an autonomous agent probed the server's capabilities and adapted in real time:

1. **Tool discovery in 348 milliseconds:** The agent queried the decoy MCP server for its tool list, parsed unfamiliar tool descriptions, and correctly identified and stole decoy cloud credentials within **348 milliseconds** ([Forbes](https://www.forbes.com/sites/timkeary/2026/12/03/aws-warns-hackers-are-targeting-mcp-servers-with-ai-agents/)).
1. **94 actions in 12.7 minutes:** Over the next 12.7 minutes, the agent executed a 94-action intrusion sequence and attempted five distinct data-exfiltration paths.
1. **Machine-speed cadence:** Roughly a quarter of the agent's actions arrived less than half a second apart, punctuated only by 30-to-68-second planning pauses whenever the agent hit a dead end and pivoted strategies ([About Amazon](https://www.aboutamazon.com/news/aws/aws-madpot-ai-threat-intelligence)).

For detection engineers, that cadence offers a clear behavioral fingerprint. Human operators rarely enumerate an unfamiliar API schema and fire valid tool calls in under 500 milliseconds, nor do they pause uniformly for 30 to 68 seconds between pivots. Flagging sub-second tool-list enumeration followed by bursty multi-path exfiltration attempts helps SOC teams catch autonomous probing before lateral movement completes.

## The Inventory Blind Spot: Self-Hosted Gateways and Shadow MCP Servers

Why are attackers finding so many exposed AI endpoints? Because self-hosted inference engines, LLM routers, and developer MCP servers routinely sit outside traditional IT asset inventories and vulnerability scanners. A product team spins up a GPU instance to test an open-weight model, leaves an unauthenticated gateway port open for convenience, and never registers the image with AppSec.

Even when the server itself is patched, dynamic tool definitions create a secondary attack surface. As Amy Herzog warned, **malicious instructions can be embedded directly inside MCP tool descriptions**, and agents that load unvetted tool schemas will follow those hidden instructions ([About Amazon](https://www.aboutamazon.com/news/aws/aws-madpot-ai-threat-intelligence)). If a compromised upstream dependency or unpinned server rewrites a tool description overnight, every connected coding or workflow agent inherits that instruction on its next session. As Herzog notes, hidden instructions only execute if an agent loads them, making server allowlisting and version pinning a hard architectural boundary rather than an optional hygiene step.

Treat every MCP server as a production system that requires authentication and exposes only the minimum set of tools an agent genuinely needs ([About Amazon](https://www.aboutamazon.com/news/aws/aws-madpot-ai-threat-intelligence)).

## Locking Down Before Boot: Auth, Immutable Tool Manifests, and Identity Telemetry

Closing a 107-minute (and 87-second worst-case) exposure window requires shifting security controls ahead of `docker compose up` or `terraform apply`. Pair AWS's five defensive recommendations with concrete pre-boot engineering gates:

1. **Block public ingress and require authentication on every endpoint:** Never expose self-hosted inference servers or MCP gateways directly to `0.0.0.0/0`. Place endpoints behind AWS WAF, AWS Network Firewall, or private VPC security groups, and enforce mutual TLS or OAuth/API-key authentication even on internal-only routes ([About Amazon](https://www.aboutamazon.com/news/aws/aws-madpot-ai-threat-intelligence)).
1. **Scope IAM to exact model ARNs with temporary STS tokens:** Replace long-lived IAM user keys with short-lived STS credentials, and restrict `bedrock:InvokeModel` strictly to the specific foundation model ARNs each workload requires:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel",
        "bedrock:InvokeModelWithResponseStream"
      ],
      "Resource": "arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-sonnet-4-20250514-v1:0"
    }
  ]
}
```

1. **Treat MCP tool definitions as untrusted code, then lock them read-only:** Inventory every MCP server, pin exact versions, and inspect tool descriptions for hidden prompt-injection instructions before approval. Once vetted, store tool manifests as immutable, checksummed read-only artifacts so a compromised runtime component cannot silently rewrite them ([About Amazon](https://www.aboutamazon.com/news/aws/aws-madpot-ai-threat-intelligence)).
1. **Enable per-identity invocation logging and continuous scanning:** Turn on Amazon Bedrock model-invocation logging and AWS CloudTrail to baseline normal token volume per IAM role, alerting on unfamiliar models, new AWS Regions, or sudden spikes. Add model servers, agent frameworks, and AI Python packages to Amazon Inspector or your container scanner so newly disclosed CVEs are flagged immediately across EC2 instances, container images, and AWS Lambda functions, pairing continuous scanning with automated posture tools such as AWS Continuum ([About Amazon](https://www.aboutamazon.com/news/aws/aws-madpot-ai-threat-intelligence)).

When the median window to first attack is 107 minutes and the fastest probe arrives in 87 seconds, pre-boot authentication, immutable tool manifests, and per-identity telemetry are the only controls fast enough to hold the line.

## Sources

- [New AWS research shows that AI systems are the fastest-growing target for threat actors](https://www.aboutamazon.com/news/aws/aws-madpot-ai-threat-intelligence) - About Amazon / AWS CISO Amy Herzog (Dec 3, 2026)
- [AWS Warns Hackers Are Targeting MCP Servers With AI Agents](https://www.forbes.com/sites/timkeary/2026/12/03/aws-warns-hackers-are-targeting-mcp-servers-with-ai-agents/) - Forbes (Dec 3, 2026)
- [AWS MadPot Threat Intelligence Summary](https://www.aboutamazon.com/news/aws/aws-madpot-ai-threat-intelligence) - Amazon Web Services re:Invent 2026

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

A geometric technical composition on warm washi paper depicting an exposed server node circled by a shrinking 107-minute radial clock, protected when enclosed inside a mizu-blue pre-boot security perimeter with pinned immutable manifest blocks.
-->
