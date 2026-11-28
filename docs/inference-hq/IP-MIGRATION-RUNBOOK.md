# INFERENCE — IP Migration Runbook (Design Only)

**Status:** Proposed plan; no repository or visibility changes authorised.  
**Target:** Separate paid source from the public free edition while keeping the public website stable.

## Objectives

- Protect paid manuscript and release assets from accidental public exposure.
- Preserve an explicitly approved free edition and its public URLs.
- Maintain reproducible builds, collaborator access and recoverability.
- Avoid assuming that making the current repository private retracts existing copies.

## Phase A — Inventory (read-only)

- [ ] Record current public repository URL, default branch, branch protection, collaborators and deployment settings.
- [ ] Inventory every tracked file and classify it: public-free, paid-only, shared asset, build tooling, secret/config, third-party.
- [ ] Inventory all branches, tags, releases, Git LFS objects, Pages settings, Actions workflows, artifacts and package outputs.
- [ ] Review commit history for paid content, credentials, personal data and third-party assets.
- [ ] Record public forks and known mirrors where visible; assume unobserved clones/downloads may exist.
- [ ] Identify every public URL, inbound link, sitemap entry and generated asset tied to the current repository.
- [ ] Back up repository refs and release assets to a controlled location; verify restore before migration.

**Deliverable:** signed content inventory and exposure report.

## Phase B — Rights and publication policy

- [ ] Complete signed co-author agreement.
- [ ] Obtain counsel's view on existing public licence language and any rights already granted.
- [ ] Mark each unit and asset as free, paid, shared or excluded.
- [ ] Approve the exact free-edition scope and its licence.
- [ ] Approve the commercial licence and copyright/attribution notices for paid editions.
- [ ] Obtain third-party permissions or remove/replace restricted material.

**Deliverable:** signed content classification and rights schedule.

## Phase C — Design target repositories

### Private source repository
- Canonical paid manuscript, source assets and release inputs.
- Restrict access to named collaborators; enforce MFA and least privilege.
- Protect default branch; require review for content releases and workflow changes.
- Keep secrets in GitHub Actions secrets or a dedicated secret manager, never tracked files.
- Enable backup and documented recovery.

### Public publishing repository / site
- Only allowlisted free units and assets.
- No paid PDFs, full manuscript, source maps, hidden routes, preview artifacts or paid build cache.
- Build public content from a tagged/approved free-content export.
- Keep public site deployment credentials scoped to deployment only.

## Phase D — Migration sequence (only after separate approval)

1. Freeze content edits for a short, announced window.
2. Create verified backup of all refs, tags, releases and LFS objects.
3. Create the private repository with reviewed access controls and branch protection.
4. Import the canonical source and verify history/asset integrity.
5. Build a deterministic allowlist export for the free edition.
6. Generate the public site from that free export; inspect the entire output directory and search for known paid-only text/assets.
7. Run route, canonical, sitemap, internal-link and reader regression checks.
8. Verify public URLs and free reader behaviour in staging.
9. Switch public publishing pipeline to the allowlisted export.
10. Only after all checks pass, execute the approved visibility/archival plan for the old repository.
11. Verify production deployment and monitor 404s, indexing and support reports.

## Mandatory leakage tests

- Search generated HTML, JSON, JS, CSS, XML, PDF, images, source maps and build artifacts for paid-only identifiers and distinctive manuscript phrases.
- Compare public build manifest against approved free-content allowlist.
- Assert every paid-only source file is absent from public repository checkout and deployment artifact.
- Assert private storage objects are not publicly listable or directly accessible.
- Inspect Pages deployment artifact and any workflow artifacts.
- Test direct requests to guessed paid asset paths and unauthorised reader routes.
- Add CI failure for unknown/unclassified content files.

## Rollback

- Keep old public site build and verified repository backup until new publishing path is validated.
- Maintain a reversible pipeline switch to the last known-good free build.
- Do not delete the original repository or history during the migration window.
- If leakage is detected: stop deployment, revoke exposed credentials if any, remove affected artifacts, rotate secrets, assess cached copies, document incident and obtain legal advice.

## Known limitation

Repository privacy is not a recall mechanism. Existing forks, clones, downloads, caches, mirrors and third-party backups may retain copies. The migration can reduce future exposure but cannot guarantee erasure of prior distribution.

## Approval checklist before execution

- [ ] Signed co-author agreement and rights schedule.
- [ ] Legal review of existing public licence and migration consequences.
- [ ] Approved free/paid content inventory.
- [ ] Verified backup and tested restore.
- [ ] Private repo access and branch protection approved.
- [ ] Allowlist export and leakage tests passing in staging.
- [ ] SEO and URL preservation plan approved.
- [ ] Named migration operator and rollback owner.
- [ ] Separate explicit go-ahead for each repository visibility or deployment action.
