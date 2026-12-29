---
title: 'TRACE Act H.R. 11301 Needs Model ID Checks but Dies Jan 3'
description: 'H.R. 11301 (TRACE Act) proposes ID checks and USD 50,000 fines for foreign AI model hosts, but no hearings were found and it expires January 3, 2027.'
pubDate: 2026-12-29
publishedAt: '2026-12-29T11:21:24.910Z'
track: business
question: 'Do teams need ID checks to download open-weight AI models under TRACE Act H.R. 11301 in 2027?'
keywords:
  - 'TRACE Act H.R. 11301'
  - 'AI model download ID checks'
  - 'open-weight AI compliance'
  - 'foreign entity of concern AI models'
  - 'Hugging Face registration bill'
heroImage: '../../assets/art/trace-act-hr-11301-model-id-checks-jan-3-light.webp'
heroImageDark: '../../assets/art/trace-act-hr-11301-model-id-checks-jan-3-dark.webp'
heroAlt: 'A branching tree of one base model and four derivative nodes sits inside a dotted compliance box on the left with one unattached dot outside, while a horizontal bill timeline on the right stops short against a heavy vertical January 3 cutoff wall in ochre.'
readingTime: '8 min read'
notionId: '445ced67-050a-818a-a005-eac050cd742c'
---
<div class="tldr">

## Executive TL;DR

- No: TRACE Act H.R. 11301 is a proposed House bill with no committee hearings found as of December 27, 2026, and it expires when the 119th Congress ends on January 3, 2027, so no team needs an ID check to download open-weight models in early 2027. Even if sponsors reintroduce and pass it in the next Congress, the Department of Commerce would still have up to one year to set parameter thresholds and compliance rules.
- Introduced on December 9, 2026 by Reps. Josh Gottheimer (D-NJ) and John Moolenaar (R-MI) and [published on GovInfo](https://www.govinfo.gov/app/details/BILLS-119hr11301ih), the 11-page bill targets platforms hosting AI models, agents, and tools linked to a "foreign entity of concern" under `42 U.S.C. 18741(a)` rather than all open-weight software.
- Under the draft text, platforms such as Hugging Face or GitHub would face civil fines up to USD 50,000 per violation, users knowingly submitting false registration details would face up to USD 10,000, and hosts would have to delete user records 2 years after last account use.
- The quiet operational catch sits in derivative lineage: fine-tuning, distilling, merging, or quantizing a covered foreign model can pull community copies into the bill's scope, whereas normal hosted API inference calls are not weight downloads.
- Skip panic-switching or hoarding model files today; instead run a 15-minute provenance inventory separating hosted APIs, downloaded weights, and internal model redistribution while watching whether sponsors reintroduce the bill after January 3.

</div>

## Nothing Changes Jan 3: What TRACE Act H.R. 11301 Actually Says

Viral posts in late December 2026 warned that Washington is days away from forcing government ID checks on every developer who pulls an open-weight model. Reading [the bill text on GovInfo](https://www.govinfo.gov/content/pkg/BILLS-119hr11301ih/html/BILLS-119hr11301ih.htm) separates statutory reality from social-media rumor.

Rep. Josh Gottheimer (D-NJ) and cosponsor Rep. John Moolenaar (R-MI) introduced `H.R. 11301`, the TRACE Act, on December 9, 2026 during the closing weeks of the 119th Congress, 2nd Session. The House referred it to the Committee on Energy and Commerce. As of [AlloyPress's December 27 check](https://alloypress.com/news/trace-act-ai-model-download-id-checks), coverage showed no hearings, amendments, or committee action. Because unpassed bills expire when a Congress adjourns on January 3, 2027, `H.R. 11301` dies on that date unless its sponsors reintroduce a new bill in the 120th Congress.

| Viral Claim | Actual Text of H.R. 11301 | Commercial Impact for 2027 |
| --- | --- | --- |
| Takes effect in January 2027 | No committee action found; expires January 3, 2027 | No legal obligation takes effect this winter |
| Bans foreign open-weight models | Explicit no-ban rule; platforms cannot deny compliant users | Registration friction, not an import ban |
| Requires pre-approval before upload | No pre-upload government approval required | Uploaders register identity rather than wait for sign-off |
| Covers every open-weight AI model | Applies only to models from foreign entities of concern (`42 U.S.C. 18741(a)`) and their derivatives | Other open weights stay outside, unless they were built from a covered developer's model |
| Sets an immediate size cutoff | Parameter threshold left to Commerce within 1 year of enactment. Commerce may also designate a model at any time, and a model counts if its uploader declares it was trained, tuned, or marketed for offensive cyber operations or for chemical, biological, radiological, or nuclear weapons | Exact model coverage remains undefined, and size is not the only way in |

Notice what the bill actually is: a supply-chain registration proposal framed around cyberattack attribution. According to [CellCog's review of the sponsor release and 11-page bill text](https://cellcog.ai/blog/trace-act-open-weight-models/), sponsors tied the proposal to state-backed hackers using open AI tools, aiming to add a know-your-customer turnstile at hosting platforms rather than outlawing weights outright.

## Who Gets ID-Checked and What Data Hosts Must Keep

If a reintroduced TRACE Act eventually becomes law, compliance duties fall on online services that host covered models for download by the public or by account holders (press coverage cites Hugging Face and GitHub as primary examples). The text does not mention private servers inside a company. Still, any team pulling covered weights through a website, command-line tool, or automated CI pipeline would hit the registration wall.

Based on [AlloyPress](https://alloypress.com/news/trace-act-ai-model-download-id-checks) and [CellCog's breakdown of the bill text](https://cellcog.ai/blog/trace-act-open-weight-models/), required data varies sharply by role:

- **Downloaders:** Name, country, organizational affiliation, verified email address, verified phone number, and payment information where applicable. (Downloaders do not submit a government ID under the draft text.)
- **Individual uploaders:** A government-issued ID.
- **Organization uploaders:** Corporate formation documents, an Employer Identification Number (EIN) if applicable, and the verified identity of each beneficial owner (citing `31 U.S.C. 5336(a)`).
- **Per-transfer logs:** Date, time, IP address, and the specific covered model transferred on every download or upload.

The draft also pairs platform duties with explicit financial caps, retention limits, and safe-harbor deadlines:

| Statutory Rule | Proposed Limit or Window (USD, days, or years) | Applies To |
| --- | --- | --- |
| Platform non-compliance fine | Up to USD 50,000 per violation | Covered hosting platforms |
| False user information fine | Up to USD 10,000 per violation | Users knowingly giving false details |
| Commerce rulemaking window | Within 1 year of enactment | U.S. Department of Commerce |
| Record deletion deadline | 2 years after account was last used | Covered hosting platforms |
| Data breach notification window | Within 30 days of discovery | Covered hosting platforms |
| Safe-harbor report response window | Within 10 business days of a report | Platforms with a written compliance program |

The bill restricts platforms from selling registration data, targeting ads with it, training AI models on it, or collecting fields beyond the statutory list. Platforms may disclose records only to Commerce or law enforcement under a warrant, court order, or subpoena, to a contracted service provider that handles the records for them, or to the user on request. A platform is not liable for a user's false information, or for a covered model it reasonably failed to identify, if it meets four conditions: it keeps a written compliance program that meets Commerce standards, requires registration for every covered model, acts within 10 business days of a report or of learning that a model is covered, and relied in good faith on what the user said.

Two real-world gaps stand out for procurement leads. First, the bill says nothing about peer-to-peer distribution or torrents, meaning legal hosting platforms absorb all the compliance cost while informal mirrors sit outside the turnstile. Second, the bill reaches beyond US companies: a covered platform is one that is based in the United States or serves users there, and the registration duty is not limited to American users. A startup in India or Europe that pulls a covered model from such a host would meet the same check.

## The Derivative Trap for Quantized and Fine-Tuned Weights

The single easiest clause for engineering leaders to misread is how `H.R. 11301` defines a derived model. Under the 11-page text summarized by [CellCog](https://cellcog.ai/blog/trace-act-open-weight-models/) and [RejoiceHub](https://rejoicehub.com/blogs/trace-act-open-model-bill), "derived from" includes any model created by **fine-tuning, distilling, merging, or quantizing** the weights of a covered foreign-entity model.

That single sentence catches far more enterprise stacks than teams expect. A company might assume it has zero exposure because it never downloads directly from a foreign lab's official repository. In practice, if an engineer pulls a community 4-bit GGUF quant or a US startup's fine-tuned checkpoint built on top of a covered foreign base model, that community file counts as "derived from" the foreign developer's model. It would then be covered if it also meets the size level, is designated by Commerce, or is declared by its uploader as built for one of the weapons or cyber uses above.

Exposure also splits cleanly by how you consume AI:

- **Hosted API callers:** As [RejoiceHub's analysis](https://rejoicehub.com/blogs/trace-act-open-model-bill) notes, sending inference prompts to a hosted API is not a weight download under the bill's text. Your API vendor bears any weight-acquisition compliance, not your prompt pipeline.
- **Weight downloaders (local dev, VPC self-hosting, CI/CD):** Automated scripts pulling covered weights via CLI or API would need registered accounts and verified credentials on covered hosts, breaking anonymous build containers.
- **Public model redistributors:** Organizations uploading fine-tuned or quantized derivatives back onto public hubs would face organization-uploader verification if the model is covered: formation papers, an EIN where applicable, and verified identities of beneficial owners.

Even if sponsors reintroduce the bill in the 120th Congress, remember two open uncertainties: `H.R. 11301` never names specific companies (it points to `42 U.S.C. 18741(a)`), and the Secretary of Commerce would still have to set the parameter-count floor during rulemaking. Do not treat any specific open-weight model family as legally banned or definitively covered today.

## Run This 15-Minute Model-Provenance Inventory Now

Open-source advocates are already organizing ahead of the next Congress: [CellCog reports](https://cellcog.ai/blog/trace-act-open-weight-models/) that a coalition including Hugging Face CEO Clement Delangue, Mozilla, the DeFi Education Fund, and the Open Intelligence Foundation (coordinated by the Finney Foundation) is engaging lawmakers on whether model weights qualify as protected speech and how registration affects open research.

While Washington debates whether to reintroduce `H.R. 11301`, enterprise CTOs and procurement leads do not need emergency migrations or local weight stockpiles. Complete this four-step provenance inventory once while things are calm:

1. **List every open-weight model across production, staging, and developer laptops.** Capture the exact model name, version tag, and hosting platform (Hugging Face, GitHub, cloud model garden, or internal bucket).
1. **Trace each checkpoint back to its base weights.** Flag any model built outside the US or created by fine-tuning, distilling, merging, or quantizing a foreign base model so derivative exposure is visible on one page.
1. **Bucket every entry by consumption mode.** Separate `Hosted API only` (lowest direct registration exposure) from `Weight download / CI pull` (needs registered credentials if enacted) and `Public upload / redistribution` (highest corporate KYC burden).
1. **Name one fallback model and one policy owner.** For every production workflow that downloads weights from a public hub, note an already-tested alternative and assign one owner to check whether sponsors reintroduce the TRACE Act or a Senate companion after January 3, 2027.

## Try this in five minutes

You can measure your team's real exposure to a reintroduced TRACE Act today using a spreadsheet or pen and paper (zero cost, no legal bill):

1. Write down the top five AI models your engineering or product teams use right now.
1. Next to each model, mark one of three modes: `Hosted API`, `Downloaded weights`, or `Publicly uploaded fine-tune`.
1. For every `Downloaded weights` or `Publicly uploaded fine-tune` row, look up its model card on Hugging Face or GitHub and note whether its base checkpoint originated from a non-US lab (including any quantized GGUF or fine-tuned fork).
1. Check whether your CI/CD build scripts pull those weights anonymously without an authenticated account token.
1. **How to read the result:** If all five models are `Hosted API` calls or US-origin base weights, a reintroduced TRACE Act creates almost no direct workflow friction for your team. If two or more production builds pull anonymous quantized or fine-tuned derivatives of non-US base checkpoints, add an authenticated internal mirror to your Q1 backlog and watch whether `H.R. 11301` gets reintroduced after January 3, 2027.

## Sources

- [H.R. 11301 (IH) - TRACE Act - BILLS-119hr11301ih | GovInfo](https://www.govinfo.gov/app/details/BILLS-119hr11301ih) - Primary U.S. Government Publishing Office record confirming December 9, 2026 introduction in the 119th Congress (2nd Session) by Rep. Josh Gottheimer (NJ) and cosponsor Rep. John R. Moolenaar (MI), referral to the Committee on Energy and Commerce, and statutory references (`15 U.S.C. 9401`, `31 U.S.C. 5336(a)`, `42 U.S.C. 18741(a)`).
- [TRACE Act: ID Checks to Download Chinese AI Models - CellCog](https://cellcog.ai/blog/trace-act-open-weight-models/) - December 12 (updated December 24), 2026 breakdown of the 11-page bill text covering fines (USD 50,000 platform / USD 10,000 user), 1-year Commerce rulemaking, 2-year record deletion, 30-day breach reporting, 10-business-day safe harbor, derivative definitions (fine-tuning, distilling, merging, quantizing), January 3, 2027 adjournment expiration, and the Finney Foundation-coordinated coalition (Clement Delangue, Mozilla, DeFi Education Fund, Open Intelligence Foundation).
- [TRACE Act: ID to Download AI Models? What It Says - AlloyPress](https://alloypress.com/news/trace-act-ai-model-download-id-checks) - December 27, 2026 verification of role-by-role registration fields (downloaders, individual uploaders, organization uploaders with EIN and beneficial owners), zero committee action, January 3 expiration, and the 15-minute model inventory guidance.
- [TRACE Act 2026 Explained: Open Model Bill for AI Stack - RejoiceHub](https://rejoicehub.com/blogs/trace-act-open-model-bill) - December 18, 2026 explainer distinguishing normal hosted API inference calls from covered model weight downloads and automated CLI/CI transfers.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A proposed registration turnstile reaches across foreign base models and all four derivative branches, yet the bill itself runs out of time at the January 3 legislative cutoff wall.
- Geometry: On the left, a single base-model node branches into four derivative nodes (fine-tuned, distilled, merged, quantized) enclosed inside a dotted compliance gate; on the right, a horizontal legislative progress track stops dead against a heavy vertical January 3 wall in ochre before reaching the enactment frame.
- Accent: {{ochre}}
- Deliberate imperfection: One unattached peer-to-peer dot sits outside the compliance gate on the left while the legislative track fractures short of the January 3 wall in ochre, highlighting both the looming expiration and the mirror loophole.
-->
