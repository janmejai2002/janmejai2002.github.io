---
title: 'Oracle $638B RPO Claim vs -$24.4B Q2 FY27 Free Cash Flow Burn'
description: 'Oracle hit $638B in RPO and delivered 455,000 GB200s in Abilene, but Q2 FY27 capex reached $30.8B and free cash flow fell to -$24.4B on $134.9B total debt.'
pubDate: 2026-12-27
publishedAt: '2026-12-27T20:30:15.180Z'
track: case-studies
question: 'Can Oracle fund $638B in AI cloud backlog when Q2 FY27 free cash flow hit -$24.4B and debt topped $134B?'
heroImage: '../../assets/art/oracle-638b-rpo-24b-free-cash-flow-q2-fy27-light.webp'
heroImageDark: '../../assets/art/oracle-638b-rpo-24b-free-cash-flow-q2-fy27-dark.webp'
heroAlt: 'Tall dark blocks rise above a horizontal zero line to represent Oracle''s cloud backlog beside a pale offset block, while a single deep amber block drops below a break in the line to mark negative free cash flow.'
readingTime: '8 min read'
notionId: '443ced67-050a-8109-9e39-f5e0bb2bf08a'
---
<div class="tldr">

## Executive TL;DR

- In its December 14, 2026 [Q2 FY27 Form 8-K Exhibit 99.1](https://www.sec.gov/Archives/edgar/data/1341439/000119312526495937/orcl-ex99_1.htm), Oracle reported Remaining Performance Obligations (RPO) of $638 billion (+$115 billion YoY) and Cloud Infrastructure (IaaS) revenue of $10,037 million (+146% YoY), while quarterly free cash flow plunged to -$24,418 million on $30,825 million of capital expenditures.
- Oracle's December 24, 2026 [AI Investment Roadmap update](https://www.oracle.com/news/announcement/blog/executing-on-oracles-ai-investment-roadmap-2026-12-24/) confirmed full delivery of its Abilene, Texas AI campus: 455,000 GB200s across 832 megawatts of IT load, averaging under 35 days from data center power availability to revenue generation.
- That backlog is up on the year but down on the quarter: RPO fell $26 billion from the end of August. On the [earnings call](https://s23.q4cdn.com/440135859/files/content_files/Oracle_Q2_FY2027_Transcript.pdf), Oracle said it had removed certain contracts after a new US Commerce Department rule on remote access to advanced chips, and had since signed enough new contracts to replace their full value, some of them after the quarter closed.
- The backlog converts slowly: Oracle expects 15% of ending RPO to convert to revenue over the next 12 months and 39% over months 13 to 36, leaving 46% beyond three years while upfront hardware and lease bills hit today's balance sheet.
- To bridge the cash gap, Oracle carries $134,851 million in total debt ($1,531 million quarterly interest expense, +45% YoY), raised $29,786 million in net common-stock offering proceeds during the first half of FY27, and contracted roughly $110 billion in deferred cash outlays ($40 billion customer prepayments, $45 billion customer-provided hardware, and $25 billion vendor financing).
- Operating cost mix shifted sharply: GAAP cloud and software operating expense jumped 95% YoY to $7,783 million (35% of total revenue, up from 25% a year earlier), and six-month depreciation more than doubled from $3,055 million to $7,325 million.

</div>

## 1. The Deployment

Unlike SaaS vendors renting API tokens, Oracle is operating a capital-intensive physical AI factory. During Q2 FY27 (ended November 30, 2026), the company delivered 77 infrastructure projects across seven countries, pushing first-half FY27 capacity deliveries above all of FY26. Its flagship Abilene, Texas campus alone houses 455,000 GB200s across 832 megawatts of IT load.

At the fabric layer, Oracle's [OCI Supercluster engineering overview](https://blogs.oracle.com/cloud-infrastructure/first-principles-zettascale-oci-superclusters) details a three-tier Clos RDMA network built to connect up to 131,072 GPUs with 400 Gbps nonblocking connectivity per GPU. Latency budgets are tight across every switch hop:

- Tier 1 switches serve up to 256 GPUs with up to 2 microseconds of unidirectional latency.
- Tier 2 switches serve up to 2,048 GPUs with up to 5 microseconds of latency.
- Tier 3 switches serve up to 131,072 GPUs with up to 8 microseconds of latency.

Switch ASICs stay under roughly 900 nanoseconds per hop by keeping critical routing and switching tables inside SRAM or TCAM. Here is how a contracted AI training or inference cluster moves from signed RPO to billable compute:

1. A frontier lab or hyperscaler signs a multi-year Cloud Infrastructure contract, often paired with customer prepayments or customer-supplied hardware (Q2 FY27 included $42 billion in new contracts with Google, Meta, and other customers).
1. Oracle provisions physical shell power, liquid cooling, and rack space across campuses like Abilene or Shackelford.
1. Third-party manufacturing partners assemble GPU racks using direct-sourced components, feeding into Oracle's RDMA three-tier Clos fabric with dedicated lossless QoS queues separated from standard traffic.
1. Network and firmware teams apply collective-aware load balancing and fiber-hygiene checks to suppress packet congestion and optical link flaps.
1. Once campus power turns on, Oracle brings GPU clusters online into revenue generation in under 35 days on average, shifting contracted RPO into recognized quarterly IaaS revenue.

## 2. The Balance Sheet

Oracle's headline growth is real, and its cash burn is just as real. Q2 FY27 total revenue rose 38% YoY to $22,089 million, driven by Cloud Infrastructure jumping 146% to $10,037 million while legacy Software fell 4% to $5,637 million. In the same quarter, capital expenditures hit $30,825 million, outstripping $6,407 million in operating cash flow and producing -$24,418 million in free cash flow.

| Metric | Q2 FY26 (USD millions) | Q2 FY27 (USD millions) | YoY change | H1 FY26 (USD millions) | H1 FY27 (USD millions) |
| --- | --- | --- | --- | --- | --- |
| Total revenues | 16,058 | 22,089 | +37.6% | 30,983 | 41,434 |
| Cloud infrastructure (IaaS) | 4,079 | 10,037 | +146.1% | 7,426 | 17,426 |
| Cloud applications (SaaS) | 3,898 | 4,291 | +10.1% | 7,737 | 8,510 |
| Cloud and software operating expense | 3,990 | 7,783 | +95.1% | 7,597 | 14,183 |
| GAAP operating income | 4,731 | 7,430 | +57.1% | 9,008 | 14,158 |
| Interest expense | 1,057 | 1,531 | +44.8% | 1,980 | 2,959 |
| GAAP net income | 6,135 | 4,958 | -19.2% | 9,062 | 9,718 |
| Operating cash flow | 2,066 | 6,407 | +210.1% | 10,206 | 29,510 |
| Capital expenditures | 12,033 | 30,825 | +156.2% | 20,535 | 59,324 |
| Free cash flow | -9,967 | -24,418 | +145.0% | -10,329 | -29,814 |

Three structural shifts show up in the balance sheet and [Q2 FY27 Form 10-Q](https://www.sec.gov/Archives/edgar/data/1341439/000119312526497485/orcl-20261130.htm) that headline RPO numbers obscure:

- **Debt and lease obligations jumped in lockstep with PPE.** Net property, plant, and equipment grew $52.8 billion in six months, from $99,957 million (May 31, 2026) to $152,787 million (November 30, 2026). Operating lease right-of-use assets jumped from $29,690 million to $41,668 million. Total debt stood at $134,851 million ($9,924 million current plus $124,927 million non-current).
- **Equity dilution funded a major slice of the buildout.** Oracle issued 141 million shares via an at-the-market program in Q1 and 86.2 million shares at $116.00 per share in Q2 ($10 billion gross, alongside $10 billion in senior notes). Net common-stock proceeds totaled $29,786 million in H1 FY27, lifting diluted share count from 2,922 million to 3,092 million (+6% YoY) with Q3 guidance assuming 3.15 billion diluted shares.
- **FY27 full-year CapEx remains enormous.** Management guides $90 billion to $95 billion in total FY27 capital expenditures (~$70 billion net cash outlay after customer prepayments and supplier financing) and expects H2 FY27 free cash flow of roughly -$5 billion. Positive free cash flow is not projected until the second half of FY28. Oracle says the $20 billion raised in Q2 was its final capital raise for this cycle and that it is fully funded through FY30, excluding refinancing of existing debt ([Oracle, Dec. 24](https://www.oracle.com/news/announcement/blog/executing-on-oracles-ai-investment-roadmap-2026-12-24/)).

## 3. The Edge Cases and Breakages

Building gigawatt-scale AI clusters introduces physical, financial, and operational failure modes that pure software businesses never face.

1. **Timing mismatch between upfront iron and multi-year RPO.** Oracle expects 15% of its $638 billion RPO (~$95.7 billion) to convert over the next 12 months and 39% (~$248.8 billion) over months 13 to 36. That leaves 46% (~$293.5 billion) more than three years out. Meanwhile, total depreciation more than doubled to $7,325 million in H1 FY27 (+140% YoY) and interest expense climbed 49% to $2,959 million. If a major tenant slows utilization or renegotiates terms before year three, fixed depreciation and debt service stay put.
1. **A signed contract can leave the backlog.** RPO fell from $664 billion in August to $638 billion in November, even with $42 billion of new cloud contracts. Three things moved it: new bookings added to it, recognized revenue came out of it, and contracts removed because of the new chip-access rule came out too ([Q2 call](https://s23.q4cdn.com/440135859/files/content_files/Oracle_Q2_FY2027_Transcript.pdf)). Oracle says it does not expect other material adjustments from the rules as it understands them today.
1. **Optical link flaps can disrupt entire distributed training jobs.** As Oracle's own zettascale network team documented, link flaps caused by poor fiber deployment hygiene (even dust on connectors) degrade optical signals enough to slow collectives and force host ejection from active GPU jobs. At 455,000 GB200 scale in Abilene, a single flapping link disrupts thousands of synchronized processors until isolated.
1. **Working-capital and off-balance-sheet financing complexity.** Oracle's plan to defer roughly $110 billion in upfront cash outlays splits across three different instruments: $40 billion in customer prepayments, $45 billion in customer-provided hardware, and $25 billion in vendor financing. Short-term financing cash flows related to CapEx already swung from +$830 million in Q1 FY27 to -$4,839 million in Q2 FY27. Any delay in hardware delivery or customer prepayments hits net cash immediately.
1. **Gross-margin mix shift pulls down legacy software economics.** Cloud and software operating expense rose 95% YoY in Q2 FY27 while total revenue rose 38%. Every dollar of new IaaS growth carries much heavier power, depreciation, and rack costs than Oracle's shrinking on-premises software support base ($4,844 million, -2% YoY).

When a hardware cluster faults or a link degrades, escalation moves straight from automated queue-level health checks to physical host ejection and datacenter technician remediation (fiber cleaning, transceiver swaps, and quick-recycle node replacement) so unaffected GPU pools keep running.

## 4. The Reusable Blueprint

Most teams will never spend $90 billion on datacenters, yet four disciplined operating rules from Oracle's Q2 FY27 filing apply directly to any engineering or finance team committing to multi-year AI capacity.

1. **Match hardware financing to contract duration.** Never fund three-to-five-year GPU commitments purely from short-term cash flow. Oracle offset roughly half its capital outlay through customer prepayments, customer-supplied hardware, and vendor financing; smaller cloud buyers can mirror this with phased reserved capacity or customer-funded pilots before locking long-term GPU leases.
1. **Track power-to-revenue days alongside signed backlog.** Signed RPO earns zero interest while GPUs sit unpowered. Oracle's operational North Star is dropping time from power availability to billable revenue below 35 days; internal platform teams should track an equivalent metric from provisioned quota to active production traffic.
1. **Instrument physical and network faults before blaming model code.** On multi-node inference or training clusters, link flaps and degraded transceivers look like stalls or accuracy drift. Monitor packet drops, optical errors, and collective tail latency separately from application errors.
1. **Measure cloud opex intensity alongside top-line AI growth.** Oracle's cloud and software operating expense jumped from 25% to 35% of revenue in one year. Track your hosting and inference cost as a share of revenue every quarter so rapid infrastructure growth does not silently compress operating cash flow.

## Try this in five minutes

1. Open your cloud or AI contract sheet and write down three numbers: total committed annual contract value (your mini RPO), total upfront compute spend this quarter, and the percentage of contract value that actually converts to revenue in the next 12 months. Use Oracle's Q2 FY27 numbers (`$638B` RPO, `15%` converting in 12 months, `$30.8B` quarterly CapEx) as your test case.
1. Compute **12-month convertible backlog**: `RPO * 0.15`. For Oracle, `$638B * 0.15 = $95.7B`.
1. Divide quarterly upfront capital spend by quarterly operating cash flow: `CapEx / Operating Cash Flow`. For Oracle's Q2 FY27, `30,825 / 6,407 = 4.81x`.
1. Check how much of your upfront GPU or API bill is already offset by customer prepayments or usage commits paid in advance (Oracle expects to defer about $110B between Q2 FY27 and the second half of FY28).
1. Read the result: if your upfront spend exceeds 1.0x operating cash flow and less than half of it is pre-funded by customer prepayments, you are acting as a bank for your customers' AI workloads. Shorten hardware commitments or collect deposits upfront before adding capacity.

**Update, 27 December 2026:** The first version gave only the yearly rise in the backlog. It now also gives the fall during the quarter, Oracle's explanation for it, and Oracle's statement that it is fully funded through FY30. The period for the $110 billion in deferred outlays was wrong and is corrected.

## Sources

- [Oracle Q2 FY2027 earnings call transcript (Dec. 14, 2026)](https://s23.q4cdn.com/440135859/files/content_files/Oracle_Q2_FY2027_Transcript.pdf): the contracts removed from RPO, the $26 billion quarterly decline, the $110 billion funding bridge and its period, and FY27 cash flow guidance.
- [Oracle announces Strong Q2 Results (Form 8-K, Exhibit 99.1, Dec. 14, 2026)](https://www.sec.gov/Archives/edgar/data/1341439/000119312526495937/orcl-ex99_1.htm): primary SEC filing for Q2 FY27 revenue, IaaS/SaaS split, $638B RPO, $30.8B quarterly CapEx, -$24.4B free cash flow, $134.9B debt, equity dilution, and $110B deferred outlay framework.
- [Oracle's Q2 Earnings: Executing on Oracle's AI Investment Roadmap (Oracle Newsroom, Dec. 24, 2026)](https://www.oracle.com/news/announcement/blog/executing-on-oracles-ai-investment-roadmap-2026-12-24/): confirms Abilene campus completion (455,000 GB200s, 832 MW IT load), sub-35-day power-to-revenue average, RPO conversion schedule (15% in 12 months, 39% in months 13 to 36), and Meta/Google GPU cluster deals.
- [Oracle Corporation Form 10-Q for the Quarterly Period Ended November 30, 2026](https://www.sec.gov/Archives/edgar/data/1341439/000119312526497485/orcl-20261130.htm): quarterly SEC report backing balance sheet totals, operating lease assets, and RPO disclosures.
- [First Principles: Inside Zettascale OCI Superclusters for Next-gen AI (OCI Engineering Blog, March 18, 2025)](https://blogs.oracle.com/cloud-infrastructure/first-principles-zettascale-oci-superclusters): technical source for the 3-tier Clos RDMA fabric, 131,072-GPU scale, 2/5/8 microsecond latency tiers, and fiber-hygiene link-flap risks.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Oracle's towering contracted cloud backlog sits above the zero line while a deep amber negative free cash flow block hangs sharply below it.
- Geometry: On a `{{paper}}` canvas, a thick horizontal `{{ink}}` baseline runs across the middle (`y=460`). Above it stand two tall dark `{{ink}}` blocks for the $638B RPO and $14.3B cloud ramp plus a narrow `{{border}}` block for $110B in deferred offsets. Below the line on the right hangs one solid `{{moss}}` block representing the -$24.4B Q2 FY27 free cash flow burn.
- Accent: `{{moss}}`, concentrated solely on the negative free cash flow block below the zero line.
- Deliberate imperfection: The horizontal `{{ink}}` zero line snaps open across the width of the amber cash-burn block, marking the unbridged timing gap between booked contracts and upfront cash spent.
-->
