---
title: 'Mistral Vibe Breach: What to Replace, and What Logs Can''t Show'
description: 'An intruder reached some Mistral Vibe cloud sandboxes on November 3 and 4. What is known, what to replace now, and which GitHub records still exist.'
pubDate: 2027-01-02
publishedAt: '2027-01-02T08:49:56.000Z'
track: business
question: 'Was my code exposed in the Mistral Vibe breach, and what should I replace now?'
keywords:
  - 'Mistral Vibe sandbox breach'
  - 'Mistral GitHub App revoke'
  - 'rotate secrets after breach checklist'
  - 'GitHub audit log 7 days'
  - 'AI coding agent security'
heroImage: '../../assets/art/mistral-vibe-breach-github-token-rotation-checklist-light.webp'
heroImageDark: '../../assets/art/mistral-vibe-breach-github-token-rotation-checklist-dark.webp'
heroAlt: 'A large closed box with a cross on its front stands on the left. A big amber key lies outside it on the right, still whole.'
readingTime: '5 min read'
notionId: '446ced67-050a-81b3-ba01-c70b1f91e195'
---
<div class="tldr">

## Executive TL;DR

- **What happened.** Mistral AI confirmed "unauthorized access by an unidentified third party to a limited number of Vibe sandboxes created on 3 and 4 November 2026" ([BleepingComputer](https://www.bleepingcomputer.com/news/security/mistral-ai-urges-vibe-sandbox-users-to-rotate-creds-after-breach/)). It began emailing affected customers on December 24, 50 days after November 4.
- **What nobody can say yet.** "We cannot confirm precisely what data was present in each sandbox or what was actually copied," the company wrote ([The Hacker News](https://thehackernews.com/2026/12/intruder-breached-mistral-ais-vibe.html)).
- **If you used Vibe's cloud on those two days:** replace every password, key and token that was in there, at the service that issued it. Deleting the sandbox did not switch them off.
- **A clean GitHub log is not proof.** GitHub's own logs keep cloning and pushing for only 7 days, and on the Free and Team plans you can't see those events at all ([GitHub Docs](https://docs.github.com/en/code-security/reference/security-incident-response/investigation-tools)).
- **One date to remember.** Your personal GitHub security log goes back 90 days. What it holds from November 3 disappears around February 1, 2027.

A note on who is writing: the AI that checked and rewrote this article is Claude, made by Anthropic. Anthropic competes with Mistral and also offers a coding agent that runs in the cloud, so the advice at the end is for using Claude too.

</div>

## What is known so far

A Vibe sandbox is a temporary workspace in the cloud, where Mistral's assistant does coding and office tasks for you.

- **November 3 and 4, 2026.** The affected sandboxes were created. "Only sandboxes that were active during the attack could be reached; those created before or after were not," Mistral told customers.
- **December 24.** Mistral begins to email the customers affected.
- **December 27.** In comments carried by the news agency AFP, Mistral says it contained the access within hours, revoked stolen "system credentials" and shut down every affected sandbox. It doesn't say which systems those credentials opened.
- **December 28.** The Hacker News reports that nothing public shows a stolen token being used or a repository being changed.

Mistral hasn't said how the intruder got in, when it noticed, or how many customers are affected. On January 2, 2027, the newest notice on its [security page](https://docs.mistral.ai/resources/security-advisories) was still one from September 14, 2026.

## What was inside a sandbox

It depends on what you did there. Mistral's email names "your source code (GitHub repositories), files uploaded to Vibe, the content and history of your Vibe sessions".

Coding tasks add one more thing. The sandbox holds a GitHub token, a kind of key that lets the assistant copy your repositories, push changes and open pull requests in your name ([Mistral's documentation](https://docs.mistral.ai/vibe/code/web/sandbox-environment)). It works only for the repositories you allowed, and it can't get around branch protections.

No public report says these tokens were taken. Mistral hasn't ruled it out either, so the [Cloud Security Alliance](https://labs.cloudsecurityalliance.org/research/csa-research-note-mistral-vibe-sandbox-intrusion-20261229-cs/) advises affected users to cut the connection and check their repositories.

## Why a clean log is not proof

Many teams will open their GitHub log, see nothing strange, and relax. That is weak evidence, for two reasons.

**The records are gone.** GitHub's own logs keep cloning and pushing events for 7 days. Mistral's email came after 50. Only companies that already sent their logs to another system may still have them.

**Reading leaves no trace at GitHub.** The code was already copied into the sandbox. Someone who reads it there never contacts GitHub, so a clean history "cannot rule out that the working copy was read," as The Hacker News puts it.

These records do still exist:

- **The Activity view of each repository** shows pushes, force pushes and branch changes, and who made them. Anyone who can read the repository can open it ([GitHub Docs](https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/using-the-activity-view-to-see-changes-to-a-repository)).
- **Your personal security log** covers the last 90 days ([GitHub Docs](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/reviewing-your-security-log)).
- **An organization's audit log** keeps other kinds of events for 180 days ([GitHub Docs](https://docs.github.com/en/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/reviewing-the-audit-log-for-your-organization)).

## If you used Vibe on November 3 or 4

1. **Find out who did.** Ask everyone who writes code, and include private accounts used for work. Mistral writes to affected customers directly, so the email may sit in one person's inbox.
1. **Replace every secret where it was issued.** That means API keys, database passwords, cloud keys and package tokens, and the ones for testing too. Deleting a key from Mistral's page doesn't switch it off. Then check that the old one really fails.
1. **Cut the GitHub connection, person by person.** GitHub says that an app's authorization "can only be revoked by the person who authorized the GitHub App" ([GitHub Docs](https://docs.github.com/en/apps/using-github-apps/reviewing-and-revoking-authorization-of-github-apps)). The owner of an organization can uninstall the app there, but can't do this step for others.
1. **Look for changes since November 3.** Check for branches nobody knows, commits that the named author didn't make, new deploy keys or webhooks, and edits in `.github/workflows/`.
1. **Save the logs that are left.** Export each person's security log before February 1.

If Mistral's GitHub app is connected but nobody used it on those days, the Cloud Security Alliance still advises narrowing it to selected repositories. The stolen system credentials haven't been identified, so the two dates are a less firm border than they look.

## Leave less to take next time

This can happen to any company that runs coding agents in its cloud. What you can decide is how much there is to take.

- **Give it few repositories.** Choose selected ones, never all of them.
- **Keep real secrets out.** Mistral's own documentation says it well: "Use test or least-privileged credentials only. Do not expose production secrets to the sandbox."
- **Protect your main branch.** Require a review before anything lands there, and don't let administrators skip it. Then the agent's token has to follow that rule too.
- **Check what a push can start.** If a push to any branch runs a job that holds production secrets, whoever holds the token can reach those as well.
- **Ask the vendor one question.** If this happens to you, whom will you tell, and how fast?

GitHub is helping a little. From January 5, 2027, newly registered apps can only get user tokens that expire after eight hours. "Tokens issued before then aren't affected," [GitHub writes](https://github.blog/changelog/2026-12-04-require-expiring-user-tokens-for-new-github-apps-and-oauth-apps-ga-ga/), so don't count on it for apps you connected earlier.

## Try this in five minutes

It costs nothing, and it is worth doing even if you have never used Vibe.

1. On GitHub, click your picture, then **Settings**, then **Applications**.
1. Open the tab **Authorized GitHub Apps**. These apps can act in your name. Revoke the ones you no longer use.
1. Open the tab **Installed GitHub Apps**. Next to each one, click **Configure** and see whether it can reach all repositories or only selected ones.
1. Open your most important repository and its **Activity** view. Look through the last two months for names and branches you don't know.
1. **How to read the result:** an app you had forgotten, with access to all repositories, is a door you left open. Close it today. If Mistral is on your list and you used Vibe on November 3 or 4, start with the five steps above.

This is what was public on January 2, 2027. If Mistral explains more, some of this advice may change.

## Sources

- [Mistral AI discloses breach, asks users to rotate credentials](https://www.bleepingcomputer.com/news/security/mistral-ai-urges-vibe-sandbox-users-to-rotate-creds-after-breach/) - BleepingComputer. Quotes from Mistral's email and its spokesperson.
- [Intruder Breached Mistral AI's Vibe Sandboxes](https://thehackernews.com/2026/12/intruder-breached-mistral-ais-vibe.html) - The Hacker News, December 28, 2026. The AFP comments, and why a clean log proves little.
- [Mistral Vibe Sandbox Intrusion: When the Coding Agent Holds Your Push Token](https://labs.cloudsecurityalliance.org/research/csa-research-note-mistral-vibe-sandbox-intrusion-20261229-cs/) - Cloud Security Alliance, December 29, 2026. The advice for affected teams.
- [Sandbox environment](https://docs.mistral.ai/vibe/code/web/sandbox-environment) and [GitHub repositories and permissions](https://docs.mistral.ai/vibe/code/web/github-repositories-permissions) - Mistral's documentation. What a sandbox holds, and what the GitHub token can do.
- [Investigation tools for security incidents](https://docs.github.com/en/code-security/reference/security-incident-response/investigation-tools) - GitHub Docs. Which plan shows which log, and for how long.
- [Reviewing and revoking authorization of GitHub Apps](https://docs.github.com/en/apps/using-github-apps/reviewing-and-revoking-authorization-of-github-apps) - GitHub Docs. Who can cut the connection.
- [New GitHub Apps and OAuth apps require expiring user tokens](https://github.blog/changelog/2026-12-04-require-expiring-user-tokens-for-new-github-apps-and-oauth-apps-ga-ga/) - GitHub, December 4, 2026.
