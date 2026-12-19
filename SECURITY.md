# Security policy

UI Tripwire is a local review handbook and static scanner. It reads untrusted source files but never executes the reviewed project's code. It is not a sandbox, a certification tool or a secure study system.

## Report a vulnerability

Do not open a public issue with exploit details. Use GitHub private vulnerability reporting on this repository:

https://github.com/knarayanareddy/UI-tripwire/security/advisories/new

Include the affected version or commit, the command or page, the input that triggers the problem and the impact you observed. The maintainer will reply through the advisory. No independent security review has been completed yet; see `docs/validation/SECURITY-REVIEW-BRIEF.md`.

## Scope

In scope:

- the Python scanner (`repo-kit/scripts/ui_tripwire.py`) and rules file (`repo-kit/rules/ui-tripwire-rules.json`);
- the workflow templates under `repo-kit/github/workflows/` and `repo-kit/templates/`;
- the handbook and Validation Lab in `src/`, including browser storage and JSON import.

Out of scope:

- the repository under review. Findings about a scanned project belong in that project;
- the Validation Lab's local storage as a trusted record. It is editable by the browser user, as stated in `docs/validation/TEST-MODE-SECURITY.md`;
- missing features that are already listed as limits in the README, `CLAIMS.md` or `THREATS.md`.

## Supported versions

The `main` branch and the latest version in `VERSION` receive fixes. No security fix is promised for older snapshots.
