---
title: 'How This Blog Builds Itself'
description: 'Five AI assistants write overnight, code checks every rule, and a repair loop fixes only what broke. How this blog runs itself, in plain English.'
pubDate: 2026-08-24
updatedDate: 2026-12-03
track: technical
question: 'How does a blog write, check and repair its own articles while nobody is watching?'
keywords:
  - AI content pipeline
  - Gemini scheduled tasks
  - Google Sheets as an agent inbox
  - Notion as a status board
  - self-healing publishing pipeline
  - LLM repair loop
  - section patches
  - Astro static site
readingTime: '7 min read'
heroImage: '../../assets/art/how-this-blog-builds-itself-light.webp'
heroImageDark: '../../assets/art/how-this-blog-builds-itself-dark.webp'
heroAlt: 'A ring of sixty evenly spaced tick marks enclosed by a single heavy arc that runs almost the whole way round. The arc breaks at the lower left, and a short, slightly crooked red stroke sits in the gap.'
# Written in the repo, never filed in Notion: nothing for close-loop to reconcile.
notionId: 'local-only'
---

<div class="tldr">

## Executive TL;DR

- Five scheduled AI assistants research and write overnight. They drop every draft into one Google Sheet, which is the only place they are allowed to write.
- Ordinary code, not AI, handles everything with a single right answer: copying text, counting characters, tidying formatting, checking rules, and confirming the live page loads.
- When a draft breaks a rule, only that article is held back. A repair assistant fixes the broken part, and code checks the repair before using it.
- The first real repair rewrote 8 of 11 sections to fix one diagram. The reason: an AI cannot copy and paste, so it retyped the whole article and drifted. Now it only ever sees and returns the broken section.
- On the same test article, the new loop changed 1 section of 10, removed 0 words, and finished in about 7 minutes.

</div>

Every article on this site is researched, written, checked and published without me at a keyboard. I read the finished pieces after they go live, the same way you do. This is the plain-English tour of how that system works, what broke the first time it had to fix its own mistake, and the one rule that fixed it.

## The picture

<figure class="diagram">
<svg viewBox="0 0 700 470" role="img" aria-labelledby="hb1t hb1d">
  <title id="hb1t">How an article gets from an idea to the live site</title>
  <desc id="hb1d">Five steps from top to bottom. Gemini writes overnight. Every draft lands as a new row in a Google Sheet. Within about fifteen minutes it becomes a Notion page. Code tidies and checks it. If it passes it goes live, and a robot opens the live page before marking it published. If a rule blocks it, it goes to the repair loop on the right and comes back to the checks when fixed.</desc>
  <g font-family="inherit" fill="currentColor">
    <rect x="20" y="16" width="420" height="62" rx="8" fill="var(--wash-plum)" stroke="var(--border)"/>
    <text x="36" y="40" font-size="13" font-weight="700">1. Gemini writes</text>
    <text x="36" y="60" font-size="11.5" opacity="0.75">Five scheduled assistants research and draft overnight.</text>
    <line x1="230" y1="78" x2="230" y2="102" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <polygon points="225,100 235,100 230,108" opacity="0.6"/>
    <text x="244" y="96" font-size="10.5" opacity="0.6">adds a row</text>
    <rect x="20" y="108" width="420" height="62" rx="8" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="36" y="132" font-size="13" font-weight="700">2. One Google Sheet</text>
    <text x="36" y="152" font-size="11.5" opacity="0.75">The shared inbox. Rows are only ever added, never edited.</text>
    <line x1="230" y1="170" x2="230" y2="194" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <polygon points="225,192 235,192 230,200" opacity="0.6"/>
    <text x="244" y="188" font-size="10.5" opacity="0.6">within about 15 minutes</text>
    <rect x="20" y="200" width="420" height="62" rx="8" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="36" y="224" font-size="13" font-weight="700">3. Notion</text>
    <text x="36" y="244" font-size="11.5" opacity="0.75">Each draft becomes a page with its status. My dashboard.</text>
    <line x1="230" y1="262" x2="230" y2="286" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <polygon points="225,284 235,284 230,292" opacity="0.6"/>
    <rect x="20" y="292" width="420" height="62" rx="8" fill="var(--wash-ochre)" stroke="var(--border)"/>
    <text x="36" y="316" font-size="13" font-weight="700">4. Code tidies, then checks</text>
    <text x="36" y="336" font-size="11.5" opacity="0.75">Fixes what has a right answer, then tests every rule.</text>
    <line x1="230" y1="354" x2="230" y2="378" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <polygon points="225,376 235,376 230,384" opacity="0.6"/>
    <text x="244" y="372" font-size="10.5" opacity="0.6">passes, or only a warning</text>
    <rect x="20" y="384" width="420" height="62" rx="8" fill="var(--wash-moss)" stroke="var(--moss)"/>
    <text x="36" y="408" font-size="13" font-weight="700">5. Live on the site</text>
    <text x="36" y="428" font-size="11.5" opacity="0.75">A robot opens the live page before calling it published.</text>
    <rect x="490" y="278" width="190" height="90" rx="8" fill="var(--wash-hanko)" stroke="var(--hanko)"/>
    <text x="506" y="304" font-size="13" font-weight="700" fill="var(--hanko)">Repair loop</text>
    <text x="506" y="324" font-size="11" opacity="0.75">Only the broken part</text>
    <text x="506" y="340" font-size="11" opacity="0.75">goes back to Gemini.</text>
    <text x="506" y="356" font-size="11" opacity="0.75">See the next picture.</text>
    <line x1="440" y1="310" x2="482" y2="310" stroke="var(--hanko)" stroke-width="1.5"/>
    <polygon points="480,305 480,315 488,310" fill="var(--hanko)"/>
    <text x="446" y="302" font-size="10.5" fill="var(--hanko)">blocked</text>
    <line x1="490" y1="340" x2="448" y2="340" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <polygon points="450,335 450,345 442,340" opacity="0.6"/>
    <text x="452" y="358" font-size="10.5" opacity="0.6">fixed</text>
  </g>
</svg>
<figcaption>The whole pipeline, top to bottom. Only step 1 is AI; steps 2 to 5 are ordinary code. A blocked article takes the red detour and comes back.</figcaption>
</figure>

Three design choices hold this together:

**The AI only writes into a spreadsheet.** None of the assistants can touch the website, the status board or the code. They add new rows to one Google Sheet, and they are told never to edit an existing row. Everything after that is ordinary code.

**Code wakes up the rest.** A small script inside the Sheet checks for new rows every 15 minutes. When it sees one, it triggers the publishing steps that copy the draft to Notion, check every rule and rebuild the site. Relying on a scheduled timer alone only ran two to four times a day instead of every fifteen minutes, so the Sheet now does the waking.

**Notion is where I look, not where work happens.** Every article is a row with a status: Draft Ready, Needs Revision, or Published. When something is held back, the reason is written on that row in plain words.

## Who does what

| Who | What it does | When |
|---|---|---|
| Case Studies writer | Picks a company's real AI rollout and breaks down what happened | 1:00 AM |
| Radar | Finds three fresh topics, each with a reader question and a research brief | 3:35 AM |
| Article Writer | Turns the three radar topics into full articles | 4:15 AM |
| News curator | Picks five business stories for MBA interview prep | 6:00 AM |
| Repairer | Fixes the parts of articles the checks rejected | 9:00 AM and 7:00 PM |
| Talks writer | Summarizes and unpacks one recent tech talk or keynote | 1:00 PM |

All times are India time. Gemini's daily usage limit resets at 3:30 AM, so most of the heavy writing happens right after.

## What code does, and why AI doesn't

The rule I keep coming back to: if a task has one right answer, code does it. AI is for the parts that need judgement, like picking a topic, reading sources and writing clearly.

So code handles all of this:

- **Tidying.** AI models like to write maths in special typesetting code and draw tables with keyboard characters. Neither displays cleanly on this site. Code converts them automatically instead of asking anyone to fix them by hand.
- **Counting.** Headlines must be 70 characters or fewer, search summaries 160, and reader questions 120. A language model only guesses at character counts. Code counts them exactly.
- **Checking.** Every draft must open with a quick summary, every diagram must be a real drawing, and the cover art must use the site's colour palette so it works in both light and dark themes. After the web page is built, code checks again that nothing came out broken.
- **Confirming.** An article is only marked Published after a robot opens the live web page over the internet and finds the headline on it.

Problems come in two kinds. **Blocking** ones hold the article back: a headline that is too long, a missing summary, a diagram drawn with keyboard characters, or leftover typesetting code. **Warnings** do not stop publishing: an article over 2,200 words, a banned buzzword, or fewer than three sources. Those still go live with a note attached so I can review them later.

Only the broken article is ever held back. The rest of the night's batch still goes live.

## The first repair, and what went wrong

When an article is blocked, a sixth assistant, the Repairer, is supposed to fix it. The first time it ran for real, on 11 November, the article was a technical piece on testing AI agents (*"Flaky Agent Evals Force CI Shift from LLM Judges to Trajectory Gates"*). It had one real problem: a diagram drawn with keyboard characters.

The repaired draft passed every check and went live. Then I compared it with the original. **It had rewritten 8 of the article's 11 sections, deleted a whole section on the method's limitations, and removed 718 words.** All to fix one diagram.

The causes were mostly in my own setup, not in Gemini:

- **Two of the four problems it was given were out of date.** They had been recorded under older rules, and the current checks did not find them in that article at all.
- **One was a gap in my tidying step.** Some maths formatting should have been fixed automatically by code before anyone saw it.
- **One rule told it to trim.** The length guidance suggested cutting to 1,400–1,800 words, stricter than the actual limit, so it deleted a thousand words.
- **It was told what was wrong, but not where.** So it scanned the whole article and compared it against sixteen other drafts.

I fixed those first. Every problem report now points to the exact heading and opening words of the broken block. Old problem lists are re-checked against today's rules before anyone acts on them. Warnings never trigger a repair. And code now checks every repair before using it: if anything outside the named sections changed, the repair is thrown away.

Then I ran a controlled test: a copy of that same article with one broken diagram and one banned long dash planted in a single section. The Repairer understood the job perfectly. Its own notes said it had changed only those two things. **Yet the article it handed back had still changed 9 of 11 sections.** The new check caught it and refused it, which raised the real question: why did it happen at all?

## Why an AI cannot copy

The Repairer's notes answered it. Inside its own workspace, the fix was exact. But to put the article back into the Google Sheet, it had to output the whole piece again, all 25,000 characters.

A language model cannot copy and paste. It writes text one word at a time, so "copying" an article means retyping it from start to finish. Over a few hundred words that works fine. Over 25,000 characters it drifts: sentences get reworded, paragraphs go missing, new punctuation slips in.

No instruction fixes that, because the model is not ignoring the instruction. It simply is not a copying machine. So the fix was to stop asking it to copy.

## The fix: send only the broken part

<figure class="diagram">
<svg viewBox="0 0 700 430" role="img" aria-labelledby="hb2t hb2d">
  <title id="hb2t">How a repair works now</title>
  <desc id="hb2d">On the left, the article is cut into ten sections at its headings, and section 5 holds the broken diagram. Only section 5 goes to Gemini, which fixes it and sends just that section back. On the right, code rebuilds the article: section 5 is the fixed one and the other nine are copied exactly. At the bottom, code checks whether anything else changed or a new problem appeared. If not, the article goes live. If so, the repair is thrown away and the next try starts from the last good version, up to four times before a person is asked.</desc>
  <g font-family="inherit" fill="currentColor">
    <text x="20" y="20" font-size="12" font-weight="700">1. Cut into sections</text>
    <text x="490" y="20" font-size="12" font-weight="700">3. Code rebuilds it</text>
    <rect x="20" y="32" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="30" y="47" font-size="10.5" opacity="0.75">Section 1</text>
    <rect x="20" y="60" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="30" y="75" font-size="10.5" opacity="0.75">Section 2</text>
    <rect x="20" y="88" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="30" y="103" font-size="10.5" opacity="0.75">Section 3</text>
    <rect x="20" y="116" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="30" y="131" font-size="10.5" opacity="0.75">Section 4</text>
    <rect x="20" y="144" width="190" height="22" rx="4" fill="var(--wash-hanko)" stroke="var(--hanko)"/>
    <text x="30" y="159" font-size="10.5" font-weight="700" fill="var(--hanko)">Section 5: the broken diagram</text>
    <rect x="20" y="172" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="30" y="187" font-size="10.5" opacity="0.75">Section 6</text>
    <rect x="20" y="200" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="30" y="215" font-size="10.5" opacity="0.75">Section 7</text>
    <rect x="20" y="228" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="30" y="243" font-size="10.5" opacity="0.75">Sections 8 to 10</text>
    <rect x="250" y="118" width="200" height="74" rx="8" fill="var(--wash-plum)" stroke="var(--border)"/>
    <text x="264" y="140" font-size="12" font-weight="700">2. Gemini fixes section 5</text>
    <text x="264" y="158" font-size="10.5" opacity="0.75">It gets about 6,600 characters</text>
    <text x="264" y="174" font-size="10.5" opacity="0.75">instead of 25,000, and sends</text>
    <text x="264" y="188" font-size="10.5" opacity="0.75">back only that section.</text>
    <line x1="210" y1="155" x2="242" y2="155" stroke="var(--hanko)" stroke-width="1.5"/>
    <polygon points="240,150 240,160 248,155" fill="var(--hanko)"/>
    <line x1="450" y1="155" x2="482" y2="155" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <polygon points="480,150 480,160 488,155" opacity="0.6"/>
    <rect x="490" y="32" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="500" y="47" font-size="10.5" opacity="0.75">Section 1, copied exactly</text>
    <rect x="490" y="60" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="500" y="75" font-size="10.5" opacity="0.75">Section 2, copied exactly</text>
    <rect x="490" y="88" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="500" y="103" font-size="10.5" opacity="0.75">Section 3, copied exactly</text>
    <rect x="490" y="116" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="500" y="131" font-size="10.5" opacity="0.75">Section 4, copied exactly</text>
    <rect x="490" y="144" width="190" height="22" rx="4" fill="var(--wash-moss)" stroke="var(--moss)" stroke-width="1.5"/>
    <text x="500" y="159" font-size="10.5" font-weight="700" fill="var(--moss)">Section 5, fixed</text>
    <rect x="490" y="172" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="500" y="187" font-size="10.5" opacity="0.75">Section 6, copied exactly</text>
    <rect x="490" y="200" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="500" y="215" font-size="10.5" opacity="0.75">Section 7, copied exactly</text>
    <rect x="490" y="228" width="190" height="22" rx="4" fill="var(--wash-mizu)" stroke="var(--border)"/>
    <text x="500" y="243" font-size="10.5" opacity="0.75">Sections 8 to 10, copied</text>
    <line x1="585" y1="250" x2="585" y2="276" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>
    <polygon points="580,274 590,274 585,282" opacity="0.6"/>
    <rect x="20" y="282" width="660" height="56" rx="8" fill="var(--wash-ochre)" stroke="var(--border)"/>
    <text x="36" y="305" font-size="12" font-weight="700">4. Code checks the repair</text>
    <text x="36" y="324" font-size="11" opacity="0.75">Did any section outside section 5 change? Did a new problem appear?</text>
    <rect x="20" y="358" width="320" height="56" rx="8" fill="var(--wash-moss)" stroke="var(--moss)"/>
    <text x="36" y="381" font-size="12" font-weight="700" fill="var(--moss)">No: accepted</text>
    <text x="36" y="400" font-size="11" opacity="0.75">Checked once more, then live.</text>
    <rect x="360" y="358" width="320" height="56" rx="8" fill="var(--wash-hanko)" stroke="var(--hanko)"/>
    <text x="376" y="381" font-size="12" font-weight="700" fill="var(--hanko)">Yes: refused</text>
    <text x="376" y="400" font-size="11" opacity="0.75">Thrown away. Retried up to 4 times, then I am asked.</text>
  </g>
</svg>
<figcaption>A repair now. Gemini only sees and returns the broken section; code does all the copying.</figcaption>
</figure>

Every article is split into sections at its headings. When a check fails, it records which section has the problem. The Sheet script sends Gemini **only that section**, along with what needs fixing. Gemini returns only the fixed section. Code then puts the article back together: it takes the original, swaps in the fixed section, and copies the other nine sections word for word.

Because the other sections never pass through Gemini, there is nothing for it to drift on.

A few problems have no single home, like an article with too few sources, which might need a claim trimmed anywhere. For those rare cases the whole article still goes to Gemini, and the same safety check guards the result.

## What changed

The same planted test, run once with the old method and once with the new one:

| | First real repair | Test, whole article | Test, one section |
|---|---|---|---|
| What Gemini had to read | 25,000 characters | 25,000 characters | about 6,600 |
| Sections changed | 8 of 11 | 9 of 11 | 1 of 10 |
| Sections changed that it was not asked to touch | 7 | 7 | 0 |
| Words removed | 718 | 329 | 0 |
| Outcome | went live, damaged | refused | accepted |

Inside the one section it received, 14 of 16 blocks came back word for word. The two that changed were the exact two it was asked to fix: the text diagram became a numbered list, and the long dash became a colon. It also finished in about seven minutes, because reading and writing a few thousand characters is far less work than twenty-five thousand.

The section that the first repair deleted has been restored to the live article.

## What I actually do

Very little, on purpose.

- I read what goes live, the same way you do.
- If the repair loop gives up after four tries, my phone gets an alert and a task opens with everything needed to fix the article by hand.
- Whenever I change a rule, I press one button in the Sheet, **Start a repair test**, which files a known-broken test article and lets the whole loop run on it without ever publishing it.

Every rule lives in one shared file: the character limits, the tracks, which problems block and which only warn, and how articles are split into sections. Both the publishing scripts and the Sheet read from that same file, so they cannot disagree. Before every site build, automatic tests replay that first real repair to verify the loop still behaves as described here.

## What I would tell anyone building one

1. **Give the AI the judgement, and give code everything with one right answer.** Copying, counting and checking are not judgement.
2. **Never ask a model to return more than it changed.** It cannot copy and paste. Send it the smallest piece that holds the problem, and stitch the rest back in code.
3. **Say where, not just what.** "There is a diagram problem" sends a model hunting. "The diagram in this section, starting with these words" gets it fixed.
4. **Check the repair, not just the rules.** A repair can pass every formatting rule and still have damaged the article. Compare it against what you sent.
5. **Rules go stale.** Stamp every problem list with the version of the rules that made it, and re-check old ones before acting on them.

*Updated 3 December 2026. Every run number above comes from the 11 November 2026 repair-loop rebuild.*
