# Google Cloud project cleanup — 2026-11-30

Owner-requested cleanup of `janmejai2002@gmail.com`. Nothing here is billed: the only
billing account on the account (`015E27-E606FB-996EE1`) is **closed** and no project is
linked to it. Shutting a project down does **not** free a project-quota slot for 30 days
(the slot is released only when the project is permanently deleted), so this is housekeeping,
not relief — the blog pipeline reuses an existing project instead.

Recovery: every project below is in `DELETE_REQUESTED` for 30 days. Restore with
`gcloud projects undelete PROJECT_ID`, or Console → Manage resources → Resources pending deletion.
Note that Cloud Storage buckets can be purged sooner than 30 days, and a permanently deleted
project ID can never be reused.

## Deleted in this pass

| Project ID | What it was | Evidence gathered before deletion |
|---|---|---|
| `balmy-coral-388212` | "My First Project", 2023-05-29 | default APIs only |
| `diesel-freehold-402914` | "My First Project", 2023-10-23 | default APIs only |
| `possible-enigma-402914` | "My First Project", 2023-10-23 | default APIs only |
| `sturdy-practice-446707-q6` | "My First Project", 2025-01-03 | default APIs only |
| `gen-lang-client-0480317914` | AI Studio scratch ("adasd"), 2025-12-20 | 1 API key literally named `asd2w2`, no SAs, no buckets |
| `gen-lang-client-0335377739` | AI Studio scratch ("bas-quiz"), 2025-12-15 | 1 API key named `asd`, no SAs, no buckets |
| `pdf-bot-402914` | pdf-bot, 2023-10-23 | no keys, no SAs, no buckets, no App Engine |
| `gst-digitizer` | gst-digitizer, 2023-05-15 | 2 SAs, no keys, no buckets, no App Engine |
| `northern-audio-487008-i4` | "vidyos-backend", 2026-02-10 | 1 SA, no keys, no buckets, **no Cloud Run / App Engine / Functions** — `vidyos.space` is not served from here |
| `rowboat-487404` | rowboat, 2026-02-14 | 1 Gemini API key, no SAs, no buckets |
| `xlolx-7b349` | xlolx, 2026-02-16 | Firebase browser key, 1 SA, bucket `xlolx-7b349.firebasestorage.app` |
| `envisionx-web-app` | EnvisionX app, 2026-03-09 | Firebase browser key, 1 SA |
| `envisionx-xlri-app` | EnvisionX app, 2026-03-09 | Firebase browser key, 1 SA |
| `envisionx-xlri-fund` | EnvisionX app, 2026-03-09 | Firebase browser key, 1 SA |
| `envisionx-xlri-janmejai` | EnvisionX app, 2026-03-09 | Firebase browser key, 1 SA |
| `envisionx-xlri-student` | EnvisionX app, 2026-03-09 | Firebase browser key, 1 SA |
| `healthbandx` | HealthBandX, 2021-08-29 | iOS + Android + browser Firebase keys, 1 SA |
| `healthx-6cbd7` | healthx, 2021-08-31 | Android + browser Firebase keys, 1 SA |
| `iomtxband` | iomtxband, 2021-12-02 | Android + browser Firebase keys, 1 SA |

`iomt-healthband` was **not** deleted: its IAM policy makes **abhipriyab5@gmail.com the owner**
and `janmejai2002@gmail.com` only an editor, so the API returns `403 PERMISSION_DENIED` and the
console's "Shut down" button is disabled. It needs the owning account (or an ownership transfer)
to remove it. The same applies to the two projects this account cannot even read:
`notional-bedrock-4ndpd` and `esoteric-artwork-q53bd`.

## Deliberately kept

| Project | Why |
|---|---|
| `gen-lang-client-0393518573` → renamed **wAIbi-sabi pipeline** | The blog's Google project. Search Console API enabled, service account `waibi-publisher@…` (Restricted-style access on `sc-domain:janmejai.in`), key stored as the `GSC_SA_JSON` Actions secret. |
| `gen-lang-client-0203288627` | Holds a live "Generative Language API Key" of unknown use. Not deleted until we know nothing depends on it. |
| `gen-lang-client-0980797027` ("EnvisionX") | 41 services incl. Gemini + Firestore; may still back something. |
| `openclaw-janmejai-2k2` | 63 services, 6 service accounts, 6 buckets (incl. `xl-olx-media`), GeminiWorkerKey. |
| `live-projects-outreach` | Run + Scheduler + Secret Manager + Sheets + SQL + Gemini keys. |
| `mba-copilot-485805` | Run + SQL + Speech/TTS + Gemini keys + bucket. |
| `myprojkeys` | Kept pending review (not on the owner's list). |
| `notional-bedrock-4ndpd`, `esoteric-artwork-q53bd` | The signed-in account has no admin access; another identity owns them. |

## What this does not affect

- `https://janmejai.in` — served by GitHub Pages, unrelated to any Google Cloud project.
- `vidyos.space` — verified live in Bing Webmaster Tools; not hosted on the deleted project (no Cloud Run/App Engine/Functions there).
- Bing Webmaster (4 properties verified: `janmejai.in`, `janmejai2002.github.io`, `mindthepour.space`, `vidyos.space`).
