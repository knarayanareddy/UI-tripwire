# Validation Lab test-mode security boundary

The V0–V10 UI added to the handbook is a **single-browser prototype**, not the Drive ZIP's database application and not a secure multi-reviewer study service.

## What this test mode does

- Serves static frontend assets; there are no write API routes or server-side study database in this prototype.
- Saves only progress and evidence metadata in the current browser's `localStorage` under the pathway-versioned key `ui-tripwire-validation-lab:v2:V0-V10@1`. The old `ui-tripwire-validation-lab-v1` key is read only to show a legacy notice and is never overwritten or migrated. Export and import use local JSON files with pathway, pathway-version, app and schema metadata.
- Reads a selected evidence file in the browser only to calculate SHA-256; it does not upload the file. The exported ledger contains a filename, digest, reviewer-entered string, declarations and references, not the file bytes.
- Requires two distinct reviewer passes, each with a digest, target commit, tool version and environment, before the UI derives `done`; a later `fail`, `inconclusive`, `not_tested` or stale record reverts `done`. Blocked/N/A/out-of-scope dispositions require a reason (10+ characters), approver, date (YYYY-MM-DD) and revisit trigger.

## What this does not secure or prove

- Browser storage is user-editable and is not authenticated, access-controlled, tamper-proof, backed up, or shared with another reviewer. A digest alone does not prove identity, time, authorship, or evidence truth.
- Reviewer name/ID and “independent” are self-declared. The prototype does not verify identity or enforce role separation.
- Local browser timestamps are not trusted timestamps. Export files are not signed or notarized.
- Do not store participant data, sensitive personal data, confidential builds, access tokens, or any production study material in this test mode.
- The prototype is not suitable for a public multi-user deployment or a confirmatory study. The Drive source app's unauthenticated mutation APIs must not be exposed as-is.

## Before real research or shared deployment

Use an authenticated identity provider with server-enforced roles; separate protocol owner, reviewer, adjudicator and ground-truth custodian; require separate accounts for independent ratings; store append-only records and artifacts in access-controlled storage; validate content hashes server-side; anchor protocol/version/hash and timestamps externally; implement consent, retention, deletion and incident procedures; protect APIs against CSRF, abuse and unauthorized reads/writes; and have an independent security reviewer test the deployment. Never use a client-side role checkbox as authorization.
