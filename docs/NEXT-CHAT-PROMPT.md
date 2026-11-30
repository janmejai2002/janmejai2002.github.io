# Prompt for the next chat

Copy everything between the lines into the first message of a new session.

---

Resume the wAIbi-sabi project at `C:\Users\Janmejai\janmejai2002.github.io`.

**Read first, in this order:** `docs/HANDOFF-2026-11-30.md`, `docs/PLAN-NEXT.md`, `docs/SEO-AEO-GEO-PLAN.md`, then `AGENTS.md`. Everything the handoff says is done is done — do not re-investigate it.

**Verified state at handoff:** `main` at `fe6fa5c`, deploy green, `https://janmejai.in/` 200, doctor **12 ok / 0 warn / 0 fail**, `cd site && npm run build` → **43 tests pass** plus clean build/design/harness gates. `gcloud` is authenticated as `janmejai2002@gmail.com`. Repo secrets: `GSC_SA_JSON`, `BING_WEBMASTER_API_KEY`, `BING_WEBMASTER_API_KEY_2`, `GEMINI_API_KEY`, `NOTION_TOKEN`, `NOTIFY_TOPIC`.

**Work in this order:**

1. **Cloudflare.** A scheduled check (`aut_22cb459c…`) was due 2026-11-30 21:15 IST to finish the nameserver cutover. Check whether `janmejai.in` NS now resolve to `benedict.ns.cloudflare.com` / `summer.ns.cloudflare.com`. If the zone is active: set SSL/TLS to **Full (Strict)**, set AI Crawl Control to **Search = Allow, Agent = Allow, Training = Disallow**, confirm apex + `www` are proxied and `cordis` / `deckpilot` are DNS-only, then confirm the site still returns 200. If it does not return 200, set the apex A records to DNS-only and report that instead.
2. **CI gates → blocking.** `lychee` and `html-validate` run report-only in `.github/workflows/site-check.yml` with `TODO(plan-next)` comments. Run both over `site/dist`, fix the findings, then remove `continue-on-error`. `node scripts/check-schema.mjs` is already blocking and green (178 pages).
3. **GEO measurement** (this is the one that proves the SEO work). Create `docs/geo-benchmark-prompts.csv` (25–30 fixed prompts across the five tracks plus `/tracker/` and `/inference/`; columns `prompt_id,track,slug,target_url,prompt_text`), `docs/geo-citations.csv` (append-only log), and `site/scripts/geo-probe.mjs` + `.github/workflows/geo-probe.yml` calling Gemini with `google_search` grounding via `GEMINI_API_KEY`. Needs a `--dry-run` mode; never print the key.
4. Then `docs/PLAN-NEXT.md` item 6 (JSON-LD: `citation` from `## Sources`, `TechArticle` for technical posts, richer `sameAs`) and item 8 (internal-link hubs for `case-studies` and `talks`).

**How to work**

- Implement through the 3harness pool: `pool_accounts` → `pool_dispatch` with explicit `files` claims and a `verify_cmd` → `pool_review` on anything touching publishing or the gates → `pool_merge` → run `cd site && npm run build` locally and show the real output.
- One job per file set. Never let two jobs claim the same file.
- Never weaken a publish gate, never set `Draft Status = Approved`, never commit secrets (`bingkey.env` and `*.env` are gitignored).
- Unattended automation may only use credentials that cannot expire.

**Gotchas already paid for**

- A Gemini API key must be **restricted** to `generativelanguage.googleapis.com`; unrestricted returns `400 API_KEY_INVALID`.
- `gh secret set` on this machine has no `--body-file`; pipe the value: `Get-Content -Raw file | gh secret set NAME`.
- A local fix does not exist for CI until it is committed and pushed.
- Shutting down a GCP project does not free a quota slot for 30 days.

Finish by reporting what merged (with commit SHAs), the build output, the doctor result, and what is left.
