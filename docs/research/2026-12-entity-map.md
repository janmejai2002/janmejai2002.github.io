# Entity map for JSON-LD (2026-12)

This entity map identifies the most frequent organisations and named people across the 139 non-draft posts in `site/src/content/blog/*.md` and `site/src/data/agent-tracker.ts` so future JSON-LD updates can attach unambiguous `about` and `mentions` entities to `BlogPosting` nodes. Every Wikidata QID below was looked up via the live `wbsearchentities` API and verified against `Special:EntityData/<QID>.json` (checking the English/multilingual label, description, `P31` instance-of claims, and `P856` official website); unconfirmed or colliding candidates are marked `ambiguous` or `not found` rather than guessed.

## Organisations (top 25)

Ranked by number of non-draft posts mentioning the entity across title, description, and body (excluding HTML artwork comments), tie-broken by total occurrences across posts and `agent-tracker.ts`.

| # | name on site | QID | Wikidata label | description | official site | posts | example slugs |
|---|---|---|---|---|---|---|---|
| 1 | Anthropic | `Q116758847` | Anthropic | American artificial intelligence corporation | https://www.anthropic.com/ | 63 | `self-hosted-claude-managed-agents-enterprise`, `anthropic-compute-commitments-enterprise-risk`, `system-prompts-vs-user-prompts-prompt-injection` |
| 2 | OpenAI | `Q21708200` | OpenAI | American artificial intelligence research organization | https://openai.com/ | 53 | `why-ai-hallucinates-next-token-exam`, `chatgpt-wallet-merchant-readiness`, `openai-keeps-deleting-models-you-depend-on-here-s-the-archit` |
| 3 | Google | `Q95` | Google | American multinational technology company, a subsidiary of Alphabet Inc. | https://about.google/ | 38 | `google-workspace-mcp-mandate-scaled-billing`, `ai-overviews-traffic-loss-measure-your-own`, `anthropic-compute-commitments-enterprise-risk` |
| 4 | GitHub | `ambiguous` (`Q28771536` / `Q364`) | GitHub Inc. / GitHub | American software corporation / hosting service for software projects using Git | https://github.com | 23 | `claude-code-agents-md-loading`, `enterprise-ai-pricing-audit-seats-vs-tokens`, `what-data-do-ai-agents-need-cs329z` |
| 5 | NVIDIA | `Q182477` | Nvidia | American multinational technology company | https://www.nvidia.com/ | 22 | `kv-cache-explained`, `shopify-sidekick-task-experts-autopsy`, `speculative-decoding-agent-tool-calling` |
| 6 | AWS / Amazon Web Services | `Q456157` | Amazon Web Services | subsidiary of Amazon that provides on-demand cloud computing platforms on a metered pay-as-you-go basis | https://aws.amazon.com/ | 18 | `llmjacking-enterprise-cloud-security`, `open-weight-vs-closed-api-total-cost-ownership`, `canary-tokens-llm-inference-prompt-theft-zdr` |
| 7 | Microsoft | `Q2283` | Microsoft | American multinational technology corporation | https://www.microsoft.com/ | 16 | `multi-vendor-ai-concentration-risk-outage`, `agent-framework-20-year-old-bugs`, `coding-agent-direct-api-routing-fallback` |
| 8 | Amazon | `Q3884` | Amazon | American multinational technology company | https://www.amazon.com/ | 14 | `coding-agent-direct-api-routing-fallback`, `ghostscript-cve-2026-125396-pdf-upload-hardening`, `anthropic-compute-commitments-enterprise-risk` |
| 9 | Slack | `ambiguous` (`Q7808625` / `Q141021510` / `Q17130715`) | Slack Technologies / Slack Technologies, LLC / Slack | American software company / Salesforce subsidiary / web-based instant messaging service | http://slack.com | 13 | `background-agent-check-ins-bypass-chat-logs`, `salesforce-token-caps-enterprise-ai-budgets`, `what-is-mcp-model-context-protocol` |
| 10 | Stanford / Stanford University | `Q41506` | Stanford University | private research university in Stanford, California, USA | https://stanford.edu | 10 | `stanford-cs329z-when-multi-agent-systems-hurt`, `stanford-cs329z-gepa-vs-grpo-distillation`, `ai-agent-design-patterns-cs329z` |
| 11 | SEC | `Q953944` | United States Securities and Exchange Commission | U.S. federal agency that enforces securities laws and regulates securities markets and major market participants | http://www.sec.gov/ | 10 | `block-goose-builderbot-ai-autopsy`, `gitlab-duo-ai-gateway-autopsy`, `pinterest-4b-journey-llm-gpu-cost-autopsy` |
| 12 | Salesforce | `Q941127` | Salesforce | American cloud-based software company | https://www.salesforce.com | 9 | `salesforce-agentforce-autopsy`, `salesforce-token-caps-enterprise-ai-budgets`, `enterprise-ai-agent-roi` |
| 13 | Cursor | `ambiguous` (`Q135683783` / `Q131980386`) | Anysphere, Inc. / Cursor | American artificial intelligence software company known for Cursor / source code editor developed by Anysphere | https://anysphere.inc/ / https://www.cursor.com | 9 | `coding-agent-telemetry-secret-scrubbing`, `what-is-mcp-model-context-protocol`, `background-agent-check-ins-bypass-chat-logs` |
| 14 | DeepSeek | `Q131577453` | DeepSeek | Chinese artificial intelligence company | https://deepseek.com | 9 | `gemini-3-7-flash-deepseek-v4-cheap-vision-models`, `kv-cache-explained`, `canary-tokens-llm-inference-prompt-theft-zdr` |
| 15 | Hugging Face | `Q108943604` | Hugging Face | American company | https://huggingface.co/ | 8 | `hugging-face-openrouter-llm-routing`, `lora-adapters-explained-freezing-base-weights`, `llm-temperature-and-top-p-explained` |
| 16 | OpenRouter | `Q140795851` | OpenRouter | artificial intelligence model routing platform | https://openrouter.ai/ | 8 | `hugging-face-openrouter-llm-routing`, `canary-tokens-llm-inference-prompt-theft-zdr`, `enterprise-ai-model-routing-cost-optimization` |
| 17 | Docker | `ambiguous` (`Q21892650` / `Q15206305`) | Docker, Inc. / Docker | company behind the development of Docker software / open-source software for containerized applications | https://www.docker.com/company/ / https://www.docker.com | 8 | `better-data-for-ai-agents-cs329z`, `anthropic-siren-agent-sandbox-escape-mitigation`, `mcp-server-prompt-injection-security` |
| 18 | The Hacker News | `not found` | — | Cybersecurity news publication cited in `## Sources` (no Wikidata item found) | — | 7 | `ai-coding-remediation-five-budgets`, `ai-coding-agent-search-api-malware-websec-benchmark`, `ai-attacks-hijack-bank-approvals-cert-in-rbi` |
| 19 | Fireworks AI | `not found` | — | AI inference cloud provider (no Wikidata item found) | — | 7 | `enterprise-ai-subprocessor-security-breach`, `coding-agent-telemetry-secret-scrubbing`, `gitlab-duo-ai-gateway-autopsy` |
| 20 | Cloudflare | `Q4778915` | Cloudflare | American internet infrastructure and website security company | https://www.cloudflare.com/ | 6 | `cloudflare-workers-ai-gateway-code-mode-autopsy`, `chatgpt-wallet-merchant-readiness`, `ai-coding-agent-search-api-malware-websec-benchmark` |
| 21 | Uber | `Q780442` | Uber | peer-to-peer ridesharing, food delivery, and transportation network company headquartered in San Francisco, California | https://www.uber.com/ | 5 | `uber-querygpt-text-to-sql-case-study`, `uber-software-factory-code-mode-autopsy`, `klarna-ai-customer-service-graded-honestly` |
| 22 | Gartner | `Q174198` | Gartner | company | https://www.gartner.com/ | 5 | `enterprise-ai-agent-roi`, `optimising-for-ai-what-works-repackaged-seo`, `chief-ai-officer-budget-authority-kill-gates` |
| 23 | McKinsey | `Q310207` | McKinsey & Company | global management consulting firm | https://www.mckinsey.com/ | 5 | `mckinsey-outcome-based-pricing-billable-hour`, `openai-agents-api-codex-harness-service`, `enterprise-ai-agent-roi` |
| 24 | Thinking Machines Lab | `Q132532850` | Thinking Machines Lab | American artificial intelligence company | https://thinkingmachines.ai/ | 5 | `inkling-2-mini-looped-transformer-bandwidth-cost`, `why-ai-gives-different-answers-every-time`, `llm-temperature-and-top-p-explained` |
| 25 | Meta | `Q380` | Meta Platforms | American technology company | https://www.meta.com/ | 5 | `better-data-for-ai-agents-cs329z`, `booking-agenthub-ai-conversion-token-cost-autopsy`, `figma-ai-agent-mcp-margin-autopsy` |

Note: `Google` (`Q95`) captures general Google, Google Cloud, Google Workspace, and Google Research mentions across 38 posts; Google DeepMind also has a dedicated subsidiary item (`Q15733006`, `https://deepmind.google/`, 3 posts). Tied at 4 posts just outside the top 25 are `Apple Inc.` (`Q312`, 75 occurrences), `Atlassian` (`Q757307`, 55 occ), `Snowflake Inc.` (`Q22078063`, 51 occ), `Menlo Ventures` (`Q6817156`, 47 occ), `CERT-In` (`Q15228645`, 42 occ), `Y Combinator` (`Q2616400`, 33 occ), `KPMG` (`Q493751`, 30 occ), `Elastic` (`Q22074922`, 26 occ), `Red Hat` (`Q485593`, 14 occ), and `Databricks` (`Q18350420`, 13 occ).

## People (top 10)

The blog author is listed first, followed by the top 10 recurring named people across `site/src/content/blog/*.md` and `site/src/data/agent-tracker.ts`.

| # | name | QID | role | posts | notes |
|---|---|---|---|---|---|
| Author | Janmejai Singh Minhas | `not found` | Site author (`wAIbi-sabi`) | 0 (site-wide) | Checked `wbsearchentities` for `"Janmejai Singh Minhas"` (0 results) and `"Janmejai"` (only `Q91513199` Janmejai Kumar Srivastava and `Q28794117` Janmejai Singh, Indian politician). **No Wikidata item exists**; do not invent one. |
| 1 | Michael Ryan | `not found` | Stanford CS329Z lecturer | 4 | 12 occurrences (`stanford-cs329z-gepa-vs-grpo-distillation`, `stanford-cs329z-when-multi-agent-systems-hurt`, `agent-memory-memgpt-kv-cache-memoryarena`, `ai-agent-design-patterns-cs329z`). Only unrelated homonyms exist on Wikidata. |
| 2 | Geoffrey Hinton | `Q92894` | Computer scientist / AI pioneer | 3 | 13 occurrences. Confirmed: `British-Canadian computer scientist and psychologist`; P856 `https://www.cs.toronto.edu/~hinton`. |
| 3 | Zoubin Ghahramani | `Q8074621` | AI researcher (Google DeepMind / Cambridge) | 2 | 16 occurrences. Confirmed: `British intelligence researcher`; P856 `http://mlg.eng.cam.ac.uk/zoubin/`. |
| 4 | Richard Feynman | `Q39246` | Theoretical physicist | 2 | 16 occurrences (`feynman-technique-prompt-engineering-mental-models`, `why-ai-gives-different-answers-every-time`). Confirmed: `American theoretical physicist (1918–1988)`. |
| 5 | Dwarkesh Patel | `Q137008739` | Podcast host and interviewer | 2 | 8 occurrences (`recursive-self-improvement-ai-rd-proxies`, `reiner-pope-blackwell-roofline-fast-mode`). Confirmed: `Indian-born American podcast host and author`; P856 `https://www.dwarkesh.com/`. |
| 6 | John Yang | `not found` | Stanford CS329Z / SWE-bench researcher | 2 | 4 occurrences (`better-data-for-ai-agents-cs329z`, `what-data-do-ai-agents-need-cs329z`). No Wikidata item matches the Stanford AI researcher. |
| 7 | Jack Dorsey | `Q335552` | Co-founder and head of Block, Inc. | 2 | 4 occurrences (`block-ai-champions-program-goose`, `block-goose-builderbot-ai-autopsy`, plus source ref in `agent-tracker.ts`). Confirmed: `American computer scientist, entrepreneur and co-founder of Twitter`. |
| 8 | Anton Troynikov | `not found` | Chroma co-founder / researcher | 2 | 2 occurrences (`rag-chunking-size-overlap-ai`, `the-95-percent-number`). `wbsearchentities` returned 0 results. |
| 9 | Michael Kratsios | `Q50754818` | White House OSTP Director | 1 (+ tracker) | 14 total occurrences (13 in `eu-ai-act-timeline-chatgpt-kratsios`, 1 in `agent-tracker.ts`). Confirmed: `Deputy U.S. Chief Technology Officer`; P856 `https://www.michaelkratsios.com/`. |
| 10 | Elon Musk | `Q317521` | CEO of xAI / Tesla | 1 | 15 occurrences (`musk-yc-ai-startup-school-talk`). Confirmed: `American businessman (born 1971)`. |

## Ambiguous / not found

Every candidate from the top 25 organisations and top 10 people (plus author) that could not be resolved to one unambiguous Wikidata item:

- **GitHub (`ambiguous`: `Q28771536` vs `Q364`)**: `wbsearchentities` returned both `Q28771536` (*GitHub Inc.*, "American software corporation", `P31: Q4830453, Q6881511`, no `enwiki` sitelink) and `Q364` (*GitHub*, "hosting service for software projects using Git", `enwiki: GitHub`), both sharing `P856: https://github.com`. Stopped and marked ambiguous because posts mix corporate references (GitHub Enterprise/Copilot) and service/repository references; for `@type: Organization`, `Q28771536` is the corporate item while `Q364` is the canonical Wikipedia-linked item.
- **Slack (`ambiguous`: `Q7808625` vs `Q141021510` vs `Q17130715`)**: Wikidata has two corporate items — `Q7808625` (*Slack Technologies*, "American software company", `enwiki: Slack Technologies`, `P856: http://slack.com`) and `Q141021510` (*Slack Technologies, LLC*, "American software company and Salesforce subsidiary", no `P856`, no `enwiki`) — plus `Q17130715` (*Slack*, "web-based instant messaging service", `enwiki: Slack (software)`). Posts typically refer to the messaging platform rather than the corporate entity.
- **Cursor (`ambiguous`: `Q135683783` vs `Q131980386`)**: Site text uses the name `Cursor` for the AI editor, whereas Wikidata splits the company `Q135683783` (*Anysphere, Inc.*, `enwiki: Cursor (company)`, `P856: https://anysphere.inc/`) from the product `Q131980386` (*Cursor*, "source code editor developed by Anysphere", `enwiki: Cursor (code editor)`, `P856: https://www.cursor.com`). Use `Q135683783` only when emitting `@type: Organization`, or `Q131980386` when emitting `@type: SoftwareApplication`.
- **Docker (`ambiguous`: `Q21892650` vs `Q15206305`)**: Site text (`Docker images`, `Docker containers`, `Docker socket`) primarily denotes the container runtime `Q15206305` (*Docker*, `enwiki: Docker (software)`, `P856: https://www.docker.com`), whereas the corporate entity is `Q21892650` (*Docker, Inc.*, `enwiki: Docker, Inc.`, `P856: https://www.docker.com/company/`). Marked ambiguous so container-runtime mentions are not mislabeled as the corporation.
- **The Hacker News (`not found`)**: `wbsearchentities` searches for `"The Hacker News"` and `"thehackernews.com"` returned 0 results. Stopped without assigning a QID.
- **Fireworks AI (`not found`)**: `wbsearchentities` for `"Fireworks AI"` returned 0 results, and `"Fireworks"` returned only music albums and pyrotechnics (`Q2525748`, `Q5452051`, `Q127933`, `Q124022596`, `Q20688757`). Stopped without assigning a QID.
- **Janmejai Singh Minhas (`not found`)**: `wbsearchentities` for `"Janmejai Singh Minhas"` returned 0 results; `"Janmejai"` returned only `Q91513199` (*Janmejai Kumar Srivastava*, ORCID researcher) and `Q28794117` (*Janmejai Singh*, Indian politician). Neither is the blog author.
- **Michael Ryan (`not found` / homonyms)**: `wbsearchentities` returned `Q109375714` (Irish priest), `Q111325423` (politician), `Q109623005` (communication scholar born 1945), `Q113376889` (Michael Ryan Clark, particle physicist), and `Q134592006` (Australian army officer). None matches the Stanford CS329Z AI lecturer.
- **John Yang (`not found` / homonyms)**: `wbsearchentities` for `"John Yang"` returned `Q16192996` (American journalist), `Q100437437` (John Yang Lee), `Q11117892` (Yang Kuo-chiang), `Q6265087` (disambiguation page), and `Q59773482` (American architect 1933–2009); `"John Yang Stanford"` returned 0 results. None matches the Stanford CS329Z / SWE-bench researcher.
- **Anton Troynikov (`not found`)**: `wbsearchentities` for `"Anton Troynikov"` returned 0 results.

## How to apply this

1. **Where JSON-LD is emitted**: `site/src/components/SEO.astro` builds the `@graph` array and renders `<script type="application/ld+json">` (line 334). Today, its `schema` prop (`pageSchema`, lines 28, 51) is only spread onto the non-article `WebPage` node (line 252), **not** onto the `BlogPosting` node (lines 216–234).
2. **Props to add**: Add optional `about` and `mentions` props to `SEO.astro`'s `Props` interface (lines 5–32) and forward them through `site/src/layouts/Base.astro` (`Props` at lines 18–49, spread via `...seo` at line 65). Populate them in `site/src/layouts/Post.astro` (lines 243–269) from a static slug/entity lookup table or optional frontmatter fields in `site/src/content.config.ts`.
3. **Emitted `BlogPosting` shape** (in `SEO.astro` lines 216–234, inside `type === 'article'`):
   - `about`: the article's single primary organisation (only when resolved cleanly to a single QID), formatted as:
     ```json
     {
       "@type": "Organization",
       "@id": "https://www.wikidata.org/entity/<QID>",
       "name": "<name>"
     }
     ```
   - `mentions`: array of up to 3 secondary resolved entities (`Organization` or `Person` using the same `{"@type": ..., "@id": "https://www.wikidata.org/entity/<QID>", "name": "..."}` structure). Omit any entity marked `ambiguous` or `not found` unless an explicit corporate-vs-product rule is chosen (e.g., `Q135683783` for Anysphere/Cursor as `Organization`, or `Q131980386` as `SoftwareApplication`).
4. **Author `Person` node**: Keep `person.sameAs` in `site/src/components/SEO.astro` (line 137) strictly as `['https://linkedin.com/in/janmejai', 'https://github.com/janmejai2002']` — do not add any invented Wikidata `@id` or `sameAs` URL for Janmejai Singh Minhas.
