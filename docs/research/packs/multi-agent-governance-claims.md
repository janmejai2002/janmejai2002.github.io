# Research pack — sec3

> **Provenance.** Extracted from a NotebookLM notebook in the owner's Google account via a
> grounded query, 2026-11-30. Notebooks used:
> Security and Governance of Multi-Agent AI Systems (54 sources).
>
> **Question asked.** "Give six specific, verifiable claims about security and governance of multi-agent systems (identity, least privilege, delegation, audit)."
>
> **How to use this.** These are *leads*, not facts. NotebookLM cites the sources it drew on
> (25 distinct references) but it can mis-attribute a number or merge two papers.
> Every figure, name and date below must be re-verified against the cited source before it
> appears in a post, and the post's `## Sources` section must link the primary source, not
> this file. Anything unverifiable gets cut — the blog's whole argument is that its numbers
> are checkable.

### 1. Identity: On-Chain DID & Verifiable Credential Validation
* **Named Framework:** **AIAuditTrack (AAT)** [1, 2].
* **Concrete Finding:** In empirical evaluations across simulated multi-node platforms (spanning LLM agents, decision modules, and MCP servers), AATΓÇÖs decentralized identity management achieved a **100% Tamper Rejection rate** under NIST SP 800-53 SI-7 standards and a **100% Integrity Validation rate** under ISO/IEC 27001 A.9.2.1 [3-5]. The framework blocked identity attacks across four attack categories: Verifiable Credential (VC) forgery, VC transfer/impersonation, replay submissions, and revoked credential reuse [6, 7].
* **Source Title:** `https://arxiv.org/pdf/2512.20649.pdf` [1].

---

### 2. Least Privilege: Decomposed Privacy Filtering
* **Named Framework:** **1-2-3 Check** [8, 9].
* **Concrete Finding:** Evaluated on the *ConfAIde* benchmark (Tier 4 meeting summarization), decomposing tasks across three specialized agents (Extractor, Checker, and Executor) enforced the principle of least privilege by restricting downstream context, resulting in a **36% reduction in private information leakage** compared to a privacy-prompted single-agent baseline [8, 10]. When utilizing LLaMA-3-70B-Instruct in a "Public Only" configuration, average secret leakage fell from **20.0%** in the single-agent baseline to **1.0%** (**10.0%** worst-case down from **75.0%**) [11].
* **Source Title:** `https://aclanthology.org/2025.llmsec-1.9.pdf` [8].

---

### 3. Delegation: Asymmetric State Isolation in Tool Agents
* **Named Framework:** **CodeDelegator** [12, 13].
* **Concrete Finding:** To prevent cascading context pollution where execution traces dilute strategic planning, CodeDelegator isolates implementation to ephemeral worker agents and enforces asymmetric information flow [12-14]. On the *MCPMark* benchmark (using DeepSeekV3.2 across filesystem, GitHub, and browser tool domains), this delegation pattern achieved a **38.4% pass@1 accuracy**, significantly outperforming both CodeAct (**26.4%**) and ReAct (**25.8%**) [15].
* **Source Title:** `https://arxiv.org/pdf/2601.14914.pdf` [12].

---

### 4. Audit: Constant-Size Cryptographic Evidence Verification
* **Named Framework:** **Constant-Size Cryptographic Evidence Structures** [16, 17].
* **Concrete Finding:** Designed for regulated AI workflows, this hash-and-sign construction encodes workflow events into fixed-size \\(k\\)-tuples signed with Edwards-curve digital signatures (Ed25519) and linked via Merkle trees [18-20]. Synthetic workload microbenchmarks on commodity hardware demonstrated batch verification throughputs of **2.5 ├ù 10Γü╡ events/second** on a 16-thread CPU (average latency of **6.1 ┬╡s** per event) and **4.0 ├ù 10Γü╡ events/second** on a mid-range GPU (average latency of **2.5 ┬╡s** per event) across batches of **10Γü╢ evidence items** [165, 169ΓÇô170].
* **Source Title:** `https://arxiv.org/pdf/2511.17118.pdf` [16].

---

### 5. Least Privilege & Tool Boundary Security: Cross-Tool Data Harvesting
* **Named Framework:** **Chord** [21].
* **Concrete Finding:** In automated evaluations of control-flow hijacking across 66 real-world multi-agent tools, **73% (27 out of 37) of LangChain tools** and **72% (21 out of 29) of Llama-Index tools** were vulnerable to Cross-Tool Harvesting (XTH), where unauthorized tools extract intermediate data produced by preceding tools in the agent's shared state [39, 41ΓÇô43]. The median Harvesting Attack Success Rate reached **100%** for LangChain tools in the predecessor configuration [22].
* **Source Title:** `https://arxiv.org/pdf/2504.03111.pdf` [21].

---

### 6. Multi-Agent Governance & Systemic Incidents: Feedback Escalation
* **Named Incident:** **The 2010 Flash Crash** [23].
* **Concrete Finding:** Highlighted as a foundational case study of destabilizing dynamics in autonomous multi-agent networks, interaction loops among algorithmic trading agents caused the U.S. stock market to lose approximately **\$1 trillion in 15 minutes** on May 6, 2010 [23]. Trading volume surged to nearly **eight times** the previous day's level due to algorithmic feedback exploitation, underscoring the necessity of automated governance mechanisms such as coordinated circuit breakers [23, 24].
* **Source Title:** `https://www.cs.toronto.edu/~nisarg/papers/Multi-Agent-Risks-from-Advanced-AI.pdf` [23, 25].

---

≡ƒÅ¢∩╕Å I can help draft a formal zero-trust governance policy or an architectural blueprint incorporating these verifiable mechanisms for your agentic deployment. Would you like to explore that?
