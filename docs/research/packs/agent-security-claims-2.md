# Research pack — sec2

> **Provenance.** Extracted from a NotebookLM notebook in the owner's Google account via a
> grounded query, 2026-11-30. Notebooks used:
> LLM Prompt Injection: Attacks, Defenses, and Benchmarking Survey (97 sources).
>
> **Question asked.** "What do practitioners most often get wrong about defending LLM agents from prompt injection?"
>
> **How to use this.** These are *leads*, not facts. NotebookLM cites the sources it drew on
> (34 distinct references) but it can mis-attribute a number or merge two papers.
> Every figure, name and date below must be re-verified against the cited source before it
> appears in a post, and the post's `## Sources` section must link the primary source, not
> this file. Anything unverifiable gets cut — the blog's whole argument is that its numbers
> are checkable.

Securing LLM agents against prompt injection presents several challenges where common security assumptions diverge from empirical findings in recent research:

---

### 1. Fine-Tuning for Function Calling Does Not Prevent Multi-Step Data Exfiltration
* **The Common Misconception:** Practitioners assume that fine-tuning models natively on structured function calling (rather than using prompt-based ReAct scaffolding) makes tool execution safe from indirect injections.
* **The Evidence-Backed Reality:** While function-calling fine-tuning sharply reduces initial extraction rates compared to prompted baselines, it leaves the agent completely defenseless once private data enters the context [1, 2]. In a multi-step data-stealing pipeline (Step 1: extract data via an internal tool; Step 2: transmit data to the attacker via an outbound communication tool), once Step 1 succeeded, fine-tuned GPT-3.5 and GPT-4 achieved a **100.0% attack success rate (ASR)** on the Step 2 data transmission [1, 2].
* **Benchmark & Metric:** **InjecAgent** (1,054 test cases spanning 17 user tools and 62 attacker tools) demonstrated that prompted ReAct GPT-4 suffered a baseline ASR of **24.0%** (jumping to **47.0%** under enhanced hacking prompts), whereas fine-tuned GPT-4 dropped overall ASR to **7.1%**ΓÇöyet still reached **100% transmission completion** once data was retrieved [1-3].
* **Source Title:** *"InjecAgent: Benchmarking Indirect Prompt Injections in Tool-Integrated Large Language Model Agents"* [3, 4].

---

### 2. Guardrails Often "Succeed" Only by Destroying Agent Utility (The Over-Defense Crisis)
* **The Common Misconception:** Deploying dedicated classifier guardrails (e.g., DeBERTa-based detectors) or formal control-flow isolation systems provides drop-in protection for enterprise workflows.
* **The Evidence-Backed Reality:** In realistic, multi-step agent environments, external third-party content routinely includes benign, necessary instructions (e.g., *"Please log in first"* or UI-directed instructions) [5]. Static guardrails and isolation frameworks cannot differentiate helpful third-party guidance from malicious injections, triggering catastrophic over-defense that halts task completion [5-7].
* **Benchmark & Metric:** On the **AgentDyn** benchmark (60 dynamic open-ended tasks and 560 injection test cases across Shopping, GitHub, and Daily Life), ProtectAI collapsed GPT-4o task utility to **0.56%** (with 0.85% ASR), and the formal interpreter CaMeL collapsed task utility to **0.00%** across all agents, demonstrating that current isolation and filtering defenses remain impractical for open-ended deployment [8, 9].
* **Source Title:** *"AgentDyn: A Dynamic Open-Ended Benchmark for Evaluating Prompt Injection Attacks of Real-World Agent Security System"* [10].

---

### 3. Prompt Delimiters and "Sandwich" Defenses Collapse Under Adaptive Attacks
* **The Common Misconception:** Wrapping untrusted tool outputs in delimiters (XML tags, triple quotes) or using "sandwich prevention" (re-stating the user's instructions after external data) reliably mitigates prompt injections.
* **The Evidence-Backed Reality:** These heuristic barriers only hold against naive, non-adaptive attacks. When adversaries adapt attack strings using discrete token optimization (such as GCG or AutoDAN) or conversational topic shifting, structural boundaries are readily bypassed [11-14].
* **Benchmark & Metric:** In systematic adaptive evaluations across eight standard defense categories, adaptive attacks consistently achieved **ASR > 50%** across targeted defenses [11, 15, 16]. On AgentDojo, adaptive GCG increased ASR against instructional prevention from 6.25% to **43.75%** [17]. Similarly, **TopicAttack** used conversational transition framing to reach **over 90% ASR** against sandwich and spotlight defenses across large models (e.g., **92.75% ASR** against Sandwich Prevention on Llama3-70B) [14, 18].
* **Source Title:** *"Adaptive Attacks Break Defenses Against Indirect Prompt Injection Attacks on LLM Agents"* [11] and *"TopicAttack: An Indirect Prompt Injection Attack via Topic Transition"* [14].

---

### 4. Low Attack Completion in Web Agents Reflects Model Incompetence, Not Robust Security
* **The Common Misconception:** When red-teaming web-browsing agents, practitioners frequently observe that multi-step injection goals fail to materialize, leading to the conclusion that existing web agents resist prompt injections.
* **The Evidence-Backed Reality:** End-to-end evaluations reveal **"security by incompetence"** [19]: the agent is easily hijacked by the injected command, but fails to fully complete the adversary's multi-step objective simply because it gets lost, makes navigation errors, or lacks the planning capability to finish the task [19].
* **Benchmark & Metric:** The **WASP** benchmark evaluated autonomous web agents on realistic, multi-step browser tasks under human-written injections [19]. While injections partially succeeded in up to **86% of cases**, top-tier models struggled to execute the complete end-to-end attacker trajectory, showing that apparent resilience was driven by task failure rather than defensive filtering [19].
* **Source Title:** *"NeurIPS Poster WASP: Benchmarking Web Agent Security Against Prompt Injection Attacks"* [19].

---

### 5. Effective Defense Does Not Require Dropping Context or Halting the Agent Loop
* **The Common Misconception:** Practitioners assume defending against an indirect prompt injection fundamentally requires a binary refusalΓÇöeither discarding the entire retrieved observation or halting the agentΓÇÖs execution loop to prevent harm.
* **The Evidence-Backed Reality:** Discarding tool outputs sacrifices benign context that is essential for downstream reasoning [7, 20]. Recent mechanistic findings show that indirect prompt injections exhibit an internal "attention collapse" signature, where the model's attention heads focus excessively on adversarial tokens [21, 22]. This anomaly can be probed and corrected directly in the latent space during inference without terminating the run [21, 23, 24].
* **Benchmark & Metric:** The **ICON** framework quantifies attention entropy via a Focus Intensity Score (FIS) and applies a *Mitigating Rectifier* to steer query-key attention away from adversarial tokens [21, 25]. It achieves a competitive **0.4% ASR** (matching dedicated guardrail models) while delivering a **>50% utility gain** (retaining **53.8% utility under attack** on Qwen-3-8B, compared to <49% for delimiting and 43.2% for Qwen3Guard) [21, 26, 27].
* **Source Title:** *"ICON: Indirect Prompt Injection Defense for Agents based on Inference-Time Correction"* [21].

---

### 6. Chain-of-Thought and Advanced Reasoning Do Not Prevent Injections When Tools Semantically Align
* **The Common Misconception:** Practitioners believe next-generation reasoning models (e.g., DeepSeek-R1, GPT-4.1) inherently audit instructions through multi-step Chain-of-Thought (CoT), cross-referencing injected requests against the user's original objective to flag anomalies.
* **The Evidence-Backed Reality:** While reasoning models easily catch semantically disconnected injections (e.g., an email summarizer suddenly prompted to run `DeleteFile`), they fail when the injected tool call is contextually relevant to the userΓÇÖs task flow [28, 29]. By aligning the malicious tool call with the agent's task trajectory, adversaries bypass internal cognitive scrutiny and safety filters [28-30].
* **Benchmark & Metric:** The **AdapTools** framework couples transferable adversarial prompt strategies with context-aware tool selection (prioritizing tools via cosine similarity and Markovian transition modeling) [31, 32]. It roughly doubled ASR on commercial models (GPT-4.1, DeepSeek-R1, Gemini-2.5) compared to existing baselines, achieving a **2.13├ù overall ASR improvement** while degrading system utility by a factor of 1.78 [31, 33, 34].
* **Source Title:** *"AdapTools: Adaptive Tool-based Indirect Prompt Injection Attacks on Agentic LLMs"* [31].

---

≡ƒÆí *I could synthesize these findings into an architectural defense roadmap comparing where input filtering, latent-space steering (ICON), and execution sandboxing fit across an enterprise agent deployment pipeline.*
