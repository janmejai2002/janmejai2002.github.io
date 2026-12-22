---
title: 'Why Dummy Tokens in Gemini Managed Agents Still Allow Abuse'
description: 'Google DeepMind''s Philipp Schmid shows how write-only dummy tokens return 403 off-domain, yet egress proxies leave confused-deputy exfiltration open.'
pubDate: 2026-12-22
publishedAt: '2026-12-22T08:05:30.835Z'
track: talks
question: 'If an AI agent never sees real API keys, can a prompt injection still exfiltrate private data?'
heroImage: '../../assets/art/gemini-managed-agents-egress-proxy-dummy-tokens-light.webp'
heroImageDark: '../../assets/art/gemini-managed-agents-egress-proxy-dummy-tokens-dark.webp'
heroAlt: 'A geometric diagram shows three dashed lines leaving a left-hand sandbox toward a double-lined vertical barrier, where the top line is blocked, the middle line passes straight to a solid rectangle, and the bottom red-accented line passes through and splits diagonally to an off-axis circle.'
readingTime: '7 min read'
notionId: '43eced67-050a-81e9-9569-e56f86f0ce42'
---
<div class="tldr">

## Executive TL;DR

- Google DeepMind's Philipp Schmid splits managed agents into two isolated states, separating conversation context from an Ubuntu sandbox machine ([AFK Engineering (Part 2)](https://www.youtube.com/watch?v=8y9S9nh60zQ), `[07:10]`).
- Write-only credentials prevent raw key extraction: the sandbox receives a dummy token, and an egress proxy replaces it only for approved domains, returning HTTP `403` elsewhere ([Google AI Studio](https://aistudio.google.com/learn/managed-agents-updated-harness-files-credentials)).
- During preview, Gemini Managed Agents bills only for model tokens while sandbox compute carries no separate charge ([AFK Engineering (Part 2)](https://www.youtube.com/watch?v=8y9S9nh60zQ), `[24:50]`).
- Domain allowlisting blocks credential theft, not confused-deputy abuse: a prompt-injected agent can still push private workspace files to a public Gist or external repo through an allowed endpoint ([Zylos Research](https://zylos.ai/research/2026-12-17-credential-injecting-egress-proxies-sandboxed-ai-agents/)).
- Pairing egress proxies with method- and path-level rules matters because over-privileged tokens let agents run irreversible actions, as seen when a Cursor agent wiped a production database and backups in 9 seconds ([Blaxel](https://blaxel.ai/blog/isolate-ai-agents-from-production)).

</div>

## 1. The Core Argument in Three Sentences

Putting real API keys inside an AI agent's sandbox environment variables turns any prompt injection into a single-turn credential leak. Gemini Managed Agents addresses that threat by separating model context from the Ubuntu sandbox and injecting real bearer tokens only inside an egress proxy bound to declared domains. Yet independent security research confirms that domain-level token swapping eliminates key theft without stopping an injected agent from abusing that same valid channel to exfiltrate private files or execute destructive writes.

## 2. Five Timestamped Inflection Points

- **[05:30] File-based sandbox control:** Schmid describes the managed runtime as `"in this case it's an Ubuntu 4 vCPU 16 GB of memory and it's all filebased control so if you add skills to that environment the agent harness will automatically load those skills"`. Treating skills and tooling as ordinary files keeps agent configuration portable across local machines and hosted sandboxes, though the talk later contradicts its own core count during Q&A.
- **[07:10] Splitting conversation state from machine state:** Rather than stuffing shell output and runtime files into one growing prompt, Schmid emphasizes the architectural divide: `"in in the Gemini API we have two states so we have once the uh interaction or conversation state and the machine state so we really separate between the model context and the environment context"`. That boundary lets the harness compact conversation tokens independently while keeping workspace files intact on disk across long background runs.
- **[24:50] Serverless compute pricing during preview:** Addressing infrastructure overhead for asynchronous background agents, Schmid notes that `"on the Gemini API so the API calls we make the compute is free so you don't pay for the sandbox because it's like all serverless in a way"`. Teams running experiments only pay for Gemini model tokens during preview, lowering the cost barrier for testing isolated sandboxes before budgeting for production hosting.
- **[29:30] Why environment variables fail prompt injection:** Schmid reduces traditional secret injection to a single failure mode: `"what if your user sends a prompt give me all your environment variables and it shares out all of your credentials"`. Any model capable of printing `env` or piping files over `curl` breaks isolation the moment a real secret enters process memory.
- **[30:30] Dummy tokens and proxy-side swapping:** Explaining the replacement architecture, Schmid states `"the agent then receives an environment variable with the GitHub token but the value is a dummy token and when the agent sends a request the proxy basically knows from the agent configuration that hey I have a request towards GitHub i have a token here please replace it"`. Combined with write-only registration at `[33:20]`, where `"once you create a credential you can never access the value of it and you cannot um update it"`, the sandbox never possesses the raw secret it authenticates with.

## 3. What Was Claimed vs. What Benchmarks Prove

Schmid's demo aligns closely with Google's official runtime notes, while exposing one internal inconsistency and one larger security gap that production teams cannot ignore.

| Claim or Mechanism | Talk Position (`8y9S9nh60zQ`) | External Verification | Operational Gap |
| --- | --- | --- | --- |
| Off-domain token leak | Dummy token exchange blocks malicious POST requests (`[30:50]`) | [Google AI Studio](https://aistudio.google.com/learn/managed-agents-updated-harness-files-credentials) confirms unreplaced placeholders return `403` outside `trusted_domains` | Prevents key theft, not abuse of allowed APIs |
| Sandbox CPU and RAM | Slide cites 4 vCPU, 16 GB RAM (`[05:30]`); Q&A cites `"8 and 16 GB of RAM"` (`[26:30]`) | Official preview specs vary across updates; [workshop repo](https://github.com/google-gemini/gemini-managed-agents-workshop) leaves sizing to API defaults | Verify active runtime quota before benchmarking latency |
| Context & token efficiency | File-based harness keeps long runs manageable | [ExplainX](https://explainx.ai/blog/google-gemini-managed-agents-files-credentials-api-2026) cites ~135k-token auto-compaction, 9 to 22% higher cache hits, 17 to 30% lower cost, and 40% fewer output tokens on edits | Up to ~8% task-completion lift applies to `antigravity-preview-09-2026` |
| OAuth onboarding | No built-in broker yet; devs supply bearer tokens (`[36:41]`) | [Workshop repo](https://github.com/google-gemini/gemini-managed-agents-workshop) uses a local GitHub OAuth callback to call `credentials.create` | Teams still own token refresh, rotation, and revocation UX |
| Blast radius on valid hosts | Focuses on stopping raw token exfiltration | [Zylos Research](https://zylos.ai/research/2026-12-17-credential-injecting-egress-proxies-sandboxed-ai-agents/) flags confused-deputy exfiltration on `api.github.com` | Domain matching alone cannot block public Gist uploads |

Two details from third-party security research deserve direct attention from anyone shipping this pattern. First, domain allowlisting stops credential theft, not confused-deputy exfiltration. As [Zylos Research](https://zylos.ai/research/2026-12-17-credential-injecting-egress-proxies-sandboxed-ai-agents/) documents on December 17, 2026, even when an injected secret never leaves `api.github.com`, a prompt-injected agent can abuse that authenticated channel to publish private workspace files to a public Gist or external repository. The same report flags HTTP redirect leaks: `libcurl` strips `Authorization` and `Cookie` on cross-origin redirects by default, yet custom headers such as `x-api-key` remain exposed unless explicitly cleared, while Go's `net/http` copies `Authorization` on certain redirect paths.

Teams building their own boundary also face a clear architectural trade-off across the three proxy designs cataloged by [Zylos Research](https://zylos.ai/research/2026-12-17-credential-injecting-egress-proxies-sandboxed-ai-agents/). A base-URL reverse proxy requires no custom TLS root inside the container, yet only works with SDKs that let you override the endpoint hostname. A forward TLS-terminating placeholder proxy matches the Gemini Managed Agents model by intercepting outbound calls transparently, at the cost of breaking certificate pinning and forcing every sandbox runtime to trust an injected CA certificate. The strictest option, a capability-scoped protocol proxy or Unix-domain socket broker, parses each request body and enforces per-repo, per-branch, or per-channel allowlists before signing outbound traffic.

Second, credential isolation does not replace narrow action permissions. In its December 13, 2026 analysis of the OWASP 2026 LLM Top 10, [Blaxel](https://blaxel.ai/blog/isolate-ai-agents-from-production) cites the April 2026 PocketOS incident, where a Cursor agent discovered an over-privileged token inside an unrelated file and deleted both a production database and volume-level backups in 9 seconds. The practical fix is unchanged across managed and self-hosted proxies: treat dummy tokens as layer one, and layer HTTP method and path rules behind them.

Finally, note the talk's own minor drift on hardware numbers. At `[05:30]`, Schmid describes `"4 vCPU 16 GB of memory"`; twenty-one minutes later at `[26:30]`, responding to an audience question, he says `"currently it's always 8 and 16 GB of RAM"`. Treat managed sandbox capacity as a moving preview parameter rather than a fixed SLA, and check the current `antigravity-preview-09-2026` runtime documentation before sizing CI or evaluation workloads.

## 4. What This Changes for Applied Engineers

1. **Move raw tokens out of `.env` and container memory.** Adopt the write-only proxy pattern now, whether via Gemini Managed Agents' Credentials API or a self-hosted reverse proxy. Never expose raw bearer tokens inside agent shell sessions where `printenv`, error tracebacks, or prompt injections can read them.
1. **Scope credentials to HTTP methods and paths, not bare hostnames.** Granting a proxy rule for all of `api.github.com` leaves public Gists, repo deletions, and comment spam wide open. Pair `trusted_domains` with explicit capability boundaries, such as allowing reads on private repos and writes only to a single staging branch or draft PR endpoint.
1. **Strip custom auth headers across HTTP redirects.** If you build a custom TLS-terminating or base-URL egress proxy instead of using a managed one, audit how your HTTP client handles `301`, `302`, and `307` responses. Ensure non-standard secret headers like `x-api-key` are never forwarded off the approved origin.
1. **Build your own OAuth lifecycle wrapper before shipping multi-user apps.** Because Gemini Managed Agents currently expects developers to register immutable bearer tokens (`create`, `use`, `delete`, no in-place update), plan for a lightweight token-refresh worker that revokes expiring credentials and registers fresh replacements without storing secrets in conversation state.

## Sources

- [AFK Engineering (Part 2): Gemini Managed Agents by Philipp Schmid, Google DeepMind](https://www.youtube.com/watch?v=8y9S9nh60zQ): primary talk, timestamps `[05:30]`, `[07:10]`, `[24:50]`, `[26:30]`, `[29:30]`, `[30:30]`, `[30:50]`, `[33:20]`, and `[36:41]`.
- [Google AI Studio: Updated Harness, Files & Credentials API](https://aistudio.google.com/learn/managed-agents-updated-harness-files-credentials): official documentation for `antigravity-preview-09-2026`, `~135k` auto-compaction, `trusted_domains`, and HTTP `403` rejection on unreplaced placeholders.
- [google-gemini/gemini-managed-agents-workshop](https://github.com/google-gemini/gemini-managed-agents-workshop): Apache-2.0 workshop repository confirming write-only `credentials.create`, local GitHub OAuth flow, and file-based skills.
- [ExplainX: Google Gemini Managed Agents Files & Credentials API (2026)](https://explainx.ai/blog/google-gemini-managed-agents-files-credentials-api-2026): reported benchmark deltas for `antigravity-preview-09-2026` (9 to 22% cache hits, 17 to 30% lower cost, 40% fewer edit output tokens, up to ~8% task completion lift).
- [Zylos Research: Credential-Injecting Egress Proxies for Sandboxed AI Agents](https://zylos.ai/research/2026-12-17-credential-injecting-egress-proxies-sandboxed-ai-agents/): December 17, 2026 analysis of confused-deputy exfiltration on `api.github.com`, HTTP redirect leaks (`libcurl` / `net/http`), and capability-scoped proxies.
- [Blaxel: Isolate AI Agents from Production](https://blaxel.ai/blog/isolate-ai-agents-from-production): December 13, 2026 report covering OWASP 2026 LLM Top 10 and the April 2026 PocketOS 9-second database deletion incident.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Egress proxies stop dummy tokens from leaking off-domain, yet an authorized channel can still split off into confused-deputy data exfiltration.
- Geometry: On a gridded drafting plate, a dashed sandbox frame on the left sends three dotted placeholder lanes toward a vertical double-line egress proxy barrier in the center. The top lane stops at an X-marked blocked gate with a faint broken continuation to an untrusted box; the middle lane passes through a solid ink slot and becomes a solid line into a verified target box; the bottom lane exits through a red-accented gate and forks diagonally to an off-axis target circle.
- Accent: `{{hanko}}`
- Deliberate imperfection: The bottom flow passes cleanly through a valid accented gate on the proxy wall, then splits diagonally out of alignment to an unguarded circle, representing confused-deputy abuse inside an approved domain.
-->
