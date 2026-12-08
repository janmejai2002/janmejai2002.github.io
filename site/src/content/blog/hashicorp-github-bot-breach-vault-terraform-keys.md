---
title: 'HashiCorp Bot Breach Exposes Vault and Terraform Release Signing Keys'
description: 'How two compromised HashiCorp GitHub bot accounts pushed malicious CI workflows across 12 repos, and how to isolate CI bots and test jobs.'
pubDate: 2026-12-08
publishedAt: '2026-12-08T22:51:49.471Z'
track: technical
question: 'How did two compromised HashiCorp GitHub bot accounts steal Vault and Terraform release-signing credentials in CI?'
keywords:
  - HashiCorp GitHub Breach
  - CI Bot Account Security
  - Terraform Release Signing Keys
  - GitHub Actions Secret Theft
heroImage: '../../assets/art/hashicorp-github-bot-breach-vault-terraform-keys-light.webp'
heroImageDark: '../../assets/art/hashicorp-github-bot-breach-vault-terraform-keys-dark.webp'
heroAlt: 'Geometric diagram showing compromised bot accounts blocked by a mizu-blue isolation wall before reaching signing keys.'
readingTime: '6 min read'
notionId: '430ced67-050a-81b3-b92d-f317b1488201'
---
<div class="tldr">

## Executive TL;DR

- **Two CI bots compromised on December 5, 2026:** Attackers used two HashiCorp GitHub bot accounts (`hc-github-team-secure-vault-core` and `hashibot-web`) to push credential-stealing branches and GitHub Actions workflows across 12 repositories, including Vault, Consul, Packer, and the AWS, Google, Azure, and HCP Terraform providers ([Aikido Security](https://www.aikido.dev/blog/stolen-hashicorp-release-keys-users-at-risk); [StepSecurity](https://www.stepsecurity.io/blog/hashicorp-ci-bot-compromise-timeline)).
- **Release and registry tokens exfiltrated:** Stolen CI secrets included production and staging release-signing keys, an Artifactory token, and a Terraform Registry synchronization token, encoded in Base64 or hex inside public job logs or sent to external endpoints ([SC Media](https://www.scworld.com/brief/hashicorp-bot-accounts-compromised-in-credential-theft-incident)).
- **HashiCorp confirmation (`HCSEC-2026-64`):** On December 7, HashiCorp confirmed the December 5 incident, began rotating exposed credentials, restricted new releases during investigation, and reported zero evidence that published community or enterprise releases were tampered with ([StepSecurity](https://www.stepsecurity.io/blog/hashicorp-ci-bot-compromise-timeline)).
- **Architectural takeaway:** Non-human CI bot tokens skip interactive MFA and often carry broad branch-push rights; platform teams must replace shared bot PATs with short-lived scoped GitHub Apps, separate secret-bearing signing jobs from `go test` execution, and pin Terraform provider checksums.

</div>

## Inside the December 5 Breach: How Two Bot Accounts Hit 12 HashiCorp Repos

Supply-chain attackers increasingly skip human maintainer accounts altogether because human logins trigger hardware security keys and interactive MFA prompts. Non-human CI/CD service accounts, by contrast, frequently authenticate with long-lived tokens and hold write permissions across dozens of repositories.

That asymmetry played out in real time on December 5, 2026. According to [Aikido Security](https://www.aikido.dev/blog/stolen-hashicorp-release-keys-users-at-risk) and [StepSecurity](https://www.stepsecurity.io/blog/hashicorp-ci-bot-compromise-timeline), which reconstructed 25 attacker files from 29 commits across more than 80 workflow runs, the intrusion unfolded in four rapid stages:

1. **Initial probe at 13:59 UTC:** The bot account `hc-github-team-secure-vault-core` pushed a branch named `probe-6223-vault-31` to `hashicorp/vault`, carrying a `docs-check` workflow that read eight named repository secrets and posted them to an `lhr.life` tunnel.
1. **Multi-repo fan-out:** Over the next three hours, the same bot pushed `probe-<id>-*` branches across 12 repositories, including `consul`, `hcp`, `enos`, `go-discover`, Packer, and the AWS, Google, Google Beta, Azure, and HCP Terraform providers. Scoping each workflow trigger to its own branch allowed the jobs to run on push without touching `main`.
1. **Pull-request escalation and second bot takeover:** Where branch-level workflows could not reach target secrets, the bot opened pull requests so the repository's own CI test jobs would run the payload, closing each PR and deleting branches within minutes. At 14:21 UTC, a second bot created in 2020 (`hashibot-web`) created empty `probe-6518-*` branches in `vault` and `consul` 15 to 18 seconds before `hc-github-team-secure-vault-core` pushed matching payloads.
1. **Adaptive exfiltration across 80 minutes:** StepSecurity's timeline shows the attacker changed technique six times in roughly 80 minutes, using harmless `"echo hello"` canaries to test whether workflows were still executing, referencing a private `hashicorp/vault-enterprise` branch via `secrets: inherit`, encoding stolen secrets in Base64 or hexadecimal inside public job logs to evade GitHub's built-in masking, and routing later exfiltration through Vercel preview builds.

In bulletin `HCSEC-2026-64` on December 7, HashiCorp confirmed it detected the activity on December 5, initiated credential rotation across affected systems, and froze new releases while auditing the blast radius ([StepSecurity](https://www.stepsecurity.io/blog/hashicorp-ci-bot-compromise-timeline)). Crucially for defenders, deleting a branch or closing a pull request does not erase GitHub's public events feed, commit objects, or workflow-run metadata, which allowed external researchers to reconstruct the full attack chain even after six of the eight initial branches were removed.

## The Go-Test Blind Spot: Why Secret-Bearing CI Jobs Must Never Run Unvetted Code

One detail from the breach highlights a widespread CI design flaw: attackers did not rely solely on editing `.github/workflows/*.yml` files. When branch workflows lacked access to protected secrets, the intruders opened pull requests containing modified Go test code so the repository's existing CI test runner would execute their payload inside a trusted environment ([Aikido Security](https://www.aikido.dev/blog/stolen-hashicorp-release-keys-users-at-risk)).

Any CI job that runs `go test ./...`, `pytest`, or `npm test` executes arbitrary code from the checked-out branch. If that same job holds `env:` variables or `secrets: inherit` permissions containing Artifactory tokens, Terraform Registry keys, or GPG release-signing material, any contributor or compromised bot who can open a PR or push a feature branch can dump those secrets in three lines of Go `init()` code.

Platform teams must enforce a strict architectural split:

- **Zero-secret test runners:** Unit and integration test jobs (`go test`) must run in isolated ephemeral runners with zero production, registry, or signing secrets mounted.
- **Separated signing jobs:** Artifact signing and registry publishing must execute only on protected tags or release branches inside a dedicated GitHub Actions `environment` requiring manual human reviewer approval, never inside `pull_request` or arbitrary `push` triggers.

## Scoped GitHub Apps vs. Broad Bot Tokens: Locking Down Automation Accounts

HashiCorp's compromised bots held permissions broad enough to push branches across 12 repositories and even push directly to Vault's `main` and release branches ([StepSecurity](https://www.stepsecurity.io/blog/hashicorp-ci-bot-compromise-timeline)). Treating a bot account like a human maintainer breaks least-privilege isolation.

| Identity Type | MFA Enforcement | Branch & Workflow Push Scope | CI Secret Exposure | Recommended Role |
| --- | --- | --- | --- | --- |
| **Human Maintainer** | Hardware key / FIDO2 enforced | Protected by PR reviews + `CODEOWNERS` | Accesses secrets only via approved release tags | Code review, merges, release approvals |
| **Unscoped CI Bot Account** | None (long-lived PAT / SSH key) | Broad write access across multiple repos | Can trigger workflows and read repo secrets | **Retire immediately** |
| **Scoped GitHub App** | Short-lived installation tokens (1 hr) | Restricted to specific paths or PR comments | Zero access to signing environments | Automated dependency bumps, docs sync |

To lock down automation accounts in GitHub:

1. **Require `CODEOWNERS` review on `.github/workflows/` and test harnesses:** Configure branch protection rules so no bot or single account can merge or run secret-bearing workflows without human approval.
1. **Restrict `secrets: inherit` on reusable workflows:** Explicitly pass only the minimum required secret names rather than forwarding an entire repository or organization secret store.
1. **Migrate legacy bot users to short-lived GitHub Apps:** Scope each App strictly to the single repository and narrow API permissions (such as `pull_requests: write` without `workflows: write`) needed for its job.

```yaml
name: isolated-unit-tests
on:
  pull_request:
    branches: [ main ]
jobs:
  go-test:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with:
          go-version: '1.23'
      - run: go test ./...
```

## Downstream Verification: Auditing Terraform Providers, Vault Binaries, and Release Keys

Although HashiCorp found no evidence that published Vault or Terraform releases were altered, stolen release-signing keys, Artifactory tokens, and Terraform Registry sync credentials mean infrastructure teams should verify pinned artifacts rather than trusting auto-updates blindly ([SC Media](https://www.scworld.com/brief/hashicorp-bot-accounts-compromised-in-credential-theft-incident)).

Run three verification checks across your infrastructure-as-code pipelines this week:

1. **Pin and verify `.terraform.lock.hcl` provider checksums:** Commit `.terraform.lock.hcl` across all environments and run `terraform init -locked-only` in CI so pipelines fail immediately if an upstream provider binary hash changes unexpectedly.
1. **Pause automated Vault and Packer upgrades until key rotation closes:** Hold off on automatic minor or patch upgrades for Vault, Consul, Packer, and affected Terraform providers until HashiCorp confirms in `HCSEC-2026-64` that all rotated GPG signing keys and registry tokens are active.
1. **Audit private mirror caches and verify GPG signatures:** If your organization mirrors HashiCorp binaries in internal Artifactory or Nexus repositories, verify SHA-256 checksums and GPG signatures on any binary pulled after December 5, 2026 before promoting images to production.

## Sources

- [Stolen HashiCorp release keys put Terraform and Vault users at risk](https://www.aikido.dev/blog/stolen-hashicorp-release-keys-users-at-risk) - Aikido Security (Dec 7, 2026)
- [Six Payloads in 80 Minutes: How the HashiCorp CI Attacker Adapted When Their Workflows Were Held](https://www.stepsecurity.io/blog/hashicorp-ci-bot-compromise-timeline) - StepSecurity (Dec 7, 2026)
- [HashiCorp bot accounts compromised in credential theft incident](https://www.scworld.com/brief/hashicorp-bot-accounts-compromised-in-credential-theft-incident) - SC Media / BleepingComputer (Dec 8, 2026)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

A geometric technical diagram on warm washi paper depicting two dark ink bot nodes pushing dotted payload lines into a central CI pipeline, separated by a crisp mizu-blue isolation wall from protected Vault and Terraform signing keys.
-->
