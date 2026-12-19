---
title: "Product architecture and economics: latency budgets, caching, and routing"
unitNumber: "Ch 19"
part: "Part 5 · Product Management"
track: "Product Management"
accent: "plum"
deck: "The technical trade-offs behind responsive AI products: dissecting TTFT and TPS, prompt caching economics, cascade routing topologies, and the strategic build-versus-buy frontier."
hook: "An Indian fintech unicorn launches an AI conversational search engine for mutual funds. The model achieves 96% retrieval accuracy, but median response latency is 8.4 seconds and every turn costs ₹12 in commercial API fees. User retention plummets by 68% in six weeks as customers abandon the search bar for legacy filters, while cloud bills threaten product gross margins. As lead PM, how do you re-architect latency and compute unit economics without sacrificing answer intelligence?"
readingTime: "17 min read"
order: 20
indexWave: 4
---
A user types an inquiry into a modern financial search bar: *"Compare capital gains tax liability on equity versus debt mutual funds held for two years under the latest Indian Finance Act."* The interface locks. The submit button freezes. For 4.2 seconds, the screen presents a blank canvas before a generic loading spinner appears. At 7.8 seconds, a dense 400-word paragraph abruptly pops into the viewport. Although the tax calculation is mathematically sound, the customer experiences the interface as broken, sluggish, and unresponsive. Human interaction with software is bounded by biological constants. In their foundational cognitive architecture research, Stuart Card, Thomas Moran, and Allen Newell established that human perception operates on rigid neurological thresholds: 100 milliseconds feels instantaneous, 1,000 milliseconds preserves the unbroken train of thought, and 10 seconds marks the absolute boundary of user attention (Card Moran Newell Psychology HCI). When software violates those biological limits, cognitive engagement collapses. <mark class="inf-mark">In generative product engineering, latency is not a technical afterthought—it is the primary determinant of cognitive engagement, user trust, and commercial retention.</mark>

## Deconstructing the latency equation

In traditional web development, latency optimization focuses on database indexing, CDN caching, and minimizing network round-trips. When a query lands on an API gateway, backend servers execute deterministic logic in twenty milliseconds.

Large language models introduce an entirely different physical bottleneck. A transformer does not compute responses in a single clock cycle; it processes requests in two distinct computational phases: prompt prefill and autoregressive token generation.

| Latency Phase | Duration (ms) | Cumulative Timeline | Primary Driver / Optimization Seam |
|---|---:|---:|---|
| Network Transit | 100 ms | 0 – 100 ms | Client-to-cloud roundtrip transit |
| Database Retrieval | 150 ms | 100 – 250 ms | Vector search / RAG chunk lookup |
| TTFT Prefill (Cached) | 250 ms | 250 – 500 ms | KV cache lookup & attention prefill |
| Streaming Generation | 500 ms | 500 – 1,000 ms | 30 output tokens @ 60 TPS decode speed |
| **Total Response** | **1,000 ms** | **1.0 s SLA** | **Cognitive flow perception threshold** |

The total end-to-end response time is the additive sum of four distinct components:


<p class="inf-eq"><code>Latency_total = T_network + T_queue + TTFT + \frac{N_output}TPS</code></p>


Here:
- $T_{\text{network}}$ represents round-trip client-to-server TLS handshake and transmission latency.
- $T_{\text{queue}}$ represents the time a request waits in GPU scheduler queues before compute resources allocate.
- $TTFT$ (Time-to-First-Token) is the duration required to load the model weights, process prompt input tokens through the transformer attention layers, and emit the very first output token.
- $N_{\text{output}}$ is the number of tokens generated in the completion.
- $TPS$ (Tokens-Per-Second) represents the throughput rate of autoregressive token generation, bounded by GPU memory bandwidth and parameter size.

Understanding this equation reveals a fundamental user experience principle: streaming output tokens decouples the user's perception of speed from the total duration of generation. The average human silent reading speed is approximately 250 to 300 words per minute, equivalent to five words per second or roughly seven to eight tokens per second. If an inference engine streams tokens at $\ge 40\text{ TPS}$, generation outpaces the customer's reading speed. Consequently, the user's perceived latency is dictated entirely by Time-to-First-Token.


<aside class="inf-box inf-box--principle">

<p class="inf-box__label">Principle · The latency budget hierarchy</p>

1. Human cognitive perception is bounded by biological constants: 100 milliseconds is perceived as immediate direct manipulation, 1,000 milliseconds maintains fluid thought continuity, and 10 seconds represents the maximum tolerance for task completion (Card Moran Newell Psychology HCI).
2. Generative language models do not compute completions in a single instantaneous step; they process inputs through a prompt prefill phase followed by sequential autoregressive token generation.
3. Total end-to-end response time is the additive sum of network transit, server queue latency, Time-to-First-Token ($TTFT$), and token generation duration ($N_{\text{output}} / TPS$).
4. Streaming output tokens directly to the client interface decouples generation duration from perceived responsiveness; human latency perception anchors entirely to Time-to-First-Token.
5. In product architecture, every functional subsystem—vector search, semantic re-ranking, chain-of-thought tokens, guardrail verification—must purchase its millisecond allocation from a hard latency ceiling.

</aside>


<aside class="inf-box inf-box--concept">

<p class="inf-box__label">Concept · Time-to-first-token and throughput</p>

**Plain words.** Time-to-first-token is the awkward pause before the model starts speaking; tokens-per-second is how fast the words flow once it begins.

**Analogy.** Ordering at a fast-food drive-through. Time-to-first-token is the duration you wait at the window before the attendant hands you the first hot cup of chai; throughput is how quickly they place the remaining samosas on the tray. If the chai arrives instantly, you never mind waiting for the food.

**Misconception.** "Users care about the total time until the entire 500-word response finishes generating." In conversational interfaces, users begin reading the moment the first sentence streams; optimizing Time-to-First-Token creates the sensory illusion of instant software.

</aside>

## The physics and economics of context caching

In multi-turn chat applications and complex enterprise workflows, prompts grow rapidly. A customer support conversation incorporating account history, product manuals, and retrieved policy guidelines easily scales past 50,000 prompt tokens.

In a standard transformer forward pass, computing attention across $N$ prompt tokens requires $O(N^2)$ computational complexity. Every single API request recalculates the Key-Value (KV) attention matrices from scratch across the entire context prefix, even when 95% of that text remains unchanged across turns. This redundant attention calculation introduces massive prefill delays and burns server compute.

[Context caching](/inference/glossary/#term-context-caching) resolves this inefficiency by preserving the precomputed KV activation tensors in GPU High-Bandwidth Memory (HBM) (Anthropic Context Caching) (Google Gemini Long Context). When a subsequent request arrives sharing an identical prefix, the inference engine skips the attention calculation for the cached prefix and computes attention only for the newly appended delta tokens.

```
Uncached Inference:
[ System Prompt + 100k Doc ] ──► Full Prefill Compute (O(N²)) ──► Emit First Token (3,200ms)
                                       Cost: $3.00 / M tokens

Cached Inference:
[ KV Cache in GPU HBM ] ───────► Instant State Restore (O(1))  ──► Emit First Token (450ms)
[ New User Query (50 tokens) ] ─► Delta Compute Only            Cost: $0.30 / M tokens (90% off)
```

Cloud model providers structure prompt caching economics around three distinct pricing tiers:
- $C_{\text{write}}$: The cache write creation rate (typically charged at a 25% premium over standard input pricing, e.g., $1.25\times$).
- $C_{\text{read}}$: The cache read rate for subsequent requests hitting the cached prefix (typically discounted by 80% to 90%, e.g., $0.10\times\text{--}0.20\times$).
- $C_{\text{uncached}}$: The standard base input token rate ($1.00\times$).

To determine whether caching a specific document or system prompt delivers net financial savings, product managers calculate the break-even query velocity ($Q^*$). We equate the cumulative cost of serving $Q$ queries using context caching against serving them uncached:


<p class="inf-eq"><code>C_write + (Q - 1) · C_read = Q · C_uncached</code></p>


Solving for $Q^*$:


<p class="inf-eq"><code>C_write - C_read = Q · (C_uncached - C_read)</code></p>



<p class="inf-eq"><code>Q^* = \frac{C_write - C_read}{C_uncached - C_read}</code></p>


Consider standard commercial pricing for frontier models: $C_{\text{write}} = \$3.75/\text{M}$, $C_{\text{uncached}} = \$3.00/\text{M}$, and $C_{\text{read}} = \$0.30/\text{M}$. Substituting these figures:


<p class="inf-eq"><code>Q^* = (3.75 - 0.30) / (3.00 - 0.30) = (3.45) / (2.70) ≈ 1.28</code></p>


Because queries arrive as discrete integers, the system breaks even and becomes net profitable on the second query ($\lceil 1.28 \rceil = 2$) within the memory Time-to-Live (TTL) window! Beyond query one (the cache write), every subsequent cache hit delivers an 85% reduction in Time-to-First-Token and a 90% reduction in marginal input token expenditure.


<aside class="inf-box inf-box--concept">

<p class="inf-box__label">Concept · Context caching break-even</p>

**Plain words.** The exact number of queries a user or system must run against a cached document within its memory lifespan to recoup the initial setup fee.

**Analogy.** Buying a wholesale warehouse membership. Paying the ₹1,000 upfront entry fee makes no financial sense if you buy a single loaf of bread, but pays for itself the moment you purchase your second bulk grocery order.

**Misconception.** "Context caching stores text answers like a web browser cache." Context caching does not store output text; it stores compiled neural attention weights (the Key-Value tensor) in GPU memory. The model then reasons across massive document prefixes with near-zero prefill compute.

</aside>

## Multi-tier cascade model routing

A frequent architectural anti-pattern is routing 100% of incoming application traffic to a commercial frontier reasoning model. While frontier engines demonstrate superior reasoning, utilizing them for routine conversational tasks burns capital and inflicts multi-second latency on straightforward queries.

Mature product architectures deploy a three-tier cascade [model-routing](/inference/glossary/#term-model-routing) topology:

```
                  ┌───────────────────────────────┐
                  │    Incoming User Query        │
                  └──────────────┬────────────────┘
                                 │
                   [ Deterministic Rule / Cache ]
                                 │
            ┌────────────────────┴────────────────────┐
            ▼ Match (42%)                             ▼ Miss (58%)
┌───────────────────────────────┐         ┌───────────────────────────────┐
│ Tier 1: Semantic Cache & API  │         │ Tier 2: Fine-Tuned 8B SLM     │
│ 45ms · ₹0.002 per call        │         │ 240ms · ₹0.040 per call       │
└───────────────────────────────┘         └──────────────┬────────────────┘
                                                         │
                                            Confidence Score θ ≥ 0.88?
                                                         │
                                    ┌────────────────────┴────────────────────┐
                                    ▼ Yes (43%)                               ▼ No (15%)
                        ┌───────────────────────┐                 ┌───────────────────────────────┐
                        │ Return SLM Response   │                 │ Tier 3: Frontier Model (KV)   │
                        │ Fast, low compute cost│                 │ 1,850ms · ₹0.850 per call     │
                        └───────────────────────┘                 └───────────────────────────────┘
```

1. **Tier 1 (Deterministic Semantic Cache & Rules):** High-frequency factual questions ("Where is my shipment?", "What are branch banking hours?") are checked against semantic embeddings in an in-memory vector cache or handled by deterministic business logic. Latency: $p95 \le 45\text{ms}$. Unit cost: ₹0.002. Volume coverage: 40–45%.
2. **Tier 2 (Fine-Tuned Small Language Model, 8B):** An open-source 8-billion parameter model fine-tuned on historical enterprise interactions processes domain requests. The model outputs a calibrated confidence score $\theta$. Queries clearing $\theta \ge 0.88$ complete immediately. Latency: $p95 \le 240\text{ms}$. Unit cost: ₹0.040. Volume coverage: 40–45%.
3. **Tier 3 (Frontier Reasoning Engine with Context Caching):** Ambiguous inquiries, multi-intent escalations, and complex policy interpretations where $\theta < 0.88$ escalate to a frontier model. Latency: $p95 \approx 1{,}850\text{ms}$. Unit cost: ₹0.850. Volume coverage: 10–15%.


<aside class="inf-box inf-box--concept">

<p class="inf-box__label">Concept · Cascade model routing</p>

**Plain words.** An architectural traffic controller that directs incoming user queries to the smallest, fastest model capable of resolving them, escalating to expensive frontier models only when task complexity warrants it.

**Analogy.** A hospital emergency room triage desk. A triage nurse inspects incoming patients, immediately discharging minor scrapes with a bandage, routing routine flu symptoms to a resident physician, and summoning the chief trauma surgeon only for critical emergency surgeries.

**Misconception.** "Using a small model reduces product quality." A fine-tuned 8-billion parameter model trained on ten thousand domain-specific customer service logs often outperforms a generalist frontier model on task adherence, while responding in one-tenth the time at one-twentieth the cost.

</aside>

<figure class="diagram">
<svg viewBox="0 0 640 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Left: End-to-end latency budget breakdown against Card-Moran-Newell human cognitive perception thresholds. Right: Three-tier cascade model routing topology slashing costs by 82.9%.">
  <text class="t-display" x="20" y="26" font-size="15">The End-to-End Latency Budget</text>
  <text class="t-display" x="350" y="26" font-size="15">Three-Tier Cascade Model Routing</text>

  <!-- Left: Latency Budget Breakdown -->
  <!-- Hop 1: Network Transit -->
  <rect class="paper acc-s" x="20" y="42" width="300" height="42" rx="4" stroke-width="1.5"/>
  <text x="32" y="60" font-size="10.5" font-weight="bold">1. Network Transit &amp; Handshake</text>
  <text x="32" y="74" font-size="9">Client TLS, DNS, edge ingress routing (100ms)</text>

  <!-- Hop 2: Semantic Retrieval -->
  <rect class="paper acc-s" x="20" y="90" width="300" height="42" rx="4" stroke-width="1.5"/>
  <text x="32" y="108" font-size="10.5" font-weight="bold">2. Retrieval &amp; Semantic Context</text>
  <text x="32" y="122" font-size="9">Vector search, hybrid BM25, re-ranking (150ms)</text>

  <!-- Hop 3: TTFT Prefill -->
  <rect class="paper acc-s" x="20" y="138" width="300" height="42" rx="4" stroke-width="1.5"/>
  <text x="32" y="156" font-size="10.5" font-weight="bold">3. Time-to-First-Token (TTFT)</text>
  <text x="32" y="170" font-size="9">Prompt attention prefill compute (250ms with Cache)</text>

  <!-- Hop 4: Streaming Generation -->
  <rect class="wash acc-s" x="20" y="186" width="300" height="42" rx="4" stroke-width="2"/>
  <text class="t-display" x="32" y="204" font-size="11">4. Streaming Token Generation</text>
  <text x="32" y="218" font-size="8.5">30 tokens @ 60 TPS (Perceived wait = 0ms streaming)</text>

  <!-- Perception Boundaries -->
  <line class="rule-s" x1="20" x2="320" y1="242" y2="242" stroke-width="1"/>
  <text x="20" y="258" font-size="9.5" font-weight="bold">Card-Moran-Newell Cognitive Thresholds:</text>
  <text x="20" y="274" font-size="8.5">• 100ms: Instantaneous action (direct manipulation)</text>
  <text x="20" y="288" font-size="8.5">• 1,000ms: Unbroken thought flow (Interactive target)</text>
  <text x="20" y="302" font-size="8.5">• 10,000ms: Total task abandonment limit</text>

  <!-- Divider -->
  <line class="rule-s" x1="335" x2="335" y1="20" y2="315" stroke-width="1"/>

  <!-- Right: Cascade Model Routing Topology -->
  <!-- Tier 1: Semantic Cache & Rules -->
  <rect class="paper acc-s" x="350" y="42" width="270" height="48" rx="4" stroke-width="1.5"/>
  <text x="362" y="60" font-size="10.5" font-weight="bold">Tier 1: Semantic Cache &amp; Rules</text>
  <text x="362" y="73" font-size="8.5">42% vol · &#8377;0.002/call · p95 = 45ms</text>
  <text x="362" y="84" font-size="8" fill="var(--ink-soft)">Deterministic lookups, status checks, FAQs</text>

  <!-- Arrow to Tier 2 -->
  <path d="M 485 90 L 485 96 M 480 93 L 485 98 L 490 93" stroke="currentColor" fill="none" stroke-width="1.2"/>

  <!-- Tier 2: Fine-Tuned 8B SLM -->
  <rect class="paper acc-s" x="350" y="98" width="270" height="48" rx="4" stroke-width="1.5"/>
  <text x="362" y="116" font-size="10.5" font-weight="bold">Tier 2: Fine-Tuned 8B SLM</text>
  <text x="362" y="129" font-size="8.5">43% vol · &#8377;0.040/call · p95 = 240ms</text>
  <text x="362" y="140" font-size="8" fill="var(--ink-soft)">Confidence threshold score &#952; &ge; 0.88</text>

  <!-- Arrow to Tier 3 -->
  <path d="M 485 146 L 485 152 M 480 149 L 485 154 L 490 149" stroke="currentColor" fill="none" stroke-width="1.2"/>

  <!-- Tier 3: Frontier Reasoning Model -->
  <rect class="paper acc-s" x="350" y="154" width="270" height="48" rx="4" stroke-width="1.5"/>
  <text x="362" y="172" font-size="10.5" font-weight="bold">Tier 3: Frontier Reasoning Engine</text>
  <text x="362" y="185" font-size="8.5">15% vol · &#8377;0.850/call · p95 = 1,850ms</text>
  <text x="362" y="196" font-size="8" fill="var(--ink-soft)">Complex reasoning, multi-step edge cases</text>

  <!-- Aggregate Payoff Block -->
  <rect class="wash acc-s" x="350" y="210" width="270" height="66" rx="4" stroke-width="2"/>
  <text class="t-display" x="362" y="228" font-size="10.5">Cascade Economic &amp; Latency Impact</text>
  <text x="362" y="243" font-size="8.5">Spend: &#8377;8.50 Cr &rarr; &#8377;1.46 Cr (82.9% savings)</text>
  <text x="362" y="256" font-size="8.5" font-weight="bold">Latency: 2,100ms &rarr; 399.6ms (5.25&times; speedup)</text>
  <text x="362" y="268" font-size="8" fill="var(--ink-soft)">Context caching break-even Q* &asymp; 2 queries/TTL</text>

  <text x="350" y="296" font-size="9">Route simple queries away from frontier models.</text>
  <text x="350" y="311" font-size="9">Match model power directly to task complexity.</text>
</svg>
<figcaption>Latency budgets, prompt caching economics, and cascade routing topologies. Left: End-to-end latency budget breakdown against human perception thresholds. Right: KV context caching break-even curve and three-tier cascade routing architecture. · Sources: Card, Moran & Newell (1983); Anthropic (2024); Google DeepMind (2024)</figcaption>
</figure>



<aside class="inf-box inf-box--stat">

<p class="inf-box__stat">85% & 90%</p>

Prompt caching cuts Time-to-First-Token by up to 85% and reduces input token costs by up to 90% across repetitive prompt prefixes.
<span class="src">Sources: (Anthropic Context Caching); (Google Gemini Long Context)</span>

</aside>

<mark class="inf-mark">The objective of model routing is not to find the smartest model, but to ensure that simple questions never pay the latency and cost tax of frontier reasoning engines.</mark>


<aside class="inf-box inf-box--myth">

<p class="inf-box__label">Myth</p>

**Myth.** Always route production queries to the newest frontier reasoning model to maximize user satisfaction.

**Reality.** Frontier reasoning models inflate latency by 8x to 15x and cost by 20x. For 70% of routine enterprise workflows, users perceive multi-second delays as product failure; routing simple queries through specialized small models lifts user satisfaction while slashing token burn.

</aside>

## The build versus buy frontier: TCO modeling

As query volumes expand, finance leaders inevitably propose self-hosting open-source foundation models on dedicated cloud GPU clusters to eliminate per-token commercial API billing. Evaluating this transition requires modeling Total Cost of Ownership (TCO).

A dedicated self-hosted inference cluster incurs substantial fixed monthly overhead:
- **Compute Leases:** An 8x Nvidia H100 SXM5 GPU node currently leases for approximately $24,000 per month (₹20 lakh/month).
- **Redundancy & Standby:** High availability mandates at least one redundant standby node to survive hardware degradation ($2 \times \$24{,}000 = \$48{,}000/\text{month}$).
- **Headcount Overhead:** Maintaining self-hosted inference infrastructure requires dedicated MLOps engineers, site reliability engineers, and model evaluation specialists ($\approx \text{₹}15\text{ lakh/month}$).

In contrast, commercial model APIs convert infrastructure into purely variable operational expenses:


<p class="inf-eq"><code>Spend_API = ∑ (Input Tokens × P_in) + ∑ (Output Tokens × P_out)</code></p>


To calculate the crossover threshold ($V^*$), divide fixed monthly overhead by the unit cost delta between commercial APIs and self-hosted marginal compute:


<p class="inf-eq"><code>V^* = \fracFixed Monthly Compute & Headcount Overhead{C_commercial API - C_self-hosted compute}</code></p>


For modern frontier-grade intelligence, the crossover volume typically sits above 50 million tokens daily. Operating below that threshold on dedicated GPU hardware produces low server utilization, inflated idle costs, and leaves the organization vulnerable to rapid model obsolescence.

<mark class="inf-mark">A product manager who does not manage a latency budget is merely an observer of customer churn.</mark>


<aside class="inf-box inf-box--case">

<p class="inf-box__label">Case · Illustrative · FinTech Super-App Reclaiming the ₹8 Crore Token Bill</p>

#### The situation
A leading Indian payments super-app serves 10,000,000 customer service interactions monthly across payment status verifications, soundbox merchant hardware issues, credit card dispute filing, and KYC compliance. To ensure maximum accuracy, product engineering routed 100% of customer interactions to a commercial frontier reasoning API.

The architecture achieved 95.8% accuracy, but median response latency climbed to 2.1 seconds ($p95 = 5.4\text{ seconds}$). The cloud token bill exploded to ₹8.50 crore monthly (₹8.50 per customer conversation), which crushed customer service unit gross margins from 64% to 22%. The CFO issued an ultimatum: reduce monthly compute burn below ₹2.00 crore within 60 days or shut the AI assistant down.

#### The decision
The Lead PM rejects proposals to degrade answer quality by arbitrarily capping output token lengths. Instead, the team implements a 3-tier cascade model routing topology:
1. **Tier 1 (Deterministic Cache & Rules):** Analysis reveals that 42% of inquiries are repetitive factual questions ("What is my soundbox battery percentage?", "Verify transaction ID #90812"). These are mapped to semantic embeddings in an in-memory cache and resolved via microservice API webhooks. Cost: ₹0.002 per call. Latency: $p95 = 45\text{ms}$. Volume: 4.2M queries.
2. **Tier 2 (Fine-Tuned 8B SLM):** An open-source 8-billion parameter model is fine-tuned on 40,000 historical enterprise support conversations and deployed on an internal vLLM cluster. The model outputs a softmax confidence score; queries clearing $\theta \ge 0.88$ are completed directly. Cost: ₹0.040 per call. Latency: $p95 = 240\text{ms}$. Volume: 4.3M queries.
3. **Tier 3 (Frontier Reasoning Model):** Ambiguous disputes, suspected fraud claims, and complex multi-turn legal edge cases ($\theta < 0.88$) are routed to the frontier model with full KV context caching over banking regulations. Cost: ₹0.850 per call. Latency: $p95 = 1{,}850\text{ms}$. Volume: 1.5M queries.

#### Your move
Calculate the aggregate financial and latency transformation:
- **Baseline Spend:** $10{,}000{,}000 \times \text{₹}8.50 = \mathbf{\text{₹}8.500\text{ crore/month}}$.
- **Cascade Spend:**
  
<p class="inf-eq"><code>Spend = (4.2M × ₹0.002) + (4.3M × ₹0.040) + (1.5M × ₹0.850)</code></p>

  
<p class="inf-eq"><code>Spend = ₹0.0084 Cr + ₹0.1720 Cr + ₹1.2750 Cr = ₹1.4554 crore/month</code></p>

- **Monthly Savings:** $\text{₹}8.500\text{ Cr} - \text{₹}1.4554\text{ Cr} = \mathbf{\text{₹}7.0446\text{ crore/month}}\quad (\mathbf{82.9\%\text{ reduction}})$.
- **Weighted Latency:**
  
<p class="inf-eq"><code>Latency_avg = (0.42 × 45) + (0.43 × 240) + (0.15 × 1,850) = 18.9 + 103.2 + 277.5 = 399.6ms</code></p>

Average customer response time dropped from 2,100ms to under 400ms while beating the CFO's target by ₹54 lakh monthly.

</aside>

<mark class="inf-mark">A well-designed model cascade delivers the intelligence of a frontier model at the cost and latency profile of a small language model.</mark>


<aside class="inf-box inf-box--lens">

<p class="inf-box__label">Lens · product</p>

Product managers own the end-to-end service level agreement. Do not ask engineering "how fast can the model generate"; define the perceptual latency budget required for user retention and force the team to allocate milliseconds across retrieval, prefill, and streaming.

</aside>


<aside class="inf-box inf-box--lens">

<p class="inf-box__label">Lens · finance</p>

AI unit economics cannot be evaluated as an aggregate infrastructure bill. Model costs must be tracked as marginal cost per completed user workflow. When query volume scales faster than software revenue, un-routed frontier APIs turn gross margins negative.

</aside>


<aside class="inf-box inf-box--lens">

<p class="inf-box__label">Lens · strategy</p>

The build-versus-buy decision is a dynamic staircase, not a one-time binary choice. Launch with commercial proprietary APIs to discover product-market fit rapidly; once query distributions stabilize and traffic crosses 50 million tokens daily, migrate high-volume tiers to self-hosted open checkpoints to capture gross margin leverage.

</aside>

## Defending latency budgets in the interview room


<aside class="inf-box inf-box--interview">

<p class="inf-box__label">Interview · Sizing and defending an AI latency budget</p>

**Q.** You are leading product for a generative conversational search feature at an e-commerce platform. Retrieval accuracy is high, but $p95$ response time is 4.8 seconds and conversion drops by 35% on slow connections. The VP asks how you will get latency under 800 milliseconds without losing semantic search intelligence. What is your roadmap?

> "To achieve sub-800ms latency, we must deconstruct the monolithic LLM call into a modular latency budget, stream initial tokens to satisfy human perception, and deploy a tiered routing cascade."

**What they are testing.** Whether you can deconstruct latency physics ($TTFT$ vs $TPS$), understand human cognitive perception thresholds, apply context caching economics, and architect cascade routing under tight business SLAs.

**A strong structure.**
1. **Perceptual SLA Formulation:** Anchor the 800ms target to Card-Moran-Newell cognitive thresholds (sub-1,000ms preserves thought continuity). Establish that streaming tokens at $\ge 40\text{ TPS}$ eliminates perceived generation delay once Time-to-First-Token is cleared.
2. **Modular Latency Budget Breakdown:**
   - Client-to-server network transit: 100ms.
   - Vector database retrieval and embedding: 150ms.
   - Server queuing and intent classification: 50ms.
   - LLM Time-to-First-Token ($TTFT$): 400ms.
   - Initial token rendering buffer: 100ms.
   - Total [latency-budget](/inference/glossary/#term-latency-budget): $100 + 150 + 50 + 400 + 100 = \mathbf{800\text{ms}}$.
3. **KV Context Caching for Product Catalogs:** Cache the static product catalog taxonomy and system prompt prefixes. Caching cuts prefill computation by 85% and drops $TTFT$ from 2,800ms to 420ms.
4. **Cascade Routing Policy:** Route simple keyword and brand navigation queries (60% volume) to elastic deterministic search and small 3B models ($< 150\text{ms}$). Reserve multi-attribute semantic reasoning queries for cached frontier models; average user latency settles at 350ms.

</aside>

<mark class="inf-mark">Streaming tokens does not make neural compute faster; streaming tokens exploits human cognitive reading limits to make software feel instantaneous.</mark>

## Hands-on experiment: Cascade routing economics


<aside class="inf-box inf-box--try">

<p class="inf-box__label">Try · Sizing a multi-tier model cascade</p>

Use any spreadsheet or consumer LLM chat interface to simulate a three-tier model cascade for an enterprise application receiving 1,000,000 queries per month.

Input Parameters:
- Tier 1 (Semantic Cache): Unit Cost = $0.0001, Latency = 50ms, Coverage = 40%
- Tier 2 (8B Parameter Model): Unit Cost = $0.0020, Latency = 250ms, Coverage = 45%
- Tier 3 (Frontier Reasoning Model): Unit Cost = $0.0300, Latency = 2,200ms, Coverage = 15%

Calculations to perform:
1. Calculate the total monthly expenditure of routing 100% of queries to Tier 3 ($1{,}000{,}000 \times \$0.0300 = \$30{,}000$).
2. Calculate the weighted monthly expenditure of the three-tier cascade:
   
<p class="inf-eq"><code>Cost = (400,000 × $0.0001) + (450,000 × $0.0020) + (150,000 × $0.0300) = $40 + $900 + $4,500 = \mathbf{$5,440}</code></p>

3. Verify that the cascade slashes monthly compute expenditure by **81.9%** ($30,000 → $5,440) while reducing weighted average response time from 2,200ms to **462.5ms**.

</aside>

## Recommended reading & media

Read: *anthropic context caching*



Read: *card moran newell psychology hci*

<mark class="inf-mark">Context caching shifts the economic frontier of artificial intelligence from brute-force recomputation to memory-resident intelligence.</mark>


<aside class="inf-box inf-box--check">

<p class="inf-box__label">Check · Check yourself</p>

1. What are the three Card-Moran-Newell human cognitive perception thresholds, and how do they govern AI latency budgets? <span class="lvl">recall</span>
2. An enterprise document assistant uses a commercial model where uncached input costs $3.00 per million tokens, cache writes cost $3.75 per million, and cache reads cost $0.30 per million. Calculate the break-even query velocity ($Q^*$). <span class="lvl">apply</span>
3. Explain why streaming tokens to a user's browser masks generation latency ($TPS$) but provides zero relief for Time-to-First-Token ($TTFT$). <span class="lvl">explain</span>
4. A product manager observes that an e-commerce conversational search bot suffers from high $TTFT$ during evening peak traffic. How would you redesign the caching and retrieval architecture to stabilize latency? <span class="lvl">transfer</span>
5. A venture capitalist advises your startup to immediately purchase a dedicated cluster of 8 H100 GPUs at $24,000 per month rather than paying commercial API token fees. Evaluate the strategic and financial risks of this decision. <span class="lvl">judge</span>

</aside>


<aside class="inf-box inf-box--answers">

<p class="inf-box__label">Answers</p>

1. The three thresholds are 100ms (perceived as immediate, direct physical manipulation), 1,000ms (the limit of unbroken human thought flow), and 10,000ms (the ceiling of user attention before complete task abandonment). An interactive AI search or chat SLA must deliver initial tokens under 1,000ms to prevent user cognitive interruption.
2. The break-even query velocity formula is $Q^* = \frac{C_{\text{write}} - C_{\text{read}}}{C_{\text{uncached}} - C_{\text{read}}}$. Substituting the values: $Q^* = \frac{3.75 - 0.30}{3.00 - 0.30} = \frac{3.45}{2.70} \approx 1.28$. The system recoups its cache write surcharge and becomes cheaper than uncached queries on the 2nd query within the 5-minute TTL window (costing $4.05 vs $6.00 for two uncached queries).
3. Time-to-First-Token represents the prefill computation phase where the model must process all prompt tokens and calculate initial attention matrices before generating a single word; during this window, nothing can be displayed. Streaming outputs tokens sequentially at human reading speed ($\approx 8\text{ tokens/sec}$). Once $TTFT$ is cleared, subsequent token generation feels instantaneous.
4. Separate the static catalog prefix from dynamic user query tokens. Place static system prompts, product taxonomies, and few-shot formatting examples in persistent KV context cache with active keep-alive pings to prevent eviction. Direct fast keyword and intent parsing to an in-memory cache, and stream intermediate search status updates to the client interface within 150ms while background LLM inference runs.
5. Committing to a $24,000/month fixed GPU lease introduces severe financial and operational risk. Unless query volume consistently exceeds 50 million tokens daily ($V^*$), fixed hosting costs exceed variable API billing. Furthermore, self-hosting requires dedicated MLOps engineering headcount, ongoing model fine-tuning, load-balancing infrastructure, and leaves the firm locked into current-generation hardware while cloud API frontier models rapidly drop in price and advance in reasoning quality.

</aside>


<aside class="inf-box inf-box--recap">

<p class="inf-box__label">Recap · The night-before page</p>

1. Latency is biological: keep Time-to-First-Token under 1,000ms to preserve human cognitive flow; stream output tokens at $\ge 40\text{ TPS}$ to eliminate perceived delay.
2. Deconstruct end-to-end latency into a strict modular budget: network transit, vector retrieval, prefill $TTFT$, and streaming generation must each buy their milliseconds.
3. KV context caching eliminates redundant attention prefill across long documents, cutting $TTFT$ by 85% and token expenditure by 90% after just 2 queries.
4. Deploy multi-tier cascade routing: resolve 80%+ of volume through deterministic caches and small 8B models, reserving frontier engines for complex reasoning.
5. Build vs. buy is an economic volume threshold: use flexible commercial APIs below 50 million tokens daily; self-host dedicated GPU clusters only at high, stable scale.

</aside>
