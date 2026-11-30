# Research pack — harness1

> **Provenance.** Extracted from a NotebookLM notebook in the owner's Google account via a
> grounded query, 2026-11-30. Notebooks used:
> Harness Engineering: Autonomous Agent Runtimes & Test Harnesses (56 sources).
>
> **Question asked.** "List the eight most specific, verifiable claims about agent runtime harness design: sandboxes, test harnesses, retries, evaluation gates, context management."
>
> **How to use this.** These are *leads*, not facts. NotebookLM cites the sources it drew on
> (39 distinct references) but it can mis-attribute a number or merge two papers.
> Every figure, name and date below must be re-verified against the cited source before it
> appears in a post, and the post's `## Sources` section must link the primary source, not
> this file. Anything unverifiable gets cut — the blog's whole argument is that its numbers
> are checkable.

### 1. Hardware Sandbox Boot & Density Overhead
* **Claim:** Eliminating legacy hardware emulation down to four VirtIO devices allows hardware-isolated microVM sandboxes to boot into guest userspace in under 5 milliseconds with less than 5 MiB of RAM overhead per instance [1, 2].
* **Concrete Number / Named System:** **AWS Firecracker MicroVM** (<5 ms boot time, <5 MiB RAM overhead, 4 VirtIO drivers, ~20 Seccomp-BPF filtered syscalls) [1, 2].
* **Source Title:** `03_mcp_and_sandboxing_specifications.txt` and `NSDI '20 - Firecracker: Lightweight Virtualization for Serverless Applications` [3, 4].

---

### 2. Interface Engineering vs. Raw Shell Execution
* **Claim:** Replacing an unconstrained Linux bash shell with a specialized Agent-Computer Interface (ACI) featuring windowed viewing, bounded search, and pre-commit linting increases repository issue resolution by more than 6-fold on the same underlying model [5, 6].
* **Concrete Number / Named System:** **SWE-agent with GPT-4 Turbo** (12.47% on the full 2,294-task SWE-bench and 18.00% on Lite, compared to <2% and 11.00% respectively for the raw shell baseline) [5-7].
* **Source Title:** `SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering` [8, 9].

---

### 3. Edit Recovery Collapse in Retry Loops
* **Claim:** An agent's likelihood of successfully modifying code plummets after incurring a single failed edit, resulting in a 42.8% probability of permanent non-recovery once caught in an edit error loop [10, 11].
* **Concrete Number / Named System:** **SWE-agent Edit Recovery Dynamics** (90.5% baseline success probability drops to 57.2% after a single failed edit; 51.7% of trajectories encounter at least one failed edit) [10, 11].
* **Source Title:** `SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering` [8, 9].

---

### 4. Dual-Gate Mathematical Verification Invariant
* **Claim:** Automated evaluation harnesses enforce a strict mathematical dual gate where candidate patches must achieve 100% resolution on reproduction tests while maintaining 100% pass invariance on pre-existing regression test suites [12-14].
* **Concrete Number / Named System:** **SWE-bench Dual-Tier Test Suite** (\\(\text{FAIL\_TO\_PASS} = 100\%\\) and \\(\text{PASS\_TO\_PASS} = 100\%\\) across 2,294 task instances; any single regression yields an overall score of 0) [12-14].
* **Source Title:** `04_swe_bench_and_eval_harnesses.md` and `HARNESS_ENGINEERING_MASTER_GUIDE.md` [15, 16].

---

### 5. Infinite Context Streaming via Attention Sinks
* **Claim:** Permanently reserving exactly four initial attention sink tokens alongside a sliding window in the Key-Value (KV) cache prevents Softmax normalizer collapse and stabilizes language model perplexity across millions of streaming tokens without fine-tuning [17-20].
* **Concrete Number / Named System:** **StreamingLLM** (4 initial attention sink tokens, constant \\(O(1)\\) memory consumption, stable perplexity across 4,000,000+ continuous tokens) [18, 20, 21].
* **Source Title:** `[2309.17453] Efficient Streaming Language Models with Attention Sinks` and `02_caching_and_context_engineering_talks.md` [22, 23].

---

### 6. Volatility-Ordered Prompt Caching Economics
* **Claim:** Structuring agent context from zero-volatility system instructions to dynamic tails maintains exact token prefixes, cutting input token costs by 90% and slashing Time-To-First-Token (TTFT) by up to 85%ΓÇô95% [24-26].
* **Concrete Number / Named System:** **Provider Prompt Caching** (90% read discount, 85%ΓÇô95% TTFT reduction, 1,024-token minimum threshold, 5-minute rolling TTL) [24-27].
* **Source Title:** `02_token_budgeting_and_compaction_architectures.md` and `02_prompt_caching_and_context_compaction.md` [15, 28].

---

### 7. Control-Plane Gate Latency & Calibration via RLCD
* **Claim:** Decoupling control-plane decisions and safety circuit breakers to non-autoregressive bidirectional encoders trained with proper scoring rules accelerates evaluation by over 60-fold while driving Expected Calibration Error down below 2.5% [29-32].
* **Concrete Number / Named System:** **TypeSafe AI Jev / Laya-Large 421M (ModernBERT)** (8.2msΓÇô33.4ms GPU latency and 1.8%ΓÇô2.3% ECE, compared to 2,450ms+ latency and 14.2% ECE on uncalibrated models like GPT-4o and Claude 3.5 Sonnet) [30-32].
* **Source Title:** `06_jev_and_rlcd_decision_engines.md` and `SYSTEM_ONE_NPU_GUIDE.md` [33, 34].

---

### 8. Microkernel OS Scheduling & Multi-Agent Throughput
* **Claim:** Encapsulating LLM instances as operating system CPU cores and scheduling system calls through a centralized kernel scheduler prevents GPU allocation failures and boosts multi-agent execution throughput by up to 2.1-fold [35-37].
* **Concrete Number / Named System:** **AIOS Kernel** (up to 2.1├ù higher execution throughput on Reflexion/Llama-3.1-8B, with an 80% RAM threshold triggering LRU-K memory swapping to disk) [35, 37, 38].
* **Source Title:** `01_aios_agent_microkernel_os.md` [39].

---

≡ƒÆí Would you like to inspect the exact Docker seccomp-BPF profile or the mathematical formulation of the Brier score loss used to train these calibrated evaluation gates?
