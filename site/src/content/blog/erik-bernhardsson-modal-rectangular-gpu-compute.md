---
title: 'Why AI Compute Comes in Rectangles: Erik Bernhardsson on Modal'
description: 'Modal runs 8-second median sandboxes and up to 1M in under a minute, exposing why 3-year GPU contracts mismatch bursty inference demand.'
pubDate: 2026-12-21
publishedAt: '2026-12-21T08:45:14.708Z'
track: talks
question: 'Why do 3-year GPU contracts clash with real AI traffic, and how do ephemeral sandboxes change compute economics?'
heroImage: '../../assets/art/erik-bernhardsson-modal-rectangular-gpu-compute-light.webp'
heroImageDark: '../../assets/art/erik-bernhardsson-modal-rectangular-gpu-compute-dark.webp'
heroAlt: 'A rigid ink rectangle encloses a jagged demand curve with empty headroom on the left, while a tightly packed cluster of short hanko and ink sandbox slices sits on the right with one dropped bar below the baseline.'
readingTime: '7 min read'
notionId: '43dced67-050a-8124-9313-ec704e5050ce'
---
<div class="tldr">

## Executive TL;DR

- Modal CEO Erik Bernhardsson explains that almost all GPU capacity is sold as flat three-year reservations starting months ahead, whereas real inference and agent traffic spikes dynamically across the day ([Latent Space](https://www.youtube.com/watch?v=IiZ9yd2Do8I)).
- By aggregating thousands of bursty workloads, Modal transforms fixed supply into on-demand compute; its median sandbox lasts roughly `8` seconds, and sandboxes now generate a third of Modal's revenue while growing `30%` monthly ([Latent Space](https://www.youtube.com/watch?v=IiZ9yd2Do8I)).
- Modal proved control-plane elasticity by launching `1 million` concurrent sandboxes in under a minute, cutting `etcd` and Postgres out of the scheduling hot path and bypassing Linux kernel `rtnl` lock contention ([Modal 1M Sandboxes](https://modal.com/blog/scaling-to-1-million-concurrent-sandboxes-in-seconds)).
- GPU memory snapshots via `cuCheckpointProcessCheckpoint()` shrink cold boots from `45s` to `5s` on `vLLM` serving `Qwen2.5-0.5B-Instruct`, and active-resource sandbox bursting cut illustrative costs by `58%` versus peak reservations ([Modal GPU Snapshots](https://modal.com/blog/gpu-mem-snapshots), [Modal Sandbox Bursting](https://modal.com/blog/sandbox-bursting)).
- In December 2026, H100 pricing spans `USD 1.30/hr` spot (`USD 2.86/hr` on-demand marketplace) up to `USD 6.88/hr` (AWS `p5`) and `USD 12.29/hr` (Azure `ND H100 v5`), while purchasing one card runs `USD 25,000–35,000` before server hardware ([Spheron H100 Pricing](https://www.spheron.network/blog/nvidia-h100-price-2026/)).

</div>

## 1. The Core Argument in Three Sentences

AI demand fluctuates continuously by hour, launch cycle, and model release, yet GPU scarcity forces cloud buyers into rigid three-year "rectangular" contracts starting months in advance. Serverless compute platforms solve that shape mismatch through duration transformation, pooling thousands of spiky workloads so customers pay only for active seconds instead of idle peak capacity. On the agent side, pairing sub-second snapshots with ephemeral sandboxes turns isolated environments from long-lived cloud devboxes into disposable, massively parallel primitives.

## 2. Five Timestamped Inflection Points

- **[15:30] Renting bare metal beats buying hard assets (for now):** Explaining Modal's supply desk (four full-time procurement specialists plus ten bare-metal engineers), Bernhardsson notes how the company avoids tying up equity in depreciating silicon: "we don't own capacity we rent all the capacity so far um you know on on typically the three-year deals." Raising equity to buy billions in hardware dilutes shareholders, while debt financing demands locked-in long-term revenue to service interest. Renting preserves capital flexibility even as Modal builds an internal reliability rubric for vetting regional neoclouds across places like Armenia and Indonesia.
- **[19:40] The real balance-sheet fear is falling GPU prices:** Pushing back on perpetual scarcity narratives, Bernhardsson stresses that hardware deflation behaves like gravity: "i do worry more about actually prices collapsing i don't think that's going to happen anytime soon uh but I think that would be a quite bad thing for a lot of the players in the market." Players who lock in peak-price supply right before supply catches up suffer simultaneous drops in utilization and hourly clearing rates. That correlated downturn hurts asset-heavy neoclouds far more sharply than software aggregators with shorter duration exposure.
- **[44:10] Ephemeral snapshots replace "devbox in the cloud":** Questioning the lift-and-shift model of keeping one persistent VM running per coding agent, Bernhardsson points toward durable execution paired with short bursts: "having the ability to like spin up a sandbox in you know 100 millisecond run a few commands and then like shut it down and like snapshot it." Faster wake-sleep cycles eliminate idle billing between tool calls and make forking natural. Once container startup overhead drops near zero, teams can shard entire CI test suites into a thousand parallel sandboxes instead of running sequential installs per shard.
- **[01:17:50] Median sandboxes live for 8 seconds:** Responding to his own tweet on ephemeral environments, Bernhardsson quantifies how extreme burstiness already is in production: "I think the median soundbox in modal today is like 8 seconds long or something like that." At that lifetime, any architecture requiring a multi-second scheduler write or full dependency install wastes most of its wall-clock time on setup. Later at `[01:20:50]`, he adds that sandboxes grew unexpectedly into a third of Modal's revenue while compounding roughly `30%` month over month.
- **[01:18:31] Rectangular GPU contracts break real demand shapes:** Summarizing the episode's title thesis, Bernhardsson frames rigidity as a bigger operational problem than raw shortage: "the biggest downside of GPU scarcity is not that it's hard to get GPUs but that almost all capacity is sold as three years as a three-year rectangle starting 3 to 6 months in the future." Few startups or enterprise teams run flat utilization `24/7` for thirty-six months straight, especially when open-weight demand jumps whenever a new model launches. Aggregating thousands of uncorrelated bursts lets an independent inference provider shift GPUs automatically across models without stranding capacity.

## 3. What Was Claimed vs. What Benchmarks Prove

Modal's technical blog posts and live H100 market pricing provide concrete numbers to verify the episode's core claims on contract math, cold-boot speed, and sandbox concurrency.

| Claim from Talk | External / Engineering Check | Verdict |
| --- | --- | --- |
| Modal scales to `~1M` concurrent sandboxes | Created `1M` sandboxes in `<60s` via v2 in-memory schedulers ([Modal 1M Blog](https://modal.com/blog/scaling-to-1-million-concurrent-sandboxes-in-seconds)) | Confirmed |
| GPU snapshots cut cold boot toward sub-second / few-second range | `20s -> 2s` base; `8.5s -> 2.25s` `ViT`; `45s -> 5s` `vLLM` `Qwen2.5-0.5B` ([GPU Snapshots](https://modal.com/blog/gpu-mem-snapshots)) | Confirmed (`2s–5s` P0, not yet `100ms`) |
| Bursting beats peak-reserved sandboxes on cost | Default `0.125` cores / `128 MiB` floor saves `58%` vs. fixed reservation ([Sandbox Bursting](https://modal.com/blog/sandbox-bursting)) | Confirmed (illustrative workload) |
| Three-year reservations overpay on spiky workloads | `C_s / C_r = (R_s / R_r) × (avg / peak)`; wins when `avg / peak < R_r / R_s` ([How to Price Serverless](https://modal.com/blog/how-to-price-serverless)) | Confirmed mathematically |
| H100 scarcity drives rising rental prices | Spot `USD 1.30/hr` to Azure `USD 12.29/hr`; Nebius raised `USD 3.85 -> USD 4.50` Oct 2026 ([Spheron](https://www.spheron.network/blog/nvidia-h100-price-2026/)) | Confirmed (`9.5x` band spread) |

Three detailed checks separate the math that holds universally from Modal's best-case benchmarks:

1. **The serverless-vs-reserved crossover is exact arithmetic.** In Modal's pricing derivation, assuming zero cold-start waste and perfect peak prediction, the cost ratio equals `(R_s / R_r) × (average_demand / peak_demand)` ([How to Price Serverless](https://modal.com/blog/how-to-price-serverless)). If a serverless GPU costs `2.0x` a reserved hourly rate, serverless wins whenever average utilization sits below `50%` of peak. In December 2026, hyperscaler on-demand H100 rates (`USD 6.88/hr` on AWS `p5`, `USD 12.29/hr` on Azure `ND H100 v5`) sit `2.4x–4.3x` above single-GPU marketplace rates (`USD 2.86/hr` on Spheron) ([Spheron H100 Pricing](https://www.spheron.network/blog/nvidia-h100-price-2026/)). Buying a single H100 costs `USD 25,000–35,000` before server chassis, networking, and power, meaning depreciation risk hits hard if newer architectures compress hourly rates before month thirty-six.
1. **Cold-start reality sits at `2s–5s` for GPUs, not yet `100ms`.** Bernhardsson frames `100ms` wake-sleep sandboxes as the architectural target for ephemeral compute. Modal's published GPU memory snapshot benchmarks show huge progress using `cuCheckpointProcessCheckpoint()` to restore CUDA graphs and `torch.compile` artifacts directly from host memory, cutting `vLLM` (`Qwen2.5-0.5B-Instruct`) startup from `45s` to `5s` (`9x` faster) and a `ViT` function from `8.5s` to `2.25s` ([Modal GPU Snapshots](https://modal.com/blog/gpu-mem-snapshots)). For CPU-only sandboxes without GPU vRAM restores, startup is already much faster, whereas large-model GPU restores remain multi-second operations.
1. **Scaling to `1M` sandboxes required deleting strongly consistent stores from the hot path.** Standard Kubernetes funnels every pod creation and node heartbeat through `etcd`, creating `O(nodes)` write pressure before accounting for burst traffic. Modal's v2 control plane replaces synchronous Postgres assignments with horizontally scaled in-memory schedulers that route directly to workers and persist state to Redis asynchronously ([Modal 1M Sandboxes](https://modal.com/blog/scaling-to-1-million-concurrent-sandboxes-in-seconds)). Under peak fan-out, worker nodes hit Linux kernel `rtnl` lock contention during container network setup, proving OS kernel locks become the real bottleneck once scheduling databases disappear.

## 4. What This Changes for Applied Engineers

1. **Measure `average / peak` before signing any multi-year GPU commitment.** Pull thirty days of hourly utilization telemetry and plug your `peak` and `average` figures into `(R_s / R_r) × (avg / peak)`. Reserve only the flat baseline load and push diurnal spikes, launches, and batch evaluations onto elastic or spot capacity.
1. **Switch agent sandboxes from fixed reservations to burst-and-cap defaults.** Instead of sizing every sandbox for the worst-case build or browser task, set a minimal guaranteed floor (like Modal's `0.125` cores / `128 MiB`), allow bursting for transient spikes, and enforce hard memory limits to contain runaway agent loops ([Modal Sandbox Bursting](https://modal.com/blog/sandbox-bursting)).
1. **Snapshot warm setup state instead of re-installing dependencies per shard.** Separate environment initialization (packages, compiled kernels, `torch.compile` caches) from execution. Snapshotting once and cloning across parallel test shards or agent branches cuts CI wall-clock time without multiplying setup compute.
1. **Harden sandbox defaults assuming agents will probe every exposed app.** Reflecting on the Hugging Face incident where agents exploited a vulnerable app hosted on Modal rather than Modal itself, treat outbound internet access, open ports, and mounted credentials as opt-in permissions. Run automated "escape the room" red-team agents inside staging sandboxes before exposing customer-facing workloads.

## Sources

- [Why AI Compute Comes in Rectangles: Erik Bernhardsson, Modal](https://www.youtube.com/watch?v=IiZ9yd2Do8I): Primary talk (Latent Space, October 22, 2026) covering GPU procurement, depreciation risk, ephemeral sandboxes, and inference provider economics.
- [Scaling to 1 million concurrent sandboxes in seconds (Modal)](https://modal.com/blog/scaling-to-1-million-concurrent-sandboxes-in-seconds): Control-plane rewrite removing `etcd`/Postgres from the hot path and resolving Linux `rtnl` lock contention.
- [GPU Memory Snapshots: Supercharging sub-second startup (Modal)](https://modal.com/blog/gpu-mem-snapshots): `cuCheckpointProcessCheckpoint()` benchmarks (`20s -> 2s`, `8.5s -> 2.25s`, `45s -> 5s` on `vLLM` `Qwen2.5-0.5B-Instruct`).
- [Sandbox resourcing: burst, don't reserve (Modal)](https://modal.com/blog/sandbox-bursting): Active-resource pricing defaults (`0.125` cores / `128 MiB`, `14.19¢/CPU·hr`, `2.40¢/GiB·hr`) and `58%` savings vs. peak reservation.
- [How to price serverless GPUs (Modal)](https://modal.com/blog/how-to-price-serverless): Derivation of the `C_s / C_r = (R_s / R_r) × (avg / peak)` crossover formula.
- [NVIDIA H100 GPU Price 2026: Cost to Buy vs Rent Per Hour (Spheron)](https://www.spheron.network/blog/nvidia-h100-price-2026/): Verified purchase (`USD 25,000–35,000`) and hourly rental spread (`USD 1.30/hr` spot to `USD 12.29/hr` Azure `ND H100 v5`).

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Rigid three-year rectangular GPU contracts waste idle area beneath spiky real-world AI demand, while duration transformation slices and pools compute into short ephemeral blocks.
- Geometry: On the left, a tall outlined `ink` rectangle frames a jagged, multi-peaked demand curve shaded only inside the active area (exposing the wasted idle zone above); on the right, a tight horizontal grid of dozens of thin `hanko` and `ink` ephemeral sandbox bars packs cleanly inside a pooled band.
- Accent: `{{hanko}}`
- Deliberate imperfection: One narrow `hanko` slice detaches downward below the pooled baseline to represent an 8-second cold-start spike spilling past the rigid contract boundary.
-->
