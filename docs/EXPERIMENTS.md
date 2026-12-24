# Reader tests

Two tests run at a time at most. Each has one reason and one measure. A reader's
arm is drawn once, kept in their browser (`jm:ab`), and never tied to a person.
Force an arm to look at it: `/?intro=1&ab=opening:two` or `/?ab=picker:late`.

| Test | Arms | Reason | Measure (Umami) |
|---|---|---|---|
| `opening` | `four`: all four lines, about 6.5 s. `two`: only the two questions, about 3 s | The opening stands between a new reader and a first article. A shorter one may lose fewer people | `first-article` with `from=home`, divided by `opening-view`, per arm |
| `picker` | `early`: "What do you want to read?" above this week's list. `late`: below it | Asking first may help a stranger choose, or may only be in the way | `picker-pick` with `first=yes`, divided by `picker-view`, per place |

**When to stop:** at 200 readers in each arm, or after 28 days, whichever is
first. If the count is under 200 by then, there's no result: keep `four` and
`early`, and say so. Started when this file landed on `main`.

**The first-article funnel**, once per browser each:
`opening-view` → `opening-end` or `opening-skip` → `first-article` → `first-finish`.
People who land on an article from search start at `first-article` with
`from=outside`.

**What the browser remembers** (`jm:reader`, see `site/src/lib/reader.ts`): the
subjects picked, pieces opened and finished, and the days something was
finished. It is not sent anywhere. Umami gets the subject that was tapped and
the arm, and nothing about the person.
