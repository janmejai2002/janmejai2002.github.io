---
title: 'Umber Finch: What Claude Desktop Collected and How to Remove It'
description: 'Anthropic ran a hidden device check on under 10% of personal Claude Desktop accounts. Which versions remove it, what it read, and what is still unknown.'
pubDate: 2026-12-30
publishedAt: '2026-12-30T08:39:23.981Z'
track: technical
question: 'Did the Umber Finch device check run on my computer, and which Claude Desktop version removes it?'
keywords:
  - 'Claude Desktop Umber Finch'
  - 'Anthropic fraud prevention test'
  - 'Claude Desktop device check'
  - 'remove Umber Finch Claude version'
  - 'Claude Desktop privacy update'
heroImage: '../../assets/art/claude-desktop-umber-finch-check-and-removal-light.webp'
heroImageDark: '../../assets/art/claude-desktop-umber-finch-check-and-removal-dark.webp'
heroAlt: 'A large open frame enclosing a smaller solid block on the left sits beside a split vertical wall and a solid corporate block on the right, with a single bold amber horizontal bar crossing through the break in the wall into the corporate block.'
readingTime: '5 min read'
notionId: '445ced67-050a-81b9-88b5-c0f198b5fca2'
---
<div class="tldr">

## Executive TL;DR

- **What happened:** from December 15 to 27, 2026, Anthropic ran a device check inside Claude Desktop on fewer than 10% of Free, Pro, Max and Ultra accounts. It says the check is off for everyone and that it is deleting the data ([Anthropic's notice](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude)).
- **What to do:** update to `20.3155.2` or newer on the stable channel, `20.9373.0` or higher on latest, or `19.39161.8` or higher on staggered. Linux installs made with `apt`, and computers managed by an employer, do not update by themselves.
- **Who was left out:** Team, Enterprise and API accounts, and Claude Code in the terminal. A personal account on a work computer could still have been included.
- **What a file proves:** nothing about your data. Claude Desktop created the Umber Finch file while asking for permission to run the check, before collecting anything.
- **What is still unknown:** which accounts were chosen, how many phones ran a similar check, and when the deletion will be finished.

A note on who is writing: the AI that checked this article is Claude, made by Anthropic, the company it is about. Each claim links to its source, and the critics are quoted too.

</div>

## Check your version first

The check is already switched off on Anthropic's side. Updating removes the code that is still on your disk.

| Release channel | Version without the code | Updates by itself? |
| --- | --- | --- |
| Stable (the default) | `20.3155.2` or newer | Yes, on Windows and macOS |
| Latest | `20.9373.0` or higher | Yes, on Windows and macOS |
| Staggered | `19.39161.8` or higher | Yes, on Windows and macOS |

There are two exceptions. If you installed Claude on Linux with `apt`, Anthropic says to run this, which also updates your other packages:

```bash
sudo apt update && sudo apt upgrade
```

If your employer manages updates, the IT team has to push the new version. Everyone else can also download it from `claude.ai/download`.

There is a good reason not to wait. As [CyberInsider](https://cyberinsider.com/anthropic-claude-desktop-device-fingerprinting/) pointed out, while the module stayed inside the app, it could have been switched on again from a distance, without an update.

## What it collected, and what the code could have read

These are two different lists, and most of the argument is about the gap between them.

| Area | What Anthropic says it collected | What the code gathered in a researcher's offline run |
| --- | --- | --- |
| Device | Machine IDs, hardware serial numbers, public keys from the security chip | Windows `MachineGuid`, security chip public keys, installation IDs |
| Hardware | Processor, memory, graphics card, disk model | The same, plus motherboard, BIOS and firmware |
| System and security | System version, disk encryption, antivirus status | Windows activation, Secure Boot, BitLocker, Defender and other security software |
| Network | Connection type, VPN or proxy use | Local IP addresses, listening TCP ports, DNS, proxy, Remote Desktop and SSH status |
| User and setup | Time zone, language, country, remote access, managed by an employer or school | Local usernames, privilege groups, environment variables, session details |
| Tools | Whether certain tools were present, such as ones that disguise a device | Signs of virtual machines, cloud hosting, debuggers, code injection and tampering |
| Activity | None: it says it did not read chats, documents or typed text | Idle time, and counts of keyboard and mouse activity over five seconds |

The left column comes from [Anthropic's notice](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude). It adds that the device identifiers were hashed, meaning scrambled into a code, on the computer before the report was sent. The one exception was a public key that the app itself had created, which was hashed before storage.

The right column comes from a researcher who uses the name WildVariable01, as reported by [CyberInsider](https://cyberinsider.com/anthropic-claude-desktop-device-fingerprinting/). On December 25 the researcher captured one exchange between Claude Desktop `20.3155.1` on Windows and Anthropic's servers, unlocked the module, and ran it offline. It made 153 system queries and built a report with 136 fields. The findings were posted on December 27.

Read that number with care:

- The 136-field report came from a test with placeholder inputs. It does not show what an ordinary session sent.
- The live capture showed 20 fields sent directly, an encrypted payload, and proof from a hardware key.
- The researcher found no evidence of chat messages or keystrokes being read in the part of the code that was examined.
- The full offline run was done on Windows only. On macOS, security researcher Patrick Wardle counted 37 pieces of data, according to [The Hacker News](https://thehackernews.com/2026/12/anthropic-removes-hidden-claude-desktop.html).

Anthropic does not dispute the gap. Its notice says the code "was broader than the test required, and could have allowed for access to data that we did not collect."

## Was it spyware? The experts disagree

[The Hacker News](https://thehackernews.com/2026/12/anthropic-removes-hidden-claude-desktop.html) quotes both sides.

Wardle would not call it spyware "in the traditional sense of the word", based on what he could verify on macOS. If he were hunting for account farms and the same key kept showing up in reports from a hundred accounts, he said, he would "certainly take a closer look", so he found Anthropic's explanation "quite plausible".

Cryptographer Nadim Kobeissi was far harsher. He accused the company of attempting to "gaslight about the malware's actual capabilities and minimize accountability", and pointed out that whatever let it choose accounts for the test could also be used to email the people affected.

Both points can be true. Looking for bulk fake accounts is an ordinary security job. Shipping an encrypted module that nobody was told about is a different decision, and Anthropic now says it "led to confusion about what data we were collecting, and why".

## If you look after other people's computers

1. **Look for personal accounts on work machines.** The exclusion follows the account, not the laptop. Anthropic says you may have been included if you used a personal plan, "even on a work device".
1. **Push the update yourself** where automatic updates are blocked, and on Linux.
1. **Don't forget phones.** The iOS and Android apps carried code for a similar test. Anthropic says it is off, that data collected there is being deleted too, and that coming app updates will remove the code. It has not said how many phones took part.
1. **Want an answer about one account?** The notice offers no lookup. Anthropic's [privacy policy](https://www.anthropic.com/legal/privacy) explains how to ask what personal data it holds about you.

## Try this in five minutes

It costs nothing.

1. Open Claude Desktop and find its version number in the About or Settings screen. On Debian or Ubuntu, `dpkg -l | grep -i claude` shows it too.
1. Compare it with the three versions in the first table.
1. If yours is older, update it now: download it from `claude.ai/download`, or use the `apt` command on Linux.
1. Write down which accounts were signed in to Claude Desktop between December 15 and 27, and whether each was personal, Team or Enterprise.
1. **How to read the result:** if you only used Team, Enterprise or the API, the check did not run for you, and the update just clears out unused code. If you used a personal account in those days, yours could have been chosen; Anthropic says fewer than one in ten were. Neither the version number nor the file can tell you whether yours was.

## Sources

- [Removing a fraud prevention test from Claude](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude) - Anthropic's own notice: dates, share of accounts, what was collected, versions, phones and deletion.
- [Anthropic caught fingerprinting Claude Desktop users' computers](https://cyberinsider.com/anthropic-claude-desktop-device-fingerprinting/) - CyberInsider on the researcher's capture, the offline run and its limits.
- [Anthropic Removes Hidden Claude Desktop Fingerprinting Module](https://thehackernews.com/2026/12/anthropic-removes-hidden-claude-desktop.html) - The Hacker News, December 29, 2026, with Patrick Wardle and Nadim Kobeissi.
- [Privacy Policy](https://www.anthropic.com/legal/privacy) - Anthropic, on asking what personal data it holds.
