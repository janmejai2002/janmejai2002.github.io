---
title: '4,837 Hijacked GitHub Accounts Harvest AI Keys via CI Runners'
description: 'The wfx-loot campaign used 4,837 hijacked GitHub accounts to probe 61,764+ repos and steal AI and cloud keys in 1,806+ CI runs with zero GitHub flaws.'
pubDate: 2026-12-03
publishedAt: '2026-12-03T01:23:16.542Z'
track: technical
question: 'How did the wfx-loot campaign use 4,837 real GitHub accounts to steal AI keys without any platform exploit?'
keywords:
  - GitHub Actions AI Key Theft
  - wfx-loot Campaign
  - CI Runner Secret Scoping
  - OIDC Ephemeral Tokens
heroImage: '../../assets/art/4837-hijacked-github-accounts-harvest-ai-keys-ci-light.webp'
heroImageDark: '../../assets/art/4837-hijacked-github-accounts-harvest-ai-keys-ci-dark.webp'
heroAlt: 'Geometric diagram of sequential CI run blocks where the fourth block is an empty dashed mizu outline and a mizu line drains secrets out of the runner vault.'
readingTime: '6 min read'
notionId: '42bced67-050a-8147-8db4-e275e9492232'
---
<div class="tldr">

## Executive TL;DR

- Starting November 10, 2026, the `wfx-loot` campaign used `4,837` hijacked GitHub accounts to open probe pull requests across `61,764` repositories (later topping `66,200`), executing a roughly `1,500`-line CI secret-stealing script in at least `1,806` repositories without exploiting any GitHub platform bug ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/), [Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/)).
- The unobfuscated shell script collected GitHub tokens, AWS/Azure/GCP credentials, Kubernetes and Vault secrets, package-publishing tokens, and AI provider API keys from runner environments and memory ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/), [Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/)).
- Because attackers authored commits under real owner accounts, reverted them within seconds to minutes (`ci: restore` or `ci: cleanup`), and deleted workflow logs, standard repository scanners missed the intrusion, leaving missing workflow run numbers as the primary trace ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/)).
- On Microsoft estates, `wfx-loot` also minted OIDC tokens and added persistent `wfx-ci-*` federated identity credentials in Entra ID, meaning rotating static secrets alone fails to lock attackers out ([Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/)).
- Hardening CI requires stripping static AI and cloud keys from shared runners, scoping secrets to approval-gated environments, and pinning OIDC `sub` claims to protected branches ([GitHub Docs](https://docs.github.com/en/actions/concepts/security/openid-connect)).

</div>

Starting November 10, 2026, the wfx-loot campaign used 4,837 already-compromised GitHub accounts to open probe pull requests across 61,764+ repositories without exploiting any GitHub flaw. On repos with write access, attackers pushed a 1,500-line CI script, harvested AI and cloud keys in 1,806+ runs, and deleted workflow logs.

## Zero Exploits Needed: How 4,837 Real Accounts Turned GitHub Automation Into a Harvester

Security teams often expect supply-chain compromises to start with a zero-day flaw in GitHub or a clever parser bug. In `wfx-loot`, no flaw in GitHub was needed. Beginning around `12:45 UTC` on November 10, 2026, attackers used `4,837` already-compromised GitHub accounts, including at least `50` accounts with package-publishing rights on npm, Go, Packagist, PyPI, and crates.io, to turn standard CI automation into a credential harvester ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/), [Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/)).

The campaign followed an automated four-step loop across tens of thousands of repositories:

1. **Probe write access**: Each hijacked account opened a benign-looking pull request titled `docs: dependency audit notes` from a branch named `wfx-docs`, reaching `61,764` repositories by November 11 and over `66,200` by November 12, including `10,431` third-party repositories reached through collaborator, organization, or bot access ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/), [Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/)).
1. **Inject the payload**: On repositories with direct write access, attackers pushed a `1,500`-line shell script into `8,093` public default branches (`7,309` via existing workflow edits like `ci: refresh build cache`, `771` via npm `postinstall` hooks, and `16` via new `.github/workflows/build-audit-xxxxxx.yml` files) ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/), [Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/)).
1. **Harvest and exfiltrate**: The next workflow run or `npm install` dumped Actions secrets, `GITHUB_TOKEN`, OIDC and runtime tokens, cloud and tool credential files, runner process memory, and AI provider API keys, sending them to HTTP endpoints before switching to five Telegram bots on November 12 at roughly `05:30 UTC` ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/), [Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/)).
1. **Erase the evidence**: Within seconds to minutes, the automation pushed `ci: restore` or `ci: cleanup` and deleted both the workflow run and its logs ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/)).

At least `1,806` repositories confirmed execution and exfiltration, and because private repositories and non-default branches are invisible to external scanners, the true total is higher ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/)).

## Why Signed Commits and Scanners Missed the 1,500-Line wfx-loot Script

OX Security noted that the `wfx-loot` payload was completely unobfuscated; any engineer or automated code reviewer could spot it in seconds ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/)). It evaded detection anyway for two structural reasons.

First, the commits carried real repository owners' identities (`noreply` emails and legitimate tokens) and, in cases like WebdriverIO, used a project bot account that bypassed branch protection ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/)). Second, any scanner inspecting the current `HEAD` of `main` or reviewing surviving GitHub Actions logs saw nothing because the commit and run were wiped immediately after execution.

Even worse, rotating leaked secrets is no longer sufficient when attackers reach cloud federation. Wizard Cyber documented that on Azure, `wfx-loot` exchanged OIDC tokens or replayed cached Azure CLI refresh tokens on self-hosted runners to register persistent federated identity credentials named `wfx-ci-*` on Microsoft Entra ID applications ([Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/)). Because a federated credential is a trust rule rather than a secret, it survives secret rotation intact ([Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/)).

## Scoped Environments and OIDC: Removing Static AI Keys from CI Runners

If a compromised maintainer token can push to a workflow, any un-scoped secret in that repository is one workflow edit away from exfiltration. Teams need to shrink what a single CI job can read by default.

| Secret Pattern | Where Credentials Live | Blast Radius on Compromised Token | Rotation / Cleanup Effort | Source |
| --- | --- | --- | --- | --- |
| Static Repository Secrets | Repo-wide Actions settings (`OPENAI_API_KEY`, cloud keys) | Any workflow on any branch can dump all secrets | High; requires rotating every AI, npm, and cloud key | [OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/) |
| Environment-Gated Secrets | Protected GitHub `environment` with required reviewers | Blocked until an independent reviewer approves deployment | Medium; isolates production keys from PR/build jobs | [GitHub Docs](https://docs.github.com/en/actions/concepts/security/openid-connect) |
| Ephemeral OIDC Federation | Short-lived JWT minted per job (`id-token: write`) | Scoped to job duration and exact `sub` claim (`environment`, `ref`) | Low; expires after job, though trust policies must be audited | [GitHub Docs](https://docs.github.com/actions/reference/openid-connect-reference) |

Using GitHub's OpenID Connect (OIDC) provider replaces static cloud keys with short-lived JSON Web Tokens valid only for the duration of the job ([GitHub Docs](https://docs.github.com/en/actions/concepts/security/openid-connect)). To keep `wfx-loot`-style branch injections from minting cloud sessions, lock workflow permissions to `read-all` at the top level, grant `id-token: write` only inside the deployment job, and bind the job to a protected environment whose `sub` claim your cloud provider verifies ([GitHub Docs](https://docs.github.com/actions/reference/openid-connect-reference)):

```yaml
permissions:
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@<pinned-full-sha>
```

For AI provider keys (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`) that still rely on static bearer tokens, never store production or high-quota billing keys at the organization or repository root. Place them inside an approval-gated `environment`, use separate low-cap CI keys for automated evals, and never cache personal cloud CLI logins on self-hosted runners ([Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/)).

## The Org-Wide CI Audit: Five Checks to Contain Compromised Maintainer Tokens

Because `wfx-loot` deletes its own commits and workflow logs, auditing your GitHub organization requires looking for behavioral gaps rather than just scanning `HEAD`. Run these five checks across your engineering estate:

1. **Search for probe PRs and cleanup commits since November 10**: Query all repositories for pull requests titled `docs: dependency audit notes`, branches named `wfx-docs`, and commit messages `ci: refresh build cache`, `chore: add ci helper`, `chore: add dependency audit workflow`, `ci: restore`, or `ci: cleanup` ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/)). A probe PR alone proves the authoring account is compromised.
1. **Audit sequential workflow run numbers for gaps**: Missing numbers in a repository's Actions run sequence indicate deleted runs and logs; treat every secret, variable, and cloud role reachable by those workflows as exposed ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/)).
1. **Remove cloud persistence before rotating keys**: Inspect Microsoft Entra ID applications for `wfx-ci-*` or unexpected `token.actions.githubusercontent.com` federated credentials, and check AWS IAM role trust policies and `wfx-*` sessions first, because rotating secrets before deleting rogue federation rules leaves the backdoor open ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/), [Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/)).
1. **Revoke bot bypasses and enforce independent branch protection**: Remove branch-protection bypasses from shared CI bot accounts (the exact gap that let attackers push to WebdriverIO) and require human review on all `.github/workflows/` changes ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/)).
1. **Rotate AI provider and registry tokens on any touched repo**: Revoke and reissue npm, PyPI, Go, Packagist, crates.io, and AI API keys accessible to affected runners, and revoke cached Azure CLI refresh tokens on self-hosted build hosts ([OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/), [Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/)).

When a stolen developer token can rewrite CI YAML and wipe its own logs, your defense cannot depend on post-hoc log inspection. Scope secrets behind protected environments, enforce OIDC `sub` claims, and treat any gap in workflow run numbers as a live incident.

Further reading: [how stolen cloud credentials turn into LLMjacking bills](/blog/llmjacking-enterprise-cloud-security/), [the SAP GitHub token breach and what ERP buyers should verify](/blog/sap-github-token-breach-ai-supply-chain-risk-buyers/), and [the Git hooks that stop coding agents from faking tests](/blog/git-hooks-stop-coding-agents-faking-tests-packages/). More in the [agent security topic hub](/topics/agent-security/).

## Sources

- [Thousands Of GitHub Accounts Hijacked With wfx-loot CI Secret Stealing Malware Via GitHub Actions & npm : OX Security](https://www.ox.security/blog/thousands-of-github-accounts-hijacked-with-wfx-loot-ci-secret-stealing-malware-via-github-actions-npm/): `4,837` hijacked accounts, `61,764` to `66,200+` probe PRs, `8,093` public default-branch commits, `1,806+` exfiltrations, `1,500`-line shell script, deleted run-number gaps, Telegram bot switch, and IOCs
- [GitHub CI Stealer: Hunting wfx-ci- Credentials In Entra ID : Wizard Cyber](https://wizardcyber.com/wfx-loot-github-ci-stealer-entra-federated-credentials-hunting/): Nov 10 `12:45 UTC` start, Aikido `wfx-loot` naming, `wfx-ci-*` Entra ID federated credential persistence, Azure CLI refresh-token replay, and cleanup order
- [OpenID Connect : GitHub Docs](https://docs.github.com/en/actions/concepts/security/openid-connect): short-lived job-scoped OIDC JWTs replacing static cloud credentials
- [OpenID Connect reference : GitHub Docs](https://docs.github.com/actions/reference/openid-connect-reference): `sub` claims including `environment` and `repository_id` for strict cloud trust validation

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A compromised maintainer token passes cleanly through an unguarded workflow gate, dumps static runner secrets, and erases its own log while leaving a missing run-number gap.
- Geometry: A horizontal sequence of numbered CI run blocks inside a pipeline frame, with an inner secrets vault below and an external exfiltration line branching upward.
- Accent: {{mizu}}
- Deliberate imperfection: Run block four is missing entirely-just a dashed empty `{{mizu}}` outline-while a `{{mizu}}` line drains the secrets vault directly out of the frame.
-->
