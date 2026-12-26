# Reader tests

Two tests run at a time at most. Each has one reason and one measure. None is
running now.

## Ended when the new front page landed

| Test | Why it ended | Result |
|---|---|---|
| `opening` (four lines or two) | The opening was taken off the front page. Nudge's room is there now | No result. It never reached 200 readers in each arm that we could show |
| `picker` (early or late) | The picker was taken off. "Where do you want to start?" does that job | No result, for the same reason |

If the Umami count does show 200 readers in each arm, write the real result here
instead.

## The funnel now

In order: `room-wake` → `path-next` → `first-article` → `first-finish`.

`room-wake` and `path-next` count every time. The last two count once per browser.

| Event | When | What it carries |
|---|---|---|
| `room-wake` | A visitor gives Nudge one thing | `how`: typed or tapped. Never the words |
| `path-next` | A visitor opens the next step of a path | `path`: which one |
| `first-article`, `first-finish` | As before | `from` |

People who land on an article from search start at `first-article` with
`from=outside`.

**The next test worth running:** the example in Nudge's box, "Rent on the 1st"
against "8 glasses of water". Measure: `room-wake` divided by front page views.
Stop at 200 readers in each arm or after 28 days.

**What the browser remembers** (`jm:reader`, see `site/src/lib/reader.ts`):
pieces opened and finished, and the days something was finished. It is not sent
anywhere. What a visitor types to Nudge is not kept or sent at all.
