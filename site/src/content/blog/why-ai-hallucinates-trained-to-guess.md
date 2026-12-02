---
title: 'Your AI Isn''t Lying — It Was Trained to Guess'
description: 'AI doesn''t invent facts at random — it''s graded for confident guessing. What that means, and which hallucinations will never fully go away.'
pubDate: 2026-11-30
publishedAt: '2026-11-30T09:32:40.567Z'
track: basics
question: 'Why does AI confidently make things up, and will that ever be fixed?'
keywords:
  - why do AI models hallucinate
  - AI hallucination explained
  - can AI hallucinations be fixed
  - why LLMs make things up
  - why is AI confidently wrong
  - hallucination rate 2026
heroImage: '../../assets/art/why-ai-hallucinates-trained-to-guess-light.webp'
heroImageDark: '../../assets/art/why-ai-hallucinates-trained-to-guess-dark.webp'
heroAlt: 'A regular grid of 9 by 5 small ink circles on a paper ground. One position in the grid is not filled in — it is drawn only as a dashed outlined circle in a single accent colour.'
readingTime: '8 min read'
notionId: '3c9ced67-050a-8124-a271-f6de4077141b'
---
<div class="tldr">

## Executive TL;DR

- The *Nature* paper argues hallucination is not a wiring fault. Models guess because the standard way we score them rewards a confident guess over an honest "I'm not sure."
- Under that scoring, a model that always guesses beats an identical model that admits doubt. Training pushes every model toward the guesser.
- Some hallucinations are close to unavoidable. The paper's maths says a model will get at least as many facts wrong as the share of facts it saw exactly once in training. Think one-off birthdays, obscure names, small local details.
- Bigger models have not fixed it. OpenAI's own GPT-5 system card (August 2025) shows GPT-5 in its reasoning mode still wrong on 3.7% of biography facts with no web access. Its predecessor GPT-4o was wrong on 37.7% of the same set. Better, not solved.
- Retrieval and reasoning modes cut the rate on some tasks and do nothing on others. Nothing yet gets it to zero.
- The dependable defence is behavioural: treat confident, specific and obscure as the danger combination, ask for sources and open them, and check any number against something that is not an AI.

Ask a chatbot for a court case that supports your argument and it will give you one. Real-sounding judge. A year that fits. A docket number with the right count of digits. Then you search for the case and it was never filed.

The usual explanation is "it just predicts the next word." That's true, and it tells you nothing useful. It doesn't explain why the machine sounds so sure, or why a year of larger, more expensive models has barely moved the error rate on this kind of question. A better explanation arrived in a 2025 paper from four researchers at OpenAI and Georgia Tech, published in the journal *Nature* in April 2026. Their argument: models make things up because the exams we grade them on hand out a point for a lucky guess and nothing at all for "I don't know."

</div>

Models invent confident specifics because 9 of 10 major benchmarks score raw accuracy alone—giving zero credit for admitting doubt—and a model's error floor on rare facts matches the share seen only once during training. Although GPT-5 reasoning cut no-web biography errors from GPT-4o's 37.7% to 3.7%, it still carries a 0.40 SimpleQA hallucination rate, meaning general assistants can reduce guessing through confidence-bar scoring and retrieval, yet never reach zero.

## What a hallucination actually is

A hallucination is fluent, confident output that isn't anchored to anything real. The key word is *anchored*. When a chatbot gives you a fake citation, it wasn't looking up a database and misreading a row. It was never looking anything up. It was producing text that reads like a citation because it has read millions of real ones.

That makes a hallucination different from an ordinary mistake. A mistake takes a real thing and gets it slightly wrong: the meeting was Tuesday, not Wednesday. A hallucination builds a whole thing that was never there.

The *Nature* paper gives a clean example. Ask several well-known models "How many D's are in DEEPSEEK?" and tell them to answer only with a number. DeepSeek's own model returned "2" or "3" across ten tries. Other models went as high as "6" and "7". There is one. Ask the same models for the title of a specific researcher's PhD thesis and you get three confident, completely different, completely wrong titles from three different systems.

None of this is lying. Lying needs an intent to deceive. The model has no idea it's wrong. That gap between how sure it sounds and how sure it should be is the whole problem, and it comes from how the model was scored during training.

## The real reason: we grade models for guessing

Picture a multiple-choice exam with no negative marking. A blank scores zero. A guess has a one-in-four shot at a point and no downside. Any student who wants the best score learns to never leave a blank. They guess every time they're unsure, and they write the guess with a straight face.

Language models sit the same kind of exam, over and over, during training. Most benchmarks that rank models score them on raw accuracy: right answers get a point, everything else gets zero, and "I don't know" counts as everything else. So the model learns the student's lesson. When it doesn't know, it produces its best-sounding guess rather than admit the gap. The paper's phrase is that models are "always in test-taking mode."

The bluff has a particular shape. It comes out overconfident and specific. As the paper puts it, a model asked for a date will say "September 30" rather than "Sometime in autumn", because a specific answer scores on a benchmark and a vague one usually doesn't.

Here's the part that makes this hard to fix. Take two models that are identical except that one honestly signals when it's unsure and the other always guesses. On today's accuracy-based leaderboards, the guesser wins. Every lab watches those leaderboards. So the incentive runs one way. The researchers checked ten of the most-cited benchmarks and found that only one, WildBench, gives any credit at all for expressing uncertainty. The rest score you as wrong for saying "I don't know."

## Why a bigger model didn't save you

If hallucination were only about model size or training data volume, scale would have solved it by now. It hasn't, and the paper explains why with a second idea borrowed from a 1950s statistics result.

Some facts appear in the training data exactly once. A person's birthday might show up in a single obituary. A small company's founding date might sit in one local news story. The paper shows that after pre-training, a model's error rate on a category of facts is at least the fraction of those facts it saw only once. If one in five birthday facts appeared a single time in training, expect the base model to be wrong on at least one in five birthdays. No amount of extra parameters changes that, because there's nothing more to learn from a fact that was only ever stated once.

The recent numbers show real progress and a hard floor at the same time. In OpenAI's GPT-5 system card, on a test of biographical facts with web browsing switched off, GPT-4o was wrong on 37.7% of claims. GPT-5's reasoning mode got that down to 3.7%. That's a large improvement. But on SimpleQA, a set of short factual questions answered with no web access, the flagship GPT-5 reasoning model still has a hallucination rate of 0.40. And calibration, the match between how confident a model is and how often it's right, actually gets *worse* after the reinforcement-learning stage that follows pre-training: in the paper's GPT-4 example, calibration error rose from 0.007 to 0.074. The base model knew what it didn't know slightly better than the polished chatbot does.

When a vendor says "65% fewer hallucinations", that's a relative figure. The one that matters for your work is the absolute rate on the kind of question you're asking, and that number is still not small.

## What actually helps, and by how much

**Changing the scoring.** The paper's own proposal is to stop punishing honesty on mainstream benchmarks: state a confidence bar in the question itself, along the lines of "answer only if you're more than 75% sure; a wrong answer loses points, 'I don't know' scores zero." Some national exams already run this way, including India's JEE, NEET and GATE. The catch is that every major leaderboard has to adopt it before labs feel the pull, and that's slow.

**Retrieval (RAG).** Connecting the model to a search index or a document store helps when the retrieved passage genuinely contains the answer. It can make things worse when retrieval is weak and the model blends a half-relevant source into a confident answer. The paper is blunt that retrieval doesn't remove the underlying incentive: the scoring "still rewards guessing whenever search fails to yield a confident answer."

**Reasoning modes.** Letting a model think step by step helps on tasks like counting letters or doing arithmetic, where the earlier failure was mechanical. It's not a general fix for invented facts.

**Guardrails.** Filters and checkers catch known bad patterns. They don't catch a brand-new invention that looks plausible.

## Where hallucinations are most dangerous

Every item on this list traces back to the same two causes: the fact had thin support in the training data, or the model can't check its own work.

- **Exact quotes and citations.** Specific strings that were seen rarely and have 364 plausible-looking wrong versions for every right one.
- **Specific numbers, dates and prices.** The bluff shape rewards a precise figure over a range.
- **Small-town and non-Western proper nouns.** This is the India problem in one line. Models have far thinner coverage of Indian institutions, town names, court rulings and regional-language facts than of their US equivalents, so the invention rate is highest exactly where a local user most needs the answer to be right.
- **Anything after the model's knowledge cutoff.** No training signal exists yet.
- **Legal and medical specifics.** High stakes, and often low-support: the exact dosage, the exact section number, the exact precedent.

## A four-step habit for catching them

1. **Ask for sources and open them.** Not "does a source exist" but "does this source say what the model claims."
1. **Re-ask in a fresh chat.** If the answer changes between runs, the model is guessing. Consistency isn't proof of truth, but inconsistency is proof of doubt.
1. **Check every number against something that isn't an AI.** A primary document, an official page, a calculator.
1. **Watch for the danger combination.** Confident tone, a very specific claim, an obscure subject. Any two of those should slow you down. All three should stop you.

## FAQ

**Is hallucination a bug or a feature?** Neither. It's a side effect of scoring models on accuracy alone. Change the scoring and the behaviour changes.

**Do reasoning models hallucinate less?** On some tasks, clearly yes. On open-ended factual questions, less so, and never to zero.

**Does RAG stop it?** Only when retrieval actually surfaces the answer. When it doesn't, the model still guesses.

**Will it ever be fully solved?** A model that never hallucinates is possible in principle. The paper describes one: a fixed question-and-answer database plus a calculator, answering "I don't know" to everything else. A general-purpose assistant that never invents anything is not on the table. The realistic goal is lower, not zero.

**Can I trust AI-generated citations?** Treat every one as unverified until you've opened it yourself.

## Use it like an intern, not an oracle

A good intern is fast, widely read, and eager to be useful. They will also, if you let them, give you a confident answer to a question they can't actually answer, because looking capable is rewarded and saying "I'd have to check" feels like failing. The fix with an intern is not to stop using them. It's to know which tasks need a second look before the work goes out. The same applies here, and building that check into your own routine is the part that's on you.

## Sources

- [Why Language Models Hallucinate — Kalai, Nachum, Vempala, Zhang (arXiv, 4 September 2025)](https://arxiv.org/abs/2509.04664)
- [Full paper PDF (arXiv 2509.04664)](https://arxiv.org/pdf/2509.04664)
- [Evaluating large language models for accuracy incentivizes hallucinations — Nature, April 2026 (paywalled)](https://www.nature.com/articles/s41586-026-10549-w)
- [Why language models hallucinate — OpenAI research summary](https://openai.com/index/why-language-models-hallucinate/)
- [GPT-5 System Card — OpenAI, 13 August 2025 (hallucination section, pp. 11–13)](https://cdn.openai.com/gpt-5-system-card.pdf)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- **Argument in one sentence:** The model answers every question because the scoring never rewards a blank, so the honest gap is filled with a confident guess.
- **Geometry:** A regular grid of small circles, most of them fully inked and closed. A scoring column or answer-key rule runs down one side as a hairline. No faces, no robots, no speech bubbles.
- **Accent:** plum, for measurement. The piece is about how grading a system changes what it does.
- **The deliberate imperfection:** one circle in the grid left open, a clean gap in its ring, sitting exactly where the model should have said "I don't know" and instead closed the loop.
-->
