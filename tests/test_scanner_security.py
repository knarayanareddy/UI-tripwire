from __future__ import annotations

import importlib.util
import json
import os
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).resolve().parents[1]
SCANNER = ROOT / "repo-kit" / "scripts" / "ui_tripwire.py"
RULES = ROOT / "repo-kit" / "rules" / "ui-tripwire-rules.json"


def load_scanner() -> ModuleType:
    spec = importlib.util.spec_from_file_location("ui_tripwire_security_under_test", SCANNER)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def hostile_texts() -> dict[str, str]:
    """Adversarial inputs aimed at the backtracking-prone parts of the patterns."""
    filler = "a" * 60000
    return {
        "plain": filler,
        "img_no_close": "<img " + filler,
        "img_many_alt": "<img " + ("alt " * 15000),
        "button_no_close": "<button " + filler,
        "gradient_prefix": "from-indigo-500 " + filler,
        "class_prefix": "bg-indigo-500 " + filler,
        "inline_style": "style={{ " + filler + ' "#abc',
        "paste_handler": "onPaste={ " + filler,
        "font_face": "@font-face " + filler,
        "icon_button": "<button><" + ("X " * 30000),
        "dot_before_alert": "a." * 30000 + "alert(",
        "html_lang": "<html " + ("lang " * 15000),
        "div_click": "<div " + ("a " * 30000) + "onClick=",
        "css_block": "@font-face {\n" + ("prop: value;\n" * 4000),
    }


class ScannerSecurityTests(unittest.TestCase):
    def run_cli(self, *args: str, timeout: float = 30) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, str(SCANNER), *args],
            cwd=ROOT,
            text=True,
            capture_output=True,
            check=False,
            timeout=timeout,
        )

    def test_symlinks_and_symlinked_directories_are_skipped(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            root = base / "repo"
            outside = base / "outside"
            root.mkdir()
            outside.mkdir()
            (root / "page.html").write_text('<img src="inside.png">\n', encoding="utf-8")
            (outside / "secret.html").write_text('<img src="outside.png">\n', encoding="utf-8")
            try:
                os.symlink(outside / "secret.html", root / "link.html")
                os.symlink(outside, root / "outdir")
                os.symlink(root, root / "loop")
            except (OSError, NotImplementedError):
                self.skipTest("symlinks are not available here")
            result = self.run_cli("scan", str(root), "--format", "json", "--fail-on", "P1")
        self.assertEqual(1, result.returncode, result.stderr)
        report = json.loads(result.stdout)
        self.assertEqual({"page.html"}, {item["path"] for item in report["findings"]})
        warnings = report["warnings"]
        self.assertTrue(any("skipped symlink: link.html" in w for w in warnings), warnings)
        self.assertTrue(any("skipped symlink directory: loop" in w for w in warnings), warnings)
        self.assertTrue(any("skipped symlink directory: outdir" in w for w in warnings), warnings)
        self.assertFalse(any("secret" in w for w in warnings), warnings)

    def test_fifo_is_skipped_without_blocking(self) -> None:
        if not hasattr(os, "mkfifo"):
            self.skipTest("named pipes are not available here")
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "page.html").write_text('<img src="inside.png">\n', encoding="utf-8")
            try:
                os.mkfifo(root / "pipe.html")
            except (OSError, NotImplementedError):
                self.skipTest("cannot create a named pipe here")
            started = time.monotonic()
            result = self.run_cli("scan", str(root), "--format", "json", "--fail-on", "P1", timeout=20)
            elapsed = time.monotonic() - started
        self.assertEqual(1, result.returncode, result.stderr)
        self.assertLess(elapsed, 15, "scan waited on a named pipe")
        report = json.loads(result.stdout)
        self.assertTrue(any("skipped non-regular file: pipe.html" in w for w in report["warnings"]), report["warnings"])
        self.assertEqual({"page.html"}, {item["path"] for item in report["findings"]})

    def test_non_regular_target_fails_closed(self) -> None:
        if not hasattr(os, "mkfifo"):
            self.skipTest("named pipes are not available here")
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "pipe.html"
            try:
                os.mkfifo(target)
            except (OSError, NotImplementedError):
                self.skipTest("cannot create a named pipe here")
            result = self.run_cli("scan", str(target), timeout=15)
        self.assertEqual(2, result.returncode)
        self.assertIn("guard error", result.stderr)

    def test_file_size_limit_boundary(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            limit = load_scanner().MAX_BYTES
            prefix = '<img src="x">'
            (root / "exact.html").write_text(prefix + "a" * (limit - len(prefix)), encoding="utf-8")
            (root / "over.html").write_text(prefix + "a" * (limit - len(prefix) + 1), encoding="utf-8")
            result = self.run_cli("scan", str(root), "--only", "UT-A11-2", "--format", "json", "--fail-on", "P3")
        self.assertEqual(1, result.returncode, result.stderr)
        report = json.loads(result.stdout)
        self.assertEqual({"exact.html"}, {item["path"] for item in report["findings"]})
        self.assertTrue(any("over.html" in w and "too large" in w for w in report["warnings"]), report["warnings"])
        self.assertFalse(any("exact.html" in w for w in report["warnings"]), report["warnings"])

    def test_unreadable_ignore_file_fails_closed(self) -> None:
        if not hasattr(os, "geteuid") or os.geteuid() == 0:
            self.skipTest("file permissions do not block root")
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "page.html").write_text('<img src="x.png">\n', encoding="utf-8")
            ignore = root / ".uitripwireignore"
            ignore.write_text("vendor/**\n", encoding="utf-8")
            ignore.chmod(0)
            try:
                result = self.run_cli("scan", str(root), "--format", "json")
            finally:
                ignore.chmod(0o644)
        self.assertEqual(2, result.returncode)
        self.assertIn("cannot read ignore file", result.stderr)

    def test_non_utf8_ignore_file_fails_closed(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "page.html").write_text('<img src="x.png">\n', encoding="utf-8")
            (root / ".uitripwireignore").write_bytes(b"\xff\xfe\x00\n")
            result = self.run_cli("scan", str(root), "--format", "json")
        self.assertEqual(2, result.returncode)
        self.assertIn("cannot read ignore file", result.stderr)

    def test_unreadable_source_file_is_reported(self) -> None:
        if not hasattr(os, "geteuid") or os.geteuid() == 0:
            self.skipTest("file permissions do not block root")
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            locked = root / "locked.html"
            locked.write_text('<img src="x.png">\n', encoding="utf-8")
            locked.chmod(0)
            try:
                result = self.run_cli("scan", str(root), "--format", "json")
            finally:
                locked.chmod(0o644)
        self.assertEqual(0, result.returncode, result.stderr)
        report = json.loads(result.stdout)
        self.assertTrue(any("unreadable" in w and "locked.html" in w for w in report["warnings"]), report["warnings"])
        self.assertEqual([], report["findings"])

    def test_hostile_names_and_content_are_escaped_in_text_output(self) -> None:
        hostile_name = "evil\n\x1b[31m.html"
        hostile_content = '<img src="x">\x1b]0;owned\x07\n'
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            try:
                (root / hostile_name).write_text(hostile_content, encoding="utf-8")
            except (OSError, ValueError):
                self.skipTest("this filesystem rejects control characters in names")
            text_result = self.run_cli("scan", str(root), "--format", "text", "--fail-on", "P1")
            json_result = self.run_cli("scan", str(root), "--format", "json", "--fail-on", "P1")
            sarif_result = self.run_cli("scan", str(root), "--format", "sarif", "--fail-on", "P1")
        self.assertEqual(1, text_result.returncode, text_result.stderr)
        self.assertNotIn("\x1b", text_result.stdout)
        self.assertNotIn("\x07", text_result.stdout)
        self.assertNotIn("\x1b", text_result.stderr)
        self.assertIn("\\x1b", text_result.stdout)
        self.assertIn("\\x0a", text_result.stdout)
        report = json.loads(json_result.stdout)
        self.assertTrue(any(item["path"] == hostile_name for item in report["findings"]))
        self.assertIn("\x1b]0;owned", report["findings"][0]["evidence"])
        sarif = json.loads(sarif_result.stdout)
        self.assertEqual("2.1.0", sarif["version"])
        self.assertTrue(sarif["runs"][0]["results"])

    def test_c1_and_bidi_characters_are_escaped(self) -> None:
        scanner = load_scanner()
        self.assertEqual("a\\x9b31m\\u202eb", scanner.safe_for_terminal("a\u009b31m\u202eb"))
        self.assertEqual("x\\u2066y\\u2069z", scanner.safe_for_terminal("x\u2066y\u2069z"))
        hostile = "bad\u009b31m\u202e.html"
        with tempfile.TemporaryDirectory() as tmp:
            (Path(tmp) / hostile).write_text('<img src="x">\n', encoding="utf-8")
            result = self.run_cli("scan", tmp, "--format", "text", "--fail-on", "P1")
        self.assertEqual(1, result.returncode, result.stderr)
        self.assertIn("\\x9b", result.stdout)
        self.assertIn("\\u202e", result.stdout)
        self.assertNotIn("\u009b", result.stdout)
        self.assertNotIn("\u202e", result.stdout)

    def test_output_and_baseline_refuse_symlinks(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            root = base / "repo"
            root.mkdir()
            (root / "page.html").write_text('<img src="x.png">\n', encoding="utf-8")
            victim = base / "victim.txt"
            victim.write_text("ORIGINAL\n", encoding="utf-8")
            outside = base / "outside"
            outside.mkdir()
            (root / "out.sarif").symlink_to(victim)
            (root / ".uitripwire-baseline.json").symlink_to(victim)
            (root / "outdir").symlink_to(outside)
            for args, label in (
                (["scan", str(root), "--format", "sarif", "--output", str(root / "out.sarif")], "output symlink"),
                (["scan", str(root), "--write-baseline", str(root / ".uitripwire-baseline.json")], "baseline symlink"),
                (["scan", str(root), "--format", "sarif", "--output", str(root / "outdir" / "x.sarif")], "output parent symlink"),
            ):
                with self.subTest(label):
                    result = self.run_cli(*args)
                    self.assertEqual(2, result.returncode, result.stderr)
                    self.assertIn("refusing to write through symlink", result.stderr)
                    self.assertEqual("ORIGINAL\n", victim.read_text(encoding="utf-8"))
            self.assertEqual([], list(outside.iterdir()))

    def test_dense_tag_file_is_a_gap_and_finishes_fast(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "dense.html").write_text("<img " * 300_000, encoding="utf-8")
            started = time.monotonic()
            result = self.run_cli("scan", str(root), "--format", "json", timeout=15)
            elapsed = time.monotonic() - started
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertLess(elapsed, 5, f"dense tag file took {elapsed:.1f}s")
        report = json.loads(result.stdout)
        self.assertEqual(0, report["files"])
        self.assertEqual("INCOMPLETE", report["verdict"])
        self.assertTrue(any("too many tag openings" in g for g in report["gaps"]), report["gaps"])

    def test_time_limit_exits_2_and_zero_disables_it(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "page.html").write_text('<img src="x.png">\n', encoding="utf-8")
            limited = self.run_cli("scan", str(root), "--format", "json", "--max-seconds", "0.000001")
            unlimited = self.run_cli("scan", str(root), "--format", "json", "--max-seconds", "0")
        self.assertEqual(2, limited.returncode)
        self.assertIn("time limit exceeded", limited.stderr)
        self.assertEqual(1, unlimited.returncode, unlimited.stderr)

    def test_time_limit_applies_when_no_files_are_scanned(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "notes.txt").write_text("nothing in scope\n", encoding="utf-8")
            (root / "meta").mkdir()
            (root / "meta" / "data.txt").write_text("still nothing\n", encoding="utf-8")
            result = self.run_cli("scan", str(root), "--format", "json", "--max-seconds", "0.000001")
        self.assertEqual(2, result.returncode, result.stderr)
        self.assertIn("time limit exceeded", result.stderr)

    def test_regexes_resist_hostile_input(self) -> None:
        scanner = load_scanner()
        rules = scanner.load_rules(RULES)
        static = [rule for rule in rules if rule["detect"] == "static"]
        texts = hostile_texts()
        slow: list[str] = []
        for rule in static:
            started = time.monotonic()
            for text in texts.values():
                list(rule["_re"].finditer(text))
                if rule.get("_unless"):
                    list(rule["_unless"].finditer(text))
            elapsed = time.monotonic() - started
            if elapsed > 2.0:
                slow.append(f"{rule['id']}: {elapsed:.2f}s")
        self.assertEqual([], slow, f"slow regexes on hostile input: {slow}")

    def test_full_scan_of_hostile_file_finishes(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "hostile.html"
            target.write_text("\n".join(hostile_texts().values()) + "\n", encoding="utf-8")
            started = time.monotonic()
            result = self.run_cli("scan", str(target), "--format", "json", "--fail-on", "P3", timeout=30)
            elapsed = time.monotonic() - started
        self.assertIn(result.returncode, {0, 1}, result.stderr)
        self.assertLess(elapsed, 15, f"full scan took {elapsed:.1f}s on hostile input")
        json.loads(result.stdout)


class ScannerRuntimeTests(unittest.TestCase):
    """Hostile input must not stall CI. The limit is generous to avoid flaking on slow runners."""

    def test_unclosed_tags_and_runs_finish_quickly(self):
        import subprocess, sys, tempfile, time
        from pathlib import Path

        scanner = Path(__file__).resolve().parents[1] / "repo-kit" / "scripts" / "ui_tripwire.py"
        payloads = {
            "img.html": "<img " * 40_000,
            "brace.tsx": "<a {" * 40_000,
            "css.css": "transition" * 20_000,
            "html.html": "<html " * 30_000,
        }
        for name, payload in payloads.items():
            with self.subTest(name), tempfile.TemporaryDirectory() as tmp:
                (Path(tmp) / name).write_text(payload, encoding="utf-8")
                started = time.monotonic()
                subprocess.run([sys.executable, str(scanner), "scan", tmp], capture_output=True, timeout=120, check=False)
                self.assertLess(time.monotonic() - started, 30)


if __name__ == "__main__":
    unittest.main()
