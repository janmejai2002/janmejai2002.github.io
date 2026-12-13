---
slug: vercel-ai-gateway-fluid-compute-zdr-autopsy
url: https://janmejai.in/blog/vercel-ai-gateway-fluid-compute-zdr-autopsy/
title: Vercel AI Autopsy: <8% CPU Compute, 71% Open Weight, and ZDR Leaks
pillar: economics
created: "2026-12-12"
status: sent
lint: []
typefully: {"x":12648044,"threads":12648044,"substack":12648045}
---

## linkedin

Vercel's AI Gateway pays CPU rates for less than 8% of the time it runs.

The other 92% is waiting. A gateway checks a quota in milliseconds, then sits for seconds while a model provider streams tokens back. In its first month of general availability, Vercel logged 14,800 hours of that waiting. On normal serverless billing, you pay full price for all of it.

So they billed the wait at a memory-only rate and charge customers zero markup on tokens. The gateway is cheap to run because of what it does not do.

Two numbers from their October production index surprised me more:

Open-weight models went from 11% of gateway tokens in April to 71.5% in September, on just 23% of spend. Average token price fell 47% while total spend grew 13x. Teams are not spending less on AI. They are buying far more of it, more cheaply.

Roughly half of paid teams above 10 million tokens changed their most-used model in a single month. Lock-in to one lab is now the risky choice, not the safe one.

The part a risk committee should read: during failover, a rate limit can quietly push a "zero data retention" prompt to a provider without that promise. Vercel's answer was independent audits and live canary checks, not a contract clause.

If your AI bill is growing, ask what share of it is waiting.

Full teardown with sources: https://janmejai.in/blog/vercel-ai-gateway-fluid-compute-zdr-autopsy/

## x

Vercel's AI Gateway pays CPU rates for under 8% of its runtime. The other 92% is waiting on model providers, billed at a memory-only rate. Cheap to run because of what it doesn't do.

+++

Open-weight models: 11% of Vercel gateway tokens in April, 71.5% in September. Share of spend: 23%.

Average token price fell 47%. Total spend grew 13x. Nobody is spending less on AI. They are buying much more of it.

+++

About half of paid teams above 10M tokens switched their most-used model in one month (October). Single-lab lock-in is now the risky default.

+++

The governance catch: in a failover, a rate limit can route a "zero data retention" prompt to a provider that never promised ZDR. Vercel moved to independent audits plus live canary probes.

+++

Full teardown, every number sourced: https://janmejai.in/blog/vercel-ai-gateway-fluid-compute-zdr-autopsy/

## threads

An AI gateway spends most of its life waiting. Vercel's pays CPU rates for under 8% of its runtime, and bills the waiting at a cheaper memory-only rate.

Meanwhile open-weight models jumped from 11% to 71.5% of its tokens in five months. Token prices fell 47%, total spend rose 13x.

+++

What I'd want to know as a buyer: when your provider fails over, does your "zero data retention" promise travel with the prompt? Teardown: https://janmejai.in/blog/vercel-ai-gateway-fluid-compute-zdr-autopsy/

## bluesky

A failover can break a privacy promise. Vercel found rate-limit retries could push zero-data-retention prompts to non-ZDR hosts, and moved to audited ZDR with live canary probes. Teardown: https://janmejai.in/blog/vercel-ai-gateway-fluid-compute-zdr-autopsy/

+++

Also in the data: open-weight models went from 11% to 71.5% of Vercel gateway tokens (Apr to Sep 2026) on 23% of spend.

## substack

The most interesting number in Vercel's AI Gateway data is not about models. It is that the gateway pays CPU rates for under 8% of its runtime, because the rest is spent waiting on providers. Open-weight models also went from 11% to 71.5% of its tokens in five months while average token price fell 47%. Cheaper tokens did not shrink the bill; spend grew 13x. https://janmejai.in/blog/vercel-ai-gateway-fluid-compute-zdr-autopsy/
