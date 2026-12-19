from __future__ import annotations

import json
import os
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
        self.assertEqual(75, len(rules))
        ids = [rule["id"] for rule in rules]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual({"static", "rendered", "judgment"}, {rule["detect"] for rule in rules})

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


if __name__ == "__main__":
    unittest.main()
