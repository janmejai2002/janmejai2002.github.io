---
title: 'Razorpay Cut Security Triage From 750 Hours to 2 With 29 AI Skills'
description: 'Razorpay cut SAST security triage from 750 hours to 2 and tokens from 50K to 2.5K by loading 2 to 4 of 29 sub-skills per finding.'
pubDate: 2027-01-02
publishedAt: '2027-01-02T14:31:19.119Z'
track: case-studies
question: 'How do you stop AI security triage from drowning in false positives?'
heroImage: '../../assets/art/razorpay-ai-security-triage-750-hours-to-2-hours-light.webp'
heroImageDark: '../../assets/art/razorpay-ai-security-triage-750-hours-to-2-hours-dark.webp'
heroAlt: 'A tall dark block representing all 29 security skills loaded at 50,000 tokens sits left of a grey horizontal router beam, and to the right sit two small dark blocks and one small amber block representing the 2,500-token verdict.'
readingTime: '8 min read'
notionId: '446ced67-050a-814d-a13b-dec971419d5d'
---
<div class="tldr">

## Executive TL;DR

- **Triage fell from 750 hours to 2 hours:** Razorpay's Autonomous Security Special Ops engine compressed static-analysis (SAST) triage from 750 hours to 2 hours, a 375x reduction on the headline hours ([Razorpay Engineering, Jun. 9, 2026](https://engineering.razorpay.com/from-750-hours-to-2-hours-ai-powered-security-triage-at-razorpay-c8baeac3a1d3)).
- **Progressive skill loading cut tokens 20x:** Loading 2 to 4 relevant sub-skills instead of all 29 dropped tokens per finding from roughly 50,000 to 2,500, reducing both cost and context-overload hallucinations ([Razorpay Engineering, Jun. 9, 2026](https://engineering.razorpay.com/from-750-hours-to-2-hours-ai-powered-security-triage-at-razorpay-c8baeac3a1d3)).
- **Specialization lifted accuracy to 75% to 80%:** Splitting a single general analyzer (~60% accuracy) into 29 domain sub-skills raised L1 triage accuracy to 75% to 80% on alerts where 7 to 8 of every 10 were false positives ([Razorpay Engineering, Jun. 9, 2026](https://engineering.razorpay.com/from-750-hours-to-2-hours-ai-powered-security-triage-at-razorpay-c8baeac3a1d3)).
- **Allowlisted feedback prevents poisoning:** The bot reads disagreement comments on DevRev tickets only from an allowlist of security engineers so developers cannot steer it into closing real bugs ([Razorpay Engineering, Jun. 9, 2026](https://engineering.razorpay.com/from-750-hours-to-2-hours-ai-powered-security-triage-at-razorpay-c8baeac3a1d3)).
- **Automation stays gated by accuracy ceilings:** Only verdicts above 85% confidence trigger L2 remediation pull requests. Layer 3 (automatic Semgrep rule tuning) stays switched off until L1 reaches 90%+ accuracy ([Razorpay Engineering, Jun. 9, 2026](https://engineering.razorpay.com/from-750-hours-to-2-hours-ai-powered-security-triage-at-razorpay-c8baeac3a1d3)).

Seven to eight out of every ten static-analysis alerts at Razorpay were false positives. Developers stopped trusting the tickets, and security engineers could not keep pace with thousands of lines shipped daily. Replacing one broad AI reviewer with 29 specialized sub-skills cut triage from 750 hours to 2 hours and dropped token usage from 50,000 to 2,500 per alert.

The real lesson is how tightly Razorpay constrained context and trust. Its engine refuses to issue a verdict without reading 50 to 100 lines of real source code, gates automated fixes at 85% confidence, and ignores feedback comments from anyone outside the security team.

</div>

## 1. The Deployment

Razorpay runs the Autonomous Security Special Ops platform on top of Harness (pipeline-as-code with retries, idempotency, RBAC, and audit logs) across three layers ([Razorpay Engineering, Jun. 9, 2026](https://engineering.razorpay.com/from-750-hours-to-2-hours-ai-powered-security-triage-at-razorpay-c8baeac3a1d3)).

- **L1: Context-Aware AI Triage (live, runs every 6 hours).** Reads Semgrep findings, fetches surrounding repository code via a fine-grained GitHub token, and routes each alert to 2 to 4 of 29 specialized sub-skills.
- **L2: Autonomous Remediation Bot (live, real-time).** Receives confirmed findings above 85% confidence, invokes plugins for SAST, Software Composition Analysis, and hardcoded secrets, opens remediation pull requests, and writes audit logs.
- **L3: Scanner Auto-Tuning (gated).** Designed to turn false-positive patterns into automated Semgrep rule updates once L1 accuracy reaches 90%+.

Each finding passes through six fixed steps before reaching a developer or ticket:

1. Semgrep fires an alert and triggers the Harness pipeline with rule ID, file type, and framework metadata.
1. A metadata router selects 2 to 4 matching sub-skills out of 29 (a SQL injection rule in a Go HTTP handler loads different skills than the same rule in a Python data pipeline).
1. L1 pulls 50 to 100 lines of surrounding source code via a fine-grained GitHub token to inspect data flows and sanitization logic. No source code, no verdict.
1. Selected sub-skills run in parallel and combine their outputs via weighted consensus.
1. Verdicts above 85% confidence route to L2 to generate a remediation PR; lower-confidence findings escalate to human security engineers.
1. Triaged results post directly to DevRev tickets, where allowlisted security engineers can leave correction comments that become skill updates on the next cycle.

Razorpay applies the same progressive-skill pattern elsewhere. Its PR reviewer replaced five overlapping bots across three Go services with one eight-dimension pass, reviewing 67 PRs (Oct. 1 to Nov. 2, 2026) for 109 bot-exclusive findings at 88% actionable and ~4% false positives ([Razorpay Engineering, Dec. 14, 2026](https://engineering.razorpay.com/the-ai-code-reviewer-that-teaches-itself-a-30-day-update-0c2d31d1be6e)). Its employee assistant, Hermes, isolates 220+ staff in Kubernetes namespaces (under 2-minute setup); one user logged 15,039 sessions in eight weeks (391 chats, 13,570 background runs) ([Razorpay Engineering, Jul. 12, 2026](https://engineering.razorpay.com/running-hermes-at-razorpay-a-network-isolated-self-improving-second-brain-for-every-employee-f91d56bea3f1)).

## 2. The Balance Sheet

Razorpay is private, so it publishes no SEC filings or dollar token bills. Its engineering post discloses the operational math ([Razorpay Engineering, Jun. 9, 2026](https://engineering.razorpay.com/from-750-hours-to-2-hours-ai-powered-security-triage-at-razorpay-c8baeac3a1d3)).

| Security triage metric | Before (manual / monolithic) | After (29 sub-skills) | Ratio or note |
| --- | --- | --- | --- |
| Total triage time | 750 hours | 2 hours | 375x faster on headline hours |
| Tokens per finding | ~50,000 | ~2,500 | 20x token reduction |
| Sub-skills loaded per alert | All 29 | 2 to 4 | Metadata router |
| L1 triage accuracy | ~60% (general analyzer) | 75% to 80% | +15 to 20 points |
| Baseline alert false positives | 70% to 80% | Filtered before L2 | 7 to 8 of every 10 alerts |
| Auto-remediation gate | None | >85% confidence | Lower routes to humans |
| L3 auto-tuning gate | Not deployed | Requires 90%+ L1 | Still gated |

One arithmetic note: Razorpay prints "roughly 960x speed-up" near an embedded throughput chart whose image text was unreadable, while `750 / 2` equals 375x. Cite 750 hours to 2 hours (375x) until raw finding counts are published.

At 20x fewer tokens per alert (`50,000` to `2,500`), parallel specialist passes beat stuffing every playbook into one prompt. Across Razorpay's wider stack:

| Razorpay AI system | Deployment window | Observed volume | Key outcome |
| --- | --- | --- | --- |
| Security Special Ops (L1/L2) | Live, Jun. 2026 | Every 6h cron + real-time L2 | 750h to 2h; 75% to 80% accuracy |
| Unified PR Reviewer | Oct. 1 to Nov. 2, 2026 | 67 PRs across 3 Go services | 109 findings, 88% actionable, ~4% FP |
| Hermes Employee Agents | 8-week sample, Jul. 2026 | 220+ staff; ~84 active daily | 15,039 sessions (1 user, 90% away) |

In Razorpay's PR-review post, a human caught an `int64` to `int32` overflow wrapping amounts above Rs 2.15 crore negative, while the bot caught hardcoded `"INR"` and wrong minor units for JPY, KWD, and KRW ([Razorpay Engineering, Dec. 14, 2026](https://engineering.razorpay.com/the-ai-code-reviewer-that-teaches-itself-a-30-day-update-0c2d31d1be6e)). In regulated payments, catching one silent overflow or currency mismatch outweighs hundreds of lint comments.

## 3. The Edge Cases and Breakages

Razorpay documents five places where automated security triage breaks or refuses to guess ([Razorpay Engineering, Jun. 9, 2026](https://engineering.razorpay.com/from-750-hours-to-2-hours-ai-powered-security-triage-at-razorpay-c8baeac3a1d3)):

- **Speculative verdicts without code:** Early LLM runs produced confident explanations based on training priors when the scanner snippet lacked surrounding logic. Enforcing "50 to 100 lines of real source code, or no verdict" stopped guesswork.
- **Feedback poisoning by ticket comments:** Because the system learns from human disagreements on DevRev tickets, a hurried developer could write a misleading note to silence a real vulnerability. Razorpay restricted the learning loop to an explicit allowlist of security engineers and approved reviewers; comments from developers and PMs are ignored.
- **Cross-repository blind spots:** L1 inspects one repository at a time. A flaw in a shared internal SDK can propagate silently into dozens of downstream services without triggering cross-repo taint analysis.
- **Skill drift over time:** As weekly comments add more edge cases into skill files, contradictory or overly narrow rules can creep in. Razorpay notes that quality control on the skill library itself is still evolving.
- **The 75% to 90% accuracy plateau:** Moving from a general analyzer (~60%) to 29 sub-skills pushed accuracy to 75% to 80%, yet the path from 80% to 90%+ (required to turn on L3 Semgrep rule tuning) remains an open problem.

On the human escalation path, low-confidence verdicts (under 85%) stay on security engineers' queues alongside edge cases and incident response. Even with explicit rule files loaded, process gates (`D1`, like `go.mod` pseudo-versions over semver tags) remained the model's biggest blind spot in the December 2026 PR reviewer post ([Razorpay Engineering, Dec. 14, 2026](https://engineering.razorpay.com/the-ai-code-reviewer-that-teaches-itself-a-30-day-update-0c2d31d1be6e)).

## 4. The Reusable Blueprint

Four principles from Razorpay's production security stack transfer directly to any engineering team running noisy static scanners:

1. **Load skills progressively via metadata routing.** Never paste all playbooks into every prompt. Route rule ID, language, and framework tags to 2 to 4 relevant sub-skills. Razorpay's 20x token cut (50K to 2.5K) reduced both bills and hallucinated rules.
1. **Enforce "no source code, no verdict."** Require the agent to fetch 50 to 100 lines of surrounding code, data flows, and sanitization helpers before emitting a severity rating. If the fetch fails, stop and escalate.
1. **Allowlist the learning loop.** When agents convert ticket comments into updated instructions, restrict ingestion strictly to vetted owners. One unvetted comment can bake a dangerous false-negative rule into every future scan.
1. **Gate higher autonomy on measured accuracy.** Keep remediation PRs behind a hard confidence threshold (Razorpay uses >85%) and hold rule-rewriting loops behind a higher bar (90%+). Treat missing accuracy as a hard stop, not a soft warning.

## Try this in five minutes

You can test whether progressive disclosure will cut noise and tokens on your own SAST backlog today with a CSV export and pen and paper:

1. Export your last 20 open SAST or linter alerts and count how many are genuine bugs versus false positives.
1. Group those 20 alerts by language and rule class (for example, SQL, secrets, auth, or currency formatting) and list the minimum sub-skills each group actually needs.
1. Measure the token count of your current full review prompt (or all security guidelines concatenated) and compare it to loading only the 2 to 4 guidelines for one alert's group, using Razorpay's 50,000-to-2,500 ratio as a reference.
1. Check which alerts require reading across two repositories or shared SDKs; flag those as manual-review exclusions immediately.
1. Read the result: if 7 or more of 10 alerts are false positives (matching Razorpay's baseline), split your prompt into narrow metadata-routed sub-skills with a mandatory 50-to-100-line code fetch before attempting any automated PR fixes.

## Sources

- [From 750 Hours to 2 Hours: AI-Powered Security Triage at Razorpay](https://engineering.razorpay.com/from-750-hours-to-2-hours-ai-powered-security-triage-at-razorpay-c8baeac3a1d3): Razorpay Engineering (Prathamesh Joshi, Jun. 9, 2026) on L1/L2/L3 architecture, 750 hours to 2 hours, 50K to 2.5K tokens, 29 sub-skills, 60% to 75%-80% accuracy, >85% confidence gate, 90%+ L3 bar, allowlisted DevRev feedback, and cross-repo limits.
- [The AI code reviewer that teaches itself: a 30-day update](https://engineering.razorpay.com/the-ai-code-reviewer-that-teaches-itself-a-30-day-update-0c2d31d1be6e): Razorpay Engineering (Archit Agarwal, Dec. 14, 2026) on 67 PRs, 109 bot-exclusive findings, 88% actionable rate, ~4% false positives, Rs 2.15 crore `int32` truncation, currency minor-unit catches, and `D1` process-gate blind spots.
- [Running Hermes at Razorpay: a Network-isolated, Self-improving "Second Brain" for every Employee](https://engineering.razorpay.com/running-hermes-at-razorpay-a-network-isolated-self-improving-second-brain-for-every-employee-f91d56bea3f1): Razorpay Engineering (Ashwath Kumar, Jul. 12, 2026) on 220+ isolated Kubernetes employee agents, under-2-minute provisioning, and 15,039 sessions in eight weeks.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Routing one security alert through 2 to 4 selected sub-skills instead of loading all 29 collapses context bloat from 50,000 tokens to a tight 2,500-token lane.
- Geometry: A tall dark 29-skill monolith block on the left (`x=140`), a grey horizontal metadata-router bar across the center gap (`x=620`), and three compact shapes on the right representing the 2 to 4 loaded sub-skills, with one bright moss block holding the grounded verdict.
- Accent: `{{moss}}`, on the single compact 2,500-token verdict block sitting cleanly past the metadata router.
- Deliberate imperfection: One dark slice inside the tall left stack is offset 40 units rightward and missing from the base, representing the narrow subset of relevant skills pulled through the router while the rest stay unloaded.
-->
