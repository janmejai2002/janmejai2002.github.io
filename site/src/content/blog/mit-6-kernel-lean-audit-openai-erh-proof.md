---
title: 'Lean Checks Clear OpenAI''s 199K-Line Proof, Leaving One Gap'
description: 'MIT''s Andrew Sutherland audited OpenAI''s 199,784-line Lean 4 ERH proof across 6 kernels with zero errors, leaving only human statement-fidelity review open.'
pubDate: 2026-12-15
publishedAt: '2026-12-15T02:55:13.217Z'
track: technical
question: 'What did MIT''s 6-kernel Lean audit prove about OpenAI''s 199,784-line ERH proof, and what remains unverified?'
keywords:
  - OpenAI Extended Riemann Hypothesis Lean
  - formal verification AI proofs
  - Lean 4 kernel audit
  - Andrew Sutherland MIT ERH
  - AI specification gap
heroImage: '../../assets/art/mit-6-kernel-lean-audit-openai-erh-proof-light.webp'
heroImageDark: '../../assets/art/mit-6-kernel-lean-audit-openai-erh-proof-dark.webp'
heroAlt: 'Six concentric verification rings enclosing a dense vertical grid of proof lines, capped by a small mizu-accented specification rectangle separated by a thin unbridged gap at the top.'
readingTime: '6 min read'
notionId: '437ced67-050a-8141-9c70-cf2b3bb21dcf'
---
<div class="tldr">

## Executive TL;DR

- Hours after OpenAI posted its Extended Riemann Hypothesis (ERH) formalization on December 12, 2026, MIT mathematician [Andrew Sutherland](https://math.mit.edu/~drew/erh/) ran an offline 192-core AWS audit across 1,081 ERH modules (199,784 lines of Lean v4.34.1).
- The sandboxed build finished in 210 seconds with zero errors and zero panics, and `#print axioms` confirmed all 5 target theorems depend strictly on Lean's three standard axioms (`propext`, `Classical.choice`, `Quot.sound`).
- Sutherland replayed all 2,008 modules (including 927 `abc` modules) and exported proof terms across six independent kernel checks (`con-leche`, `con-ron`, `nanoda`, `lean4lean`, Lean default, and Lean paranoid), including running `nanoda` even though OpenAI's config set `"enable_nanoda": false`.
- The full `lake comparator` referee returned `"Your solution is okay!"` in 13 minutes 11 seconds across 762,016 challenge declarations and 820,536 solution declarations.
- Automated kernel replay leaves one critical gap: it proves OpenAI's code satisfies OpenAI's own 116-line and 111-line challenge files, not whether those definitions match the mathematical claims in the accompanying paper.

</div>

## Inside MIT's 199,784-line, 6-kernel Lean 4 audit

When an AI system generates nearly 200,000 lines of formal mathematics, human line-by-line review is impossible on release day. On December 12, 2026, MIT mathematician [Andrew Sutherland](https://math.mit.edu/~drew/erh/) (running checks with Claude Code) published a full verification log for `openai/math` family 384 at commit `0a7d702ba75d` (Lean `v4.34.1`, Mathlib `d13f23b7`), covering ERH for Dedekind zeta functions, RH, GRH for primitive Dirichlet characters, and Hecke and Artin L-functions.

The audit ran in roughly 23 minutes on a 192-core AWS `AMD EPYC 9R45` instance, with every step executing proof code confined to a networkless sandbox. As summarized by [MLQ.ai](https://mlq.ai/news/mit-audit-clears-openais-199784-line-lean-4-erh-and-l-function-math/), every automated gate passed:

| Verification stage | Scope and key metric | Result |
| --- | --- | --- |
| Sandboxed Lean `v4.34.1` build | 1,081 ERH modules (199,784 lines), 210 s, offline | Pass (0 errors, 0 panics) |
| Pristine Mathlib identity | 8 Mathlib package directories verified byte-identical | Pass |
| Axiom hygiene (`#print axioms`) | All 5 target theorems checked | Pass (`propext`, `Classical.choice`, `Quot.sound` only) |
| Per-module replay | `leanchecker` (192 s) and `lean4lean` (410 s) on 2,008 modules | Pass (2,008 / 2,008 accepted) |
| External export kernels | `con-leche` (35 s), `con-ron` (1m 45s), `nanoda` (26 s), default (4m 31s), paranoid (5m 22s) | Pass (exit 0) |
| Full `lake comparator` referee | 762,016 challenge declarations, 820,536 solution declarations (13m 11s) | Pass ("Your solution is okay!") |

Notice the scale of the verification surface: 1,081 ERH modules plus 927 `abc` modules (2,008 modules total) compiled and replayed cleanly without network access, custom axioms, or unproved placeholders. The companion `HeckeArtin` challenge passed the same battery: `con-leche --olean --compare` verified 762,057 challenge declarations against 820,519 solution declarations (2 theorems justified), `con-leche` passed in 34 seconds, `con-ron` in 1 minute 49 seconds, `nanoda` in 24 seconds, and `lake comparator` returned `"Your solution is okay!"` in 12 minutes 39 seconds. Where `lean4lean` bundled with Lean `v4.36.0` could not parse `v4.34` exports directly due to an `"unknown constant"` mismatch, the per-module `lean4lean` replay covered all 2,008 modules directly.

As [Marc Winer](https://maccus.fr/en/openai-riemann-lean-checks/) notes, Sutherland's MIT index now covers six verification pages across seven Lean proofs posted between November 20 and December 12, 2026 (including an earlier 112,827-line compact edition on November 25 and two 4-dimensional smooth Poincare conjecture disproofs on December 7), making this the most battle-tested public playbook for auditing AI-generated formal proofs.

## Why one Lean build isn't enough: pristine Mathlib and external kernels

Running `lake build` on a single machine proves far less than most developers assume. A malicious or buggy proof package can slip in modified Mathlib definitions, exploit a C++ bug in the default Lean binary, or rely on unverified shortcuts like `native_decide` or extra axioms.

Sutherland's six-stage pipeline closes those loopholes systematically:

1. **Verify pristine challenge dependencies first:** Using `con-leche --olean --compare`, the audit reads the challenge files strictly through an unmodified, byte-identical Mathlib directory so the solution cannot subtly redefine foundational objects.
1. **Isolate execution in a networkless sandbox:** Proof tactics and Lean metaprograms execute arbitrary code at compile time; stripping network access prevents external calls or exfiltration.
1. **Audit axiom footprints across every theorem:** `#print axioms` confirms all five theorems reduce cleanly to Lean's three standard axioms (`propext`, `Classical.choice`, `Quot.sound`), ruling out hidden assumptions.
1. **Export proof terms via `lean4export`:** Instead of trusting tactic evaluation, the audit serializes raw kernel proof terms so independent checkers can inspect the finished derivation from scratch.
1. **Replay across five distinct kernel implementations:** As [CodeSource](https://codesource.io/blog/openai-extended-riemann-hypothesis-lean-4-verification-audit) details, each checker closes a different class of verifier bug. `lean4lean` re-implements Lean's typechecker in Lean itself (catching C++ implementation bugs); `nanoda` replays exports in Rust (catching C++ memory-safety defects and shared Lean internals); `con-leche` is a formally verified consistent Lean kernel (catching soundness flaws in checking rules); and `con-ron` is an Aeneas-verified Rust port defending against Lean runtime bugs.
1. **Override vendor defaults when auditing:** OpenAI's repository configuration set `"enable_nanoda": false` for the ERH challenge. Sutherland forced `nanoda` anyway (passing in 26 seconds on ERH and 24 seconds on Hecke-Artin), treating disabled checks as a red flag worth verifying independently.

## The specification gap: passing kernels vs. proving the paper

Passing six independent Lean kernels settles internal logical consistency with extraordinary confidence. What it does **not** settle is whether OpenAI solved the mathematical problem stated in its manuscript.

Sutherland states the boundary explicitly on his [MIT verification page](https://math.mit.edu/~drew/erh/): "The statements checked are those in OpenAI's challenge files; whether they say what the papers claim is a separate question, not settled by these checks."

As [Marc Winer notes](https://maccus.fr/en/openai-riemann-lean-checks/), the formal statements being proved in OpenAI's repository live inside two compact challenge files of just 116 lines and 111 lines, sitting beneath 199,784 lines of proof. If a 116-line challenge file introduces a subtle edge-case condition, a non-standard normalization, or a slightly weaker quantifier than classical ERH, every Lean kernel on Earth will still print `"Your solution is okay!"`.

For mathematicians, that shifts the bottleneck from checking 200,000 lines of proof steps to scrutinizing 227 lines of formal definitions. Until domain specialists verify that those challenge files are mathematically equivalent to the standard definitions in the literature, the proof remains formally valid in Lean yet unrefereed as a solution to the conjecture.

## What AI coding and eval harnesses can copy from Sutherland's setup

You do not need to be proving Millennium-scale number theory to reuse this architecture. Software engineering teams running autonomous coding agents face the exact same failure mode: an agent writes 5,000 lines of code and also edits the unit tests to make them pass.

You can copy four habits directly from Sutherland's audit harness into production CI:

1. **Freeze the challenge spec in a read-only directory:** Hash and compare your test suite, schema contracts, and acceptance assertions against a pristine baseline before running any agent-generated code, just as `con-leche --olean --compare` checks against pristine Mathlib.
1. **Run untrusted AI code in a networkless sandbox:** Treat generated builds, macros, and test runners as untrusted execution; strip outbound network access and mount secrets read-only or absent.
1. **Never let the generator disable your strictest linter:** If an agent config sets an equivalent of `"enable_nanoda": false`, override it in CI rather than honoring repo-level opt-outs.
1. **Separate implementation verification from spec review:** Deterministic compilers and test runners eliminate syntax bugs and broken logic, which means human reviewers should spend 90% of their time auditing the small specification files (API contracts, invariants, and test assertions) rather than skimming 10,000 lines of generated implementation.

```python
import hashlib

def verify_frozen_spec(spec_bytes: bytes, expected_sha256: str):
    actual = hashlib.sha256(spec_bytes).hexdigest()
    if actual != expected_sha256:
        raise RuntimeError(f"Spec drift detected: {actual} != {expected_sha256}")
    return True
```

When deterministic verifiers handle implementation soundness, the human engineer's highest-impact job is protecting the specification boundary.

## Sources

- [The extended Riemann hypothesis | MIT Mathematics (Andrew Sutherland)](https://math.mit.edu/~drew/erh/): Primary December 12, 2026 verification logs for `openai/math` family 384 (1,081 ERH modules, 199,784 lines, 2,008 replayed modules, `#print axioms`, 6 kernel checks, and statement-fidelity caveat).
- [MIT audit clears OpenAI's 199,784-line Lean 4 ERH and L-function math | MLQ.ai](https://mlq.ai/news/mit-audit-clears-openais-199784-line-lean-4-erh-and-l-function-math/): Verification scorecard (210s build, 8 byte-identical Mathlib directories, 13m 11s `lake comparator`, 820,536 solution declarations).
- [OpenAI's Extended Riemann Hypothesis Lean 4 Proof | CodeSource](https://codesource.io/blog/openai-extended-riemann-hypothesis-lean-4-verification-audit): Defense-in-depth breakdown of `lean4lean`, `nanoda`, `con-leche`, and `con-ron` kernel architectures.
- [OpenAI ERH proof: every Lean check passes, fidelity open | Sam Code](https://www.samcodeman.com/writing/openai-erh-proof-lean-replay-statement-question): `lean4export` v4.34.0 replay details, 762,016 challenge declarations, and `"enable_nanoda": false` override.
- [OpenAI's Riemann proof passes independent checks in 23 minutes | Marc Winer](https://maccus.fr/en/openai-riemann-lean-checks/): 23-minute total audit runtime and 116-line / 111-line challenge file sizes.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Six independent kernel verifiers lock around a massive formal proof, leaving only the small specification boundary at the top open to human judgment.
- Geometry: Six concentric geometric verification rings in {{ink}} and {{border}} enclosing a dense vertical grid of proof lines, capped at the top by a small {{mizu}} specification rectangle.
- Accent: {{mizu}}
- Deliberate imperfection: A thin horizontal gap separates the {{mizu}} specification rectangle from the top of the verification rings, marking the unverified translation between human paper claims and formal challenge files.
-->
