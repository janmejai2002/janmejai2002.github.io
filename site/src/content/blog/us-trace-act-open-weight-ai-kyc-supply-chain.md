---
title: 'US TRACE Act Proposes Model KYC, Threatening Open-Weight Supply'
description: 'The bipartisan TRACE Act proposes KYC checks for open-weight AI downloads, threatening a market where open models hit 78% of OpenRouter token volume.'
pubDate: 2026-12-12
publishedAt: '2026-12-12T23:24:31.371Z'
track: business
question: 'How would the TRACE Act''s upload and download registration rules affect enterprise open-weight AI supply chains?'
keywords:
  - TRACE Act AI open weights
  - enterprise open-weight compliance
  - Hugging Face KYC legislation
  - OpenFace model archive
  - AI model supply chain risk
heroImage: '../../assets/art/us-trace-act-open-weight-ai-kyc-supply-chain-light.webp'
heroImageDark: '../../assets/art/us-trace-act-open-weight-ai-kyc-supply-chain-dark.webp'
heroAlt: 'A central rectangular hub gate bisected by an ochre checkpoint barrier while concentric dashed bypass arcs route around the gate, with one outer arc broken at the upper right.'
readingTime: '7 min read'
notionId: '434ced67-050a-810c-a478-c71b43973a21'
---
<div class="tldr">

## Executive TL;DR

- On December 9, 2026, Reps. Josh Gottheimer and John Moolenaar introduced the [TRACE Act](https://gottheimer.house.gov/posts/release-gottheimer-moolenaar-introduce-bipartisan-legislation-to-stop-cybercriminals-from-using-open-source-ai-hacking-tools), requiring platforms such as Hugging Face and GitHub to collect registration details from anyone uploading or downloading covered AI models, agents, and cyber tools.
- Covered weights include models from designated countries of concern (China, Iran, North Korea), models exceeding a Commerce Department threshold, and their fine-tuned, distilled, merged, and quantized derivatives, with reported fines up to USD 50,000 for platforms and USD 10,000 for users.
- The bill lands just as [OpenRouter data](https://finance.biggo.com/news/436a6ba205cd10c7) shows open-weight models surging from 31% of token consumption in December 2025 to 78% in late November 2026.
- Developers responded within days with decentralized mirrors such as [OpenFace](https://github.com/openface-ai), creating a compliance trap: enterprise legal teams cannot pull from anonymous torrent swarms, even if centralized hubs add KYC friction.
- Passage odds remain low in the current Congress ending January 3, 2027 ([Kalshi](https://kalshi.com/markets/kxtraceact/trace-act-registration-requirement/kxtraceact-26dec) prices enactment before January 1, 2027 at 3%), but voluntary hub gating could arrive much sooner.

</div>

## What the TRACE Act actually requires (and what it leaves to Commerce)

On Wednesday, December 9, 2026, Representatives Josh Gottheimer (D-NJ) and John Moolenaar (R-MI), Chairman of the House Select Committee on China, introduced the [TRACE Act](https://gottheimer.house.gov/posts/release-gottheimer-moolenaar-introduce-bipartisan-legislation-to-stop-cybercriminals-from-using-open-source-ai-hacking-tools). Framed around national security and recent automated cyberattacks on US water utilities, the bill applies "know your customer" (KYC) obligations directly to open-source AI distribution hubs, naming Hugging Face and GitHub in the sponsors' press release.

Under the proposed framework reported by [The New Stack](https://thenewstack.io/trace-act-chinese-open-weight/) and the [South China Morning Post](https://www.scmp.com/tech/policy/article/3377739/us-know-your-customer-proposal-open-models-spurs-backlash-chinas-ai-sector), platforms hosting covered assets would have to collect and store identity records before allowing a download or upload.

| Obligation | Who it applies to | Required data and penalties |
| --- | --- | --- |
| Downloader registration | Any user pulling covered weights or tools | Name, country, affiliation, verified email, phone number, payment info where applicable |
| Access logging | Hosting platforms (e.g., Hugging Face, GitHub) | Timestamp, IP address, and model identity for every download |
| Uploader verification | Individual model uploaders | Government-issued identification |
| Covered assets | Foreign-adversary and high-capability models | Models from China, Iran, North Korea; agents and cyber tools; fine-tuned, distilled, merged, and quantized derivatives |
| Reported penalties | Non-compliant platforms and users | Up to USD 50,000 for platforms and USD 10,000 for users (per Semafor reporting via [explainx.ai](https://explainx.ai/blog/trace-act-gottheimer-moolenaar-open-weight-model-kyc-hugging-face-github-claimed-vs-verified-december-2026)) |

Two design choices make the bill far broader than its anti-hacking pitch. First, it delegates the exact capability or parameter threshold for "covered" foundation models to the Commerce Department, meaning general-purpose open weights could fall under the rule by size alone, even without cyber capabilities. Second, it explicitly sweeps in fine-tuned, distilled, merged, and quantized derivatives. A US startup that quantizes a Chinese base model for local inference or fine-tunes a European merge built on a Chinese checkpoint could find its own repository classified as a regulated derivative.

At the same time, legal probability and commercial reality need separation. The [South China Morning Post](https://www.scmp.com/tech/policy/article/3377739/us-know-your-customer-proposal-open-models-spurs-backlash-chinas-ai-sector) notes that little time remains in the current congressional session ending January 3, 2027. Prediction market traders on [Kalshi](https://kalshi.com/markets/kxtraceact/trace-act-registration-requirement/kxtraceact-26dec) price the chance of the registration requirement becoming law at just 3% before January 1, 2027, 6% before January 1, 2028, and 15% before January 1, 2029. Yet policy drafts rarely need to pass to change vendor behavior: as [explainx.ai](https://explainx.ai/blog/trace-act-gottheimer-moolenaar-open-weight-model-kyc-hugging-face-github-claimed-vs-verified-december-2026) points out, major hosting hubs often adopt voluntary identity checks on flagged repositories to preempt statutory mandates.

## Why enterprise cost-cutting depends on open-weight access

To understand why a draft House bill triggered immediate industry pushback, look at where enterprise inference budgets actually went in 2026. According to [OpenRouter token usage data](https://finance.biggo.com/news/436a6ba205cd10c7) cited by BigGo Finance, open-weight models climbed from roughly 31% of all tokens consumed on the platform in the first week of December 2025 to 78% in the week of November 23, 2026.

That surge rests heavily on labs based in China. Over a recent 30-day window on Hugging Face, six of the ten most-downloaded text-generation models originated from Chinese labs, including Qwen, DeepSeek, MiniMax, and GLM. Enterprise engineering teams and Indian SaaS providers alike rely on these weights (often self-hosted or served via third-party inference clouds) to keep unit economics viable for high-volume classification, extraction, and coding assistants where frontier closed APIs cost multiples more.

That economic shift also explains the political friction around the bill. The TRACE Act was introduced less than 24 hours after Microsoft President Brad Smith urged Congress to adopt customer identity checks, and [Politico reporting cited by explainx.ai](https://explainx.ai/blog/trace-act-gottheimer-moolenaar-open-weight-model-kyc-hugging-face-github-claimed-vs-verified-december-2026) notes that Nvidia and Microsoft co-hosted a September industry call opposing kill-switch and registration rules on open-weight models. Meanwhile, critics including NEAR co-founder [Illia Polosukhin](https://finance.biggo.com/news/e0f74a308229944c) and investor [Jason Calacanis](https://finance.biggo.com/news/436a6ba205cd10c7) argue that KYC friction on open weights mainly benefits closed-model incumbents such as OpenAI and Anthropic.

Polosukhin points out two practical flaws for defenders. First, identity verification can be bypassed for roughly USD 30 on the open market, meaning malicious actors route around checks while ordinary developers and non-US researchers bear the compliance overhead. Second, during an active security incident, defensive researchers who need to inspect an open-weight model quickly would face identity verification and logging delays before downloading weights. Regardless of political motive, if major US-hosted hubs begin gating or logging downloads of Chinese-origin weights and their derivatives, enterprise CI/CD pipelines and autoscaling inference clusters that pull weights dynamically at container startup will break first.

Compliance costs also hit differently across platform sizes. As [explainx.ai](https://explainx.ai/blog/trace-act-gottheimer-moolenaar-open-weight-model-kyc-hugging-face-github-claimed-vs-verified-december-2026) notes, a reported USD 50,000 penalty per violation can be absorbed by large hubs through automated verification flows, whereas smaller academic mirrors and community registries may simply delist covered weights rather than build identity infrastructure.

## The OpenFace response and the shadow-mirror compliance trap

While lawmakers argued that download registries would help investigators trace bad actors, developers immediately demonstrated how trivial it is to route around centralized hubs. Two days after the bill's introduction, MiniMax's head of open source, Ryan Lee, posted 11 BitTorrent magnet links on X covering models from MiniMax, Qwen, DeepSeek, and GLM.

More consequential for infrastructure teams is the emergence of [OpenFace](https://github.com/openface-ai), a decentralized model archive described in [CosmicJS](https://www.cosmicjs.com/rundown/cosmic-rundown-hidden-prompts-seeded-models). OpenFace avoids holding model binaries on a central server: its site stores only lightweight JSON manifests and `.torrent` metadata files, while multi-terabyte weights circulate across hybrid BitTorrent v1+v2 (BEP-52) swarms and HTTP WebSeeds (BEP-19). Every file is checked against SHA-256 Merkle trees and signed with Ed25519 witness signatures, and it exposes a drop-in `HF_ENDPOINT` proxy so existing Python stacks (`transformers`, `vllm`, `diffusers`) can pull weights without code rewrites.

For individual researchers, OpenFace solves availability. For enterprise buyers and regulated teams, it creates a sharper compliance trap:

1. **Unvetted peer infrastructure:** Corporate security and legal teams cannot approve production servers pulling multi-gigabyte artifacts from public BitTorrent swarms or unverified community mirrors, even when SHA-256 hashes match.
1. **Derivative provenance ambiguity:** Once a quantized or fine-tuned checkpoint moves off a mainstream registry into a mirror, tracing whether its upstream base model triggers Commerce thresholds becomes harder, not easier.
1. **Audit-trail exposure:** Conversely, pulling covered models directly through a KYC-gated centralized hub logs your organization's IP address, corporate affiliation, and model choice in a statutory registry built for law-enforcement queries.

## Four steps to de-risk your open-weight AI supply chain

Even with a 3% near-term chance of enactment, engineering and procurement leaders should treat centralized hub gating as an operational risk rather than waiting for a final vote:

1. **Mirror approved production weights into private registries now:** Stop pulling model weights directly from public hubs at container boot or autoscaling events. Cache vetted checkpoints in your own private cloud object storage or internal artifact registry with pinned cryptographic digests.
1. **Tag upstream lineage in your model inventory:** Record the exact base model, country of origin, and derivative chain (quantization, LoRA merge, distillation) for every open-weight checkpoint in production so legal and compliance teams can assess exposure instantly if Commerce publishes threshold rules.
1. **Separate non-adversarial fallbacks for regulated workloads:** Benchmark non-Chinese open-weight alternatives alongside your primary open models so customer contracts with strict provenance clauses have a tested swap path.
1. **Update vendor security questionnaires:** Ask third-party inference providers where they host model weights, whether they depend on public hub pulls during region scaling, and how they handle derivative model provenance.

## Sources

- [Gottheimer, Moolenaar Introduce Bipartisan Legislation to Stop Cybercriminals from Using Open Source AI Hacking Tools | Office of Rep. Josh Gottheimer](https://gottheimer.house.gov/posts/release-gottheimer-moolenaar-introduce-bipartisan-legislation-to-stop-cybercriminals-from-using-open-source-ai-hacking-tools): December 9, 2026 announcement naming Hugging Face, GitHub, ARTEX, and foreign-adversary registration goals.
- [The TRACE Act aims at Chinese hackers. It would hit cheap open-weight AI | The New Stack](https://thenewstack.io/trace-act-chinese-open-weight/): Downloader registration fields (name, country, affiliation, verified email, phone, IP/timestamp logging), Commerce thresholds, and derivative coverage (fine-tuned, distilled, merged, quantized).
- [China's AI sector pushes back on US 'know your customer' bill for open models | South China Morning Post](https://www.scmp.com/tech/policy/article/3377739/us-know-your-customer-proposal-open-models-spurs-backlash-chinas-ai-sector): Uploader government-ID requirement, covered countries (China, Iran, North Korea), and January 3 congressional session deadline.
- [TRACE Act: Bill Would Make Hugging Face and GitHub Verify Model Users | explainx.ai](https://explainx.ai/blog/trace-act-gottheimer-moolenaar-open-weight-model-kyc-hugging-face-github-claimed-vs-verified-december-2026): Reported Semafor penalty figures (up to USD 50,000 for platforms, USD 10,000 for users) and voluntary hub gating risk.
- [Calacanis: TRACE Act KYC Rules Would Hand Anthropic and OpenAI a De Facto Open-Source AI Ban | BigGo Finance](https://finance.biggo.com/news/436a6ba205cd10c7): OpenRouter token share rising from 31% in December 2025 to 78% in November 2026.
- [NEAR's Illia Polosukhin Says KYC on Open-Weight AI Cannot Control 'Just Math' | BigGo Finance](https://finance.biggo.com/news/e0f74a308229944c): USD 30 identity-verification bypass estimate and incident-response friction for defensive researchers.
- [openface-ai | GitHub](https://github.com/openface-ai): Technical architecture of OpenFace (zero central weight storage, hybrid BitTorrent v1+v2, BEP-19 WebSeeds, and drop-in HF_ENDPOINT compatibility).
- [Will the TRACE Act's registration requirement become law? | Kalshi](https://kalshi.com/markets/kxtraceact/trace-act-registration-requirement/kxtraceact-26dec): Prediction market odds of 3% before Jan 1, 2027, 6% before Jan 1, 2028, and 15% before Jan 1, 2029.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Placing a KYC checkpoint on a central model hub pushes weight distribution outward into decentralized mirrors.
- Geometry: A central rectangular hub gate in {{ink}} and {{border}} with a vertical {{ochre}} checkpoint barrier bisecting its throat, while concentric dashed arcs and small node circles bypass the gate along outer paths.
- Accent: {{ochre}}
- Deliberate imperfection: One outer bypass arc is broken into an unclosed gap at the top right, representing the compliance and provenance blind spot of shadow mirrors.
-->
