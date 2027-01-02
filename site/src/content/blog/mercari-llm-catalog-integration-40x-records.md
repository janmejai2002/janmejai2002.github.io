---
title: 'Mercari Grew Catalog Records 40x and Cut Effort 55% With LLMs'
description: 'Mercari replaced Go catalog rules with agent-tuned prompts: records grew 40x, effort fell 55%, and gpt-5.4-mini jumped from 66.2% to 85.2%.'
pubDate: 2027-01-02
publishedAt: '2027-01-02T14:31:18.128Z'
track: case-studies
question: 'Can an LLM beat hand-coded rules on messy marketplace catalog data?'
heroImage: '../../assets/art/mercari-llm-catalog-integration-40x-records-light.webp'
heroImageDark: '../../assets/art/mercari-llm-catalog-integration-40x-records-dark.webp'
heroAlt: 'Four vertical bars sit on a baseline representing untuned gpt-5.4-mini, hand-coded Go rules, tuned gpt-5.4-mini in amber, and tuned gpt-5.6, with a horizontal grey threshold line breaking at the amber bar.'
readingTime: '7 min read'
notionId: '447ced67-050a-81d3-aeb5-f10c934acda4'
---
<div class="tldr">

## Executive TL;DR

- **Catalog throughput jumped over 40x:** By replacing hand-coded Go conversion rules with natural-language prompts and a Prompt Generation Agent, Mercari went from integrating 1 category per quarter to 6 categories with roughly the same headcount, growing integrated records over 40x ([Mercari Engineering, Nov. 10, 2026](https://engineering.mercari.com/en/blog/entry/20261110-ai-native-catalog-integration-at-mercari-with-llms-and-a-prompt-generation-agent/)).
- **Integration effort dropped 55%:** Overall effort per new category fell about 55%, and the data-investigation and conversion-build phase dropped to under one-third of prior effort ([Mercari Engineering, Nov. 10, 2026](https://engineering.mercari.com/en/blog/entry/20261110-ai-native-catalog-integration-at-mercari-with-llms-and-a-prompt-generation-agent/)).
- **Cheap model beat Go rules only after tuning:** On 1,000 Pokémon card pairs across 15 exact-match fields, rule-based Go scored 69.6%. Production `gpt-5.4-mini` scored 66.2% with few-shot examples alone, then jumped to 85.2% (+15.6 points over rules) after agent tuning; `gpt-5.6` hit 98.7% ([Mercari Engineering, Nov. 10, 2026](https://engineering.mercari.com/en/blog/entry/20261110-ai-native-catalog-integration-at-mercari-with-llms-and-a-prompt-generation-agent/)).
- **Deterministic code guards integrity:** Mercari uses JSON Schema Structured Outputs to lock field shapes, keeps deduplication inside tested Go code, and flags manual fixes so batch re-runs do not overwrite human corrections ([Mercari Engineering, Nov. 10, 2026](https://engineering.mercari.com/en/blog/entry/20261110-ai-native-catalog-integration-at-mercari-with-llms-and-a-prompt-generation-agent/)).
- **Strong core business backs the shift:** In Q1 FY2027.6 (three months ended September 30, 2026), Mercari Marketplace GMV rose 23% YoY to 332.0 billion JPY with 11.5 billion JPY in core operating profit (+36% YoY), while its AI credit model cut assumed default rates roughly 30% over four years ([Mercari Q1 FY2027.6 IR PDF](https://finance-frontend-pc-dist.west.edge.storage-yahoo.jp/disclosure/20261112/20261112575046.pdf)).

Mercari's catalog team hit a hard scaling wall at one new product category per quarter. Every external supplier formatted product data differently, and every notation quirk (`"SR"` versus `"Super Rare"`) forced Catalog Specialists to write a spec, wait for engineers to update Go regexes, test, and redeploy. By moving conversion rules into Markdown prompts tuned by an eval-driven agent, Mercari expanded to six categories in one quarter and grew integrated records more than 40x.

The interesting result is not that a frontier model beat regexes. It is that a cheap production model (`gpt-5.4-mini`) actually *lost* to the hand-coded Go batch until an agent tuned its prompt against real errors.

</div>

## 1. The Deployment

Mercari replaced only the conversion step inside its existing external-catalog ingestion batch, keeping surrounding storage and registration code unchanged ([Mercari Engineering, Nov. 10, 2026](https://engineering.mercari.com/en/blog/entry/20261110-ai-native-catalog-integration-at-mercari-with-llms-and-a-prompt-generation-agent/)). The system splits into two components:

- **LLM Data Conversion (production batch):** Passes one external product record plus a Markdown conversion prompt to `gpt-5.4-mini` and requires JSON conforming to a strict output schema via Structured Outputs.
- **Prompt Generation Agent (Claude Code Agent Skills):** Powered by `Claude Opus 5.5` inside Claude Code. Catalog Specialists use it directly via chat (no engineering ticket needed) to inspect BigQuery schemas, draft prompts and JSON schemas, run local evaluations on hundreds of records, and iterate.

When onboarding a new category, the Prompt Generation Agent runs five steps:

1. Confirms target category, external data provider, and existing reference docs with the Catalog Specialist.
1. Runs SQL queries on BigQuery to profile missing rates, value distributions, notation variants, and edge cases like graded cards or bundle listings, turning days of manual checks into tens of minutes.
1. Drafts the Markdown conversion prompt and JSON Schema output contract, then waits for specialist review of the field mapping.
1. Runs the prompt locally on several hundred sample records, reads input-output pairs qualitatively, and spots semantic mistakes (such as inventing unstated values or mishandling publish rules).
1. Edits the offending rule in the prompt, re-runs offline evaluation, and outputs the passing version for batch registration.

Inside production conversion, Mercari enforces a clean boundary between LLM work and Go code. Tasks with low ambiguity or high integrity risk, like checking whether a product already exists in the catalog, stay in tested Go code so output variance cannot create duplicate records.

## 2. The Balance Sheet

Mercari publishes consolidated financials in yen under IFRS ([Mercari Q1 FY2027.6 IR PDF](https://finance-frontend-pc-dist.west.edge.storage-yahoo.jp/disclosure/20261112/20261112575046.pdf)). In Q1 FY2027.6, Marketplace GMV reached 332.0 billion JPY (+23% YoY) and core operating profit rose 36% YoY to 11.5 billion JPY. Full-year revenue guidance stands at 260.0 to 290.0 billion JPY, with core operating profit forecast at 45.0 billion JPY or more. Its Fintech unit (credit balance 389.1 billion JPY, +45% YoY) also delivered 5.9 billion JPY in core operating profit (+117% YoY), backed by an AI credit model that lowered rating agencies' assumed default rates by roughly 30% over four years.

On the catalog pipeline itself, Mercari does not publish exact per-record API bills, stating only that LLM usage fees are "tiny per record" relative to manual rule engineering. Its offline benchmark table on 1,000 Pokémon card pairs (strict 15-field exact match, where one wrong field fails the entire record) shows exactly where prompt tuning paid off:

| Conversion method or model | Prompt construction | All-field accuracy (%) | Delta vs rules (pts) |
| --- | --- | --- | --- |
| Rule-based Go batch | Hand-coded specs | 69.6% | Baseline |
| `gpt-5.4-mini` (production) | Few-shot only | 66.2% | -3.4 |
| `gpt-5.4-mini` (production) | Agent-tuned (`Opus 5.5`) | 85.2% | +15.6 |
| `gpt-5.6` (frontier) | Few-shot only | 92.3% | +22.7 |
| `gpt-5.6` (frontier) | Agent-tuned (`Opus 5.5`) | 98.7% | +29.1 |

Notice the model-economics trade-off sitting inside those numbers. With few-shot examples alone, `gpt-5.4-mini` scored 3.4 points *below* hand-coded Go rules, while `gpt-5.6` scored 92.3% out of the box. After the Prompt Generation Agent added explicit guardrails ("don't fill in values that aren't in the input") and reordered allowed options, the cheaper model surged 19.0 points from 66.2% to 85.2%. Note also that the 1,000-pair evaluation dataset was held out strictly from tuning; the agent saw only development data.

At the quarterly operating level, replacing human spec-to-code handoffs changed capacity directly:

| Operational metric | Before (rule-based Go) | After (LLM + Agent) | Ratio or note |
| --- | --- | --- | --- |
| Categories onboarded per quarter | 1 | 6 | Same headcount |
| Integrated catalog records | 1x baseline | >40x | Quarter-over-quarter |
| Effort per new category | 100% | ~45% | 55% reduction |
| Data check & build phase | 100% | Under 33% | BigQuery agent profiling |

## 3. The Edge Cases and Breakages

Replacing deterministic code with probabilistic text generation creates new failure modes. Mercari documented four breakages and built concrete fixes around them ([Mercari Engineering, Nov. 10, 2026](https://engineering.mercari.com/en/blog/entry/20261110-ai-native-catalog-integration-at-mercari-with-llms-and-a-prompt-generation-agent/)):

- **Cheap models invent missing values:** With few-shot prompts only, `gpt-5.4-mini` frequently filled blank catalog fields from parametric memory instead of leaving them empty. In an earlier Mercari Engineering post (Oct. 28, 2025), another engineer discovered the exact same fix for code analysis: adding `"or None (if not exposed)"` gave the model an explicit escape hatch to stop guessing ([Mercari Engineering, Oct. 28, 2025](https://engineering.mercari.com/en/blog/entry/20251028-the-ai-lied-to-me-and-thats-when-i-learned-how-to-use-it/)).
- **Schema locks shape, not truth:** JSON Schema Structured Outputs guarantees that `rarity` contains only allowed values like `"SR"` and never `"Super Rare"` or missing keys. It does *not* stop the model from picking the wrong allowed value.
- **Batch overwrites erase manual fixes:** When staff fix a bad catalog record by hand, the next scheduled ingestion batch runs the same buggy prompt and silently reverts the record. Mercari solved this with an exclusion flag that shields hand-fixed rows from batch updates until the underlying prompt is repaired, dry-run to CSV, and shipped.
- **Manual error discovery becomes the new bottleneck:** While onboarding scaled 6x, spotting bad live records still relies on periodic human review, and updating prompts still requires a repository release. Mercari flags automated error detection and deploy-free prompt updates as its next unfinished milestone.

## 4. The Reusable Blueprint

Four patterns from Mercari's migration travel cleanly to any team converting messy external data:

1. **Use an expensive model to tune, and a cheap model to serve.** Mercari ran `Claude Opus 5.5` inside Claude Code to investigate data and tune prompts once, then ran `gpt-5.4-mini` across production batch records. That captured a +19.0-point accuracy jump without paying frontier inference fees per row.
1. **Give the model an explicit escape hatch.** State `"do not fill in values not present in the input"` (or allow `null`/`None`) directly in the prompt and schema so smaller models stop hallucinating plausible defaults.
1. **Keep integrity checks in tested code.** Put anything where variance corrupts state (such as deduplication IDs or publish gates) in deterministic code, never inside a prompt.
1. **Protect manual overrides with an exclusion flag.** In any batch LLM pipeline, flag human-corrected rows so scheduled re-runs do not overwrite them before you verify the prompt fix with a CSV dry-run.

## Try this in five minutes

You can test whether prompt-based conversion beats your current regex or SQL rules today using a spreadsheet and pen and paper:

1. Pull 20 messy input rows from one external supplier or vendor feed that your current scripts regularly miss or misparse.
1. Write down every field that *must* match exactly (Mercari tested 15 exact-match fields on Pokémon cards) and mark rows where a single wrong field ruins the record.
1. Score your current rule-based script on all-field accuracy (all fields right at once) and compare against Mercari's 69.6% baseline.
1. Test a cheap model on those same 20 rows twice: first with examples only, then adding one explicit rule forbidding it from guessing blank fields.
1. Read the result: if your cheap model scores below your rules with examples alone (like `gpt-5.4-mini` at 66.2% vs 69.6%) but clears them once constrained (like 85.2%), keep deduplication in code and ship the constrained prompt with a manual-override flag.

## Sources

- [AI-Native Catalog Integration at Mercari with LLMs and a Prompt Generation Agent](https://engineering.mercari.com/en/blog/entry/20261110-ai-native-catalog-integration-at-mercari-with-llms-and-a-prompt-generation-agent/): Mercari Engineering (DoiYutaro & YadaYuki, Nov. 10, 2026) on >40x records, 1 to 6 categories/quarter, 55% effort cut, 1,000-pair eval (`69.6%` rules, `66.2%` to `85.2%` `gpt-5.4-mini`, `92.3%` to `98.7%` `gpt-5.6`), Structured Outputs, code boundary, and manual-fix exclusion flag.
- [Mercari FY2027.6 Q1 Financial Results Presentation](https://finance-frontend-pc-dist.west.edge.storage-yahoo.jp/disclosure/20261112/20261112575046.pdf): Official IR disclosure (Nov. 12, 2026) on Marketplace GMV (332.0B JPY, +23% YoY), core operating profit (11.5B JPY, +36% YoY), Fintech credit balance (389.1B JPY, +45% YoY), FY guidance (260.0 to 290.0B JPY revenue), and ~30% default-rate improvement from AI credit modeling.
- [The AI Lied to Me: And That's When I Learned How to Use It](https://engineering.mercari.com/en/blog/entry/20251028-the-ai-lied-to-me-and-thats-when-i-learned-how-to-use-it/): Mercari Engineering (Oct. 28, 2025) on adding `"or None (if not exposed)"` as an explicit escape hatch against hallucinated fields.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Tuning a cheap model with an eval-driven agent flips it from losing to hand-coded rules (66.2% vs 69.6%) to beating them cleanly (85.2%) across 15 exact-match fields.
- Geometry: Four large vertical bars across the frame on a shared baseline (`y=760`): untuned `gpt-5.4-mini` (`66.2%`, dark), hand-coded Go rules (`69.6%`, dark), agent-tuned `gpt-5.4-mini` (`85.2%`, moss accent), and agent-tuned `gpt-5.6` (`98.7%`, dark), plus a horizontal grey rule-baseline line cutting across the first two bars.
- Accent: `{{moss}}`, on the single tuned `gpt-5.4-mini` bar that crosses above the rule-based line.
- Deliberate imperfection: The horizontal grey threshold line stops at the moss bar with a sharp 30-unit break, showing where the tuned production model passed the old hand-coded ceiling.
-->
