#!/usr/bin/env python3
"""UI Tripwire: deterministic first-pass scanner for UI/UX blockers and AI-sameness tells.

Offline. Standard library only. No LLM calls. Reads rules/ui-tripwire-rules.json.

    python3 -P scripts/ui_tripwire.py scan <repo> --fail-on P1 --no-ignore
    python3 -P scripts/ui_tripwire.py scan <repo> --format sarif --output ui-tripwire.sarif
    python3 -P scripts/ui_tripwire.py scan <repo> --write-baseline .ui-tripwire-baseline.json
    python3 -P scripts/ui_tripwire.py scan <repo> --baseline .ui-tripwire-baseline.json
    python3 -P scripts/ui_tripwire.py rules --detect judgment

Exit codes: 0 clean at the threshold, 1 findings at or above --fail-on, 2 guard error (fails closed).

Coverage gaps (skipped files, hit caps, undecodable bytes, symlinks, non-regular files and files with very many tag
openings) are printed as warnings on stderr and listed under `warnings` / `gaps` in JSON output. Terminal text output escapes
C0, DEL, C1 and bidi control characters from scanned paths and content. Output and baseline writes refuse symlinks. A scan
stops with exit 2 after 120 seconds by default (`--max-seconds`). Output carries scanner/rules versions, a rules sha256 and
the target git commit. Finding fingerprints include an occurrence index per file.

This scanner only sees code. Hierarchy, spacing, contrast, sameness and flow problems need a rendered
page: run the roadmap phases that use a browser. A clean scan is NOT a clean UI.
"""
from __future__ import annotations

import argparse
import errno
import fnmatch
import hashlib
import json
import os
import re
import stat
import subprocess
import sys
import time
from pathlib import Path

SKIP_DIRS = {
    "node_modules", ".git", "dist", ".next", ".nuxt", ".svelte-kit", ".turbo", ".cache",
    ".output", "storybook-static", ".venv", "venv", "__pycache__",
    "playwright-report", "test-results",
}
# These names are also ordinary source folders (a /coverage route, a components/build folder).
# They are output only when they sit at the scan root or beside a package manifest.
AMBIGUOUS_DIRS = {"build", "coverage", "vendor", "out"}
MANIFESTS = ("package.json", "composer.json", "pyproject.toml", "go.mod", "Gemfile")
SKIP_SUFFIXES = (".min.js", ".min.css", ".map", ".lock")
WEB_EXT = {".html", ".htm", ".tsx", ".jsx", ".vue", ".svelte", ".astro", ".mdx", ".ts", ".js", ".mjs", ".php", ".erb"}
STYLE_EXT = {".css", ".scss", ".sass", ".less"}
KIND_EXT = {"web": WEB_EXT, "style": STYLE_EXT, "all": WEB_EXT | STYLE_EXT}
SEV_RANK = {"P0": 0, "P1": 1, "P2": 2, "P3": 3}
SEV_WEIGHT = {"P0": 10, "P1": 5, "P2": 2, "P3": 1}
MAX_BYTES = 1_500_000
MAX_TAG_OPENINGS = 10_000
MAX_PER_RULE_PER_FILE = 25
DEFAULT_MAX_SECONDS = 120.0
IGNORE_FILE = ".uitripwireignore"
SCANNER_VERSION = "1.4.0"
MAX_TAG_CHARS = 4_000
BARE_OUTLINE = re.compile(r"\s*outline(?:-style|-width)?\s*:[^\"'<>{}]*$")
TAG_OPEN = re.compile(r"(?<![A-Za-z0-9_)\]])<[A-Za-z]")


class GuardError(Exception):
    """Raised for configuration problems. The guard fails closed (exit 2)."""


def default_rules_path() -> Path:
    return Path(__file__).resolve().parent.parent / "rules" / "ui-tripwire-rules.json"


def load_rules(path: Path) -> list[dict]:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise GuardError(f"cannot read rules file {path}: {exc}") from exc
    rules = data.get("rules")
    if not isinstance(rules, list) or not rules:
        raise GuardError("rules file has no rules")
    for rule in rules:
        for key in ("id", "severity", "detect"):
            if key not in rule:
                raise GuardError(f"rule missing '{key}': {rule}")
        if rule["severity"] not in SEV_RANK:
            raise GuardError(f"{rule['id']}: bad severity {rule['severity']}")
        if rule["detect"] == "static":
            flags = re.I if "i" in rule.get("flags", "") else 0
            try:
                rule["_re"] = re.compile(rule["pattern"], flags)
                rule["_unless"] = re.compile(rule["unless"], flags) if rule.get("unless") else None
            except (re.error, KeyError) as exc:
                raise GuardError(f"{rule['id']}: bad pattern: {exc}") from exc
    return rules


def rules_metadata(path: Path) -> tuple[str, str]:
    """Return the rules file version and the sha256 of its raw bytes."""
    data = path.read_bytes()
    meta = json.loads(data.decode("utf-8"))
    return str(meta.get("version", "unknown")), hashlib.sha256(data).hexdigest()


def target_commit(root: Path) -> str | None:
    """Return the git HEAD commit for the scanned tree, or None when it is not a git repo."""
    base = root if root.is_dir() else root.parent
    try:
        result = subprocess.run(
            ["git", "-C", str(base), "rev-parse", "HEAD"],
            capture_output=True, text=True, check=False, timeout=10,
        )
    except (OSError, subprocess.SubprocessError):
        return None
    commit = result.stdout.strip()
    return commit if result.returncode == 0 and commit else None


def write_output(raw: str, body: str) -> None:
    """Write a report or baseline and refuse symlinks in the path.

    The scanned tree is untrusted, so a symlink planted there must not redirect
    a write outside the chosen output location. `O_NOFOLLOW` also closes the
    race on the final path component.
    """
    path = Path(raw)
    if path.is_symlink():
        raise GuardError(f"refusing to write through symlink: {raw}")
    anchor = Path(path.anchor) if path.is_absolute() else None
    parent = anchor if anchor is not None else Path.cwd()
    parts = path.parent.parts[1:] if anchor is not None else path.parent.parts
    for part in parts:
        parent = parent / part
        if parent.is_symlink():
            # Root-level links such as macOS /tmp and /var are system paths.
            if anchor is None or parent.parent != anchor:
                raise GuardError(f"refusing to write through symlink directory: {raw}")
    flags = os.O_WRONLY | os.O_CREAT | os.O_TRUNC
    if hasattr(os, "O_NOFOLLOW"):
        flags |= os.O_NOFOLLOW
    try:
        fd = os.open(path, flags, 0o644)
    except OSError as exc:
        if exc.errno == errno.ELOOP:
            raise GuardError(f"refusing to write through symlink: {raw}") from exc
        raise GuardError(f"cannot write {raw}: {exc}") from exc
    with os.fdopen(fd, "w", encoding="utf-8") as handle:
        handle.write(body)


def check_deadline(deadline: float | None) -> None:
    if deadline is not None and time.monotonic() > deadline:
        raise GuardError("scan time limit exceeded; input may be crafted (use --max-seconds to raise it or 0 to disable)")


def load_ignores(root: Path) -> list[str]:
    path = root / IGNORE_FILE
    if not path.is_file():
        return []
    try:
        lines = path.read_text(encoding="utf-8").splitlines()
    except (OSError, UnicodeDecodeError) as exc:
        raise GuardError(f"cannot read ignore file {path.name}: {exc}") from exc
    return [ln.strip() for ln in lines if ln.strip() and not ln.startswith("#")]


def walk(root: Path, ignores: list[str], warnings: list[str], gaps: list[str], deadline: float | None = None):
    if root.is_file():
        yield root
        return
    unlisted = 0

    def on_walk_error(exc: OSError) -> None:
        name = getattr(exc, "filename", None)
        if name:
            try:
                rel = Path(name).resolve().relative_to(root.resolve()).as_posix()
            except (ValueError, OSError):
                rel = str(name)
        else:
            rel = "unknown path"
        gaps.append(f"skipped unreadable directory: {rel}")

    for dirpath, dirnames, filenames in os.walk(root, followlinks=False, onerror=on_walk_error):
        check_deadline(deadline)
        kept: list[str] = []
        for name in dirnames:
            if name in SKIP_DIRS:
                continue
            candidate = Path(dirpath) / name
            if candidate.is_symlink():
                gaps.append(f"skipped symlink directory: {candidate.relative_to(root).as_posix()}")
                continue
            if name in AMBIGUOUS_DIRS:
                parent = Path(dirpath)
                if parent == root or any((parent / m).is_file() for m in MANIFESTS):
                    # reported, but not a gap: this is the expected place for generated output
                    warnings.append(f"skipped output directory: {candidate.relative_to(root).as_posix()}")
                    continue
            kept.append(name)
        dirnames[:] = kept
        for name in filenames:
            p = Path(dirpath) / name
            rel = p.relative_to(root).as_posix()
            if name.endswith(SKIP_SUFFIXES):
                continue
            if p.is_symlink():
                gaps.append(f"skipped symlink: {rel}")
                continue
            if not p.is_file():
                gaps.append(f"skipped non-regular file: {rel}")
                continue
            if any(fnmatch.fnmatch(rel, g) for g in ignores):
                continue
            if p.suffix.lower() in KIND_EXT["all"]:
                yield p
            else:
                unlisted += 1
    if unlisted:
        warnings.append(f"skipped {unlisted} files with extensions outside the scanner scope")


def line_of(text: str, index: int) -> int:
    return text.count("\n", 0, index) + 1


def snippet(text: str, index: int) -> str:
    start = text.rfind("\n", 0, index) + 1
    end = text.find("\n", index)
    end = len(text) if end == -1 else end
    return text[start:end].strip()[:160]


def exemption_unit(text: str, start: int, max_lines: int = 20) -> str:
    """Return the text unit that a per-match `unless` check must look at.

    The unit starts at the line that holds the match. If that line opens a CSS
    block that closes on a later line, the unit grows to the closing brace (at
    most max_lines lines), so `font-display` inside an `@font-face` block counts
    for that block only. A bare CSS `outline:` declaration also walks back to
    the line that opened its block, so the selector (`:focus-visible`) and the
    replacement declared beside it are both visible to the exemption.
    """
    start = text.rfind("\n", 0, start) + 1
    end = text.find("\n", start)
    if end == -1:
        end = len(text)
    if BARE_OUTLINE.match(text[start:end]):
        pos = start
        for _ in range(max_lines):
            if pos == 0:
                break
            previous = text.rfind("\n", 0, pos - 1) + 1
            line = text[previous:pos]
            if "}" in line:
                break
            pos = previous
            if "{" in line:
                start = pos
                end = text.find("\n", start)
                break
    for _ in range(max_lines):
        if text[start:end].count("{") <= text[start:end].count("}"):
            return text[start:end]
        nxt = text.find("\n", end + 1)
        if nxt == -1:
            return text[start:]
        end = nxt
    return text[start:end]


def mask_tags(text: str) -> str:
    """Hide '>' characters that do not close a tag, keeping every offset unchanged.

    Tag rules use '[^>]' to mean "still inside this tag". A '>' inside a quoted
    attribute, an arrow function or a comparison would end the tag too early.
    Only the matching subject is masked; evidence is always read from the original.
    A total step budget keeps this linear on hostile input.
    Mirrored by maskTags() in src/lib/engine.ts.
    """
    out = list(text)
    budget = 4 * len(text) + MAX_TAG_CHARS
    for opening in TAG_OPEN.finditer(text):
        if budget <= 0:
            break
        quote = ""
        depth = 0
        hidden: list[int] = []
        start = opening.end()
        i = start
        for i in range(start, min(len(text), start + MAX_TAG_CHARS)):
            ch = text[i]
            if quote:
                if ch == quote:
                    quote = ""
                elif ch == ">":
                    hidden.append(i)
            elif ch in "\"'" or (ch == "`" and depth > 0):
                quote = ch
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
            elif ch == ">":
                if depth <= 0:
                    for index in hidden:
                        out[index] = "\x01"
                    break
                before = text[i - 1]
                after = text[i + 1 : i + 2]
                if before == "=" or (before == " " and after in (" ", "=")):
                    hidden.append(i)
            elif ch == "<" and depth <= 0:
                break
        budget -= i - start + 1
    return "".join(out)


def fingerprint(rule_id: str, rel: str, snip: str, occurrence: int = 1) -> str:
    """Hash rule, path, snippet and the occurrence index within that file.

    The occurrence index keeps two identical lines in the same file distinct,
    so a baseline that accepts the first hit does not hide a later new one.
    """
    return hashlib.sha1(f"{rule_id}|{rel}|{snip}|{occurrence}".encode("utf-8")).hexdigest()[:16]


def scan(root: Path, rules: list[dict], only: set[str], skip: set[str], use_ignore: bool = True,
         gaps: list[str] | None = None, deadline: float | None = None) -> tuple[list[dict], int, list[str]]:
    static = [r for r in rules if r["detect"] == "static" and (not only or r["id"] in only) and r["id"] not in skip]
    findings: list[dict] = []
    warnings: list[str] = []
    project_state: dict[str, dict] = {}
    # content that should have been read and was not
    gaps = [] if gaps is None else gaps
    files = 0
    base = root if root.is_dir() else root.parent
    ignores = load_ignores(base) if use_ignore else []
    check_deadline(deadline)
    for path in walk(root, ignores, warnings, gaps, deadline):
        check_deadline(deadline)
        rel = path.relative_to(base).as_posix()
        try:
            info = path.stat()
            if not stat.S_ISREG(info.st_mode):
                gaps.append(f"skipped non-regular file: {rel}")
                continue
            size = info.st_size
            if size > MAX_BYTES:
                gaps.append(f"skipped (too large: {size} bytes > {MAX_BYTES}): {rel}")
                continue
            data = path.read_bytes()
        except OSError as exc:
            gaps.append(f"skipped (unreadable): {rel}: {exc}")
            continue
        try:
            text = data.decode("utf-8")
        except UnicodeDecodeError:
            text = data.decode("utf-8", errors="replace")
            warnings.append(f"undecodable UTF-8 bytes replaced with U+FFFD: {rel}")
        ext = path.suffix.lower()
        # Dense runs of tag openings make the bounded tag patterns expensive per
        # start. Skip the file as an explicit gap instead of spending minutes on it.
        if sum(1 for _ in TAG_OPEN.finditer(text)) > MAX_TAG_OPENINGS:
            gaps.append(f"skipped (too many tag openings, over {MAX_TAG_OPENINGS}): {rel}")
            continue
        files += 1
        masked: str | None = None
        for rule in static:
            check_deadline(deadline)
            if ext not in KIND_EXT.get(rule.get("kinds", "web"), WEB_EXT):
                continue
            scope = rule.get("scope", "file")
            unless = rule["_unless"]
            subject = text
            if rule["pattern"].startswith("<"):
                if masked is None:
                    masked = mask_tags(text)
                subject = masked
            if scope == "project":
                st = project_state.setdefault(rule["id"], {"first": None, "seen_unless": False})
                if unless and unless.search(subject):
                    st["seen_unless"] = True
                if st["first"] is None:
                    m = rule["_re"].search(subject)
                    if m:
                        st["first"] = (rel, line_of(text, m.start()), snippet(text, m.start()))
                continue
            if unless and rule.get("unless_scope") != "file":
                matches = [m for m in rule["_re"].finditer(subject)
                           if not unless.search(exemption_unit(text, m.start()))]
            elif unless:
                matches = [] if unless.search(subject) else list(rule["_re"].finditer(subject))
            else:
                matches = list(rule["_re"].finditer(subject))
            if len(matches) > MAX_PER_RULE_PER_FILE:
                warnings.append(f"{rule['id']}: {rel}: {len(matches)} hits, capped at {MAX_PER_RULE_PER_FILE}")
                matches = matches[:MAX_PER_RULE_PER_FILE]
            seen_lines: set[int] = set()
            occurrences: dict[str, int] = {}
            for m in matches:
                ln = line_of(text, m.start())
                if ln in seen_lines:
                    continue
                seen_lines.add(ln)
                snip = snippet(text, m.start())
                occurrences[snip] = occurrences.get(snip, 0) + 1
                findings.append({
                    "rule": rule["id"], "name": rule["name"], "severity": rule["severity"],
                    "category": rule.get("category", ""), "basis": rule.get("basis", ""),
                    "detect": rule["detect"], "path": rel, "line": line_of(text, m.start()),
                    "evidence": snip, "fix": rule.get("fix", ""),
                    "fingerprint": fingerprint(rule["id"], rel, snip, occurrences[snip]),
                })
    check_deadline(deadline)
    for rule in static:
        if rule.get("scope") != "project":
            continue
        st = project_state.get(rule["id"])
        if st and st["first"] and not st["seen_unless"]:
            rel, line, snip = st["first"]
            findings.append({
                "rule": rule["id"], "name": rule["name"], "severity": rule["severity"],
                "category": rule.get("category", ""), "basis": rule.get("basis", ""),
                "detect": rule["detect"], "path": rel, "line": line,
                "evidence": snip, "fix": rule.get("fix", ""), "fingerprint": fingerprint(rule["id"], rel, snip),
            })
    warnings.extend(gaps)
    findings.sort(key=lambda f: (SEV_RANK[f["severity"]], f["rule"], f["path"], f["line"]))
    return findings, files, warnings


def score_and_verdict(findings: list[dict]) -> tuple[int, str]:
    counts = {k: 0 for k in SEV_RANK}
    for f in findings:
        counts[f["severity"]] += 1
    score = max(0, 100 - sum(SEV_WEIGHT[k] * v for k, v in counts.items()))
    if counts["P0"]:
        return score, "BLOCKED"
    if counts["P1"]:
        return score, "FIX FIRST"
    if counts["P2"]:
        return score, "REVIEW"
    return score, "CLEAN (static scan only)"


def safe_for_terminal(text: str) -> str:
    """Escape control and bidi characters so scanned paths and content cannot drive the terminal."""
    out: list[str] = []
    for ch in text:
        code = ord(ch)
        if (
            (code < 32 and ch != "\t")
            or 127 <= code <= 0x9F
            or 0x202A <= code <= 0x202E
            or 0x2066 <= code <= 0x2069
            or code in (0x061C, 0x200E, 0x200F, 0x2028, 0x2029)
        ):
            out.append(f"\\x{code:02x}" if code <= 0xFF else f"\\u{code:04x}")
        else:
            out.append(ch)
    return "".join(out)


def render_text(findings: list[dict], files: int, header: str = "", gaps: int = 0) -> str:
    out = []
    if header:
        out.append(header)
    for f in findings:
        out.append(f"{safe_for_terminal(f['path'])}:{f['line']} [{f['severity']}] {f['rule']} {safe_for_terminal(f['name'])}")
        out.append(f"    evidence: {safe_for_terminal(f['evidence'])}")
        out.append(f"    fix: {safe_for_terminal(f['fix'])}")
    counts = {k: sum(1 for f in findings if f["severity"] == k) for k in SEV_RANK}
    score, verdict = score_and_verdict(findings)
    if gaps:
        note = f"INCOMPLETE ({gaps} item(s) not scanned; see warnings)"
        verdict = note if verdict.startswith("CLEAN") else f"{verdict} | {note}"
    out.append("")
    out.append(f"Scanned {files} files. P0 {counts['P0']} | P1 {counts['P1']} | P2 {counts['P2']} | P3 {counts['P3']}")
    out.append(f"Static triage score (candidates only): {score}/100 | verdict: {verdict}")
    out.append("Static scan is a first pass only. Run the rendered and judgment phases of the roadmap.")
    return "\n".join(out)


def render_sarif(findings: list[dict], rules: list[dict]) -> str:
    level = {"P0": "error", "P1": "error", "P2": "warning", "P3": "note"}
    used = {f["rule"] for f in findings}
    sarif = {
        "version": "2.1.0",
        "$schema": "https://json.schemastore.org/sarif-2.1.0.json",
        "runs": [{
            "tool": {"driver": {"name": "ui-tripwire", "rules": [
                {"id": r["id"], "name": r["name"], "shortDescription": {"text": r["name"]},
                 "fullDescription": {"text": r.get("why", "")}, "help": {"text": r.get("fix", "")},
                 "properties": {"basis": r.get("basis", ""), "detect": r["detect"]}}
                for r in rules if r["id"] in used]}},
            "results": [{
                "ruleId": f["rule"], "level": level[f["severity"]],
                "message": {"text": f"{f['name']}. Fix: {f['fix']}"},
                "partialFingerprints": {"uiTripwire/v1": f["fingerprint"]},
                "locations": [{"physicalLocation": {"artifactLocation": {"uri": f["path"]},
                                                      "region": {"startLine": f["line"]}}}],
            } for f in findings],
        }],
    }
    return json.dumps(sarif, indent=2)


def cmd_scan(args: argparse.Namespace) -> int:
    root = Path(args.path).resolve()
    if not root.exists():
        raise GuardError(f"path does not exist: {root}")
    if not root.is_dir() and not root.is_file():
        raise GuardError(f"path is not a directory or regular file: {root}")
    rules = load_rules(Path(args.rules) if args.rules else default_rules_path())
    only = {s.strip() for s in args.only.split(",")} if args.only else set()
    skip = {s.strip() for s in args.skip.split(",")} if args.skip else set()
    known = {r["id"] for r in rules}
    for flag, selected in (("--only", only), ("--skip", skip)):
        unknown = sorted(selected - known)
        if unknown:
            raise GuardError(f"unknown rule id in {flag}: {', '.join(unknown)}")
    rules_path = Path(args.rules) if args.rules else default_rules_path()
    rules_version, rules_sha256 = rules_metadata(rules_path)
    commit = target_commit(root)
    gaps: list[str] = []
    deadline = time.monotonic() + args.max_seconds if args.max_seconds > 0 else None
    findings, files, warnings = scan(root, rules, only, skip, use_ignore=not args.no_ignore, gaps=gaps,
                                    deadline=deadline)
    for warning in warnings:
        print(f"ui-tripwire warning: {safe_for_terminal(warning)}", file=sys.stderr)
    if args.require_files and files == 0:
        raise GuardError("no scannable files (--require-files): check the path and ignore rules")

    if args.fail_on_gaps and gaps:
        raise GuardError(f"{len(gaps)} item(s) were not scanned (--fail-on-gaps)")

    if args.write_baseline:
        write_output(args.write_baseline, json.dumps(
            {"version": 1, "fingerprints": sorted({f["fingerprint"] for f in findings})}, indent=2))
        print(f"baseline written: {args.write_baseline} ({len(findings)} findings accepted)", file=sys.stderr)
        return 0
    if args.baseline:
        try:
            accepted = set(json.loads(Path(args.baseline).read_text(encoding="utf-8"))["fingerprints"])
        except (OSError, ValueError, KeyError, TypeError) as exc:
            raise GuardError(f"cannot read baseline: {exc}") from exc
        findings = [f for f in findings if f["fingerprint"] not in accepted]

    meta = {
        "scanner": {"name": "ui-tripwire", "version": SCANNER_VERSION},
        "rules_version": rules_version,
        "rules_sha256": rules_sha256,
        "target_commit": commit,
    }
    if args.format == "json":
        score, verdict = score_and_verdict(findings)
        if gaps:
            verdict = "INCOMPLETE" if verdict.startswith("CLEAN") else f"{verdict} | INCOMPLETE"
        body = json.dumps({**meta, "files": files, "score": score, "verdict": verdict, "findings": findings,
                           "warnings": warnings, "gaps": gaps}, indent=2)
    elif args.format == "sarif":
        body = render_sarif(findings, rules)
    else:
        header = f"ui-tripwire {SCANNER_VERSION} | rules v{rules_version} sha256:{rules_sha256[:12]} | target {commit or 'unknown'}"
        body = render_text(findings, files, header, len(gaps))
    if args.output:
        write_output(args.output, body)
    else:
        print(body)
    threshold = SEV_RANK[args.fail_on]
    return 1 if any(SEV_RANK[f["severity"]] <= threshold for f in findings) else 0


def cmd_rules(args: argparse.Namespace) -> int:
    rules = load_rules(Path(args.rules) if args.rules else default_rules_path())
    for r in rules:
        if args.detect and r["detect"] != args.detect:
            continue
        print(f"{r['id']:<10} {r['severity']} {r['detect']:<9} {r.get('category', ''):<12} {r['name']}")
        if args.verbose:
            print(f"           why: {r.get('why', '')}")
            print(f"           fix: {r.get('fix', '')}")
            if r.get("how"):
                print(f"           how: {r['how']}")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="ui_tripwire", description=__doc__.split("\n")[0])
    sub = parser.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("scan", help="scan a repo or file")
    s.add_argument("path")
    s.add_argument("--fail-on", choices=list(SEV_RANK), default="P1")
    s.add_argument("--format", choices=["text", "json", "sarif"], default="text")
    s.add_argument("--only", help="comma-separated rule ids")
    s.add_argument("--skip", help="comma-separated rule ids")
    s.add_argument("--no-ignore", action="store_true", help="ignore no .uitripwireignore entries (recommended for CI on untrusted PRs)")
    s.add_argument("--require-files", action="store_true", help="exit 2 when no scannable files are found (recommended for CI)")
    s.add_argument("--fail-on-gaps", action="store_true", help="exit 2 when content was skipped (too large, unreadable, symlink, too many tags)")
    s.add_argument("--max-seconds", type=float, default=DEFAULT_MAX_SECONDS,
                   help=f"exit 2 when a scan exceeds this many seconds (default {DEFAULT_MAX_SECONDS:g}; 0 disables)")
    s.add_argument("--rules", help="path to rules json")
    s.add_argument("--output", help="write report to file")
    s.add_argument("--baseline", help="ignore findings recorded in this baseline")
    s.add_argument("--write-baseline", help="record current findings as accepted and exit 0")
    s.set_defaults(func=cmd_scan)
    r = sub.add_parser("rules", help="list rules")
    r.add_argument("--detect", choices=["static", "rendered", "judgment"])
    r.add_argument("--rules")
    r.add_argument("-v", "--verbose", action="store_true")
    r.set_defaults(func=cmd_rules)
    args = parser.parse_args(argv)
    try:
        return args.func(args)
    except GuardError as exc:
        print(f"ui-tripwire guard error: {safe_for_terminal(str(exc))}", file=sys.stderr)
        return 2
    except Exception as exc:  # exit 1 means "findings"; a crash must never look like one
        print(f"ui-tripwire guard error: {type(exc).__name__}: {safe_for_terminal(str(exc))}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
