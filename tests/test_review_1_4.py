"""Regressions for the 1.4.0 review: silent skips and patterns that missed real code."""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCANNER = Path(__file__).resolve().parent.parent / "repo-kit" / "scripts" / "ui_tripwire.py"


def scan(files: dict[str, str], *flags: str) -> tuple[int, dict | None]:
    with tempfile.TemporaryDirectory() as tmp:
        for name, body in files.items():
            path = Path(tmp) / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(body, encoding="utf-8")
        run = subprocess.run([sys.executable, str(SCANNER), "scan", tmp, "--format", "json", *flags],
                             capture_output=True, text=True, check=False)
        return run.returncode, json.loads(run.stdout) if run.stdout else None


def ids(source: str, name: str = "a.tsx") -> set[str]:
    _, report = scan({name: source})
    return {f["rule"] for f in report["findings"]}


class SkippedDirectories(unittest.TestCase):
    def test_source_folders_with_output_like_names_are_scanned(self):
        for folder in ("build", "coverage", "vendor", "out"):
            code, report = scan({f"src/app/{folder}/page.tsx": '<img src="x">'})
            self.assertEqual((code, report["files"]), (1, 1), folder)

    def test_output_beside_a_manifest_is_still_skipped(self):
        code, report = scan({"packages/a/package.json": "{}", "packages/a/build/x.js": "<img src=x>",
                             "coverage/r.html": "<img src=x>", "ok.tsx": "<p>ok</p>"})
        self.assertEqual((code, report["files"]), (0, 1))


class Gaps(unittest.TestCase):
    big = {"big.tsx": "a" * 1_600_000, "ok.tsx": "<p>ok</p>"}

    def test_skipped_content_is_not_reported_clean(self):
        code, report = scan(self.big)
        self.assertEqual((code, report["verdict"]), (0, "INCOMPLETE"))

    def test_fail_on_gaps_exits_2(self):
        self.assertEqual(scan(self.big, "--fail-on-gaps")[0], 2)

    def test_fail_on_gaps_passes_a_complete_scan(self):
        self.assertEqual(scan({"ok.tsx": "<p>ok</p>", "logo.svg": "<svg/>"}, "--fail-on-gaps")[0], 0)


class Patterns(unittest.TestCase):
    def test_tailwind_hidden_and_zero_outlines(self):
        for cls in ("focus:outline-hidden", "focus:outline-0", "focus-visible:outline-hidden"):
            self.assertIn("UT-A11-1", ids(f'<button className="{cls}">Go</button>'), cls)

    def test_bare_outline_hidden_is_a_stated_miss(self):
        # flagging it added mostly false candidates on menu items; see docs/REVIEW-1.4.md
        self.assertNotIn("UT-A11-1", ids('<div className="outline-hidden" />'))

    def test_hidden_outline_with_a_replacement_passes(self):
        for cls in ("focus:outline-hidden focus-visible:ring-2", "focus:outline-hidden focus:bg-accent",
                    "focus:outline-hidden data-[highlighted]:bg-accent", "focus:outline-hidden data-selected:bg-muted"):
            self.assertNotIn("UT-A11-1", ids(f'<div className="{cls}" />'), cls)

    def test_framework_click_handlers(self):
        for source, name in (('<div @click="go">x</div>', "a.vue"), ('<li @click.stop="go">x</li>', "a.vue"),
                             ("<div on:click={go}>x</div>", "a.svelte"), ('<span (click)="go()">x</span>', "a.html")):
            self.assertIn("UT-A11-3", ids(source, name), source)

    def test_svelte_alt_shorthand(self):
        self.assertNotIn("UT-A11-2", ids("<img {src} {alt} />", "a.svelte"))
        self.assertIn("UT-A11-2", ids("<img src={src} title={alt} />", "a.svelte"))


if __name__ == "__main__":
    unittest.main()
