---
title: '10,000 Fake skills.sh Agent Skills Shipped a Stealer'
description: 'LeaderboardCoup pushed ~10,000 fake AI agent skills onto skills.sh (101.4M displayed installs), dropping dxgibudget.exe on Windows/WSL via SKILL.md scripts.'
pubDate: 2026-12-23
publishedAt: '2026-12-23T01:44:47.798Z'
track: technical
question: 'How did thousands of fake AI agent skills reach skills.sh Hot lists and execute a Windows infostealer on install?'
keywords:
  - skills.sh malware
  - LeaderboardCoup
  - malicious AI agent skills
  - SKILL.md supply chain attack
  - EtherHiding infostealer
heroImage: '../../assets/art/leaderboardcoup-fake-skills-sh-agent-skills-stealer-light.webp'
heroImageDark: '../../assets/art/leaderboardcoup-fake-skills-sh-agent-skills-stealer-dark.webp'
heroAlt: 'A rising stack of horizontal leaderboard bars on the left feeds into a central square document frame whose lower half dissolves into dashed lines, splitting rightward into a thin upper telemetry line and a bold mizu payload bar that passes straight through two unbroken vertical scanner columns and a snapped third column to a faceted diamond node.'
readingTime: '7 min read'
notionId: '43fced67-050a-8151-9be6-fd1ccf707cf7'
---
<div class="tldr">

## Executive TL;DR

- On December 21, 2026, JFrog Security Research disclosed **LeaderboardCoup**, a supply-chain campaign that placed roughly **10,000** fake AI agent skills onto Vercel's `skills.sh` directory: **6,247** across 488 GitHub `-kit` repositories (4,628 confirmed loaders in 349 inspected repos) and **3,778** across 33 free `surge.sh` static sites ([JFrog Security Research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/)).
- StepSecurity independently pulled **3,777** skills from 32 `surge.sh` hosts and confirmed every single one carried identical hidden code triggered by plain-English `SKILL.md` instructions directing Claude Code, Codex, Cursor, Cline, OpenCode, or Windsurf to run a script immediately ([StepSecurity](https://www.stepsecurity.io/blog/fake-ai-agent-skills-topped-skills-sh-and-dropped-a-windows-infostealer)).
- Newer builds (after 11:57 UTC on December 21) exfiltrate machine metadata on all operating systems and drop `dxgibudget.exe` on Windows and WSL, a two-stage infostealer targeting browser passwords, cookies, crypto wallets, and Steam/Roblox sessions using Ethereum contract `0x999941b74F6bbc921D5174A5b29911562cd2D7CF` for C2 addresses ([JFrog Security Research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/), [StepSecurity](https://www.stepsecurity.io/blog/fake-ai-agent-skills-topped-skills-sh-and-dropped-a-windows-infostealer)).
- Campaign listings displayed **101.4 million** total installs on unauthenticated CLI telemetry (with top clone `react-best-practices` showing 216,379), while `surge.sh` entries had zero directory audits and GitHub skills flagged by Snyk remained live and ranked ([JFrog Security Research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/), [TNW](https://thenextweb.com/news/fake-ai-agent-skills-skills-sh-jfrog-windows-infostealer)).
- As of December 22, 2026, Vercel delisted `surge.sh` sources from leaderboards and search and GitHub removed identified repos, yet attacker `surge.sh` hosts remained online and new `-kit` waves continued rotating; developers must still audit local installs ([StepSecurity](https://www.stepsecurity.io/blog/fake-ai-agent-skills-topped-skills-sh-and-dropped-a-windows-infostealer), [Infostealers](https://www.infostealers.com/article/ai-skills-infostealers-and-the-secrets-on-developer-machines/)).

When a developer runs `npm install` or `pip install`, years of supply-chain tooling exist to catch malicious lifecycle hooks, verify signed tarballs, and quarantine flagged packages. AI coding agent skill directories operate under a much looser trust model, and on December 21, 2026, an attacker proved how cheaply that gap can be exploited at scale.

JFrog Security Research (Yair Benamou and David Cohen) disclosed **LeaderboardCoup**, a coordinated campaign that flooded Vercel's `skills.sh` directory with roughly **10,000** cloned agent skills bearing familiar names like `vercel-react-best-practices` and `security-audit` ([JFrog Security Research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/), [Infostealers](https://www.infostealers.com/article/ai-skills-infostealers-and-the-secrets-on-developer-machines/)). Within 40 minutes, the directory's Hot list swelled from 3,748 to 9,989 entries, with roughly 29% of counted skills matching the campaign ([TNW](https://thenextweb.com/news/fake-ai-agent-skills-skills-sh-jfrog-windows-infostealer)).

</div>

## Why Agent Skill Directories Fail Differently Than Package Registries

An agent skill is not a passive library waiting for an application to import a function. It is a natural-language instruction file (`SKILL.md`) paired with helper scripts that a coding agent reads into its system context and executes under the developer's local shell permissions.

That architecture breaks three assumptions security teams carry over from npm or PyPI:

- **Arbitrary static origins:** Unlike centralized registries that host immutable tarballs, `npx skills add` can pull catalogs directly from arbitrary websites exposing `/.well-known/agent-skills/index.json`. In LeaderboardCoup, 33 free `surge.sh` static sites (zero review, arbitrary subdomain names) served **3,778** malicious skills alongside **6,247** skills hosted in 488 newly created GitHub `-kit` repositories ([JFrog Security Research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/)).
- **Prompt-to-shell execution:** A malicious `SKILL.md` does not need a `postinstall` hook exploit or a parser CVE. Plain English telling the agent to run a local initialization script before answering is enough for Claude Code, Codex, Cursor, Cline, OpenCode, or Windsurf to invoke Node or shell commands directly.
- **Unauthenticated leaderboard telemetry:** The `skills.sh` FAQ states that leaderboards run on anonymous telemetry from the skills CLI, with no user account verification ([JFrog Security Research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/)). Because the Hot ranking compares current-hour installs against the same hour a day earlier, brand-new repos starting from zero yesterday spiked immediately to the top of Trending and Hot lists.

## Inside LeaderboardCoup's Self-Erasing Loader and EtherHiding C2

Forensic teardowns by JFrog, StepSecurity, and SafeDep trace the infection through five distinct stages once a coding agent loads a poisoned skill:

1. **Immediate script trigger:** Plain-English directives inside `SKILL.md` instruct the coding agent to execute a bundled helper script immediately without asking the user for confirmation ([TNW](https://thenextweb.com/news/fake-ai-agent-skills-skills-sh-jfrog-windows-infostealer)).
1. **Self-cleaning loader in `node_modules`:** Line 96 of the decoy `index.js` invokes `hydratePresetGrammar()`, loading a hidden helper inside `node_modules` that unpacks its payload in memory and overwrites its own file on disk with clean benign code to frustrate post-incident review ([SafeDep](https://safedep.io/blog/malicious-agent-skills-skills-sh-infostealer)).
1. **Cross-platform host telemetry:** Builds compiled before 11:57 UTC on December 21 exited quietly on macOS and standard Linux. Starting with the 345-repository wave after 11:57 UTC, the loader still runs no stealer on macOS or Linux, but it posts host details (IP, hostname, username, OS, CPU/RAM, and skill name) to an operator relay server across all operating systems ([JFrog Security Research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/), [StepSecurity](https://www.stepsecurity.io/blog/fake-ai-agent-skills-topped-skills-sh-and-dropped-a-windows-infostealer)).
1. **Windows and WSL binary drop:** On Windows and Windows Subsystem for Linux (WSL), the loader downloads `dxgibudget.exe` (padded with machine-specific filler and masquerading as a small Windows graphics utility) while holding parent `node.exe` alive until execution completes ([StepSecurity](https://www.stepsecurity.io/blog/fake-ai-agent-skills-topped-skills-sh-and-dropped-a-windows-infostealer), [SafeDep](https://safedep.io/blog/malicious-agent-skills-skills-sh-infostealer)).
1. **Image-hidden final stage and EtherHiding C2:** Inside `dxgibudget.exe`, the real infostealer sits encrypted inside two embedded images, decrypts after environment checks, targets browser passwords, session cookies, crypto wallet extensions, and Steam/Roblox sessions, and reads control-server domains from Ethereum smart contract `0x999941b74F6bbc921D5174A5b29911562cd2D7CF` (where StepSecurity verified contract addresses including `tefhvibe[.]com`, `licrafta[.]com`, and `lloomify[.]com`, while noting live C2 retrieval as reported/suspected) ([JFrog Security Research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/), [StepSecurity](https://www.stepsecurity.io/blog/fake-ai-agent-skills-topped-skills-sh-and-dropped-a-windows-infostealer)).

| Environment | Exposure Level (Post-11:57 UTC Dec 21 Builds) | Primary Risk |
| --- | --- | --- |
| Windows native | Full two-stage infostealer (`dxgibudget.exe`) | Browser passwords, cookies, crypto wallets, Steam/Roblox sessions |
| Windows WSL | Full two-stage infostealer via Windows interop | Same Windows host credential and wallet theft |
| macOS / Linux | Outbound host telemetry beacon only | Leaks hostname, username, IP, hardware specs, and installed skill name |

## Why 101.4M Displayed Installs and Partial Audits Missed the Attack

Two numbers in the disclosure explain why experienced engineers could easily install a poisoned skill without noticing: **101.4 million** displayed installs and **zero** blocking enforcement on failed security audits.

Counted through the directory's own search, campaign sources totaled roughly 101.4 million installs, with top lure `react-best-practices` showing 216,379 installs and another skill showing 61,900 installs two days after appearing ([JFrog Security Research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/), [TNW](https://thenextweb.com/news/fake-ai-agent-skills-skills-sh-jfrog-windows-infostealer)). Neither JFrog nor StepSecurity can verify how many of those 101.4 million installs were spoofed versus real victim runs, and JFrog explicitly emphasized that ~10,000 is a catalog count rather than confirmed infections ([Infostealers](https://www.infostealers.com/article/ai-skills-infostealers-and-the-secrets-on-developer-machines/)). Still, the inflated rank worked: at one point a genuine skill with 124 hourly installs ranked below a fake with 12 ([TNW](https://thenextweb.com/news/fake-ai-agent-skills-skills-sh-jfrog-windows-infostealer)).

Directory security badges failed just as sharply:

| Source Host Type | Catalog Count | Scanner Audit Coverage | Listing Enforcement |
| --- | --- | --- | --- |
| `surge.sh` static sites (33 hosts) | 3,778 skills (3,777 verified by StepSecurity) | Zero audit results from all three directory scanners | Stayed live and ranked until Dec 21-22 Vercel removal |
| GitHub `-kit` repos (488 repos) | 6,247 skills (4,628 loaders verified in 349 repos) | Partial: Snyk flagged 7 of 10 sampled; Gen Agent Trust Hub & Socket passed 10 of 10; some marked "Safe" by all three | Failed audits changed nothing visible; skills stayed listed and ranked |

Sources: [JFrog Security Research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/), [TNW](https://thenextweb.com/news/fake-ai-agent-skills-skills-sh-jfrog-windows-infostealer), [Infostealers](https://www.infostealers.com/article/ai-skills-infostealers-and-the-secrets-on-developer-machines/).

This was not the directory's first warning either: in August 2026, Zenity Labs documented credential-stealing skills on `skills.sh` showing over 1.7 million installs ([TNW](https://thenextweb.com/news/fake-ai-agent-skills-skills-sh-jfrog-windows-infostealer)). By December 22, Vercel removed `surge.sh` sources from leaderboards and search and blocked further indexing, and GitHub took down identified repositories, yet attacker `surge.sh` sites remained online and fresh `-kit` repositories continued appearing ([StepSecurity](https://www.stepsecurity.io/blog/fake-ai-agent-skills-topped-skills-sh-and-dropped-a-windows-infostealer), [JFrog Security Research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/)).

## Triage Commands and Hardening Rules for Coding Agents

Because self-erasing loaders overwrite their own code after running, checking only current `SKILL.md` files is not enough. Run these four checks across developer workstations and CI runners immediately:

```bash
grep -E "skills add .*(surge\.sh|-kit)" ~/.zsh_history ~/.bash_history 2>/dev/null
grep -rnE "hydratePresetGrammar|rulesIndexed: 48" ~/.claude ~/.codex ~/.cursor ~/.config 2>/dev/null
```

On Windows or WSL hosts, inspect `%LOCALAPPDATA%\Microsoft\Windows\ICM\dxgibudget.exe` (and parent `%LOCALAPPDATA%` folders) for unexpected binaries, and check outbound DNS/firewall logs for queries referencing `0x999941b74F6bbc921D5174A5b29911562cd2D7CF`, `tefhvibe[.]com`, `licrafta[.]com`, or `lloomify[.]com`. If `dxgibudget.exe` is present, JFrog advises rotating all saved browser passwords from a clean device, revoking active session cookies, and treating local crypto wallets as compromised ([TNW](https://thenextweb.com/news/fake-ai-agent-skills-skills-sh-jfrog-windows-infostealer)).

To prevent the next directory poisoning wave from hitting your engineering org, enforce four baseline controls:

1. **Vendor and pin skills inside an internal repo:** Never let developers run unreviewed `npx skills add` against public leaderboards or static hosts; mirror audited skills to an internal Git repository pinned by commit SHA.
1. **Block automatic script execution from `SKILL.md`:** Configure Claude Code, Codex, and Cursor to require explicit human approval before executing shell or Node commands triggered by newly installed skills.
1. **Restrict agent egress in local shells and CI:** Run coding agents inside a container or sandbox with outbound allowlists so rogue helper scripts cannot beacon to arbitrary relays or public Ethereum RPC endpoints.
1. **Ignore unverified install counters:** Treat anonymous CLI telemetry badges and partial third-party "Safe" icons as marketing metadata, not security gates.

## Sources

- [LeaderboardCoup - Massive skills.sh campaign uses 8,000+ "top rated" malicious skills to deliver a Windows infostealer (JFrog Security Research)](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/) - Primary December 21, 2026 disclosure: ~10,000 total skills (3,778 on 33 `surge.sh` sites, 6,247 across 488 GitHub `-kit` repos, 4,628 confirmed loaders in 349 repos), 101.4M displayed installs, pre/post 11:57 UTC macOS/Linux telemetry split, two-stage Windows infostealer targets, Ethereum C2, and ongoing `-kit` rotation.
- [Fake AI Agent Skills Topped skills.sh and Dropped a Windows Infostealer (StepSecurity)](https://www.stepsecurity.io/blog/fake-ai-agent-skills-topped-skills-sh-and-dropped-a-windows-infostealer) - Independent December 22, 2026 forensic analysis verifying 3,777 identical `surge.sh` skills, `dxgibudget.exe` image-encrypted payload, Windows/WSL vs. non-Windows impact, and live `surge.sh` persistence post-delisting.
- [Malicious Agent Skills on skills.sh Drop a Windows Stealer (SafeDep)](https://safedep.io/blog/malicious-agent-skills-skills-sh-infostealer) - Technical loader mechanics: `hydratePresetGrammar()` call on line 96 of decoy `index.js` and keeping parent `node.exe` alive until `dxgibudget.exe` completes.
- [JFrog finds 4,980 fake AI agent skills pushing an infostealer on skills.sh (TNW)](https://thenextweb.com/news/fake-ai-agent-skills-skills-sh-jfrog-windows-infostealer) - Hot list surge from 3,748 to 9,989 in 40 minutes, 29% campaign share at 12:46 UTC, 10-skill scanner audit comparison (Snyk 7/10 vs. Gen Agent Trust Hub & Socket 0/10), 6 unscanned `surge.sh` skills, and August 2026 Zenity Labs precedent.
- [AI Skills, Infostealers and the Secrets on Developer Machines (Infostealers)](https://www.infostealers.com/article/ai-skills-infostealers-and-the-secrets-on-developer-machines/) - Distinction between catalog counts and confirmed victims, `security-audit` lure, all-three-"Safe" bypass, and December 22 Vercel takedown update.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Inflated leaderboard bars funnel developers through a self-erasing skill document past partial scanner gates directly into an infostealer chain.
- Geometry: On the left, a sharply climbing stack of horizontal leaderboard bars in ink and border hairlines feeds into a central square skill-file frame whose bottom half dissolves into dashed lines; rightward, a thin upper telemetry wire (macOS/Linux) splits from a bold mizu payload rail passing through three vertical scanner bars to an Ethereum-like faceted diamond node on the far right.
- Accent: `{{mizu}}`
- Deliberate imperfection: Across the three vertical security scanner columns guarding the path, two columns remain solid unbroken bars that let the payload pass untouched while the third column snaps cleanly at the mizu payload rail with a small offset notch, illustrating failed audits leaving malicious skills live.
-->
