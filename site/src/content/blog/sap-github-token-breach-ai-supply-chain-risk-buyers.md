---
title: 'SAP GitHub Token Breach Exposes AI Supply-Chain Risk to Buyers'
description: 'SAP rotated code-signing keys after Project Granite, leaving ERP buyers to verify build provenance and April''s 500,000-download npm leak.'
pubDate: 2026-12-03
publishedAt: '2026-12-03T01:23:19.203Z'
track: business
question: 'What should enterprise SAP buyers verify after the Project Granite GitHub token and source-code breach?'
keywords:
  - SAP GitHub Breach
  - Project Granite Supply Chain
  - Enterprise AI Cyber Risk
  - Vendor Build Attestation
heroImage: '../../assets/art/sap-github-token-breach-ai-supply-chain-risk-buyers-light.webp'
heroImageDark: '../../assets/art/sap-github-token-breach-ai-supply-chain-risk-buyers-dark.webp'
heroAlt: 'Geometric diagram of an intact customer database grid on the left connected to a vendor build pipeline on the right where one fractured node forces a broken ochre signing seal to be replaced.'
readingTime: '7 min read'
notionId: '42bced67-050a-81a0-8fb0-e9d5177b46b2'
---
<div class="tldr">

## Executive TL;DR

- On November 26 and 27, 2026, SAP confirmed "suspicious activity" in its systems and stated it found "no evidence of unauthorized access to customers' business data" so far ([MLQ.ai](https://mlq.ai/news/sap-confirms-security-incident-sees-no-sign-customer-data-was-accessed/)).
- Reporting from Der Spiegel and Handelsblatt indicates SAP is tracking the incident internally as Project Granite, restricted GitHub access, suspended automated build pipelines, and rotated its code-signing keys ([The Next Web](https://thenextweb.com/news/sap-security-incident-github-breach), [SecurityAffairs](https://securityaffairs.com/204121/data-breach/sap-security-incident-stolen-tokens-raise-supply-chain-concerns.html)).
- Insiders cited by Der Spiegel said attackers stole SAP employee authentication tokens to copy and alter source code on GitHub and may have used AI systems, though SAP has not confirmed token theft, code tampering, or AI involvement ([Dealroom](https://dealroom.co/news/176343-sap-hit-by-project-granite-cyberattack-as-hackers-reportedly-steal-githu/)).
- The incident follows an April 29, 2026 compromise of four SAP npm packages downloaded over 500,000 times per week (`mbt`, `@cap-js/db-service`, `@cap-js/postgres`, `@cap-js/sqlite`) that harvested GitHub, npm, and cloud credentials ([SOCRadar](https://socradar.io/blog/sap-security-incident-github-tokens-source-code/)).
- Enterprise SAP buyers should verify rotated code-signing certificates, audit CI/CD tokens for prior package compromises, and demand repository-level provenance before applying new ERP updates ([BigGo Finance](https://finance.biggo.com/news/1d704024-2748-41b2-a224-7bca6cf7f044)).

</div>

Even when customer business databases remain untouched, vendor GitHub token and code-signing breaches expose ERP buyers to tampered patches and malicious build artifacts. Following Project Granite's signing-key rotation and April's 500,000-download-a-week SAP npm compromise, buyers must verify rotated certificates, CI/CD token hygiene, and repository-level build provenance before patching.

## Inside Project Granite: what SAP's signing-key rotation actually signals

When an enterprise software vendor says customer business databases are untouched, procurement and security teams often breathe a sigh of relief. That reassurance misses what actually broke in Project Granite.

On November 26 and 27, 2026, SAP confirmed it had detected "suspicious activity" in its systems and launched an investigation with external cybersecurity experts, noting it had seen "no evidence of unauthorized access to customers' business data" ([MLQ.ai](https://mlq.ai/news/sap-confirms-security-incident-sees-no-sign-customer-data-was-accessed/)). Yet German business press reports painted a sharper picture of where the blast radius sat. Der Spiegel reported that SAP is tracking the breach internally as Project Granite after attackers allegedly stole employee authentication tokens and used them to copy and alter SAP source code on GitHub ([The Next Web](https://thenextweb.com/news/sap-security-incident-github-breach)).

Handelsblatt reported that SAP took three immediate containment steps: restricting GitHub access, suspending automated development and build pipelines, and rotating its code-signing keys ([The Next Web](https://thenextweb.com/news/sap-security-incident-github-breach), [SecurityAffairs](https://securityaffairs.com/204121/data-breach/sap-security-incident-stolen-tokens-raise-supply-chain-concerns.html)). For any enterprise buyer, signing-key rotation is the operational tell. Vendors do not suspend automated build pipelines and invalidate old code-signing keys because someone peeked at a marketing page; they do it when build integrity or repository trust is in doubt.

| Reported Event / Fact | Current Confirmation Status | Operational Meaning for SAP Buyers | Source |
| --- | --- | --- | --- |
| "Suspicious activity" detected; no evidence of customer business data access | Confirmed by SAP | Customer tenant data appears intact so far, though investigation continues | [MLQ.ai](https://mlq.ai/news/sap-confirms-security-incident-sees-no-sign-customer-data-was-accessed/) |
| Internal codename Project Granite; stolen employee tokens used to copy and alter GitHub source code | Reported by Der Spiegel; unconfirmed by SAP | Raises risk of upstream source tampering rather than tenant data theft | [Dealroom](https://dealroom.co/news/176343-sap-hit-by-project-granite-cyberattack-as-hackers-reportedly-steal-githu/) |
| GitHub access restricted, automated pipelines suspended, code-signing keys rotated | Reported by Handelsblatt; unconfirmed by SAP | Old signatures are invalidated; buyers must check key provenance on patches | [The Next Web](https://thenextweb.com/news/sap-security-incident-github-breach) |
| April 29, 2026 compromise of 4 SAP npm packages (>500,000 weekly downloads) | Confirmed (SAP Note `3747787`) | Prior credential-harvesting campaign targeted developer GitHub and cloud tokens | [SOCRadar](https://socradar.io/blog/sap-security-incident-github-tokens-source-code/) |

What remains undisclosed matters just as much. SAP has not named which specific public or private GitHub repositories were accessed or confirmed whether any altered code reached shipped customer builds, and reports indicate employees were instructed not to discuss the incident ([Dealroom](https://dealroom.co/news/176343-sap-hit-by-project-granite-cyberattack-as-hackers-reportedly-steal-githu/)). Until SAP publishes a clear repository-level accounting, enterprise buyers have to treat every recent build artifact as unverified until proven otherwise.

## Why untouched customer databases still leave ERP buyers exposed

A clean customer database does not protect an ERP estate if the vendor's software factory is compromised. Enterprise buyers run SAP builds, connectors, and developer toolchains inside their own cloud tenants and on-premises networks, where vendor-signed updates carry implicit administrative trust.

If an attacker alters source code inside a vendor's GitHub organization before a build runs, every downstream customer who pulls that update installs the change voluntarily. Even without confirmed payload delivery in Project Granite, SAP's recent 2026 track record shows why developer tooling is a prime target. On April 29, 2026, attackers compromised four widely used SAP npm packages (`mbt`, `@cap-js/db-service`, `@cap-js/postgres`, and `@cap-js/sqlite`) that collectively logged more than 500,000 to 550,000 downloads per week ([SOCRadar](https://socradar.io/blog/sap-security-incident-github-tokens-source-code/)). Those malicious versions remained live for two to four hours and were built to harvest SSH keys, cloud credentials, and GitHub and npm tokens ([SOCRadar](https://socradar.io/blog/sap-security-incident-github-tokens-source-code/)).

Separately, CISA added an exploited SAP NetWeaver vulnerability to its Known Exploited Vulnerabilities catalog in November 2026 ([BigGo Finance](https://finance.biggo.com/news/1d704024-2748-41b2-a224-7bca6cf7f044)). Putting those threads together leaves buyers in an uncomfortable bind: patching NetWeaver and SAP developer packages is urgent, yet applying new artifacts from a vendor whose build pipelines were just halted requires tighter verification than normal change control. Skipping patches leaves known exploits open on the perimeter, while blindly auto-updating risks pulling a build produced during an active repository incident.

## AI-speed token theft: the growing vulnerability inside vendor GitHub orgs

Project Granite also highlights a shift in how attackers move inside large engineering organizations. Insiders cited by Der Spiegel said the attackers may have relied on AI agents or AI systems during the intrusion, though SAP has not confirmed that detail ([The Next Web](https://thenextweb.com/news/sap-security-incident-github-breach), [Dealroom](https://dealroom.co/news/176343-sap-hit-by-project-granite-cyberattack-as-hackers-reportedly-steal-githu/)).

Whether or not AI agents drove the Project Granite intrusion itself, European regulators are already treating autonomous offensive tooling as an active threat. On November 26, 2026, Germany's Federal Office for Information Security (BSI) issued a warning about autonomous offensive AI tools such as `ARTEX`, `CAIRN`, and `PentAGI` ([BigGo Finance](https://finance.biggo.com/news/1d704024-2748-41b2-a224-7bca6cf7f044)). At the same time, automated campaigns aimed at GitHub credentials have scaled dramatically across the ecosystem: SecurityWeek data cited by BigGo Finance links the `Gheist` campaign (September to October 2026) to more than 850 compromised accounts and 13,500 malicious branches, while `GhostAction` hit roughly 3,000 organizations and over 30,000 repositories ([BigGo Finance](https://finance.biggo.com/news/1d704024-2748-41b2-a224-7bca6cf7f044)).

For commercial buyers, the takeaway is structural rather than speculative. Large software vendors run sprawling GitHub organizations with thousands of repositories, automated workflows, and third-party contributors. When a single employee token grants read and write access across build pipelines, AI-assisted reconnaissance can map repositories, extract secrets, and stage commits far faster than manual human review can spot them. That pressure is compounded when vendors undergo major operational restructuring, such as reports that SAP is weighing at least 10,000 job cuts in an AI overhaul ([BigGo Finance](https://finance.biggo.com/news/1d704024-2748-41b2-a224-7bca6cf7f044)), which can stretch security review bandwidth across internal engineering teams.

## The buyer assurance playbook: four checks before applying your next ERP patch

Enterprise CIOs, CISOs, and procurement leads do not need to wait for a final forensic report from Walldorf to protect their SAP environments. Before promoting any new SAP patch, transport, or Cloud Application Programming Model (`@cap-js`) dependency into production, run four concrete checks:

1. **Verify rotated code-signing keys and artifact digests**: Confirm that every new SAP binary, container image, and support package is signed with SAP's post-incident rotated keys rather than deprecated certificates ([SecurityAffairs](https://securityaffairs.com/204121/data-breach/sap-security-incident-stolen-tokens-raise-supply-chain-concerns.html)). Pin exact SHA-256 digests in deployment pipelines instead of pulling floating `latest` tags, and instruct release engineers to reject any artifact whose signature chain predates the rotation.
1. **Demand a repository-scope attestation in writing**: Ask your SAP account team for written confirmation of which repositories, SDKs, or build artifacts were in scope during Project Granite and whether your licensed modules consume code built during the suspended pipeline window ([Dealroom](https://dealroom.co/news/176343-sap-hit-by-project-granite-cyberattack-as-hackers-reportedly-steal-githu/)). Tie that request to your Master Services Agreement security-notification clause so the response is documented for audit committees.
1. **Audit internal developer machines for the April 2026 npm leak**: Check software bill of materials (SBOM) logs and lockfiles for `mbt`, `@cap-js/db-service`, `@cap-js/postgres`, and `@cap-js/sqlite` versions pulled around April 29, 2026, and rotate any GitHub, npm, or cloud tokens that touched those build hosts per SAP Note `3747787` ([SOCRadar](https://socradar.io/blog/sap-security-incident-github-tokens-source-code/)).
1. **Stage NetWeaver and ERP updates in isolated sandboxes**: Because CISA added an exploited SAP NetWeaver flaw to its catalog in November 2026, delaying security patches indefinitely carries its own risk ([BigGo Finance](https://finance.biggo.com/news/1d704024-2748-41b2-a224-7bca6cf7f044)). Stage urgent patches in an air-gapped or egress-monitored sandbox first to watch for unexpected outbound DNS or token-exfiltration calls before rolling them to production.

Vendor assurances that customer databases stayed untouched only answer half the question. In modern ERP estates, the build pipeline is part of your perimeter, and verifying signatures and provenance is how buyers keep a vendor's GitHub incident from becoming their own production breach.

Further reading: [4,837 hijacked GitHub accounts harvesting AI keys from CI](/blog/4837-hijacked-github-accounts-harvest-ai-keys-ci/), [what an AI subprocessor breach means for enterprises](/blog/enterprise-ai-subprocessor-security-breach/), and [Java4Shell's SBOM blind spot](/blog/java4shell-cve-2026-114938-sbom-blind-spot/). The [Inference](/inference/) track covers governance and procurement.

## Sources

- [SAP confirms security incident, sees no sign customer data was accessed : MLQ.ai](https://mlq.ai/news/sap-confirms-security-incident-sees-no-sign-customer-data-was-accessed/): SAP's official confirmation of "suspicious activity" and statement of no evidence of unauthorized access to customer business data
- [SAP hit by "Project Granite" cyberattack as hackers reportedly steal GitHub tokens, alter source code : The Next Web](https://thenextweb.com/news/sap-security-incident-github-breach): Der Spiegel and Handelsblatt reporting on Project Granite, stolen tokens, GitHub access restrictions, suspended pipelines, and rotated signing keys
- [SAP hit by 'Project Granite' cyberattack as hackers reportedly steal GitHub tokens, alter source code : Dealroom](https://dealroom.co/news/176343-sap-hit-by-project-granite-cyberattack-as-hackers-reportedly-steal-githu/): details on unconfirmed AI involvement, undisclosed repository scope, and employee communication restrictions
- [SAP Security Incident: Stolen Tokens Raise Supply Chain Concerns : SecurityAffairs](https://securityaffairs.com/204121/data-breach/sap-security-incident-stolen-tokens-raise-supply-chain-concerns.html): analysis of code-signing key rotation and software supply-chain implications for SAP customers
- [SAP Security Incident: GitHub Tokens and Source Code Reportedly Compromised : SOCRadar](https://socradar.io/blog/sap-security-incident-github-tokens-source-code/): April 29, 2026 SAP npm package compromise (`mbt`, `@cap-js/*`), >500,000 weekly downloads, 2 to 4 hour exposure window, and SAP Note `3747787`
- [SAP 'Project Granite' Cyberattack Exposes AI-Driven Supply Chain Risks : BigGo Finance](https://finance.biggo.com/news/1d704024-2748-41b2-a224-7bca6cf7f044): Germany BSI Nov 26, 2026 warning on `ARTEX`, `CAIRN`, `PentAGI`; `Gheist` and `GhostAction` GitHub metrics; and November 2026 CISA KEV NetWeaver listing

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Untouched customer databases sit safely in their vault while the upstream vendor build pipeline breaks and forces a rotated signing seal.
- Geometry: A tall, intact left-hand grid representing customer tenant databases connected by a single horizontal conduit to a four-node build pipeline on the right, capped by a circular signing-key seal.
- Accent: {{ochre}}
- Deliberate imperfection: The third build node in the pipeline is fractured and offset downward with a broken `{{ochre}}` seal ring, forcing a second detached ring to replace it.
-->
