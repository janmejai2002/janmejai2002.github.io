---
title: 'OpenRouter Verified ZDR Leaves Safety Logs Separate'
description: 'OpenRouter''s Verified ZDR covers 127 models via quarterly audits or Stripe vetting, but Safety Retention stays a separate toggle that can still log abuse data.'
pubDate: 2026-12-26
publishedAt: '2026-12-26T00:15:20.102Z'
track: business
question: 'If I turn on Verified ZDR only in OpenRouter, does it stop every inference provider from keeping abuse logs?'
keywords:
  - 'OpenRouter Verified ZDR'
  - 'Zero Data Retention AI audit'
  - 'OpenRouter Safety Retention'
  - 'ZDR vs Verified ZDR'
  - 'AI inference privacy compliance'
heroImage: '../../assets/art/openrouter-verified-zdr-safety-logs-separate-light.webp'
heroImageDark: '../../assets/art/openrouter-verified-zdr-safety-logs-separate-dark.webp'
heroAlt: 'A horizontal routing diagram splits into a sealed upper Verified ZDR gate in ink with quarterly ticks and an open lower Safety Retention bypass channel angled in ochre leading to a separate retention box.'
readingTime: '9 min read'
notionId: '442ced67-050a-8105-ad76-ef9c1b1b1fa6'
---
<div class="tldr">

## Executive TL;DR

- No: turning on `Verified ZDR only` in OpenRouter verifies that an endpoint's retention claims passed an audit or security assessment, while abuse-prevention logging is controlled by a separate `Safety Retention` setting. Unless you also disable `Safety Retention` (which is allowed by default on self-serve accounts), requests can still route to labs or hyperscalers that keep prompts for abuse detection.
- Launched on December 21, 2026 (with four privacy tiers taking effect December 24), [OpenRouter Verified ZDR](https://openrouter.ai/blog/announcements/verified-zdr/) is free on every plan and covers 127 models on day one out of OpenRouter's 1,436 endpoints across 88 providers.
- Providers qualify through two unequal tracks: a quarterly independent source-code and cloud-config audit (Modal is the first) or Stripe's vendor security assessment (used by Google Vertex, Amazon Bedrock, and OpenAI, which do not open serving code to external auditors).
- Even with both `Verified ZDR only` and strict ZDR enforced, three boundaries remain: ZDR covers inference routing rather than attached third-party plugins, all traffic undergoes in-flight CSAM screening per OpenRouter's October 27, 2026 policy, and hardware isolation requires routing to `:tee` enclave endpoints.
- Enterprise security teams should audit both privacy toggles, inspect each provider's qualification track on the Providers page, and confirm whether regulated workloads fit within the 127-model verified pool before enforcing org-wide policies.

</div>

## Why Signed Zero Data Retention Contracts Still Leak Prompts

Enterprise AI procurement usually stops at the contract signature. Legal signs a Zero Data Retention (ZDR) addendum, security ticks a vendor-risk box, and engineering routes customer prompts to the cheapest fast endpoint. In November 2026, that paper-only habit broke in public: on November 22, [OpenRouter disclosed data processing incidents](https://openrouter.ai/blog/announcements/) after security researchers found that some inference providers were not upholding their published data policies.

Contractual ZDR fails in production even when a provider acts in good faith. A serving stack passes every prompt through edge proxies, load balancers, API gateways, queues, error trackers, and GPU inference engines. One forgotten debug flag, an unredacted exception trace, or a backup job that snapshots disk buffers can persist customer prompts without anyone on the provider's legal team knowing.

As [OpenRouter's December 21 announcement](https://openrouter.ai/blog/announcements/securing-the-inference-supply-chain/) explains, continuous canary probes and model fingerprinting catch providers that reuse prompts or swap weights, yet external probes cannot prove that a provider actually deleted a prompt from its internal logs or backups. Proving deletion requires inspecting the running system.

To close that gap, OpenRouter reorganized its catalogue (1,436 total endpoints across 88 providers, including 1,162 on the ZDR list, per [Traictory's December 24 review](https://traictory.com/news/2026-12-24-openrouter-verified-zdr)) into four explicit privacy tiers effective December 24, 2026:

| Privacy Tier | Verification Mechanism | Training Permitted | Abuse-Prevention Logging | Default Routing Status |
| --- | --- | --- | --- | --- |
| Provisional | None (retention and training policies Unknown) | Unknown | Unknown | Off unless explicit opt-in |
| Safety Retention | Provider policy (abuse-only exception) | No | Yes (detect, investigate, prevent abuse) | Allowed on self-serve; off on enterprise ZDR |
| Standard ZDR | Contractual self-attestation plus continuous canaries and fingerprinting | No | No | Active for existing ZDR users |
| Verified ZDR | Standard ZDR plus quarterly independent audit or Stripe vendor assessment | No | Governed separately by Safety Retention toggle | Opt-in toggle (127 models at launch) |

Verified ZDR is free on every OpenRouter plan, and enterprise admins can enforce `Verified ZDR only` across an entire organization so a single developer's test key cannot accidentally send customer records to an unverified host.

## Two Ways to Earn Verified ZDR: Source Audits vs. Stripe Assessments

A single green badge on a dashboard can hide two very different kinds of evidence. [OpenRouter's Verified ZDR specification](https://openrouter.ai/blog/announcements/verified-zdr/) splits qualification into two paths, and every verified endpoint displays which path it passed.

| Program Metric or Rule | Quarterly Independent Audit Track | Stripe Vendor Security Assessment Track |
| --- | --- | --- |
| Launch providers (count) | 1 provider (Modal) | 3 providers (Google Vertex, Amazon Bedrock, OpenAI) |
| Re-verification cadence (months) | Every 3 months (quarterly) | Managed under Stripe's vendor assessment cycle |
| Auditor conflict lookback (months) | 24 months disclosed for prior paid work | Internal Stripe security vetting process |
| Serving source-code inspection | Required across in-scope inference release | Not opened to outside third-party auditors |
| Public buyer evidence | Last audit date plus public summary and attestation | Badge indicating passed Stripe vendor assessment |

Under the **independent audit track**, approved security firms test the provider against one uniform OpenRouter ZDR definition: no writing prompts, completions, files, or tool outputs to persistent storage, backups, logs, traces, or error reports, and no use for training, evaluation, or human review. Providers pay the auditor directly (OpenRouter charges no audit or listing fee, so verified status cannot be bought), and auditors must disclose any paid consulting or penetration testing with the provider from the prior 24 months.

Crucially, the auditor sends the complete, unedited report to OpenRouter at the exact same moment it goes to the provider. Every component traced along the request path (edge, load balancers, gateways, proxies, internal services, and inference engine) is graded `Compliant`, `Non-Compliant`, or `Not Determined`. Any non-compliant or undetermined finding must be fixed and re-verified before OpenRouter grants the badge, and the provider must repeat the audit every three months to keep it.

The **Stripe vendor security assessment track** reflects commercial reality. Major hyperscalers and frontier labs (Google Vertex, Amazon Bedrock, and OpenAI) run proprietary infrastructure and do not hand serving source code to outside security firms on a quarterly schedule. OpenRouter admits them to Verified ZDR based on passing Stripe's vendor security assessment.

For a CISO or procurement counsel, that distinction matters. Three transparency gaps remain undisclosed at launch: OpenRouter does not publish the exact roster of approved audit firms, the full checklist behind Stripe's vendor assessment, or which exact subset of the 127 day-one models carry documented abuse-retention exceptions. Buyers under strict banking, healthcare, or Indian DPDP rules should record which track backs each approved model.

## The Independent Toggle Trap: Verified ZDR vs. Safety Retention

The easiest compliance mistake in the new settings panel is assuming `Verified ZDR only` means zero logging of any kind. OpenRouter states plainly in [its launch announcement](https://openrouter.ai/blog/announcements/verified-zdr/) that `Verified ZDR` and `Safety Retention` are independent controls.

`Verified ZDR` answers one question: has an independent auditor or Stripe vetted this provider's retention claims? `Safety Retention` answers a different question: will you allow routing to model labs or hyperscalers that temporarily retain prompts and responses strictly to detect, investigate, and prevent abuse (never for training)?

As [4Geeks' December 23 technical review](https://4geeks.com/en/blog/ai-tools/what-is-openrouter-verified-zdr) points out, defaults diverge by account type. Enterprise accounts enforce ZDR only by default, whereas self-serve accounts allow `Safety Retention` by default. If a startup CTO or engineering manager running on a self-serve team workspace turns on `Verified ZDR only` and walks away, requests can still route to endpoints that retain abuse-monitoring logs unless `Safety Retention` is explicitly turned off.

Three additional real-world boundaries sit outside the `Verified ZDR only` toggle and belong in every internal risk memo:

- **Attached plugins and server tools:** ZDR governs the model inference request, not external plugins or tools you attach. OpenRouter enforces one built-in safeguard when ZDR is active (its Web Search and Web Fetch server tools reject the Firecrawl backend), yet custom connectors remain your responsibility.
- **In-flight CSAM screening:** Under OpenRouter's October 27, 2026 policy update, all inference traffic (including ZDR requests) is screened in flight for CSAM, with flagged material retained for review and legal reporting where required by law.
- **Hardware-enclave isolation:** Process audits and canary tests still assume the cloud host or operator is not hostile. When legal counsel requires cryptographic isolation so a provider's own staff cannot inspect prompts in memory, [OpenRouter offers `:tee` endpoints](https://openrouter.ai/blog/announcements/securing-the-inference-supply-chain/) running inside Trusted Execution Environments. OpenRouter re-verifies every enclave every few minutes, drops any key unverified for an hour, and never falls back to a standard endpoint (returning HTTP 404 if no TEE host is available).

## A Five-Step Org Checklist Before Routing Sensitive Traffic

Moving an organization from contractual ZDR promises to verified routing takes five concrete governance decisions:

1. **Audit both toggles together.** Inside organization privacy settings, check `Verified ZDR only` alongside the `Safety Retention` allowlist. Document in writing whether abuse-prevention retention at first-party labs is acceptable for each data classification tier.
1. **Map your production models against the 127-model ceiling.** Existing ZDR users stay on `Standard ZDR` (1,162 endpoints) unless they opt in. Switching to `Verified ZDR only` narrows routing to 127 models at launch, so verify that fallback models and rate limits still cover peak traffic before flipping the org-wide switch.
1. **Separate source-audited hosts from Stripe-vetted hyperscalers in your vendor register.** On the OpenRouter Providers page, record each endpoint's qualification track, subprocessor regions, data center regions, SOC 2 / ISO 27001 status, and last penetration test date.
1. **Enforce policy at the organization or API-key guardrail level.** Do not rely on individual developers remembering to pass per-request ZDR flags in application code; lock the policy at the org or key layer so test scripts cannot bypass it.
1. **Reserve `:tee` endpoints for regulated crown-jewel workloads.** For M&A drafts, medical records, or unannounced financials where even quarterly process audits are insufficient, append `:tee` to the model slug and build your application to handle HTTP 404 gracefully rather than falling back to non-enclave hosts.

## Try this in five minutes

You can audit your team's actual OpenRouter retention boundary today in five minutes using your free OpenRouter dashboard (no paid plan or API spend required):

1. Open your OpenRouter Privacy Settings page and write down the current state of two separate controls: `Verified ZDR only` and `Safety Retention`.
1. Open the OpenRouter Providers page and look up the three primary models your team calls in production.
1. For each model, record three facts on paper or in a spreadsheet: whether it sits inside the 127-model Verified ZDR pool, which qualification track it uses (quarterly independent audit like Modal, or Stripe vendor assessment like Vertex, Bedrock, or OpenAI), and its listed data center regions and SOC 2 / ISO 27001 status.
1. Check whether your API keys enforce ZDR through an organization or key guardrail rather than trusting per-request flags in application code.
1. **How to read the result:** If `Verified ZDR only` is on while `Safety Retention` is still enabled on a self-serve workspace, abuse-prevention logging is still permitted on eligible endpoints. If any production model lacks a Verified ZDR endpoint today, keep it off sensitive customer tiers or move that workload to one of the 127 verified models (or a `:tee` enclave endpoint) before your next security review.

## Sources

- [Introducing Verified ZDR on OpenRouter](https://openrouter.ai/blog/announcements/verified-zdr/) - Primary December 21, 2026 OpenRouter announcement detailing the quarterly independent audit program (Modal first, 3-month cadence, 24-month conflict disclosure, unedited direct reporting, zero audit fees), Stripe vendor security assessment track (Google Vertex, Amazon Bedrock, OpenAI), four privacy tiers, and the independence of `Verified ZDR` and `Safety Retention`.
- [How OpenRouter Tests and Audits Inference Providers](https://openrouter.ai/blog/announcements/securing-the-inference-supply-chain/) - Primary December 21, 2026 companion post confirming Verified ZDR is free on every plan, four tiers take effect December 24, Providers page transparency fields (subprocessor regions, data center regions, pen test dates, SOC 2 / ISO 27001), `:tee` enclave re-verification and HTTP 404 no-fallback rule, and account/key/request enforcement.
- [Announcements - OpenRouter Blog](https://openrouter.ai/blog/announcements/) - Primary OpenRouter release index documenting the November 22, 2026 disclosure of inference provider data processing incidents and the December 21, 2026 launch of Verified ZDR, canary testing, and `:tee` encrypted inference.
- [What Is OpenRouter Verified ZDR? Audited Privacy - 4Geeks](https://4geeks.com/en/blog/ai-tools/what-is-openrouter-verified-zdr) - December 23, 2026 technical review confirming 127 day-one Verified ZDR models, self-serve versus enterprise `Safety Retention` defaults, third-party plugin boundaries (Firecrawl rejection on Web Search/Fetch), and the October 27, 2026 CSAM in-flight screening exception.
- [OpenRouter adds Verified ZDR: 127 models behind a quarterly audit or Stripe's assessment - Traictory](https://traictory.com/news/2026-12-24-openrouter-verified-zdr) - December 24, 2026 analysis citing OpenRouter's catalogue counts (1,436 endpoints across 88 providers, 1,162 on the ZDR list, 127 models in Verified ZDR at launch).

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Locking the main Verified ZDR gate blocks standard prompt storage, while an independent Safety Retention bypass channel remains open unless switched off separately.
- Geometry: A wide horizontal routing conduit entering from the left and splitting into two parallel paths; the upper path meets a heavy locked Verified ZDR barrier framed in ink with quarterly tick marks, while the lower parallel conduit bypasses the main lock through an open ochre Safety Retention gate into a separate log chamber on the right.
- Accent: {{ochre}}
- Deliberate imperfection: While the primary upper gate sits tightly sealed in ink, the lower independent switch arm angles open in ochre, allowing a single narrow bypass stream to pass around the verified barrier.
-->
