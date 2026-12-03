# W5 cluster depth: harness engineering and AI unit economics (16 briefs)

> **Workstream:** W5 in `docs/PLAN-2026-12.md`, section 4. **Hubs:** `/topics/harness-engineering/`
> and `/topics/ai-unit-economics/`, both defined in `site/src/data/topics.ts`.
> **Written:** 2026-12-03. **Inputs:** `docs/research/packs/harness-engineering-claims.md`,
> `docs/research/packs/ai-unit-economics-claims.md`,
> `docs/research/packs/ai-unit-economics-counterclaims.md`, `docs/research/2026-12-entity-map.md`,
> the 162 posts in `site/src/content/blog/`, `site/src/data/agent-tracker.ts`, and `/inference/`.

## How to use this file

- **Each brief carries what the plan requires:** the claim, the number, the named system, the
  source, and the counter-argument, plus at least three primary sources. The copy fields
  (H1 ≤ 70, meta ≤ 160, reader question ≤ 120) were counted by script. Change them in Notion,
  not in markdown (Invariant 3 in `AGENTS.md`).
- **Numbers are leads until checked.** The research packs come from NotebookLM, which can
  misattribute a figure. Where my own knowledge contradicts a pack figure, the brief says so under
  **Verify before drafting**. The writer must open every source in the brief, confirm each
  number on the page, and cut any number that can't be confirmed. That rule matters more than
  any other in this file, because the blog sells checkable numbers.
- **QIDs.** Every QID was looked up through the live Wikidata `wbsearchentities` API on
  2026-12-03 and matched on label and description. Where no item exists, the entity says
  `not found`. Don't invent a QID for it. QIDs that were already in the entity map (Anthropic
  `Q116758847`, OpenAI `Q21708200`, Nvidia `Q182477`, AWS `Q456157`, Microsoft `Q2283`) are reused
  as they are. Emit them as `about` and `mentions` using the format in the entity map.
- **Internal links** point only to slugs that exist in `site/src/content/blog/` today, to
  `/tracker/claim/<id>/` permalinks for IDs in `agent-tracker.ts`, and to `/inference/` routes
  (`/inference/`, `/inference/read/<slug>/`, `/inference/glossary/`). Once a spoke publishes,
  add its slug to that topic's `slugs` array in `topics.ts`. Each spoke also links back to its
  hub and to at least two sibling spokes, so the cluster cites itself in both directions (W5
  definition of done).
- **Leads that were dropped.** The harness pack's claim 7 (the "TypeSafe AI Jev / Laya-Large
  RLCD" encoder gate: 60× faster, ECE < 2.5%) cites internal guide files, not a paper or vendor
  page that can be checked. No brief uses it. Brief H7 covers the same question (should a small
  classifier or an LLM judge sit in the control plane?) using published papers. The econ pack's
  Block headcount claim already has a tracker entry (`block-4000-jobs-ai-operating-model`) and
  an autopsy post, so it doesn't get a new spoke.

## Cannibalisation check

None of the 16 target keywords is the primary keyword of an existing post. The closest
neighbours, which each brief links to rather than repeats:

| Brief | Nearest existing post | How the new spoke is different |
|---|---|---|
| H2 | `coding-agent-diff-application-failure` | That post covers malformed diff formats. H2 covers what happens to the loop after an edit fails. |
| H5 | `context-rot-lost-in-the-middle-explained` | That post explains what goes wrong. H5 is the harness design response (compaction, sinks, notes). |
| H8 | `stanford-cs329z-when-multi-agent-systems-hurt` | That post asks whether multi-agent setups hurt accuracy. H8 is about scheduling and throughput. |
| U2 | `enterprise-ai-pricing-audit-seats-vs-tokens` | That post is a seat-vs-token procurement audit. U2 is the per-model price ladder and how fast it moves. |
| U7 | `budget-ai-costs-per-token-pricing` | That post explains token pricing. U7 swaps the unit to cost per *successful* task. |

---

# Cluster A: Harness engineering (`/topics/harness-engineering/`)

## H1. Agent-computer interfaces: why the tool surface beats a raw shell

- **Target keyword:** `agent-computer interface` (secondary: `SWE-agent ACI`, `coding agent tools design`)
- **Search intent:** Informational/technical. An engineer designing a coding agent's tools wants to know whether custom tools are worth building.
- **H1:** `Agent-Computer Interfaces Beat Raw Shells on the Same Model Weights` (67)
- **Meta description:** `SWE-agent kept GPT-4 Turbo fixed and changed only the tool surface. Windowed viewing, bounded search and lint-on-edit raised SWE-bench solve rates.` (147)
- **Reader question:** `Do custom agent tools beat giving the model a plain bash shell?` (63)
- **Answer-first opener (55 words):** Yes, and the gap is large. In the SWE-agent paper, GPT-4 Turbo solved 12.47% of the 2,294 SWE-bench tasks through a purpose-built agent-computer interface. On the same model, a raw shell scored far lower. The improvement came from tool design alone: a windowed file viewer, capped search results, and edits rejected when they fail lint.
- **H2 outline:**
  1. What an agent-computer interface (ACI) is, compared with a human IDE and a bare terminal
  2. The SWE-agent experiment: same model, different tools (table: ACI vs shell on full and Lite splits)
  3. The four design moves: windowed viewing, bounded search, lint-gated edits, concise feedback
  4. Why bounded output matters: context budget and context rot
  5. Counter-argument: newer models need less scaffolding, and the gain shrinks
  6. A checklist for auditing your own agent's tool surface
- **Claim / number / system:** Changing only the interface (model unchanged) lifts resolution: SWE-agent with GPT-4 Turbo scored 12.47% on full SWE-bench and 18.00% on Lite. The pack gives the shell-only baseline as 11.00% on Lite.
- **Counter-argument:** Ablations from 2024 may not carry over to 2026 frontier models, which take raw shells well. Minimal-scaffold agents such as mini-SWE-agent (about 100 lines, bash only) report competitive SWE-bench Verified scores. The real lesson may be "bounded feedback", not "custom tools".
- **Verify before drafting:** The pack's "more than 6-fold" figure compares the full-set ACI score with a "<2%" shell figure. Check which baseline the paper actually ran on the full set before writing any multiplier. Lite figures are safer (18.00 vs 11.00).
- **Primary sources (≥3):**
  1. Yang et al., *SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering* (NeurIPS 2024). https://arxiv.org/abs/2405.15793
  2. Jimenez et al., *SWE-bench: Can Language Models Resolve Real-World GitHub Issues?* (ICLR 2024). https://arxiv.org/abs/2310.06770
  3. SWE-agent project and mini-SWE-agent repo. https://github.com/SWE-agent/mini-swe-agent
  4. Anthropic Engineering, *Writing effective tools for agents*. https://www.anthropic.com/engineering/writing-tools-for-agents
- **Wikidata entities:** AI agent `Q132451509`; large language model `Q115305900`; GPT-4 `Q116709136`; OpenAI `Q21708200`; Princeton University `Q21578`; SWE-agent `not found`; SWE-bench `not found`.
- **Internal links:** hub `/topics/harness-engineering/`; `/blog/why-the-harness-matters-more-than-model/`; `/blog/ai-agent-design-patterns-cs329z/` (4 tools beat bloat); `/blog/coding-agent-diff-application-failure/`; `/blog/context-rot-lost-in-the-middle-explained/`; `/tracker/claim/yc-arc-agi-3-harness-95-percent/`; sibling spokes H2, H4; `/inference/read/ai-in-one-sitting/`.

## H2. Edit recovery: why one failed edit derails a coding agent

- **Target keyword:** `coding agent failed edit loop` (secondary: `agent retry strategy`, `agent edit recovery`)
- **Search intent:** Problem-solving. Someone watching an agent loop on broken edits wants the cause and a fix.
- **H1:** `One Failed Edit Cuts a Coding Agent's Odds of Recovery Sharply` (62)
- **Meta description:** `SWE-agent trajectories show success odds drop after a single failed edit. How retry caps, lint gates and fresh-context restarts break the loop.` (143)
- **Reader question:** `Why do coding agents keep failing after their first bad edit?` (61)
- **Answer-first opener (54 words):** Because failure compounds. In SWE-agent's trajectory analysis, about half of runs hit at least one failed edit, and the chance of a successful edit fell from roughly 90% to under 60% after the first failure. The fix lives in the harness: reject bad edits before they land, cap retries, and restart with clean context.
- **H2 outline:**
  1. What a "failed edit" is: a malformed diff, a lint failure, or a wrong anchor string
  2. The recovery numbers: baseline vs post-failure success (table)
  3. Why errors compound: polluted context, anchoring on the bad state, token burn
  4. Harness patterns: lint-gated edits, retry caps, rollback to the last green state, fresh-context restart
  5. Counter-argument: retries help when the feedback carries information
  6. What to log so you can measure your own recovery rate
- **Claim / number / system:** Pack figures from the SWE-agent analysis: 51.7% of trajectories hit at least one failed edit; edit success probability is 90.5% at baseline and 57.2% after one failure; 42.8% never recover once in an error loop.
- **Counter-argument:** Self-repair research finds that retries with *informative* feedback (test output, exact error text) do recover a meaningful share of failures. The problem is blind retrying, not retrying. See Olausson et al. on self-repair, where gains depend on feedback quality.
- **Verify before drafting:** The 90.5 / 57.2 / 51.7 figures must appear in the SWE-agent paper's analysis section or appendix. If they don't, cut them. "42.8% never recover" may be the pack's own arithmetic (100 − 57.2), not a measured figure. Don't print it as a separate finding.
- **Primary sources (≥3):**
  1. Yang et al., *SWE-agent* (NeurIPS 2024), analysis of edit failures. https://arxiv.org/abs/2405.15793
  2. Olausson et al., *Is Self-Repair a Silver Bullet for Code Generation?* (ICLR 2024). https://arxiv.org/abs/2306.09896
  3. Shinn et al., *Reflexion: Language Agents with Verbal Reinforcement Learning*. https://arxiv.org/abs/2303.11366
  4. Aider, *Unified diffs make GPT-4 Turbo less lazy* (edit-format benchmark). https://aider.chat/docs/unified-diffs.html
- **Wikidata entities:** AI agent `Q132451509`; software regression `Q24346`; large language model `Q115305900`; GPT-4 `Q116709136`.
- **Internal links:** hub; `/blog/coding-agent-diff-application-failure/`; `/blog/git-hooks-stop-coding-agents-faking-tests-packages/`; `/blog/rethinking-claude-code-sandboxed-loops/`; `/blog/persistent-state-ai-agents-youra-verification-architecture/`; sibling spokes H1, H4; `/tracker/`; `/inference/` (INFERENCE compendium).

## H3. MicroVM sandboxes for AI agents: Firecracker vs containers vs gVisor

- **Target keyword:** `AI agent sandbox microVM` (secondary: `Firecracker vs gVisor`, `sandbox for code execution agents`)
- **Search intent:** Commercial investigation. A platform engineer picking an isolation layer for untrusted, agent-written code.
- **H1:** `MicroVMs, gVisor or Containers: Picking an AI Agent Sandbox` (59)
- **Meta description:** `Firecracker boots a microVM in about 125 ms with under 5 MiB overhead. When agent-written code needs a VM, when gVisor is enough, and what containers miss.` (155)
- **Reader question:** `What sandbox should run code an AI agent writes: container, gVisor or microVM?` (78)
- **Answer-first opener (55 words):** Use a microVM when the code is untrusted and the tenants are different people. Firecracker, the VMM behind AWS Lambda, boots a guest in about 125 milliseconds with under 5 MiB of memory overhead per VM and exposes only a handful of virtio devices. Containers share the host kernel, and gVisor sits between the two.
- **H2 outline:**
  1. Threat model: why agent-generated code counts as untrusted input
  2. Three isolation layers compared (table: kernel shared?, boot time, memory overhead, syscall surface)
  3. Firecracker by the numbers: minimal device model, seccomp filters, jailer
  4. gVisor: a user-space kernel, and its compatibility and performance costs
  5. Containers plus seccomp: the default Docker profile and what it blocks
  6. Counter-argument: the sandbox boundary is rarely what agents escape. Network egress and credentials are.
  7. Decision matrix by workload: single-tenant CI, multi-tenant code interpreter, browser agents
- **Claim / number / system:** AWS Firecracker: microVM boot ≤ 125 ms and ≤ 5 MiB memory overhead per microVM (Firecracker specification and NSDI '20 paper). It has a minimal device model of virtio-net, virtio-block, virtio-vsock, serial console and a keyboard controller used for reset.
- **Counter-argument:** Anthropic's own sandbox-escape work (see the Siren post) shows agents mostly get out through *misconfiguration*: exposed sockets, mounted credentials, open egress. They rarely break the kernel. A microVM with a mounted Docker socket is weaker than a well-configured container.
- **Verify before drafting:** The pack says "under 5 ms boot". That is wrong as stated. The Firecracker spec and the paper give ~125 ms to guest userspace or init. Use 125 ms. Also check the pack's "~20 seccomp-filtered syscalls" against the current jailer and seccomp filter files, since the number changes between releases.
- **Primary sources (≥3):**
  1. Agache et al., *Firecracker: Lightweight Virtualization for Serverless Applications* (NSDI '20). https://www.usenix.org/conference/nsdi20/presentation/agache
  2. Firecracker `SPECIFICATION.md` (boot time and overhead SLAs). https://github.com/firecracker-microvm/firecracker/blob/main/SPECIFICATION.md
  3. gVisor documentation, architecture and security model. https://gvisor.dev/docs/
  4. Docker docs, *Seccomp security profiles for Docker*. https://docs.docker.com/engine/security/seccomp/
- **Wikidata entities:** Amazon Web Services `Q456157`; gVisor `Q65074419`; Kernel-based Virtual Machine `Q377539`; seccomp `Q7442878`; virtual machine `Q192726`; Docker (software) `Q15206305`; Firecracker `not found`.
- **Internal links:** hub; `/blog/anthropic-siren-agent-sandbox-escape-mitigation/`; `/blog/docker-sandboxes-cve-2026-136998-api-key-leak/`; `/blog/rethinking-claude-code-sandboxed-loops/`; `/blog/agent-framework-20-year-old-bugs/`; `/tracker/claim/anthropic-siren-sandbox-escape-32-percent/`; sibling spokes H4, H7; cross-cluster `/topics/agent-security/`; `/inference/` (INFERENCE compendium).

## H4. The dual gate: FAIL_TO_PASS and PASS_TO_PASS in agent evals

- **Target keyword:** `SWE-bench FAIL_TO_PASS PASS_TO_PASS` (secondary: `how SWE-bench grades patches`, `agent eval regression gate`)
- **Search intent:** Informational. Engineers building their own eval harness, or people reading benchmark claims.
- **H1:** `How SWE-bench Grades a Patch: The FAIL_TO_PASS and PASS_TO_PASS Gate` (68)
- **Meta description:** `A SWE-bench patch counts only if every failing target test now passes and no passing test breaks. Why the dual gate works, and where weak tests leak.` (149)
- **Reader question:** `How does SWE-bench decide an AI-written patch actually fixed the issue?` (71)
- **Answer-first opener (49 words):** It runs two test sets. FAIL_TO_PASS tests reproduce the issue and must flip from failing to passing. PASS_TO_PASS tests already passed and must still pass. A task counts as resolved only when both sets reach 100%, so a single broken regression test turns a working fix into a zero.
- **H2 outline:**
  1. The two test sets, defined with a concrete example
  2. Why all-or-nothing scoring beats partial credit for agents
  3. Copying the gate into your own CI: reproduction test first, then regression suite
  4. Where the gate leaks: weak tests, solution leakage in issue text, flaky tests
  5. SWE-bench Verified: 500 tasks screened by humans, and why it exists
  6. Counter-argument: passing tests is not the same as a correct or mergeable patch
- **Claim / number / system:** The SWE-bench harness resolves a task only if FAIL_TO_PASS = 100% and PASS_TO_PASS = 100%. The original set has 2,294 task instances drawn from 12 Python repositories.
- **Counter-argument:** SWE-Bench+ (Aleithan et al.) reported that a sizeable share of "resolved" patches either had the solution leaked in the issue or passed weak tests. OpenAI built SWE-bench Verified because many original tasks were underspecified or had unfair tests. The gate only works as well as the tests behind it.
- **Verify before drafting:** Confirm the SWE-Bench+ percentages in its abstract before quoting any of them. Confirm the 500-task size and the screening method in OpenAI's Verified post.
- **Primary sources (≥3):**
  1. Jimenez et al., *SWE-bench* (ICLR 2024). https://arxiv.org/abs/2310.06770
  2. SWE-bench harness repository (evaluation code, test-set definitions). https://github.com/SWE-bench/SWE-bench
  3. OpenAI, *Introducing SWE-bench Verified*. https://openai.com/index/introducing-swe-bench-verified/
  4. Aleithan et al., *SWE-Bench+: Enhanced Coding Benchmark for LLMs*. https://arxiv.org/abs/2410.06992
- **Wikidata entities:** regression testing `Q917415`; unit testing `Q907375`; software testing `Q188522`; OpenAI `Q21708200`; Princeton University `Q21578`; SWE-bench `not found`.
- **Internal links:** hub; `/blog/ai-agent-eval-harness-ci-cd/`; `/blog/terminal-bench-harbor-agent-evals/`; `/blog/agent-benchmark-design-cs329z/`; `/blog/git-hooks-stop-coding-agents-faking-tests-packages/`; `/blog/stripe-payment-method-factory-evals-autopsy/` (78% avg vs 29% strict); sibling spokes H1, H2, H7; `/tracker/` (claims tracker); `/inference/` (INFERENCE compendium).

## H5. Context management for long-running agents: compaction, sinks and notes

- **Target keyword:** `context compaction AI agents` (secondary: `attention sinks StreamingLLM`, `long-running agent context management`)
- **Search intent:** Technical how-to. Someone whose agent degrades after hours of work and needs a context strategy.
- **H1:** `Long-Running Agents Need Compaction, Not Bigger Context Windows` (63)
- **Meta description:** `StreamingLLM keeps 4 attention-sink tokens to stay stable over 4M tokens, but forgets what it evicts. How harnesses compact, take notes and reset context.` (154)
- **Reader question:** `How do AI agents keep working when their context window fills up?` (65)
- **Answer-first opener (54 words):** They forget on purpose. A harness summarises old turns, writes key facts to files, and starts fresh windows. StreamingLLM showed a model can stay stable across millions of tokens by keeping just four initial "attention sink" tokens plus a sliding window. Evicted tokens are gone, though, so memory has to live outside the model.
- **H2 outline:**
  1. Why bigger windows don't fix long tasks: cost, latency, and context rot
  2. Attention sinks explained: why the first tokens soak up attention
  3. What StreamingLLM does and does not give you (stable fluency, not recall)
  4. Harness patterns: compaction, structured notes, sub-agent context isolation, just-in-time retrieval
  5. Compaction vs prompt caching: rewriting the prefix breaks the cache
  6. Counter-argument: for many tasks a long-context model with no memory system wins
  7. Picking a strategy by task length (table)
- **Claim / number / system:** StreamingLLM (Xiao et al.) keeps 4 initial sink tokens plus a rolling KV window. Perplexity stays stable over 4M+ streamed tokens without fine-tuning, with constant memory.
- **Counter-argument:** Memory benchmarks covered on this site show plain long context often beats retrieval-style memory systems (MemGPT/MemoryArena post). Compaction also loses detail, and every rewrite of the prefix throws away prompt-cache hits.
- **Verify before drafting:** Confirm "4 sink tokens" and "4 million tokens" in the arXiv abstract. Anthropic's context-engineering post describes compaction qualitatively. Don't attach numbers to it that it doesn't state.
- **Primary sources (≥3):**
  1. Xiao et al., *Efficient Streaming Language Models with Attention Sinks* (ICLR 2024). https://arxiv.org/abs/2309.17453
  2. Liu et al., *Lost in the Middle: How Language Models Use Long Contexts* (TACL 2024). https://arxiv.org/abs/2307.03172
  3. Anthropic Engineering, *Effective context engineering for AI agents*. https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
  4. Packer et al., *MemGPT: Towards LLMs as Operating Systems*. https://arxiv.org/abs/2310.08560
- **Wikidata entities:** context window `Q125619872`; *Efficient Streaming Language Models with Attention Sinks* `Q140562106`; large language model `Q115305900`; Anthropic `Q116758847`; StreamingLLM (software) `not found`.
- **Internal links:** hub; `/blog/context-rot-lost-in-the-middle-explained/`; `/blog/what-a-context-window-is-and-why-it-fills-up/`; `/blog/agent-memory-filesystem/`; `/blog/agent-memory-memgpt-kv-cache-memoryarena/`; `/blog/kv-cache-explained/`; `/blog/prefix-caching-agent-harness/`; `/inference/glossary/`; sibling spokes H1, H8; `/tracker/` (claims tracker).

## H6. Tool-call hallucination: why agents invent API arguments

- **Target keyword:** `tool call hallucination` (secondary: `function calling wrong arguments`, `Berkeley function calling leaderboard`)
- **Search intent:** Problem-solving. A developer whose agent calls the right tool with made-up parameters.
- **H1:** `Why AI Agents Hallucinate Tool Arguments and How Harnesses Stop It` (66)
- **Meta description:** `Gorilla showed GPT-4 inventing API calls; retrieval of current docs cut the errors. Schema validation, doc retrieval and SOPs that make tool calls reliable.` (156)
- **Reader question:** `Why does my AI agent call tools with made-up or outdated arguments?` (67)
- **Answer-first opener (48 words):** Models write tool calls from memory, and memory is stale. Berkeley's Gorilla work found frontier models hallucinating API names and arguments. Retrieving current documentation at call time sharply reduced those errors. Harnesses add the rest: strict schema validation, fewer and clearer tools, and fixed procedures for multi-step work.
- **H2 outline:**
  1. Three failure types: a wrong tool, a hallucinated argument, a stale signature
  2. What Gorilla measured, and the retrieval-aware fix
  3. Measuring it yourself: the Berkeley Function Calling Leaderboard categories
  4. Harness defences: JSON-schema validation, constrained decoding, tool-count limits, doc retrieval
  5. Multi-agent cascades: why MetaGPT encoded SOPs between agents
  6. Counter-argument: constrained decoding costs latency, and validation can't catch a *plausible* wrong value
- **Claim / number / system:** Gorilla (Patil et al.): an API-retrieval-augmented, fine-tuned LLaMA beat GPT-4 on API-call accuracy and hallucinated less across the HuggingFace, TorchHub and TensorHub APIs. MetaGPT: SOP-structured multi-agent pipelines reduce cascading hallucination.
- **Counter-argument:** Strict schemas fix the format, not the meaning. A well-typed call with the wrong customer ID passes validation. Grammar-constrained decoding also adds latency (see the structured-outputs post), so every safeguard has a cost.
- **Verify before drafting:** Take exact hallucination rates from Gorilla's tables (they differ by API set and retriever). Never print a single blended number.
- **Primary sources (≥3):**
  1. Patil et al., *Gorilla: Large Language Model Connected with Massive APIs* (NeurIPS 2024). https://arxiv.org/abs/2305.15334
  2. Berkeley Function Calling Leaderboard. https://gorilla.cs.berkeley.edu/leaderboard.html
  3. Hong et al., *MetaGPT: Meta Programming for a Multi-Agent Collaborative Framework* (ICLR 2024). https://arxiv.org/abs/2308.00352
  4. Anthropic Engineering, *Writing effective tools for agents*. https://www.anthropic.com/engineering/writing-tools-for-agents
- **Wikidata entities:** *Gorilla: Large Language Model Connected with Massive APIs* `Q124098108`; University of California, Berkeley `Q168756`; LLaMA `Q116894231`; GPT-4 `Q116709136`; Model Context Protocol `Q133436854`; AI agent `Q132451509`.
- **Internal links:** hub; `/blog/ai-tool-calling-explained-plain-english/`; `/blog/structured-outputs-latency-overhead/`; `/blog/speculative-decoding-agent-tool-calling/`; `/blog/what-is-mcp-model-context-protocol/`; `/blog/stanford-cs329z-when-multi-agent-systems-hurt/`; `/tracker/claim/xgrammar-json-decoding-40-percent-latency/`; sibling spokes H1, H7; `/inference/` (INFERENCE compendium).

## H7. Guardrail gates: small classifiers vs LLM-as-a-judge

- **Target keyword:** `LLM as a judge vs classifier` (secondary: `guardrail classifier latency`, `Llama Guard`)
- **Search intent:** Commercial investigation. Picking what sits in the agent's control plane to approve, block, or route actions.
- **H1:** `Guardrail Gates: When a Small Classifier Beats an LLM Judge` (59)
- **Meta description:** `LLM judges show position and verbosity bias and add seconds per call. When a fine-tuned classifier like Llama Guard should gate agent actions instead.` (150)
- **Reader question:** `Should an LLM judge or a small classifier decide what an AI agent may do?` (73)
- **Answer-first opener (51 words):** For high-volume yes/no gates, use a small classifier. LLM judges show measurable position and verbosity bias, and each one is a full model call in your critical path. Fine-tuned safety classifiers such as Llama Guard run in one forward pass and can be calibrated. Keep LLM judges for rare, open-ended reviews.
- **H2 outline:**
  1. What a control-plane gate decides: allow, block, escalate, route
  2. LLM-as-a-judge: agreement with humans, and its documented biases
  3. Classifier gates: Llama Guard and encoder models, latency and calibration
  4. Calibration matters for gates: thresholds, ECE and abstaining
  5. A hybrid pattern: classifier first, LLM judge on the uncertain band
  6. Counter-argument: classifiers can't follow novel policies without retraining
- **Claim / number / system:** Zheng et al. report that a GPT-4 judge agrees with human preferences above 80% of the time, about as often as humans agree with each other, but shows position, verbosity and self-enhancement bias. Wang et al. show that changing answer order flips judge verdicts. Llama Guard is a 7B classifier for input/output safety taxonomies.
- **Counter-argument:** Classifiers are only as good as their taxonomy. A new policy ("never email external domains") needs new labels and training, while an LLM judge just needs a prompt. Small encoders also miss multi-turn context an LLM judge can read.
- **Verify before drafting:** The research pack's 8–33 ms vs 2,450 ms latency and its 14.2% vs 2% ECE figures come from the dropped Jev lead. Don't use them. If you want a latency comparison, measure one, or cite the ModernBERT paper's throughput figures with their hardware stated.
- **Primary sources (≥3):**
  1. Zheng et al., *Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena* (NeurIPS 2023). https://arxiv.org/abs/2306.05685
  2. Wang et al., *Large Language Models are not Fair Evaluators*. https://arxiv.org/abs/2305.17926
  3. Inan et al., *Llama Guard: LLM-based Input-Output Safeguard for Human-AI Conversations*. https://arxiv.org/abs/2312.06674
  4. Warner et al., *Smarter, Better, Faster, Longer: A Modern Bidirectional Encoder* (ModernBERT). https://arxiv.org/abs/2412.13663
- **Wikidata entities:** LLM-as-a-Judge `Q134468621`; *Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena* `Q123527686`; Meta Platforms `Q380`; prompt injection `Q116737628`; Llama Guard `not found`.
- **Internal links:** hub; `/blog/ai-agent-eval-harness-ci-cd/` (LLM judges to trajectory gates); `/blog/netflix-in-house-llm-serving-rart-judge-autopsy/`; `/blog/ai-agent-safety-camel-cs329z/`; `/blog/airbnb-glowc-classifier-autopsy/`; `/tracker/claim/airbnb-2b-classifier-1-percent-cost/`; sibling spokes H4, H6; cross-cluster U8; `/inference/` (INFERENCE compendium).

## H8. Scheduling many agents: what an "agent operating system" buys you

- **Target keyword:** `LLM agent operating system` (secondary: `AIOS agent scheduler`, `multi-agent throughput`)
- **Search intent:** Informational/architectural. Teams running dozens of concurrent agents on shared GPUs or rate-limited APIs.
- **H1:** `Agent Operating Systems: Scheduling LLM Calls Raised Throughput 2.1x` (68)
- **Meta description:** `AIOS treats LLM calls like syscalls and schedules them through a kernel, reporting up to 2.1x faster agent execution. What the scheduler fixes, and the limits.` (159)
- **Reader question:** `Does a scheduler make many AI agents run faster on the same hardware?` (69)
- **Answer-first opener (51 words):** Often, yes. Contention is the bottleneck, not raw speed. The AIOS project routes every agent's LLM, memory and tool calls through a central kernel scheduler and reports up to 2.1x faster execution for agents such as Reflexion on Llama-3.1-8B. The gain comes from batching, fair queuing and swapping idle context out.
- **H2 outline:**
  1. Why concurrent agents fight: GPU memory, KV cache and API rate limits
  2. The AIOS design: LLM "cores", syscalls, scheduler, context manager, memory swapping
  3. The reported gains and the setup behind them
  4. Neighbouring ideas: vLLM PagedAttention, continuous batching, provider-side queues
  5. Counter-argument: with hosted APIs the provider already schedules, so a client kernel mostly adds a rate limiter
  6. When to build a scheduler, and when a job queue is enough
- **Claim / number / system:** AIOS (Mei et al., Rutgers) reports up to 2.1× higher execution throughput across agent frameworks, including Reflexion on Llama-3.1-8B. Its memory manager swaps to disk past a RAM threshold (pack: 80%, LRU-K).
- **Counter-argument:** Most of the speedup at the serving layer is already captured by vLLM-style batching and paging. For teams on hosted APIs, the binding limit is the provider's rate limit, which no client scheduler can raise.
- **Verify before drafting:** Confirm the "2.1×" figure, the model, and the framework list in the latest arXiv version. The paper has been revised several times and the numbers moved between versions. The 80% / LRU-K detail is in the repo or paper, so cite the exact location or drop it.
- **Primary sources (≥3):**
  1. Mei et al., *AIOS: LLM Agent Operating System*. https://arxiv.org/abs/2403.16971
  2. AIOS repository. https://github.com/agiresearch/AIOS
  3. Kwon et al., *Efficient Memory Management for Large Language Model Serving with PagedAttention* (SOSP 2023). https://arxiv.org/abs/2309.06180
  4. Shinn et al., *Reflexion*. https://arxiv.org/abs/2303.11366
- **Wikidata entities:** Rutgers University `Q499451`; LLaMA `Q116894231`; AI agent `Q132451509`; Linux kernel `Q14579` (analogy only, `mentions`); AIOS `not found`.
- **Internal links:** hub; `/blog/stanford-cs329z-when-multi-agent-systems-hurt/`; `/blog/kv-cache-explained/`; `/blog/background-agent-check-ins-bypass-chat-logs/`; `/blog/multi-vendor-ai-concentration-risk-outage/`; `/blog/coding-agent-direct-api-routing-fallback/`; sibling spokes H5, H6; cross-cluster U7; `/tracker/` (claims tracker); `/inference/` (INFERENCE compendium).

---

# Cluster B: AI unit economics (`/topics/ai-unit-economics/`)

## U1. Energy per token: the 105,000x efficiency claim and Jevons

- **Target keyword:** `energy per token GPU` (secondary: `AI inference energy efficiency`, `Jevons paradox AI`)
- **Search intent:** Informational, with some skepticism. Readers checking whether AI's energy problem is getting better or worse.
- **H1:** `Energy per Token Fell 105,000x. Total AI Power Demand Still Rose.` (65)
- **Meta description:** `NVIDIA's Kepler-to-Blackwell energy-per-token claim, how it was measured, and why the IEA still projects data-centre electricity use to roughly double.` (151)
- **Reader question:** `If GPUs use far less energy per token, why is AI electricity demand rising?` (75)
- **Answer-first opener (54 words):** Because usage grew faster than efficiency. NVIDIA says the energy needed per LLM token fell about 105,000x from Kepler in 2014 to Blackwell in 2024, a figure the BOND AI trends report repeats. Over the same years, inference volume exploded. The IEA projects global data-centre electricity use roughly doubling by 2030. That is Jevons.
- **H2 outline:**
  1. Where the 105,000x number comes from, and what "per token" assumes
  2. Efficiency per unit vs total consumption: Jevons paradox in plain terms
  3. What the IEA's *Energy and AI* scenarios project
  4. What this means for an enterprise AI bill: cheaper tokens, more tokens
  5. Counter-argument: efficiency gains do cap growth in some scenarios, and AI is a small share of global electricity
  6. How to read vendor efficiency claims (baseline, precision, batch size)
- **Claim / number / system:** NVIDIA, via BOND *Trends: Artificial Intelligence* (May 2025): energy per LLM token down ~105,000× from Kepler (2014) to Blackwell (2024).
- **Counter-argument:** The IEA puts data centres at a low single-digit share of global electricity even after growth, and models cases where efficiency outruns demand. "AI is boiling the oceans" is as weak as "efficiency solves it".
- **Verify before drafting:** Find the slide in the BOND PDF and note what NVIDIA source it cites. Quote the IEA doubling figure and year exactly from the executive summary. Check whether "105,000x" is a vendor-reported peak-precision comparison (likely FP4 on Blackwell vs FP32 on Kepler) and say so if it is.
- **Primary sources (≥3):**
  1. BOND (Mary Meeker et al.), *Trends: Artificial Intelligence* (May 2025). https://www.bondcap.com/reports/tai
  2. International Energy Agency, *Energy and AI* (2025). https://www.iea.org/reports/energy-and-ai
  3. NVIDIA Blackwell architecture page / GTC 2025 keynote materials. https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/
  4. Epoch AI, *LLM inference price trends*. https://epoch.ai/data-insights/llm-inference-price-trends
- **Wikidata entities:** Nvidia `Q182477`; Blackwell (GPU microarchitecture) `Q125210777`; Jevons paradox `Q1474401`; International Energy Agency `Q826700`; data center `Q671224`; BOND Capital `Q124358362`; Mary Meeker `Q6780338`; Kepler microarchitecture `not found`.
- **Internal links:** hub `/topics/ai-unit-economics/`; `/blog/enterprise-ai-bill-rising-token-price-falling/`; `/blog/reiner-pope-blackwell-roofline-fast-mode/`; `/blog/kv-cache-explained/`; `/tracker/claim/epoch-ai-inference-prices-13x-bills-rise/`; `/inference/read/state-of-play/` (Ch 08 "Who pays for intelligence"); sibling spokes U2, U4.

## U2. The LLM price ladder: a 100x spread inside one vendor

- **Target keyword:** `LLM API pricing per million tokens` (secondary: `OpenAI API price comparison`, `cheapest LLM API`)
- **Search intent:** Commercial. Buyers and builders choosing a model tier by cost.
- **H1:** `LLM API Prices Span 100x in One Catalogue and Move Every Quarter` (64)
- **Meta description:** `GPT-4.1 nano launched at $0.40 per million output tokens and o3 at $40, until o3 was cut 80%. How to price workloads when the ladder keeps moving.` (146)
- **Reader question:** `How much do LLM API prices differ between the cheapest and priciest models?` (75)
- **Answer-first opener (49 words):** About 100x, even inside one vendor. In April 2025 OpenAI's GPT-4.1 nano cost $0.40 per million output tokens while o3 cost $40. Two months later o3 dropped 80%, to $8. Price per token is a moving target. Budget by cost per finished task, and re-check the ladder every quarter.
- **H2 outline:**
  1. The ladder at a point in time (table: model, input $/M, output $/M, date checked)
  2. Why one vendor prices 100x apart: model size, reasoning tokens, latency tier
  3. Price cuts as strategy: the o3 cut and what it signalled
  4. Hidden multipliers: reasoning tokens, cached vs uncached input, batch discounts
  5. Counter-argument: list prices mislead, because reasoning models burn more tokens per answer
  6. A quarterly re-pricing routine for teams
- **Claim / number / system:** OpenAI API (BOND report, April 2025 snapshot): output price from $0.40 per 1M tokens (GPT-4.1 nano) to $40 per 1M (o3), a 100× spread.
- **Counter-argument:** List price per token understates the real gap for reasoning models, which emit hidden thinking tokens. Two models with the same list price can differ several-fold in cost per answer. And the o3 cut halved the "100×" within weeks.
- **Verify before drafting:** The BOND $40 figure predates OpenAI's June 2025 o3 price cut (to $2 input / $8 output per 1M). Check both dates. Re-read the live pricing page on the day of drafting and stamp the table with that date. Don't present the 100× as current unless it still is.
- **Primary sources (≥3):**
  1. OpenAI API pricing page (live). https://openai.com/api/pricing/
  2. OpenAI, *Introducing GPT-4.1 in the API* (April 2025). https://openai.com/index/gpt-4-1/
  3. OpenAI model page for o3 (current pricing). https://platform.openai.com/docs/models/o3
  4. BOND, *Trends: Artificial Intelligence* (May 2025). https://www.bondcap.com/reports/tai
- **Wikidata entities:** OpenAI `Q21708200`; OpenAI API `Q96237091`; GPT-4.1 nano `Q134390865`; OpenAI o3 `Q131535482`; GPT-4.1 `Q133893610`; unit economics `Q142220570`.
- **Internal links:** hub; `/blog/enterprise-ai-pricing-audit-seats-vs-tokens/`; `/blog/budget-ai-costs-per-token-pricing/`; `/blog/what-is-a-token-ai-billing/`; `/blog/thinking-tokens-reasoning-ai-scratchpaper-cost/`; `/blog/claude-model-tiers-opus-sonnet-haiku/`; `/tools/prompt-caching-calculator/`; sibling spokes U1, U7; `/tracker/` (claims tracker); `/inference/` (INFERENCE compendium).

## U3. What DeepSeek-R1 really cost to train: $294K and what it leaves out

- **Target keyword:** `DeepSeek R1 training cost` (secondary: `DeepSeek $294000`, `how much did DeepSeek cost`)
- **Search intent:** Informational/fact-check. A high-volume query full of confused numbers.
- **H1:** `DeepSeek-R1 Cost $294K to Train. The Figure Omits the Base Model.` (65)
- **Meta description:** `DeepSeek's Nature paper puts R1's reasoning training at $294K on H800s. Add V3's $5.6M base run and the R&D behind it before comparing lab budgets.` (147)
- **Reader question:** `How much did it really cost to train DeepSeek-R1?` (49)
- **Answer-first opener (49 words):** About $294,000 for the reasoning stage, by DeepSeek's own account in *Nature*: H800 GPU hours priced at an assumed $2 an hour. That run sat on top of DeepSeek-V3, whose final pre-training run was reported at about $5.6 million. Neither figure includes hardware purchases, failed experiments, data, or salaries.
- **H2 outline:**
  1. The three numbers people mix up: $294K (R1 RL), ~$5.6M (V3 final run), and total capex
  2. How DeepSeek calculated it: GPU hours × assumed rental rate
  3. What "training cost" leaves out: ablations, data, staff, the cluster itself
  4. Why it still matters: algorithmic efficiency (GRPO, MoE, FP8) is real
  5. Counter-argument: analysts estimate DeepSeek's hardware spend in the hundreds of millions or more
  6. How to compare model training-cost claims fairly (checklist)
- **Claim / number / system:** DeepSeek-R1 (*Nature*, Sept 2025, supplementary info): reasoning-stage training ≈ $294K, at a $2/GPU-hour rental assumption on H800s. The pack gives 147K GPU hours. DeepSeek-V3 technical report: 2.788M H800 GPU hours ≈ $5.576M for the full training run.
- **Counter-argument:** SemiAnalysis estimated DeepSeek's total server capex at well over $1B. The $5.6M and $294K figures are marginal compute at rental prices, not what it costs to build a frontier lab.
- **Verify before drafting:** Check the 147K GPU-hour figure and the $294K total in the *Nature* supplementary tables, and note whether it is split across stages (R1-Zero, SFT data, R1). Quote SemiAnalysis's estimate with its own caveats.
- **Primary sources (≥3):**
  1. DeepSeek-AI, *DeepSeek-R1 incentivizes reasoning in LLMs through reinforcement learning*, *Nature* (2025). https://www.nature.com/articles/s41586-025-09422-z
  2. DeepSeek-AI, *DeepSeek-V3 Technical Report*. https://arxiv.org/abs/2412.19437
  3. DeepSeek-AI, *DeepSeek-R1* (arXiv preprint). https://arxiv.org/abs/2501.12948
  4. SemiAnalysis, *DeepSeek Debates: Chinese Leadership On Cost, True Training Cost, Closed Model Margin Impacts*. https://semianalysis.com/2025/01/31/deepseek-debates/
- **Wikidata entities:** DeepSeek `Q131577453`; DeepSeek-R1 `Q131914874`; DeepSeek-V3 `Q131914890`; *DeepSeek-R1* paper `Q131920821`; Hopper (Nvidia GPU microarchitecture, H800 family) `Q85767253`; mixture of experts `Q30688561`.
- **Internal links:** hub; `/blog/mixture-of-experts-explained-simple/`; `/blog/test-time-compute-scaling-frontier/`; `/blog/gemini-3-7-flash-deepseek-v4-cheap-vision-models/`; `/blog/open-weight-vs-closed-api-total-cost-ownership/`; `/blog/the-95-percent-number/` (how quoted numbers drift); `/tracker/`; sibling spokes U1, U5; `/inference/` (INFERENCE compendium).

## U4. Hyperscaler AI capex and free cash flow: who is paying for the build-out

- **Target keyword:** `AI capex free cash flow` (secondary: `Microsoft Alphabet capex 2024`, `hyperscaler depreciation useful life`)
- **Search intent:** Informational/investor. Finance-minded readers and MBA students judging whether AI spending pays back.
- **H1:** `Microsoft and Alphabet AI Capex Rose ~60% and Squeezed Cash Margins` (67)
- **Meta description:** `Alphabet capex rose 63% to $52B in 2024 and Microsoft's ~58% to $56B, trimming free cash flow margins. Why longer server lives flatter reported profit.` (151)
- **Reader question:** `How is the AI build-out affecting Big Tech's free cash flow?` (60)
- **Answer-first opener (51 words):** It is eating into it. In calendar 2024 Alphabet's capital expenditure rose about 63% to roughly $52 billion and Microsoft's about 58% to roughly $56 billion. Free cash flow margins slipped a few points at each. Reported profit held up partly because both had stretched server useful lives to six years.
- **H2 outline:**
  1. The capex numbers (table: company, 2023, 2024, growth, FCF margin before and after)
  2. Capex vs opex: why AI spend hits cash flow before it hits profit
  3. The depreciation lever: useful-life changes at Microsoft, Alphabet and Amazon
  4. What this means for enterprise buyers: pressure to monetise, price changes, commitments
  5. Counter-argument: cloud revenue growth and backlog may justify the spend
  6. Three numbers to watch in each quarterly filing
- **Claim / number / system:** BOND (from company filings), C2024: Microsoft capex +58% Y/Y to $56B, FCF margin from 30% to 27%; Alphabet capex +63% Y/Y to $52B, FCF margin from 23% to 21%.
- **Counter-argument:** Both companies report growing cloud revenue and large contracted backlogs, so capex may be demand-led. Amazon *shortened* some server lives in its 2024 10-K, which shows the depreciation story can cut both ways.
- **Verify before drafting:** Microsoft's fiscal year ends in June, so rebuild the calendar-2024 figure from quarterly 10-Qs, or use BOND's figure and label it as BOND's. Confirm whether capex includes finance leases. Confirm the useful-life changes and effective dates in each company's 10-K (Microsoft FY2023, Alphabet 2023, Amazon 2024).
- **Primary sources (≥3):**
  1. Alphabet Inc., Form 10-K for fiscal 2024 (SEC EDGAR). https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001652044&type=10-K
  2. Microsoft Corp., Form 10-K / 10-Q filings (SEC EDGAR). https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000789019&type=10-K
  3. Amazon.com Inc., Form 10-K for fiscal 2024 (server useful-life change). https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001018724&type=10-K
  4. BOND, *Trends: Artificial Intelligence* (May 2025). https://www.bondcap.com/reports/tai
- **Wikidata entities:** Microsoft `Q2283`; Alphabet Inc. `Q20800404`; Amazon `Q3884`; capital expenditure `Q302208`; free cash flow to firm `Q9297784`; depreciation (accounting) `Q114403`; hyperscale computing `Q13512512`.
- **Internal links:** hub; `/blog/anthropic-compute-commitments-enterprise-risk/`; `/blog/enterprise-ai-model-routing-cost-optimization/`; `/blog/54-percent-enterprises-fund-2027-ai-cutting-sga-staff/`; `/tracker/claim/anthropic-compute-commitments-2045/`; `/tracker/claim/menlo-ventures-176b-ai-spend-69-percent/`; `/inference/read/state-of-play/`; sibling spokes U1, U5.

## U5. Custom AI silicon: does Trainium2 really cut cost 30-40%?

- **Target keyword:** `Trainium2 vs GPU price performance` (secondary: `AWS Trainium cost`, `custom AI chips cost`)
- **Search intent:** Commercial investigation. Buyers weighing Bedrock or Trainium instances against Nvidia GPU instances.
- **H1:** `Trainium2 Promises 30-40% Better Price-Performance Than GPU Instances` (69)
- **Meta description:** `AWS claims Trn2 instances beat GPU-based EC2 instances on price-performance by 30-40%. What that baseline means, who benefits, and the software tax.` (148)
- **Reader question:** `Are AWS Trainium chips actually cheaper than Nvidia GPUs for AI?` (64)
- **Answer-first opener (53 words):** On AWS's own comparison, yes. The company says Trn2 instances deliver 30-40% better price-performance than its current GPU-based EC2 instances. That baseline is AWS's pricing, not a neutral benchmark. The saving reaches customers mainly through Bedrock prices and Anthropic's Project Rainier, and moving your own models means rewriting kernels for the Neuron SDK.
- **H2 outline:**
  1. The claim, and exactly what it compares (instance, generation, workload)
  2. Why hyperscalers build chips: margin capture and supply
  3. Who actually runs on Trainium: Anthropic's Project Rainier, Bedrock models
  4. The software tax: Neuron SDK, kernel ports, framework support
  5. Counter-argument: Nvidia's software ecosystem and resale value keep TCO close
  6. A buyer's rule: benefit from custom silicon through managed prices, don't port to it
- **Claim / number / system:** AWS (re:Invent, Dec 2024): Trn2 instances offer 30–40% better price-performance than current GPU-based EC2 P5e/P5en instances. The BOND pack cites Trainium sales rising 216% to $3.6B (projected).
- **Counter-argument:** Price-performance is measured on AWS's chosen workloads. Porting cost and slower access to new model architectures can wipe out the saving for anyone outside AWS's managed services.
- **Verify before drafting:** Confirm the exact baseline instances in the AWS launch post. The "216% to $3.6B" figure is a third-party projection quoted in BOND, so attribute it to its original analyst or drop it.
- **Primary sources (≥3):**
  1. AWS News Blog, Amazon EC2 Trn2 instances and Trn2 UltraServers now available. https://aws.amazon.com/blogs/aws/amazon-ec2-trn2-instances-and-trn2-ultraservers-for-aiml-training-and-inference-is-now-available/
  2. AWS Trainium product page. https://aws.amazon.com/ai/machine-learning/trainium/
  3. About Amazon, Project Rainier (Trainium2 cluster for Anthropic). https://www.aboutamazon.com/news/aws/aws-project-rainier-ai-trainium-chips-compute-cluster
  4. BOND, *Trends: Artificial Intelligence* (May 2025). https://www.bondcap.com/reports/tai
- **Wikidata entities:** Amazon Web Services `Q456157`; Amazon `Q3884`; Anthropic `Q116758847`; Nvidia `Q182477`; price/performance ratio `Q1756290`; AWS Trainium `not found`.
- **Internal links:** hub; `/blog/aws-bundles-claude-agents-1-dollar-ergo-bedrock/`; `/blog/anthropic-compute-commitments-enterprise-risk/`; `/blog/open-weight-vs-closed-api-total-cost-ownership/`; `/blog/reiner-pope-blackwell-roofline-fast-mode/`; `/tracker/claim/anthropic-compute-commitments-2045/`; sibling spokes U3, U4; `/inference/` (INFERENCE compendium).

## U6. Outcome-based pricing for AI agents: per-resolution and per-action models

- **Target keyword:** `outcome-based pricing AI agents` (secondary: `per resolution pricing`, `Agentforce flex credits`, `Intercom Fin pricing`)
- **Search intent:** Commercial. SaaS operators and buyers comparing pricing models for AI agents.
- **H1:** `Outcome-Based AI Pricing: $0.99 Resolutions vs $0.10 Agent Actions` (66)
- **Meta description:** `Intercom charges per resolution, Salesforce moved Agentforce to per-action credits, and Zendesk bills outcomes. Who carries the risk under each model.` (150)
- **Reader question:** `How do AI agent vendors charge per outcome, and who carries the risk?` (69)
- **Answer-first opener (51 words):** Vendors now bill for work done instead of seats. Intercom charges $0.99 for each conversation its Fin agent resolves. Salesforce moved Agentforce from $2 per conversation to Flex Credits worth about $0.10 per action. Zendesk prices automated resolutions. Whoever defines "resolved" controls the margin, so read that definition before you sign.
- **H2 outline:**
  1. Three units of pricing: seat, consumption (tokens and actions), outcome (resolutions)
  2. Vendor table: Intercom Fin, Salesforce Agentforce, Zendesk, Sierra (unit, price, definition)
  3. The definition problem: who decides what "resolved" means, and how disputes work
  4. Margin maths for the vendor: cost per resolution vs price per resolution
  5. Counter-argument: outcome pricing can raise bills sharply as automation succeeds
  6. A buyer's contract checklist: caps, audit rights, a clear definition of resolution
- **Claim / number / system:** Intercom Fin: $0.99 per resolution. Salesforce Agentforce: originally $2 per conversation, then Flex Credits from May 2025 at $0.10 per action (sold in packs of 100,000 credits for $500, 20 credits per action). Zendesk: outcome-based pricing for AI agents, announced 2024.
- **Counter-argument:** Budgets get harder to forecast. A successful deployment that resolves more tickets bills more, which is the opposite of the "cheaper as it scales" story. The HubSpot Breeze autopsy shows how per-resolution pricing pressures net revenue retention (NRR) from the vendor's side.
- **Verify before drafting:** Re-read each vendor's live pricing page on the day of drafting. Check the Flex Credit conversion (credits per action, price per pack) in the Salesforce press release. Zendesk may have changed terms since its 2024 announcement.
- **Primary sources (≥3):**
  1. Intercom pricing (Fin AI agent, per resolution). https://www.intercom.com/pricing
  2. Salesforce press release, Agentforce flexible pricing / Flex Credits (May 2025). https://www.salesforce.com/news/press-releases/2025/05/15/agentforce-flexible-pricing-news/
  3. Zendesk newsroom, outcome-based pricing for AI agents (2024). https://www.zendesk.com/newsroom/
  4. Sierra, *Outcome-based pricing for AI agents*. https://sierra.ai/blog/outcome-based-pricing-for-ai-agents
- **Wikidata entities:** Salesforce `Q941127`; Agentforce `Q138763922`; Zendesk `Q15401349`; software as a service `Q1254596`; unit economics `Q142220570`; Intercom (company) `not found`.
- **Internal links:** hub; `/blog/hubspot-breeze-outcome-pricing-nrr-autopsy/`; `/blog/salesforce-agentforce-autopsy/`; `/blog/mckinsey-outcome-based-pricing-billable-hour/`; `/blog/klarna-ai-customer-service-graded-honestly/`; `/tracker/claim/hubspot-breeze-72-percent-resolution/`; `/tracker/claim/mckinsey-25-percent-outcome-based-fees/`; `/inference/read/ai-casebook-preview/` (AI-first customer service PE case); sibling spokes U2, U7.

## U7. Cost per successful task: the unit that agent ROI should use

- **Target keyword:** `cost per task AI agent` (secondary: `AI agent cost benchmark`, `AI agents that matter cost`)
- **Search intent:** Informational/decision. Teams building an ROI case for an agent, and readers of leaderboards that ignore cost.
- **H1:** `Measure AI Agents in Cost per Successful Task, Not Cost per Token` (65)
- **Meta description:** `Princeton's AI Agents That Matter found simple baselines matching costly agents on accuracy at a fraction of the cost. How to compute cost per success.` (151)
- **Reader question:** `How should I measure what an AI agent really costs to run?` (58)
- **Answer-first opener (54 words):** Divide total spend by tasks completed correctly. Princeton's *AI Agents That Matter* showed leaderboards that ignore cost reward expensive agents: simple baselines such as retrying a cheap model matched complex agents on HumanEval accuracy at a fraction of the cost. Token price is an input. Cost per successful task is the number to report.
- **H2 outline:**
  1. The formula: (tokens × price + tool and infra costs) ÷ verified successes
  2. What *AI Agents That Matter* found: accuracy-cost Pareto curves vs leaderboards
  3. HAL: cost-reported agent leaderboards in practice
  4. Worked example: two agents, same accuracy, 10× cost difference (table)
  5. Where hidden costs hide: retries, reasoning tokens, human review, remediation
  6. Counter-argument: cost per task ignores value per task, and some tasks are worth $100 of tokens
  7. A one-page template to report agent unit economics
- **Claim / number / system:** Kapoor et al. (Princeton): on HumanEval, simple baselines (retry, warming, escalation) matched or beat complex agents such as Reflexion and LATS at much lower cost. The paper argues that accuracy should always be reported jointly with cost.
- **Counter-argument:** Optimising cost per task can push teams toward easy tasks. The right denominator is *value* delivered. A $5 agent run that saves an hour of an engineer's time is cheap, so pair cost per task with value per task.
- **Verify before drafting:** Take the exact cost multiples from the paper's Pareto figure, which reports dollar costs for specific agents. Check that HAL's current URL and its cost columns still exist.
- **Primary sources (≥3):**
  1. Kapoor, Stroebl, Siegel, Nadgir, Narayanan, *AI Agents That Matter*. https://arxiv.org/abs/2407.01502
  2. Holistic Agent Leaderboard (HAL), Princeton. https://hal.cs.princeton.edu/
  3. Kwa et al. (METR), *Measuring AI Ability to Complete Long Tasks*. https://arxiv.org/abs/2503.14499
  4. Jimenez et al., *SWE-bench* (task-level success definition). https://arxiv.org/abs/2310.06770
- **Wikidata entities:** Princeton University `Q21578`; AI agent `Q132451509`; unit economics `Q142220570`; large language model `Q115305900`.
- **Internal links:** hub; `/blog/budget-ai-costs-per-token-pricing/`; `/blog/enterprise-ai-agent-roi/`; `/blog/ai-coding-remediation-five-budgets/`; `/blog/ai-coding-20-percent-gains-developer-token-costs-10x/`; `/blog/citi-1-5b-devin-claim-vendor-roi-attribution-gaps/`; `/tracker/claim/activestate-93-output-94-remediation/`; `/tracker/claim/gartner-agentic-ai-cancellations-2027/`; `/tools/prompt-caching-calculator/`; sibling spokes U2, U6; cross-cluster H4, H8; `/inference/` (INFERENCE compendium).

## U8. When the cheapest model wins: gradient-boosted trees vs LLMs on tabular data

- **Target keyword:** `XGBoost vs LLM tabular data` (secondary: `tree-based models vs deep learning tabular`, `do you need an LLM for structured data`)
- **Search intent:** Decision. Analysts and data teams being pushed to "use AI" on spreadsheet-shaped problems.
- **H1:** `Gradient-Boosted Trees Still Beat Deep Learning on Most Tabular Data` (68)
- **Meta description:** `Benchmarks across 45 and 176 datasets found XGBoost-style trees matching or beating neural nets on tables, for far less. When an LLM earns its bill.` (148)
- **Reader question:** `Should I use an LLM or XGBoost for predictions on spreadsheet-style data?` (73)
- **Answer-first opener (57 words):** Start with gradient-boosted trees. Grinsztajn et al. benchmarked 45 tabular datasets and found tree ensembles such as XGBoost still beat deep learning on typical medium-sized tables. McElfresh et al., across 176 datasets, found the choice mattered less than tuning a strong tree baseline. They train in minutes on a CPU, at a fraction of LLM inference cost.
- **H2 outline:**
  1. What "tabular data" covers in an enterprise: CRM, ledgers, claims, transactions
  2. The benchmark evidence (table: study, datasets, finding)
  3. Why trees win: irregular functions, uninformative features, non-rotationally-invariant data
  4. The cost gap: CPU training and millisecond inference vs per-token LLM bills
  5. Counter-argument: TabPFN and tabular foundation models now win on small datasets, and LLMs help with messy text columns
  6. A decision rule: trees first, LLMs for unstructured fields, and evals deciding the rest
- **Claim / number / system:** Grinsztajn, Oyallon & Varoquaux (NeurIPS 2022 Datasets & Benchmarks, 45 datasets): tree-based models (XGBoost, random forests) stay state-of-the-art on medium-sized tabular data. McElfresh et al. (NeurIPS 2023, 176 datasets): light hyperparameter tuning of GBDTs often matters more than choosing NN vs GBDT.
- **Counter-argument:** TabPFN (Hollmann et al., *Nature*, Jan 2025) reports beating tuned tree ensembles on datasets of up to 10,000 samples in seconds. "Trees always win" is out of date for small tables. LLM features (embeddings of text fields) also feed trees well.
- **Verify before drafting:** McElfresh et al.'s headline is subtler than "trees win". It says the NN-vs-GBDT difference is often negligible and that tuning matters more. Quote it carefully. Check TabPFN's sample-size limit in the *Nature* abstract.
- **Primary sources (≥3):**
  1. Grinsztajn, Oyallon, Varoquaux, *Why do tree-based models still outperform deep learning on tabular data?* https://arxiv.org/abs/2207.08815
  2. McElfresh et al., *When Do Neural Nets Outperform Boosted Trees on Tabular Data?* https://arxiv.org/abs/2305.02997
  3. Hollmann et al., *Accurate predictions on small data with a tabular foundation model*, *Nature* (2025). https://www.nature.com/articles/s41586-024-08328-6
  4. Chen & Guestrin, *XGBoost: A Scalable Tree Boosting System* (KDD 2016). https://arxiv.org/abs/1603.02754
- **Wikidata entities:** XGBoost `Q23793561`; *XGBoost: A Scalable Tree Boosting System* `Q61632420`; gradient boosting `Q5591907`; tabular data `Q108855315`; large language model `Q115305900`.
- **Internal links:** hub; `/blog/airbnb-glowc-classifier-autopsy/` (35 ms classifiers); `/blog/fine-tuning-vs-prompting-when/`; `/blog/commonwealth-bank-ai-fraud-detection/`; `/blog/coinbase-onramp-fraud-agent-rlvr-autopsy/`; `/blog/uber-querygpt-text-to-sql-case-study/`; `/tracker/claim/airbnb-2b-classifier-1-percent-cost/`; `/tracker/claim/commonwealth-bank-fraud-losses-attribution/`; `/inference/read/kinds-of-ai/` ("Not all AI is ChatGPT"); sibling spokes U7; cross-cluster H7.

---

## Publication order (fits the 5-posts-a-week cap in PLAN section 6)

| Week | Harness | Unit economics | Why first |
|---|---|---|---|
| 1 | H4, H1 | U3, U2 | Highest-intent queries (SWE-bench grading, DeepSeek cost, API prices) and the strongest primary sources |
| 2 | H3, H5 | U7, U6 | U7 is the cluster's thesis piece. H3 links into the security cluster. |
| 3 | H6, H7, H2 | U4, U8 | H7 and U8 cross-link the two clusters |
| 4 | H8 | U1, U5 | Thinnest primary evidence; these need the most verification |

## Hub updates once spokes publish

- `topics.ts` → `harness-engineering.slugs`: append each H-spoke slug. Consider adding to the hub's
  `intro` the sentence "Start with how SWE-bench grades a patch (H4) if you build evals."
- `topics.ts` → `ai-unit-economics.slugs`: append each U-spoke slug. U7 (cost per successful task)
  is the natural "start here" for that hub.
- Add a tracker entry for each new checkable claim that holds up in verification. Candidates:
  `deepseek-r1-294k-training-cost` (U3), `trainium2-30-40-price-performance` (U5),
  `nvidia-105000x-energy-per-token` (U1). Each should then link back to its spoke.
