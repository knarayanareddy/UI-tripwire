from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCANNER = ROOT / "repo-kit" / "scripts" / "ui_tripwire.py"
RULES = ROOT / "repo-kit" / "rules" / "ui-tripwire-rules.json"


class ScannerCliTests(unittest.TestCase):
    def run_cli(self, *args: str) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, str(SCANNER), *args],
            cwd=ROOT,
            text=True,
            capture_output=True,
            check=False,
        )

    def fixture(self, directory: Path) -> Path:
        target = directory / "sample.html"
        target.write_text(
            '<!doctype html>\n<html><head><title>Demo</title></head>'
            '<body><img src="hero.png"></body></html>\n',
            encoding="utf-8",
        )
        return target

    def test_catalogue_has_expected_categories_and_unique_ids(self) -> None:
        rules = json.loads(RULES.read_text(encoding="utf-8"))["rules"]
        self.assertEqual(80, len(rules))
        ids = [rule["id"] for rule in rules]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual({"static", "rendered", "judgment"}, {rule["detect"] for rule in rules})

    def test_rules_have_schema_v3_contract_fields(self) -> None:
        data = json.loads(RULES.read_text(encoding="utf-8"))
        self.assertEqual(3, data["version"])
        self.assertEqual(["pass", "fail", "inconclusive", "not_tested"], data["outcomes"])
        bases = {"accessibility-standard", "published-guidance", "tool-heuristic", "author-judgment"}
        self.assertEqual(bases, set(data["basis_definitions"]))
        for key, definition in data["basis_definitions"].items():
            self.assertTrue(definition.get("label"), key)
            self.assertTrue(definition.get("claim"), key)
        for rule in data["rules"]:
            self.assertIn(rule.get("basis"), bases, rule["id"])
            self.assertTrue(rule.get("basis_note"), rule["id"])
            self.assertTrue(rule.get("applies_when"), rule["id"])
            self.assertEqual(2, rule.get("min_reviewers"), rule["id"])
            if rule["basis"] == "accessibility-standard":
                self.assertTrue(
                    any("WCAG" in ref for ref in rule.get("refs", [])),
                    f"{rule['id']} claims an accessibility standard but cites no WCAG reference",
                )
            if rule["detect"] == "judgment" and rule["id"].startswith("UT-SAM"):
                self.assertEqual("author-judgment", rule["basis"], rule["id"])
        self.assertEqual(bases, {rule["basis"] for rule in data["rules"]}, "every basis type should be in use")

    def test_taste_rules_are_not_p0_or_p1(self) -> None:
        rules = json.loads(RULES.read_text(encoding="utf-8"))["rules"]
        sameness = [rule for rule in rules if rule["category"] == "sameness"]
        self.assertTrue(sameness)
        self.assertEqual(
            [],
            [rule["id"] for rule in sameness if rule["severity"] in {"P0", "P1"}],
        )

    def test_json_finding_and_threshold_exit(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            target = self.fixture(Path(tmp))
            result = self.run_cli("scan", str(target), "--format", "json", "--fail-on", "P1")
        self.assertEqual(1, result.returncode, result.stderr)
        report = json.loads(result.stdout)
        self.assertEqual(1, report["files"])
        finding = next(item for item in report["findings"] if item["rule"] == "UT-A11-2")
        self.assertEqual("P1", finding["severity"])
        self.assertEqual(2, finding["line"])
        self.assertIn("<img", finding["evidence"])
        self.assertEqual("accessibility-standard", finding["basis"])
        self.assertEqual("static", finding["detect"])

    def test_threshold_can_be_relaxed_for_triage(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            target = self.fixture(Path(tmp))
            result = self.run_cli("scan", str(target), "--fail-on", "P0")
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertIn("P1 3", result.stdout)

    def test_ignore_and_baseline_are_honored(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            target = self.fixture(root)
            (root / ".uitripwireignore").write_text("sample.html\n", encoding="utf-8")
            ignored = self.run_cli("scan", str(root), "--format", "json", "--fail-on", "P1")
            self.assertEqual(0, ignored.returncode, ignored.stderr)
            self.assertEqual([], json.loads(ignored.stdout)["findings"])
            enforced = self.run_cli("scan", str(root), "--no-ignore", "--format", "json", "--fail-on", "P1")
            self.assertEqual(1, enforced.returncode, enforced.stderr)
            self.assertTrue(json.loads(enforced.stdout)["findings"])

            (root / ".uitripwireignore").unlink()
            baseline = root / "baseline.json"
            created = self.run_cli("scan", str(root), "--write-baseline", str(baseline))
            self.assertEqual(0, created.returncode, created.stderr)
            self.assertTrue(baseline.is_file())
            accepted = self.run_cli("scan", str(root), "--baseline", str(baseline), "--format", "json")
            self.assertEqual(0, accepted.returncode, accepted.stderr)
            self.assertEqual([], json.loads(accepted.stdout)["findings"])

    def test_missing_path_fails_closed(self) -> None:
        result = self.run_cli("scan", "/path/that/does/not/exist", "--format", "json")
        self.assertEqual(2, result.returncode)
        self.assertIn("guard error", result.stderr)

    def test_unknown_rule_filters_fail_closed(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            target = self.fixture(Path(tmp))
            for flag in ("--only", "--skip"):
                with self.subTest(flag=flag):
                    result = self.run_cli("scan", str(target), flag, "UT-NOPE")
                    self.assertEqual(2, result.returncode, result.stderr)
                    self.assertIn(f"unknown rule id in {flag}", result.stderr)
                    self.assertIn("UT-NOPE", result.stderr)

    def test_known_rule_filter_is_applied(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            target = self.fixture(Path(tmp))
            result = self.run_cli(
                "scan", str(target), "--only", "UT-A11-2", "--format", "json", "--fail-on", "P1"
            )
        self.assertEqual(1, result.returncode, result.stderr)
        report = json.loads(result.stdout)
        self.assertEqual({"UT-A11-2"}, {item["rule"] for item in report["findings"]})


    def test_file_level_unless_is_checked_per_match(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "focus.html"
            target.write_text(
                "<style>:focus { outline: 2px solid; }</style>\n"
                '<button class="outline-none">First</button>\n'
                '<button class="outline-none focus-visible:ring-2">Second</button>\n'
                '<button class="outline-none">Third</button>\n',
                encoding="utf-8",
            )
            result = self.run_cli(
                "scan", str(target), "--only", "UT-A11-1", "--format", "json", "--fail-on", "P1"
            )
        self.assertEqual(1, result.returncode, result.stderr)
        report = json.loads(result.stdout)
        self.assertEqual({2, 4}, {item["line"] for item in report["findings"]})

    def test_unless_inside_css_block_is_local_to_the_block(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "fonts.css"
            target.write_text(
                "@font-face {\n  font-family: A;\n  font-display: swap;\n}\n"
                "@font-face {\n  font-family: B;\n}\n",
                encoding="utf-8",
            )
            result = self.run_cli(
                "scan", str(target), "--only", "UT-TYP4", "--format", "json", "--fail-on", "P3"
            )
        self.assertEqual(1, result.returncode, result.stderr)
        report = json.loads(result.stdout)
        self.assertEqual([5], [item["line"] for item in report["findings"]])

    def test_unless_scope_file_checks_the_whole_file(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "page.html"
            target.write_text(
                '<!doctype html>\n<html lang="en">\n<head>\n'
                '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
                "</head><body></body></html>\n",
                encoding="utf-8",
            )
            result = self.run_cli(
                "scan", str(target), "--only", "UT-A11-7,UT-A11-8", "--format", "json", "--fail-on", "P1"
            )
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertEqual([], json.loads(result.stdout)["findings"])

    def test_coverage_gaps_are_reported(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.fixture(root)
            (root / "big.html").write_text("x" * 1_500_001 + '<img src="big.png">', encoding="utf-8")
            (root / "bad.html").write_bytes(b'\xff\xfe<img src="bad.png">')
            (root / "notes.txt").write_text("not scanned\n", encoding="utf-8")
            (root / "many.html").write_text(
                "".join(f'<img src="x{i}.png">\n' for i in range(30)), encoding="utf-8"
            )
            try:
                os.symlink(root / "sample.html", root / "link.html")
                have_link = True
            except OSError:
                have_link = False
            locked = root / "locked.html"
            locked.write_text('<img src="locked.png">', encoding="utf-8")
            check_locked = hasattr(os, "geteuid") and os.geteuid() != 0
            if check_locked:
                locked.chmod(0)
            try:
                result = self.run_cli("scan", str(root), "--format", "json", "--fail-on", "P1")
            finally:
                if check_locked:
                    locked.chmod(0o644)
        self.assertEqual(1, result.returncode, result.stderr)
        report = json.loads(result.stdout)
        warnings = report["warnings"]
        self.assertTrue(any("too large" in w and "big.html" in w for w in warnings), warnings)
        self.assertTrue(any("undecodable" in w and "bad.html" in w for w in warnings), warnings)
        self.assertTrue(any("outside the scanner scope" in w for w in warnings), warnings)
        self.assertTrue(any("many.html: 30 hits, capped at 25" in w for w in warnings), warnings)
        if have_link:
            self.assertTrue(any("symlink: link.html" in w for w in warnings), warnings)
        if check_locked:
            self.assertTrue(any("unreadable" in w and "locked.html" in w for w in warnings), warnings)
        for warning in warnings:
            self.assertIn(f"ui-tripwire warning: {warning}", result.stderr)
        capped = [f for f in report["findings"] if f["path"] == "many.html" and f["rule"] == "UT-A11-2"]
        self.assertEqual(25, len(capped))
        self.assertTrue(any(f["path"] == "bad.html" for f in report["findings"]))
        self.assertFalse(any(f["path"] == "big.html" for f in report["findings"]))


    def test_static_rule_patterns_compile_and_are_documented(self) -> None:
        catalogue = json.loads(RULES.read_text(encoding="utf-8"))
        docs = (ROOT / "repo-kit" / "docs" / "RULES.md").read_text(encoding="utf-8")
        static = [rule for rule in catalogue["rules"] if rule["detect"] == "static"]
        self.assertEqual(52, len(static))
        for rule in static:
            with self.subTest(rule=rule["id"]):
                flags = re.I if "i" in rule.get("flags", "") else 0
                re.compile(rule["pattern"], flags)
                if rule.get("unless"):
                    re.compile(rule["unless"], flags)
                self.assertIn(f"`{rule['id']}`", docs)

    def test_sarif_rules_include_basis_and_detect(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            target = self.fixture(Path(tmp))
            result = self.run_cli("scan", str(target), "--format", "sarif", "--fail-on", "P0")
        self.assertEqual(0, result.returncode, result.stderr)
        sarif = json.loads(result.stdout)
        rules = {item["id"]: item for item in sarif["runs"][0]["tool"]["driver"]["rules"]}
        self.assertIn("UT-A11-2", rules)
        self.assertEqual("accessibility-standard", rules["UT-A11-2"]["properties"]["basis"])
        self.assertEqual("static", rules["UT-A11-2"]["properties"]["detect"])

    def test_findings_schema_v3_contract(self) -> None:
        schema = json.loads((ROOT / "repo-kit" / "templates" / "findings.schema.json").read_text(encoding="utf-8"))
        self.assertIn("schema v3", schema["title"])
        props = schema["items"]["properties"]
        for key in ("selector", "evidenceQuote", "basis", "method", "ruleVersion"):
            self.assertIn(key, props)
        self.assertIn("probabilistic", props["method"]["enum"])
        coverage = (ROOT / "repo-kit" / "templates" / "COVERAGE.md").read_text(encoding="utf-8")
        self.assertIn("## Not evaluated", coverage)

    def test_scanner_output_has_version_and_rules_metadata(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            target = self.fixture(Path(tmp))
            result = self.run_cli("scan", str(target), "--format", "json", "--fail-on", "P0")
            text_result = self.run_cli("scan", str(target), "--fail-on", "P0")
        self.assertEqual(0, result.returncode, result.stderr)
        report = json.loads(result.stdout)
        self.assertEqual("ui-tripwire", report["scanner"]["name"])
        self.assertTrue(report["scanner"]["version"])
        self.assertEqual("3", report["rules_version"])
        self.assertEqual(hashlib.sha256(RULES.read_bytes()).hexdigest(), report["rules_sha256"])
        self.assertIn("target_commit", report)
        first_line = text_result.stdout.splitlines()[0]
        self.assertIn("ui-tripwire", first_line)
        self.assertIn("rules v3", first_line)
        self.assertIn("sha256:", first_line)
        with tempfile.TemporaryDirectory() as tmp:
            clean = Path(tmp) / "clean.html"
            clean.write_text(
                '<!doctype html>\n<html lang="en"><head><meta name="viewport" '
                'content="width=device-width, initial-scale=1"></head><body><p>Hello</p></body></html>\n',
                encoding="utf-8",
            )
            clean_result = self.run_cli("scan", str(clean), "--format", "json")
        self.assertEqual(0, clean_result.returncode, clean_result.stderr)
        self.assertEqual("CLEAN (static scan only)", json.loads(clean_result.stdout)["verdict"])

    def test_fingerprints_distinguish_identical_occurrences(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            target = root / "dupes.html"
            target.write_text('<img src="hero.png">\n<img src="hero.png">\n', encoding="utf-8")
            first = self.run_cli(
                "scan", str(target), "--only", "UT-A11-2", "--format", "json"
            )
            self.assertEqual(1, first.returncode, first.stderr)
            findings = json.loads(first.stdout)["findings"]
            self.assertEqual(2, len(findings))
            fingerprints = {item["fingerprint"] for item in findings}
            self.assertEqual(2, len(fingerprints))

            baseline = root / "baseline.json"
            baseline.write_text(json.dumps({"version": 1, "fingerprints": sorted(fingerprints)}), encoding="utf-8")
            target.write_text('<img src="hero.png">\n<img src="hero.png">\n<img src="hero.png">\n', encoding="utf-8")
            second = self.run_cli(
                "scan", str(target), "--only", "UT-A11-2", "--baseline", str(baseline), "--format", "json"
            )
            self.assertEqual(1, second.returncode, second.stderr)
            remaining = json.loads(second.stdout)["findings"]
            self.assertEqual(1, len(remaining))
            self.assertEqual(3, remaining[0]["line"])


if __name__ == "__main__":
    unittest.main()
