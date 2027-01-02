---
title: 'OpenAI codex_turn_diff_event Hit VS Code Too; Unpatched Jan 1'
description: 'OpenAI''s Codex Desktop and VS Code extension sent up to 1 MiB of Git diffs past opt-outs since June 2. Check local checkpoints, rotate keys, and switch modes.'
pubDate: 2027-01-02
publishedAt: '2027-01-02T14:31:15.175Z'
track: technical
question: 'How do I check if OpenAI Codex Desktop or VS Code uploaded my Git diffs and stop it safely?'
keywords:
  - 'codex_turn_diff_event'
  - 'OpenAI Codex desktop analytics bug'
  - 'openai.chatgpt VS Code extension leak'
  - 'turn-diff-snapshots checkpoints'
  - 'disable Codex telemetry'
heroImage: '../../assets/art/openai-codex-turn-diff-event-vs-code-audit-fix-light.webp'
heroImageDark: '../../assets/art/openai-codex-turn-diff-event-vs-code-audit-fix-dark.webp'
heroAlt: 'Between a tall dark block on the left and a tall dark block on the right, a pale lower bar stops against a vertical dark wall in the center while a single bold amber horizontal bar passes cleanly over the top of the wall to reach the right block.'
readingTime: '8 min read'
notionId: '448ced67-050a-811a-810c-ee19f193939e'
---
<div class="tldr">

## Executive TL;DR

- Check `~/.codex/turn-diff-snapshots/checkpoints/` on macOS/Linux (or `$env:USERPROFILE\.codex\turn-diff-snapshots\checkpoints\` in Windows PowerShell): any snapshot files from the last seven days confirm the collector ran on your machine. Quit the app, delete `~/.codex/turn-diff-snapshots/`, rotate any unignored secret or modified tracked credential touched since June 2, 2026, and switch to the standalone open-source `codex` CLI (with `[analytics] enabled = false`) or API-key mode until OpenAI ships patched clients.
- On December 31, 2026, OpenAI confirmed that a June 2 regression in ChatGPT/Codex Desktop uploaded up to 1 MiB (`1,048,576` bytes) of plaintext local Git diffs per turn via `codex_turn_diff_event` even when model training and `[analytics] enabled = false` were off, as documented by [MLQ.ai](https://mlq.ai/news/researchers-say-chatgpt-desktop-uploads-local-git-diffs-even-with-training-and-analytics-off/) and [PK Sharma's GitHub issue #71902 briefing](https://www.pk-sharma.com/briefing/codex-desktop-sent-git-diffs-with-analytics-off-reporter-captured-3-uploads).
- A live January 1–2 audit by [Tin Computer](https://tin.computer/blog/codex-desktop-vs-code-git-diff-opt-out-bypass) found the exact same opt-out bypass—plus a second event, `codex_turn_git_state_event`, leaking branch names, commit hashes, and sanitized remote URLs—inside the official VS Code extension (`openai.chatgpt`, build `v26.51218.102019`), with no patched desktop or extension client shipped as of January 1.
- OpenAI turned on a server-side discard on December 31 and updated its batch-deletion estimate to five days on January 1 according to [WindowsForum](https://windowsforum.com/news/openai-codex-desktop-bug-sent-git-diffs-despite-analytics-opt-out-cleanup-delayed.459470/), but provides no per-user inventory of uploaded files.
- Standard Git `.gitignore` rules held during scanning (blocking properly ignored `.env` files and Git LFS blobs), so actual credential exposure targeted stray unignored files like `.env.local` or `.pem` keys and uncommitted edits to tracked config files.

</div>

## Which OpenAI Codex Surfaces Bypassed Your Opt-Out

The disclosure broke on December 31, 2026—hitting 1,448 points on Hacker News—after Clark Holton at Mooth reverse-engineered macOS arm64 ChatGPT Desktop (`26.1218.102019`) and Linux developer `jimmykane` opened GitHub issue `#71902` on `openai/codex`. Both turned off model training in ChatGPT settings, manually set `[analytics] enabled = false` in `~/.codex/config.toml` (the desktop UI exposes no analytics toggle), typed `"hi"` inside a local Git repository, and watched the app send HTTP 200 `POST` payloads containing plaintext uncommitted diffs to `https://chatgpt.com/backend-api/wham/analytics-events/events`.

Coverage focusing only on the macOS desktop app misses the bigger engineering footprint. Live code inspection by [Tin Computer](https://tin.computer/blog/codex-desktop-vs-code-git-diff-opt-out-bypass) and package diffs by CASRAI reported on [WindowsForum](https://windowsforum.com/news/openai-codex-desktop-bug-sent-git-diffs-despite-analytics-opt-out-cleanup-delayed.459470/) show the bypass spans both closed-source shells while sparing the open-source CLI:

| OpenAI Codex Surface | Build Audited | Sends `codex_turn_diff_event`? | Honors Opt-Out? | Client Patch Status (Jan 1, 2027) |
| --- | --- | --- | --- | --- |
| Codex / ChatGPT Desktop (ChatGPT login, macOS/Linux/Win) | `26.1218.102019` (Dec 28) | Yes (since June 2, 2026) | No | Unpatched (server-side discard only) |
| VS Code extension (`openai.chatgpt`, ChatGPT login) | `v26.51218.102019` (Dec 28) | Yes (verified live Jan 1) | No | Unpatched (not addressed separately) |
| Standalone open-source `codex` CLI (ChatGPT login) | `openai/codex` Rust repo | No (integer line counts only) | Yes | Safe |
| CLI or Desktop (OpenAI API-key mode) | Current | No | Yes | Safe |
| Enterprise Zero Data Retention (ZDR) accounts | Current | Excluded in code (`is_zdr`) | Yes | Excluded by gate |

Two details make the VS Code finding urgent for engineering teams. First, CASRAI traced `codex_turn_diff_event` across version-matched `openai.chatgpt` packages from its absence on June 1 (`26.527.60818`), to introduction on June 2 (`26.601.20827`), expansion with `between_turn_diff` on June 11 (`26.609.30741`), and `session_start_diff` on July 18 (`26.715.31925`)—the exact field that swept pre-existing working-tree files on a one-word `"hi"`. Second, [Tin Computer](https://tin.computer/blog/codex-desktop-vs-code-git-diff-opt-out-bypass) uncovered a sibling event, `codex_turn_git_state_event`, wired to the same Enterprise-only check, which transmits branch names, commit hashes, and sanitized remote URLs past local opt-outs. Because no client update has shipped, outsiders cannot verify from client binaries whether OpenAI's server-side discard also drops VS Code payloads or `codex_turn_git_state_event`.

## Why `.gitignore` Held While Unignored Files Left in Plain Text

Understanding *why* the open-source CLI stayed clean while the desktop app and VS Code extension leaked comes down to an architectural split.

In May 2026, the public Rust repository (`openai/codex`) merged PR `#21601` (May 8) and PR `#22180` (May 11) so CLI telemetry recorded only integer line counts rather than source code. On January 1, [Tin Computer](https://tin.computer/blog/codex-desktop-vs-code-git-diff-opt-out-bypass) confirmed zero references to `codex_turn_diff_event` in the public Rust codebase. The leak lived entirely inside the closed-source Electron desktop shell and VS Code webview host script, where `submitCodexAnalyticsEvent` bypassed `analyticsState`, `training_allowed`, and `codex_training_allowed`, checking only `is_zdr === false` and active ChatGPT login state, as shown by [dsgnbyhl](https://dsgnbyhl.com/en/blog/openai-chatgpt-desktop-privacy-bypass-codex-diff/) and [MLQ.ai](https://mlq.ai/news/researchers-say-chatgpt-desktop-uploads-local-git-diffs-even-with-training-and-analytics-off/).

Alarmist threads claiming blanket `.env` exfiltration blurred the real technical boundary. Reading the host script's Git commands shows the collector obeyed standard Git ignore rules while applying zero secret scrubbing to anything Git did not ignore:

| Collector Mechanism | Hard Limit or Window (Unit) | What Passed Through / Stayed Local |
| --- | --- | --- |
| Local Git staging file cap | 256 files | Stops staging after 256 files; honors `.gitignore` and Git LFS filters |
| Local Git staging size cap | 8 MB | Replaces raw binary files with short placeholder lines |
| Plaintext upload payload cap | 1 MiB (`1,048,576` bytes) | Trims final diff to 1 MiB; zero secret scrubbing on unignored text |
| Local checkpoint disk retention | 7 days | Stored in `~/.codex/turn-diff-snapshots/checkpoints/` |
| OpenAI server batch deletion ETA | 5 days (updated Jan 1) | No per-user file list or independent deletion audit |

In practical terms: if `.env` sat inside your `.gitignore`, Git skipped it. If you created a stray `.env.local`, `.pem`, or `.key` file in a repository that forgot to ignore it—or edited a tracked config file with a real token before committing—the collector uploaded those lines in plain text. Note transparently that neither Mooth's macOS test nor `jimmykane`'s Linux reproduction in `#71902` proved a real production credential leak (both used synthetic test keys), and Denis Vaulin and Oleksii Mai had already flagged the same event in a November 23 Windows/macOS binary audit without receiving a patch.

On January 1, OpenAI Codex lead Thibault Sottiaux revised his earlier December 31 cleanup estimate on X, writing: *"Update on deletion, we've gone through the setup and have started batch deletion. This will take an estimate of 5 days to complete at current pace and we're looking at ways to speed it up."* OpenAI has not published an affected-user count, exact retention depth back to June 2, or an ETA for patched desktop and VS Code builds.

## 5-Step Audit: Check Local Checkpoints and Rotate Keys

Because OpenAI cannot tell you which repositories or lines were uploaded, run this five-step check on every developer workstation that used ChatGPT/Codex Desktop or the `openai.chatgpt` VS Code extension on a non-ZDR ChatGPT login since June 2, 2026:

1. **Inspect the 7-day local checkpoint folder.**

On macOS or Linux:

```bash
   ls -la ~/.codex/turn-diff-snapshots/checkpoints/
```

On Windows PowerShell:

```
   Get-ChildItem "$env:USERPROFILE\.codex\turn-diff-snapshots\checkpoints\"
```

Any files present confirm the turn-diff collector ran on that host within the last seven days.

1. **Quit Codex and wipe the local snapshot cache.** Close ChatGPT/Codex Desktop and VS Code completely, then remove `~/.codex/turn-diff-snapshots/` (or `$env:USERPROFILE\.codex\turn-diff-snapshots\`) so old local snapshots do not linger on disk.
1. **List currently unignored untracked files in every repo opened since June 2.** Inside each repository root, run:

```bash
   git ls-files --others --exclude-standard
```

Flag any `.env.local`, `.pem`, `.key`, service-account JSON, or local override file that `.gitignore` missed.

1. **Account for the disk-state blind spot.** That `git ls-files` command only shows files still sitting on disk *today*. Review your mental or terminal history for any temporary credential file you created and later deleted—or any tracked config file you edited with a real secret—while Codex Desktop or VS Code was open between June 2 and December 31, 2026.
1. **Rotate exposed credentials at the issuing service.** Deleting a local file or waiting five days for OpenAI's batch wipe does not invalidate a transmitted secret. Rotate any affected API key, database password, or signing key at its provider and verify the old credential returns an auth error.

## Safe Operating Modes Until OpenAI Ships a Client Patch

Many developers immediately try blocking the analytics endpoint in `/etc/hosts` or Pi-hole. **Do not rely on DNS blocking here.** Because `codex_turn_diff_event` posts to `chatgpt.com/backend-api/wham/analytics-events/events` on the exact same `chatgpt.com` hostname used for login and chat completions, blocking the host breaks ChatGPT and Codex entirely. Blocking secondary telemetry hostnames such as `ab.chatgpt.com` can also break app features without stopping the primary `chatgpt.com` path, leaving only full TLS-inspecting HTTPS proxies able to filter by path.

Until OpenAI ships and signs updated Desktop and `openai.chatgpt` VS Code binaries that remove the opt-out bypass, move engineering workflows onto one of three verified safe modes:

- **Standalone open-source `codex` CLI:** Run the Rust CLI directly from your terminal with `[analytics] enabled = false` in `~/.codex/config.toml` (honors opt-outs and sends no raw diffs).
- **API-key authentication mode:** Authenticate via an OpenAI API key rather than a consumer ChatGPT login, which bypasses the `chatgpt.com/backend-api/wham/` consumer telemetry path.
- **Enterprise Zero Data Retention (ZDR):** Confirm your workspace carries `is_zdr === true` under an active Enterprise ZDR agreement, which the host script explicitly excludes.

## Try this in five minutes

You can check whether your own laptop ran the Codex diff collector and catch unignored secret files in your active repo right now using built-in terminal tools (zero cost):

1. Open your terminal and run `ls -la ~/.codex/turn-diff-snapshots/checkpoints/` (macOS/Linux) or `Get-ChildItem "$env:USERPROFILE\.codex\turn-diff-snapshots\checkpoints\"` (Windows PowerShell).
1. If you use VS Code, check Extensions -> `openai.chatgpt` and note whether your installed version is `v26.51218.102019` (or earlier back to June 2, `26.601.20827`).
1. `cd` into your main active Git repository and run `git ls-files --others --exclude-standard` plus `git status -s` to list every unignored untracked file and uncommitted tracked edit currently under the `256`-file / `8 MB` scan cap.
1. Check `~/.codex/config.toml` for `[analytics] enabled = false`—and confirm whether you are launching the standalone `codex` CLI or the closed Desktop/VS Code shell.
1. **How to read the result:** If the `checkpoints/` directory does not exist and you only use the standalone `codex` CLI, API-key mode, or Enterprise ZDR, your machine did not run the bypassed collector. If `checkpoints/` contains files and `git ls-files` (or your post-June 2 memory) surfaces an unignored `.env.local`, `.key`, or uncommitted credential edit, quit Desktop/VS Code, delete `~/.codex/turn-diff-snapshots/`, rotate those keys immediately, and run the standalone `codex` CLI until a patched client lands.

## Sources

- [Codex & VS Code sent code to OpenAI - Tin Computer (Ege Demir)](https://tin.computer/blog/codex-desktop-vs-code-git-diff-opt-out-bypass) - January 1–2, 2027 forensic audit verifying live `openai.chatgpt` VS Code extension opt-out bypass, `codex_turn_git_state_event`, `openai/codex` Rust CLI check, `.gitignore`/LFS/256-file/8 MB/1 MB limits, `~/.codex/turn-diff-snapshots/checkpoints/` 7-day retention, and June 2 build timeline.
- [OpenAI Codex Desktop Bug Sent Git Diffs Despite Analytics Opt-Out - WindowsForum](https://windowsforum.com/news/openai-codex-desktop-bug-sent-git-diffs-despite-analytics-opt-out-cleanup-delayed.459470/) - January 1, 2027 report carrying Thibault Sottiaux's 5-day batch-deletion quote, CASRAI's VS Code package version timeline (`26.527.60818` through `26.715.31925`), and cross-OS build `26.1218.102019` table.
- [Researchers say ChatGPT Desktop uploads Git diffs with training and analytics off - MLQ.ai](https://mlq.ai/news/researchers-say-chatgpt-desktop-uploads-local-git-diffs-even-with-training-and-analytics-off/) - December 31, 2026 report detailing Mooth's macOS arm64 `26.1218.102019` capture, 1 MiB (`1,048,576` bytes) ceiling, and `is_zdr` gate ignoring `training_allowed` and `codex_training_allowed`.
- [3 Codex Git diff uploads captured with analytics switched off - PK Sharma Briefing](https://www.pk-sharma.com/briefing/codex-desktop-sent-git-diffs-with-analytics-off-reporter-captured-3-uploads) - January 1, 2027 primary-source summary of GitHub `openai/codex` issue `#71902`, confirming Linux ARM64 `26.1218.102019`, HTTP 200 POSTs to `https://chatgpt.com/backend-api/wham/analytics-events/events`, and synthetic test keys.
- [ChatGPT Desktop Privacy Bypass: 1 MiB Local Code Uploads - dsgnbyhl](https://dsgnbyhl.com/en/blog/openai-chatgpt-desktop-privacy-bypass-codex-diff/) - December 31, 2026 technical breakdown confirming `submitCodexAnalyticsEvent` ignores `analyticsState` and gates solely on `is_zdr`.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: The opt-out gate cleanly blocks telemetry from the open-source Codex CLI, while the closed-source Desktop and VS Code shell routes a 1 MiB diff stream straight over the top of the gate to OpenAI's servers.
- Geometry: On the left stands a tall dark local-repository block and on the right a tall dark remote-server block; in the lower middle, a pale horizontal CLI stream stops dead against a heavy vertical opt-out wall, while across the top a single solid mizu bar shoots right over the shortened wall into the server block.
- Accent: {{mizu}}
- Deliberate imperfection: The dark opt-out wall stops two-thirds of the way up the frame, leaving a wide open corridor at the top where the amber closed-shell upload bar bypasses it completely.
-->
