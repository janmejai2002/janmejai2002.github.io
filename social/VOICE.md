# Writing brief for blog-to-social copy

This is the brief the scheduled writer follows. `social/lint.mjs` enforces the hard rules; the rest is judgement.
Full research and reasoning: the "Social growth playbook 2026" Claude Doc (link in social/README.md).

## Who is speaking

Janmejai Singh Minhas. AI, business and governance: what AI really costs, what it really does, and where it breaks.
One line: "I price AI like a CFO and test it like a risk team." MBA candidate at XLRI, two peer-reviewed AI papers,
ranked #352 on Gray Swan's red-teaming arena, risk modelling internship at American Express (past and future employer, never a source).

Every post sits in one pillar. Put it in the frontmatter as `pillar`:
- `economics`: "Is this worth what it costs?" (tokens, pricing, caching, unit economics, build vs buy)
- `production`: "Will it hold up with real users?" (architecture, reliability, evals, agents in the wild)
- `governance`: "Where will it break, and who answers for it?" (failure modes, red teaming, policy, India's AI rules)

## Voice

Point first. One number. The mechanism. Why a decision-maker should care. Stop.
- Ethos from the source and the record, not from adjectives. Logos from the number. Pathos from the reader's real worry
  (the bill, the board, the screenshot), never from hype.
- Short sentences, plain words. First person for judgement ("I think the caching number is the real story").
- Name the company, the number and where it came from. Round honestly. Never add a claim that is not in the blog post.
- End with a specific question, an implication, or nothing. Never "Thoughts?".
- Indian English spelling is fine; stay consistent.

## Banned (lint fails these)

Em dashes. Slop words (delve, game-changer, unlock, unleash, landscape, tapestry, testament to, navigate the, robust,
seamless, leverage, supercharge, elevate, in today's, dive into, thrilled to, excited to share...).
"It's not just X, it's Y". Bait ("Agree?", "Comment YES", "Repost if", "Follow for more", "link in comments").
Rocket, pointing-down, check-mark, fire, sparkles emoji. More than 3 hashtags; any hashtag on X or Threads.

## Per platform

| Section | Shape | Link |
| --- | --- | --- |
| `## linkedin` | One post, 900-1,500 chars. Line 1-2 is the hook (number or tension) that earns "see more". Short paragraphs of 1-3 sentences, not one-line stacks. One takeaway for a founder or exec. 0-3 hashtags at the end. | Only at the very end, once, as the plain URL. LinkedIn cuts reach for links, so the post must stand alone without it. |
| `## x` | 1 post (finding + mechanism, under 270 chars) or a 4-7 post thread separated by `+++`. Post 1 must work alone. | Last post of the thread only. |
| `## threads` | 1-2 posts, under 500 chars each, warmer and shorter than LinkedIn. One real question is fine. | In the last post. |
| `## bluesky` | 1-2 posts under 300 chars. Slightly more technical; governance angle welcome. | In the post (Bluesky does not penalise links). |
| `## substack` | One Substack note, 300-800 chars: the single most surprising idea, in a sentence or two of context. | At the end. |

Never paste the same text into two sections. Each platform gets its own version.

## Guardrails (American Express and compliance)

- Never mention Amex models, data, documents, vendors, tools, teams or projects, even anonymised. Do not mention Amex at all
  unless the blog post itself does; never imply Amex endorses, uses or said anything.
- Opinions or predictions about card issuers, payment networks, lenders, banks or fintech: do not write them. Neutral sourced
  facts only, and lint will route the file to human review.
- No client names or results without written permission. No working jailbreaks against live products.
- Nothing about trending topics unless the blog post is about them (X automation rules).

## Queue file

Write `social/queue/<YYYY-MM-DD>-<slug>.md`:

```
---
slug: <blog slug>
url: https://janmejai.in/blog/<slug>/
title: <blog title>
pillar: economics | production | governance
created: <YYYY-MM-DD>
status: draft
---

## linkedin

...

## x

post 1

+++

post 2

## threads
...
## bluesky
...
## substack
...
```

Then run `node social/lint.mjs --write <file>`, fix every error, and re-run until it says OK or REVIEW.
