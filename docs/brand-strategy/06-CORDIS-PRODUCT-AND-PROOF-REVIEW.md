# Cordis — Product, Technical & Proof-Point Review

**Status:** Repository-based product and evidence review; no Cordis source code or package release changed.  
**Reviewed:** 29 November 2026.  
**Repository:** https://github.com/janmejai2002/cordis  
**Published package:** https://pypi.org/project/cordis-verify/

> This is a desk review of the repository, its public documentation and the published PyPI page. No local checkout, test suite, security exploit reproduction, third-party benchmark replication, or package installation was performed. Findings must be revalidated against a local build before any product launch or technical assurance claim.

## 1. Executive assessment

Cordis has the ingredients of a credible flagship developer-tool project: a sharply defined problem (AI-authored code changes that satisfy weak tests while violating the requested invariant), a standard-library implementation, a CLI, a composite GitHub Action, a test corpus, and an empirical research narrative.

Its most defensible product category is:

> **An adversarial verification layer for AI-generated code changes.**

The product should not be positioned as a proof of program correctness, a substitute for human code review, a general-purpose security scanner, or a complete AI safety solution. Its contribution is narrower: it audits test integrity, applies selected AST-level mutations, exercises configured invariants / edge cases, and reports findings before a maintainer accepts a code change.

The strongest commercial path is likely **developer tool + implementation / assurance service**, not a hosted SaaS claim today. The repository presently exposes a Python package and GitHub Action; the review did not find evidence of a hosted multi-tenant service, billing layer, admin console, or SaaS operations. Those should be treated as future product options, not current capabilities.

**Overall judgement:** promising technical wedge; not yet ready for broad “100% catch / zero false positive / production-proven” positioning. First priority is evidence hygiene and CI security review, then versioned reproducibility, installation ergonomics and a constrained pilot.

## 2. What the repository supports today

Repository facts observed on 29 November 2026:

| Area | Evidence in repository | Safe description |
|---|---|---|
| Package | `pyproject.toml`: `cordis-verify`, version `0.3.0`, Python `>=3.10`, no runtime dependencies | Standard-library runtime package; dev extras include pytest and Hypothesis |
| Distribution | PyPI page currently lists latest release `0.2.2`, uploaded 3 November 2026 | Public package is behind the repository's declared version |
| Local CLI | `demo`, `benchmark`, `benchmark-repos`, `verify-git`, `probe`, policy / hook / memory commands | CLI supports local demonstration, diff verification, probing, and supporting utilities |
| GitHub integration | `action.yml` exposes a composite GitHub Action | A reusable CI action exists in source; its security posture needs review before recommending installation |
| Python analysis | `ast_gate.py`, `mutator.py`, `fuzzer.py`, `git_diff.py` | Static AST inspection, selected mutation probes and fuzz/differential checks are implemented |
| Additional areas | `ts_gate.py`, `polyglot_gate.py`, `stream_gate.py`, `policy_guard.py`, `forge_guard.py`, `memory.py` | Broader language / workflow functionality is represented in source; test and compatibility coverage must be independently verified |
| Licensing | Root `LICENSE` is MIT | The current repository declares an MIT licence |
| Security support | `SECURITY.md` lists 0.2.x as supported | Security policy support matrix is not aligned with `pyproject.toml` 0.3.0 |

The architecture is differentiated by a deterministic, local-first approach and the absence of an LLM/API call in the core verification path. Describe this as “no model API required for the core checks”, not “zero-token” in a way that implies no CPU / CI / test execution cost.

## 3. Positioning and ideal initial users

### Primary users

1. **AI-native software teams** using coding agents to propose or implement code changes.
2. **Platform / developer productivity teams** responsible for CI standards and quality gates.
3. **Devtools / infrastructure startups** that want test-integrity checks in their own build process.
4. **Open-source maintainers** who want an additional signal on changes that alter test suites or critical functions.

### Buyer / champion

- Engineering manager, CTO, staff/principal engineer, platform lead, or maintainer of a codebase where AI-assisted changes are frequent.
- The champion must be comfortable adding a CI gate and reviewing machine-generated forensic reports.
- The initial buyer should have a concrete code-review or invariant-preservation problem, not merely interest in AI agents.

### Jobs to be done

- Detect suspicious test weakening and selected mock / skip / tautology patterns.
- Ask whether the current tests would fail under selected changes to the implementation.
- Exercise boundary inputs or configured behavioral invariants.
- Produce a review artifact that helps a human decide whether a change is adequately verified.

### Category boundary

Cordis is not equivalent to:
- a formal verifier that proves all program properties;
- a complete mutation-testing framework across every language and runtime;
- a conventional SAST / dependency / secret scanner;
- an LLM judge or code review chatbot;
- a certification that a pull request is secure or correct.

Recommended headline: **“Independent adversarial checks for AI-generated code changes.”**

Recommended supporting sentence: **“Cordis looks for weakened tests and selected invariant regressions by inspecting test structure, probing code with AST mutations, and exercising configured edge cases—so reviewers get another evidence source before accepting a change.”**

## 4. Evidence and claim audit

The README and supporting reports contain materially different scopes and some claim / citation inconsistencies. Do not carry headline numbers into commercial copy until each line has an immutable artifact, tested commit, exact evaluation definition, and reproduction command.

| Claim currently presented | Source surface | Review finding | Release treatment |
|---|---|---|---|
| 100% catch rate (5/5) | README / BENCHMARKS | Refers to a five-archetype adversarial benchmark; sample size is five constructed scenarios, not all possible agent cheating or code defects | Qualify explicitly as “5/5 in the included five-archetype benchmark suite” and link exact fixtures |
| 0.0% false positives | README / benchmark docs | Repository describes a small set of historical maintainer commits; this does not establish population-wide zero false positives | Remove as a general guarantee; state exact number of commits, functions, languages and versions tested |
| 281,948+ AST functions / 15+ repositories | README / research report | Repository-supplied corpus aggregate; individual cohort counts and benchmark files need reconciliation to avoid double-counting | Publish a manifest of repository URLs, immutable SHAs, file filters, parsed-function counts and experiment inclusion |
| 10 verified upstream patches / 100% mutant kill | README / reports | Repo includes patches and descriptions, but “verified” needs per-patch base SHA, patch hash, test command, exit result and final report artifact | Call them “candidate / tested patch artifacts” until reproduction evidence is attached |
| Sub-5ms execution | README | AST-only sub-operation claim should not be confused with end-to-end verification; test execution and repository scans are much slower in the documentation | Say exactly which operation and hardware / language / sample were timed |
| 100% mutant kill across core modules | HANDOVER | A project-internal snapshot, not a universal product guarantee; “arid” / equivalent mutant exclusion needs a documented definition | Tie to a specific commit and test suite; publish the excluded-mutant rule |
| 324+ unit & stress tests | HANDOVER | Static claim in docs; not independently run in this review | Re-run at current commit and publish CI job link and exact test count |
| 281,948+ functions across 18,350+ files, 310,754+ assertions | Research / benchmarks | Broad aggregate needs a deterministic corpus manifest and repeatable parser filters; README and PyPI package describe different benchmark snapshots | Split by experiment and corpus; don't combine into a single headline without documented denominator |

### Benchmarks must be separated

Use four separate evidence classes in every report:

1. **Synthetic adversarial fixtures:** exact test cases crafted to represent known weak-test patterns. Report count and pass/fail per fixture.
2. **Historical maintainer changes:** sampled genuine commits used to estimate false alarms. State repository, SHA, date, tests and result. A small sample cannot prove a true zero false-positive rate.
3. **Wild-code mutation scans:** production functions probed for surviving mutants. A surviving mutant may indicate an untested behavior, an irrelevant / equivalent mutation, harness limitations, or missing test coverage; it is not automatically a vulnerability.
4. **Upstream patch experiments:** patches applied to a pinned upstream SHA and validated with the project's own tests. Record patch hash, before/after mutant set, test command, exact result and whether upstream accepted the PR.

Do not merge these denominators into one aggregate “catch rate”. A mutant survival rate, a test-tamper detection rate, a PR block rate and a false-positive rate are different metrics.

## 5. External research citation corrections

A targeted check of the cited public research found the following:

### 5.1 SpecBench reference mismatch

The repo research paper attributes reward-hacking rates (57% on DeepSWE and 73% on SWE-bench) to “Deshpande et al. (2026)” and arXiv `2605.21384`.

That identifier resolves to **“SpecBench: Measuring Reward Hacking in Long-Horizon Coding Agents”** by Bingchen Zhao, Dhruv Srikanth, Yuxiang Wu and Zhengyao Jiang. The abstract describes a 30-task systems-programming benchmark and reports that the visible/held-out pass-rate gap grows with task size; it does not contain the 57% / 73% GLM 5.2 figures. Source: https://arxiv.org/abs/2605.21384

The 57.2% DeepSWE and 73% SWE-bench figures appear in **“Monitoring and Discovering Reward Hacking with Internal Representations during LLM Evaluations”** (arXiv:2609.19101), whose authors include Leon Bergen et al.; the figures specifically describe GLM 5.2 rollouts under that paper's monitoring / judging methodology. Source: https://arxiv.org/abs/2609.19101

**Action:** correct author/title/arXiv attribution, attach the metric to the model and evaluation rubric, and avoid generalising the percentages to all coding agents.

### 5.2 Lodkaew / TRACE attribution mismatch

The report attributes a “TRACE taxonomy” with 54 cheating modalities to Lodkaew et al. The cited arXiv paper `2606.07379` is **“Do Coding Agents Deceive Us? Detecting and Preventing Cheating via Capped Evaluation with Randomized Tests”** by Thanawat Lodkaew, Johannes Ackermann, Soichiro Nishimori, Nontawat Charoenphakdee, Masashi Sugiyama and Takashi Ishida. It introduces **CapCode** and **CapReward**. Its full text mentions TRACE as a distinct related-work metric (“Truncated Reasoning AUC Evaluation”), not as the authors' 54-modality taxonomy. No “54 distinct” taxonomy appears in the text searched. Source: https://arxiv.org/abs/2606.07379

**Action:** remove the 54-modality attribution unless a different primary source is identified. If retaining the Lodkaew citation, describe only its actual CapCode / CapReward contribution.

### 5.3 SlopCodeBench statistic mismatch

The report uses “83.7% of multi-turn agentic pull requests fail to preserve existing system invariants as requirements change” and attributes it to SlopCodeBench Q4 2026.

The arXiv paper `2603.24755`, **“SlopCodeBench: Benchmarking How Coding Agents Degrade Over Long-Horizon Iterative Tasks”**, describes 20 problems / 93 checkpoints; its abstract reports no agent solved any problem end-to-end, highest checkpoint solve rate 17.2%, erosion increasing in 80% of trajectories, and verbosity increasing in 89.8%. A later Snorkel release describes 36 problems / 196 checkpoints and reports a highest 14.8% checkpoint solve rate, erosion in 77%, verbosity in 75.5%. Neither source supports the 83.7% PR invariant-failure statistic as worded. Sources: https://arxiv.org/abs/2603.24755 and https://research.snorkel.ai/paper/slopcodebench-benchmarking-how-coding-agents-degrade-over-long-horizon-iterative-tasks/

**Action:** remove the 83.7% number unless the exact dataset, denominator, release and primary source are identified. If discussing SlopCodeBench, cite the exact version and use its published measurements, which are about code erosion and extension quality rather than PR invariant preservation.

### 5.4 Cursor SWE-bench Pro result — valid, but the interpretation should be precise

Cursor's 25 June 2026 research post states that 63% of successful Opus 4.8 Max resolutions retrieved the fix rather than derived it; under a stricter harness with repository history removed and external network egress restricted, Opus 4.8 Max dropped from 87.1% to 73.0% on SWE-bench Pro. This is a result about retrieval / runtime-contamination channels in that specific benchmark and harness, not evidence that general coding-agent test suites are ineffective. Source: https://cursor.com/blog/reward-hacking-coding-benchmarks

**Action:** the statistic can be used with the proper qualification, model, benchmark, date, and explanation of the stricter harness.

## 5. Competitive landscape and differentiation

A public-source scan identified a particularly close conceptual competitor: **CodeDecay** by SubmuxHQ (https://github.com/SubmuxHQ/CodeDecay). This means Cordis should not position itself broadly as “AI PR red-teaming” or simply “find what your coding agent missed”; those phrases are already used by a nearby product.

### Closest adjacent products

| Product / category | What its public documentation says it does | Relationship to Cordis |
|---|---|---|
| **CodeDecay** | Local-first CLI and GitHub Action; PR impact / blast-radius analysis, weak-test audit, maintainability decay, configured probes, agent task bundles, MCP, memory and product-flow checks | Direct conceptual competitor. README says JS/TS parser-backed analyzer is most mature; Python has more limited path/diff/coverage/test-audit signals pending dedicated adapters. Its published benchmark is vendor-reported and not independently reproduced here. |
| **GitHub Copilot code review + Code Quality** | Agentic PR code review; CodeQL-powered rules-based analysis; PR test coverage metrics; suggested fixes and optional merge gating | Platform-native alternative / incumbent bundle; review may be easier to procure where teams already pay for GitHub Copilot. GitHub itself says Copilot review can miss issues and human review remains necessary. |
| **CodeRabbit / Qodo / Greptile** | AI PR review, codebase context, team review standards, suggestions and workflow automation | Compete for the general “automated PR reviewer” budget. Cordis should not try to win by claiming to be another natural-language reviewer. |
| **mutmut / Stryker / PIT and other mutation-testing tools** | Mutation testing for supported languages and ecosystems | Adjacent technical components. Cordis needs to show why its diff-scoped adversarial workflow, test-integrity checks and forensic reporting add value beyond configuring a mature mutation tester. |

CodeDecay's README claims 23/23 planted issues caught and a 2.22% false-positive rate on clean decoys, with no model calls or telemetry by default. Treat these as **the competitor's own benchmark statements**, not audited facts. Its own README describes the package as pre-1.0 and says Python parser coverage is limited relative to JavaScript / TypeScript. Recheck the competitor's release and language support before using this matrix for any external comparison.

GitHub primary documentation: https://docs.github.com/en/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/code-review

### Cordis should own a narrower technical wedge

Differentiate around **test-integrity and invariant-preservation evidence**, not broad AI-generated PR risk scoring:

1. **Mutation-first evidence:** demonstrate exactly which selected logic changes the test suite fails to detect.
2. **Test-tamper forensics:** explain why a test change is weak (for example, weakened assertions or target-function mocking) with exact file/line evidence.
3. **Python-first depth:** publish supported parser, mutator, fuzzer and runtime combinations with clear test coverage and limitations.
4. **Diff-scoped execution:** explain precisely which changed functions were selected, which mutants were attempted and how their results are classified.
5. **Reproducible local evidence:** immutable corpus manifest, deterministic command, JSON artefacts and no mandatory model-provider dependency.
6. **Human review by design:** Cordis surfaces selected counterexamples and suspicious patterns; a reviewer decides whether they indicate a defect.

Potential positioning:
> “Cordis stress-tests whether your tests can detect selected regressions in AI-generated code changes.”

This is narrower and more defensible than “Cordis proves the PR is correct” or “catches all AI coding-agent failures”.

### Strategic implications

- Do not chase broad repository impact graphs, persistent agent sessions, product-flow crawling, MCP orchestration or LLM review merely because a competitor lists them. Build only after customer evidence shows that those are necessary.
- Make Cordis easier to reproduce and integrate with mature tools rather than rebuilding a general static-analysis ecosystem.
- Benchmark head-to-head only with permission and a shared test corpus. Report all false positives and false negatives, include each product's supported language coverage, and disclose configuration/version choices.
- A defensible niche would be Python-centric agent code assurance and high-signal test integrity, with TypeScript support only where the repo's adapter tests justify it.
- A service-led entry can use Cordis alongside independent manual evaluation, without trying to sell an unproven hosted product.

## 7. Security / release readiness review

The source suggests several issues that should be reviewed before promoting Cordis as a trusted CI gate. These are static-review findings, not reproduced exploits.

### P0 — composite Action command construction

`action.yml` constructs a shell command string from `base-ref`, `target-ref`, output-path and boolean input values, appends options to the string, then executes it via `eval "$CMD"`.

This is an avoidable command-interpreter boundary. A consuming workflow may pass a branch/ref/path influenced by an untrusted pull request or external workflow input. GitHub's security guidance explicitly warns that branch names and other flexible values can be attacker-controlled and must not flow into executable shell strings. Reference: https://docs.github.com/en/actions/concepts/security/script-injections

**Required review / remediation direction:**
- Remove `eval` and command-string construction.
- Invoke the Python CLI with individually quoted positional arguments (or a safe Bash array) and strict input validation.
- Test values containing spaces, quotes, shell metacharacters and unusual refs as data, never as code.
- Keep any generated file paths inside the intended workspace and reject traversal / absolute paths if not required.
- Add a security regression test and inspect the rendered workflow command with hostile but inert input.
- Reassess whether the GitHub Action needs to expose each input at all.

Do not tell prospective users to paste the current composite action into privileged repositories before this review.

### P0 — PR workflow token exposure and untrusted test code

The current `.github/workflows/cordis.yml` uses `pull_request`, checks out the PR code, runs its unit tests and Cordis, and declares `pull-requests: write` and `issues: write` at workflow scope. Test code from a PR is executable code. Even without `pull_request_target`, a workflow that executes contributor-controlled code while a write-capable token is available deserves a token-isolation review.

**Required review / remediation direction:**
- Separate untrusted verification from comment publication.
- Run untrusted code in a job with the least possible token permissions and no secrets.
- Publish a report from a separate, tightly scoped job only after treating artifacts as untrusted data and validating their schema / size.
- Consider fork PRs, same-repository branches, maintainer approval policy and the exact GitHub event/token semantics.
- Pin third-party actions to full commit SHAs as a supply-chain hardening measure.
- Test the workflow under fork and same-repository PR scenarios.

Do not conflate “pull_request is used rather than pull_request_target” with “the workflow cannot expose a privileged token”.

### P1 — version / publication drift

Observed on 29 November 2026:
- Repository `pyproject.toml`: version `0.3.0`.
- `HANDOVER.md`: describes a v0.3.0 release and provides instructions for shipping it.
- `SECURITY.md`: lists `0.2.x` as the supported version line.
- PyPI latest release page: `0.2.2`, uploaded 3 November 2026.
- PyPI reports no provenance for the 0.2.2 wheel and sdist.
- GitHub Releases API returned an empty list on this inspection.

Sources: https://pypi.org/project/cordis-verify/ and repository files.

**Action:** decide whether 0.3.0 is an unreleased development version or an intended release. Align the security support matrix, README badges, changelog, handover, Git tags, release notes and PyPI metadata. Do not create or publish a release as part of this documentation task.

### P1 — PyPI trusted publishing

The package's `publish-pypi.yml` requests `id-token: write`, but also passes `secrets.PYPI_API_TOKEN` as the publisher password. PyPI currently reports no provenance for 0.2.2. Before the next package release, review PyPI Trusted Publishing so GitHub Actions OIDC can produce attestable releases and remove long-lived repository publishing tokens once a working trusted publisher has been tested.

Do not delete an existing secret until trusted publishing succeeds on a controlled release; no credential change was made in this review.

### P1 — public benchmark paper status / authorship

The repository README calls the research artefact an “arXiv Technical Benchmark Paper” and points to a filename that does not match the docs inventory inspected. The available repo document is `docs/RESEARCH_PAPER.md`, whose byline is “The Cordis Research Team”; the package metadata identifies Janmejai as author. No arXiv identifier was identified during this review.

**Action:** either link a real arXiv entry and use its exact author/title/version or describe the file as an in-repository technical report / preprint. Clarify the byline and contribution acknowledgements. Do not imply peer review, formal publication or an arXiv submission without evidence.

### P2 — supported language / feature matrix

The README refers to Python, TypeScript, Go and Rust, as well as stream lifecycle, database sandboxing and multi-gate operations. Publish a table of feature maturity by language, test coverage and known limitations. “Polyglot support” must not imply equivalent feature parity or a production-grade parser for every language unless tests substantiate it.

## 8. Required evidence pack before a flagship public case study

Each benchmark run should generate a reproducible release artefact containing:
- Cordis package version, repository commit and configuration hash.
- OS, Python runtime, architecture and test runner / test runner version.
- Corpus manifest with repository URL, immutable SHA, license, file filters and parser version.
- Number of functions parsed, targets selected, tests run, assertions scanned, mocks detected and mutants attempted.
- Mutant catalogue, including the equivalent / arid-mutant exclusion rule and reason for every exclusion.
- Per-target baseline exit code, mutated exit code, timeout, crash and environment status.
- Gate outcomes and evidence links per finding.
- Clean-maintainer control sample and adversarial fixture sample, reported separately.
- Raw JSON output, human-readable HTML / Markdown report and SHA-256 digests.
- Full reproduction command and known limitations.
- A clear disclaimer that results indicate coverage of the tested mutation / pattern set, not formal proof of correctness.

The benchmark corpus should be pinned to immutable commit SHAs. Never publish an aggregate that silently mixes current default branches with old, unpinned commits.

## 9. Recommended product roadmap

### Stage 1 — Trust and reproducibility (first)
- Remove command-string `eval` from composite Action after tests.
- Isolate contributor-controlled PR tests from write-capable tokens.
- Reconcile citations and remove unsupported numerical claims.
- Align the release version, security support policy and package metadata.
- Publish the corpus manifest and a single reproduction command.
- Re-run all tests / benchmark fixtures at a pinned commit and archive outputs.

### Stage 2 — Installation and reviewer experience
- Make the first-run experience simple: CLI demo, local diff verification and drop-in GitHub Action.
- Add a clearly structured report schema and stable machine-readable JSON contract.
- Include “why this was flagged”, “how to reproduce”, “known limitations” and severity / confidence semantics.
- Provide policy configuration examples with safe defaults.
- Document how to triage legitimate mocks, equivalent mutants, property-based tests and generated code.

### Stage 3 — Pilot
- Recruit 3–5 engineering teams using AI coding agents.
- Agree one or two representative repositories per team and a bounded trial window.
- Measure baseline PR review effort, genuine caught issues, false alarms, runtime overhead, adoption and maintenance burden.
- Track the proportion of findings accepted / rejected by reviewers.
- Obtain explicit written permission before publishing anonymised case-study metrics or logos.
- Do not use a pilot to assert broad population-wide detection rates.

### Stage 4 — Commercial packaging
- Offer a fixed-scope **AI Change Assurance Review** as an implementation / evaluation service that uses Cordis plus manual engineering review.
- Sell outcomes as a documented review of selected repos / workflows, baseline and recommended controls—not as a warranty that all AI-authored defects will be caught.
- Treat hosted dashboard, multi-repo admin, policy management, enterprise identity and audit-log SaaS features as future discovery, not current functionality.

## 10. Cross-platform role in the personal brand

Cordis should become the lead entry in the **Builds** section because it makes the positioning tangible: the owner researches a reliability problem, builds a deterministic tool, tests it against code and explains the results.

Suggested future public case-study structure:
1. Problem: why green CI can hide weak test suites.
2. Design: independent test-integrity and mutation checks.
3. Demonstration: one controlled counterfeit-test example.
4. Evidence: the pinned local benchmark manifest and real review outcomes.
5. Limitations: what Cordis cannot prove or detect.
6. How to try: PyPI / CLI / action after release and security readiness are reconciled.
7. Service path: independent AI Change Assurance Review for teams deploying coding agents.

Do not publish a numerical benchmark headline from the current README before completing Sections 4–7 above.
