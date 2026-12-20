---
title: 'Okta''s AI Agent Auth: Five Token Hops and a 1-Hour Revocation Gap'
description: 'Okta hits $834M in Q3 FY27 while shipping XAA, WIF, and SPIFFE auth for AI agents. A 1-hour revocation gap still separates kill-switch from expiry.'
pubDate: 2026-12-20
publishedAt: '2026-12-20T20:10:50.824Z'
track: case-studies
question: 'How do you give an AI agent scoped access to Google Cloud and Workspace without static keys or user-token blame?'
heroImage: '../../assets/art/okta-ai-agent-auth-five-hops-revocation-gap-light.webp'
heroImageDark: '../../assets/art/okta-ai-agent-auth-five-hops-revocation-gap-dark.webp'
heroAlt: 'Five stepped vertical token gates narrow left to right along a dashed rail toward a Cloud IAM frame, while a broken line drops from the fourth gate to a lower Workspace chamber with concentric lock rings and an unclosed moss-colored expiry arc.'
readingTime: '8 min read'
notionId: '43cced67-050a-812d-96bf-e10d137ae243'
---
<div class="tldr">

## Executive TL;DR

- Okta reported $834M in Q3 FY27 revenue (up 12% YoY), an 80% GAAP gross margin, $103M GAAP operating income, and $225M free cash flow ([Okta Investor Relations](https://investor.okta.com/financials/quarterly-results/default.aspx)).
- Passing a raw user bearer token to an AI agent breaks least privilege and pins agent actions on the human inside Google Cloud Audit Logs ([Okta Engineering](https://www.okta.com/blog/ai/secure-ai-agents-google-cloud-okta-xaa/)).
- Because Gemini Enterprise Agent Platform does not natively accept Cross App Access tokens today, Okta chains five tokens (`T1` through `T5`) through Workload Identity Federation ([Okta Engineering](https://www.okta.com/blog/ai/secure-ai-agents-google-cloud-okta-xaa/)).
- Deactivating an agent in Okta blocks new token minting immediately, yet any Google token already issued remains valid until expiry, up to 1 hour ([Okta Engineering](https://www.okta.com/blog/ai/secure-ai-agents-google-cloud-okta-xaa/)).
- Direct JWT-SVID authentication removes the second static client secret when workloads already carry SPIFFE identities ([Okta Engineering](https://www.okta.com/blog/ai/authenticate-ai-agents-spiffe-okta/)).

</div>

## 1. The Deployment

Most enterprise AI demos skip identity and hand the agent a user's OAuth bearer token. In two engineering posts published on December 14 and 15, 2026, Okta documented how it replaces that shortcut for agents built with Google ADK that query BigQuery over Model Context Protocol (MCP) and read Google Workspace files ([Okta Engineering, Dec 14](https://www.okta.com/blog/ai/secure-ai-agents-google-cloud-okta-xaa/)).

The core constraint is architectural: Google's Gemini Enterprise Agent Platform (GEAP) does not natively accept Okta Cross App Access (XAA) tokens today. Instead of waiting for native support, Okta bridges Okta tokens into Google Cloud Workload Identity Federation (WIF) so Google Cloud enforces IAM on a combined `user|agent` principal rather than a bare human subject.

The request path runs through five sequential token exchanges:

1. **T1 (User authentication):** The user signs into the web application and receives a standard Okta user token.
1. **T2 (Identity assertion):** The application asks the Okta org authorization server for an Identity Assertion Authorization Grant (`ID-JAG`) tied to the agent workflow.
1. **T3 (Resource-scoped Okta token):** The agent exchanges `T2` at an Okta custom authorization server for a resource-scoped access token carrying both `sub` (the user) and `act` (the agent) claims, with `aud` pinned to the Google WIF provider URL.
1. **T4 (Google STS federated token):** The agent exchanges `T3` with Google Security Token Service via WIF and receives a short-lived federated token bound to the `user|agent` principal, with zero static service account keys.
1. **T5 (Workspace delegation hop):** When the agent needs a Google Workspace API such as Google Drive, Workspace rejects `T4`. The agent uses `T4` via IAM `Service Account Token Creator` and domain-wide delegation to mint a 1-hour `drive.readonly` OAuth token from a keyless service account.

For workload-to-IdP authentication before those user-delegated hops even start, Okta added direct support for SPIFFE JWT-SVIDs from self-managed SPIRE or managed SPIFFE issuers such as AWS and Defakto ([Okta Engineering, Dec 15](https://www.okta.com/blog/ai/authenticate-ai-agents-spiffe-okta/)). Operators configure the trust domain bundle endpoint, enable SPIFFE sign-in with an optional Client ID Metadata Document (CIMD), verify JWT-SVIDs at runtime against the issuer's public keys, and log every sign-in against the agent's SPIFFE identity in the Okta System Log.

| Hop | Token or artifact | Issuer | Key claim or scope | Accepted by |
| --- | --- | --- | --- | --- |
| T1 | User bearer token | Okta org AS | Human `sub` | Host web app |
| T2 | `ID-JAG` assertion | Okta org AS | Delegated workflow grant | Okta custom AS |
| T3 | Scoped access token | Okta custom AS | `sub` + `act`; `aud` = WIF URL | Google Cloud WIF |
| T4 | Federated STS token | Google STS | composite user and agent principal | BigQuery / Cloud IAM |
| T5 | OAuth access token | Google IAM / DWD | `drive.readonly`, 1-hour TTL | Google Workspace APIs |

## 2. The Balance Sheet

Okta does not break out standalone revenue or gross margin for its AI agent identity SKUs. Instead, Q3 FY27 filings (quarter ended October 31, 2026; reported December 1, 2026) show the unit economics of the identity platform funding these protocols ([Okta Investor Relations](https://investor.okta.com/financials/quarterly-results/default.aspx)).

| Metric (Q3 FY27 unless noted) | Q3 FY27 | Q3 FY26 | YoY change |
| --- | --- | --- | --- |
| Total revenue | $834M | $742M | +12% |
| Subscription revenue | $819M | $724M | +13% |
| Professional services & other | $15M | $18M | -17% |
| GAAP gross profit (margin) | $667M (80%) | $572M (77%) | +17% |
| Non-GAAP gross profit (margin) | $688M (82%) | $601M (81%) | +14% |
| GAAP R&D expense | $171M | $160M | +7% |
| GAAP S&M expense | $295M | $271M | +9% |
| GAAP G&A expense | $98M | $118M | -17% |
| GAAP operating income (margin) | $103M (12%) | $23M (3%) | +348% |
| Non-GAAP operating income (margin) | $223M (27%) | $178M (24%) | +25% |
| Stock-based compensation (total) | $111M | $138M | -20% |
| Free cash flow (margin) | $225M (27%) | $211M (28%) | +7% |
| Remaining performance obligations | $5.019B | Not stated | +17% |

Two structural numbers stand out for buyers evaluating Okta as an agent control plane. First, subscription cost of revenue stayed flat while revenue grew: total GAAP cost of revenue fell from $170M in Q3 FY26 to $167M in Q3 FY27 (`$146M` subscription, `$21M` professional services). Pushing professional services toward partners creates roughly a 1 percentage point revenue headwind in FY27 guidance (`$3.241B` to `$3.245B`, up 11% YoY), yet lifts gross margin by shedding low-margin delivery work where services cost `$21M` against `$15M` in revenue.

Second, stock-based compensation dropped sharply from `$138M` (18.6% of revenue) to `$111M` (13.3% of revenue), including a cut in R&D SBC from `$49M` to `$39M`. Across the first nine months of FY27, revenue reached `$2.404B` (versus `$2.158B` in 9M FY26), R&D totaled `$497M`, GAAP operating income climbed to `$266M` (11% margin versus 5% a year earlier), and free cash flow hit `$723M` (30% margin).

On the balance sheet at October 31, 2026, Okta held `$2.251B` in cash, cash equivalents, and short-term investments (`$536M` cash plus `$1.715B` short-term investments), after settling `$350M` of convertible senior notes in Q2 FY27. For FY27, management guides to `$846M` to `$850M` in non-GAAP operating income (26% margin) and `$960M` to `$970M` in free cash flow (30% margin), building on FY26's `$2.919B` revenue and `$863M` free cash flow.

## 3. The Edge Cases and Breakages

The financial statements show strong software margins, but Okta's own engineering posts expose five concrete failure modes teams hit when wiring agent auth across clouds.

**User token pass-through creates an attribution blind spot.** When a web app forwards `"Bearer <Okta user token>"` to an agent gateway and the gateway exchanges it at Google STS/WIF, Google Cloud only sees the human `sub` claim. The agent inherits every group claim and permission the human owns, cannot be governed or revoked independently, and leaves audit logs blaming the employee for actions the model took ([Okta Engineering, Dec 14](https://www.okta.com/blog/ai/secure-ai-agents-google-cloud-okta-xaa/)).

**Missing native XAA support forces multi-hop glue.** Because GEAP does not accept XAA tokens natively today, teams must stand up and monitor custom authorization server rules, WIF attribute mappings, and audience pins (`aud` equal to the WIF provider URL). Any drift in claim mapping breaks `T3` to `T4` silently or widens access to the wrong principal set.

**Google Workspace rejects federated tokens.** Even when BigQuery accepts `T4`, Google Workspace APIs do not accept federated WIF tokens directly. Dropping down to `T5` forces domain-wide delegation onto a keyless service account. If an engineer grants broad Workspace scopes or shares one service account across multiple agents, the blast radius returns immediately.

**The 1-hour revocation gap.** Deactivating a compromised agent in Okta halts new `T2` and `T3` issuance immediately. It does not recall any Google `T4` or `T5` token already minted. Those tokens remain valid until expiry, up to 1 hour. During that window, a runaway agent can keep reading BigQuery rows or Drive files unless Cloud IAM or VPC controls cut off the active session.

**Static client secrets survive SPIFFE adoption.** Engineering teams often deploy SPIFFE so workloads rotate short-lived identities automatically, then still store a long-lived static client secret to log into the identity provider. As Okta's Ariel Zommer puts it, "A vault can protect a separate client secret, but it doesn't change how long that secret stays valid" ([Okta Engineering, Dec 15](https://www.okta.com/blog/ai/authenticate-ai-agents-spiffe-okta/)). Leakage keeps the credential active across rotation boundaries until someone manually revokes it.

**Human escalation and correlation.** Because identity spans two control planes, neither log tells the full story alone. Okta's Blueprint Alliance frames operational readiness around four questions: "Where are my agents?", "What can they do?", "What are they doing?", and "How do I respond?" ([Okta Engineering, Dec 15](https://www.okta.com/blog/ai/authenticate-ai-agents-spiffe-okta/)). Responding to an alert requires security teams to correlate the Okta System Log (which records `T1` through `T3` and SPIFFE sign-ins) with Google Cloud Audit Logs (which record `T4` and `T5` API calls) before deciding whether to disable the agent, pull back IAM bindings, or revoke Workspace delegation.

## 4. The Reusable Blueprint

For technical leads building cross-cloud AI agents, four practices transfer directly from Okta's architecture without buying Okta itself:

1. **Bind IAM policies to the composite `user|agent` principal, never bare users.** Require both `sub` and `act` claims before exchanging for downstream cloud tokens. Apply Cloud IAM grants strictly to the agent's federated `principalSet`, never to all authenticated users in the tenant.
1. **Eliminate static service account keys and isolate delegated scopes.** Use keyless WIF exchanges for cloud APIs, and wherever an API forces domain-wide delegation (such as Google Workspace), restrict scopes to read-only (for example, `drive.readonly`) and assign one dedicated service account per use case.
1. **Engineer around the token TTL window.** Assume revocation is asynchronous across cloud boundaries. Model your blast radius against the maximum token lifetime (1 hour for `T5` Workspace tokens) and pair IdP deactivation with rate limits, egress controls, or direct IAM policy removal for high-sensitivity data stores.
1. **Replace secondary client secrets with direct workload federation.** If your cluster already issues SPIFFE JWT-SVIDs via SPIRE, AWS, or Defakto, authenticate directly to your IdP using those short-lived assertions and correlate both IdP and target-cloud audit logs under one trace identifier.

## Sources

- [Okta Quarterly Results (Q3 FY27, Q2 FY27, Q1 FY27, FY26)](https://investor.okta.com/financials/quarterly-results/default.aspx): GAAP and non-GAAP revenue, margins, R&D, SBC, free cash flow, RPO, balance sheet, and FY27 guidance.
- [Securing AI agent access to Google resources with Okta and Cross App Access](https://www.okta.com/blog/ai/secure-ai-agents-google-cloud-okta-xaa/): Google ADK, BigQuery MCP, GEAP gap, T1 to T5 token exchange chain, Workspace domain-wide delegation, 1-hour revocation gap, and five guardrails (Dec 14, 2026).
- [Authenticate AI agents with the SPIFFE identities they already have](https://www.okta.com/blog/ai/authenticate-ai-agents-spiffe-okta/): SPIFFE JWT-SVID authentication, static client secret risk, CIMD setup, Okta System Log attribution, and Blueprint Alliance four questions (Dec 15, 2026).

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Five chained token gates narrow an agent down to a user|agent identity, yet Google Workspace still forces a 1-hour revocation tail.
- Geometry: Five vertical rectangular token gates aligned left to right (`T1` through `T5`), stepping down in height as scope narrows, joined by a horizontal dashed exchange rail that enters a Cloud IAM frame on the right; a split line drops from the fourth gate into a lower Workspace chamber carrying dual concentric lock rings and an open arc marking the 1-hour expiry tail.
- Accent: {{moss}}
- Deliberate imperfection: At gate four, the lower Workspace branch splits through a broken rail and leaves an unclosed {{moss}} arc representing the up-to-1-hour window where an issued Google token remains valid after agent deactivation.
-->
