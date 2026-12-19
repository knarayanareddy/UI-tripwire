from __future__ import annotations

import json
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


if __name__ == "__main__":
    unittest.main()
