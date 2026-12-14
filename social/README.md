# Blog-to-social queue

Turns each new blog post into native copy for LinkedIn, X, Threads, Bluesky and Substack Notes, checks it, and
(once Typefully is connected) schedules or drafts it. Research and reasoning: the "Social growth playbook 2026"
Claude Doc, https://claude.ai/artifact/PzX6KHR6MkVyPMZtesMGzN

## How it flows

1. **Writer (daily scheduled Claude task, ~19:45 IST).** Checks `main` for blog posts that have no file in
   `social/queue/` on the `social-queue` branch, picks at most 3 a week (newest first), writes one queue file per post
   following `social/VOICE.md`, runs the lint, and pushes to the `social-queue` branch. It never touches `main`, Notion
   or the pipeline databases.
2. **Lint (`social/lint.mjs`).** Hard errors (slop words, em dashes, bait, length, speaking for a company) block the file.
   Soft flags (finance topics, named financial firms, odd length) mark it `needs-review`.
3. **Push (`.github/workflows/social-queue.yml` -> `social/push-typefully.mjs`).** On every push to `social-queue`:
   - `ready` files: X, Threads and Bluesky are scheduled into your next free Typefully slot; LinkedIn and Substack land
     as Typefully drafts for you to approve.
   - `needs-review` files: nothing is sent. Read it, edit if needed, set `status: approved`, commit.
   - Without the `TYPEFULLY_API_KEY` secret and a social set id it only prints what it would do.

## Statuses

`draft` (being written) -> `blocked` | `needs-review` | `ready` -> (`approved`) -> `sent`.

## Turning auto-posting on or off

`social/config.json` -> `platforms.<name>.autopublish`. LinkedIn is off by design (see the playbook, "Automation").
To stop everything, set `typefully.socialSetId` to `null` or delete the secret.

## Commands

```
node social/lint.mjs                 # check every unsent file
node social/lint.mjs --write FILE    # check and record status in the file
node social/push-typefully.mjs --dry-run
```
