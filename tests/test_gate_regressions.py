"""Regressions for the 1.3.0 review: silent P1 passes and exit-code contract."""
from __future__ import annotations

import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCANNER = Path(__file__).resolve().parents[1] / "repo-kit" / "scripts" / "ui_tripwire.py"


def run(*args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run([sys.executable, str(SCANNER), *args], text=True, capture_output=True, check=False)


class GateRegressions(unittest.TestCase):
    def hits(self, name: str, source: str, rule: str) -> bool:
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / name
            path.write_text(source, encoding="utf-8")
            result = run("scan", str(path), "--only", rule, "--fail-on", "P1")
            self.assertIn(result.returncode, (0, 1), result.stderr)
            return result.returncode == 1

    def test_removed_focus_outline_is_reported(self) -> None:
        for name, source in (
            ("a.tsx", '<button className="focus:outline-none">Save</button>'),
            ("b.tsx", '<input id="q" className="focus-visible:outline-none" />'),
            ("c.tsx", '<a className="outline-none focus:ring-0">x</a>'),
            ("d.css", "button:focus { outline: none; }"),
            ("e.css", "*{outline:0} a:focus{color:red}"),
            ("f.css", "a:focus {\n  outline: none;\n  box-shadow: none;\n}"),
            ("g.css", "a:focus { outline: 0; border: 0 }"),
            ("h.css", "a:focus {\n  outline: none;\n  box-shadow: 0 0 0 3px transparent;\n}"),
            ("i.tsx", '<button className="outline-none focus:shadow-transparent">x</button>'),
        ):
            with self.subTest(source=source):
                self.assertTrue(self.hits(name, source, "UT-A11-1"))

    def test_replaced_focus_outline_is_not_reported(self) -> None:
        for name, source in (
            ("a.tsx", '<b className="focus:outline-none focus-visible:ring-2" />'),
            ("b.tsx", '<b className="outline-none focus-visible:border-ring" />'),
            ("c.tsx", '<b className="outline-none has-[:focus-visible]:ring-1" />'),
            ("d.css", "a:focus:not(:focus-visible) { outline: none; }"),
            ("e.css", "a:focus-visible { outline: none; box-shadow: 0 0 0 3px #06c; }"),
            ("f.css", "a:focus-visible {\n  outline: none;\n  border-color: #06c;\n}"),
        ):
            with self.subTest(source=source):
                self.assertFalse(self.hits(name, source, "UT-A11-1"))

    def test_inline_svg_icon_button(self) -> None:
        self.assertTrue(self.hits("a.tsx", '<button><svg viewBox="0 0 1 1"><path d="M0 0"/></svg></button>', "UT-A11-4"))
        for empty_title in (
            '<button><svg><title></title><path d="M0 0"/></svg></button>',
            '<button><svg><title>   </title><path d="M0 0"/></svg></button>',
        ):
            with self.subTest(source=empty_title):
                self.assertTrue(self.hits("b.tsx", empty_title, "UT-A11-4"))
        for named in (
            '<button><svg><title>Close</title><path d="M0 0"/></svg></button>',
            '<button><svg aria-label="Close"><path d="M0 0"/></svg></button>',
            '<button aria-label="Close"><svg><path d="M0 0"/></svg></button>',
            '<button><svg><path d="M0 0"/></svg> Close</button>',
        ):
            with self.subTest(source=named):
                self.assertFalse(self.hits("a.tsx", named, "UT-A11-4"))

    def test_guard_failures_exit_2(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            empty = root / "empty"
            empty.mkdir()
            page = root / "a.html"
            page.write_text("<p>ok</p>", encoding="utf-8")
            baseline = root / "baseline.json"
            baseline.write_text("[]", encoding="utf-8")
            rules = root / "rules.json"
            rules.write_text('{"rules": [1]}', encoding="utf-8")
            missing = str(root / "no" / "such" / "dir.json")
            for args in (
                ("scan", str(empty), "--require-files"),
                ("scan", str(page), "--output", missing),
                ("scan", str(page), "--write-baseline", missing),
                ("scan", str(page), "--baseline", str(baseline)),
                ("scan", str(page), "--rules", str(rules)),
            ):
                with self.subTest(args=args):
                    result = run(*args)
                    self.assertEqual(result.returncode, 2, result.stderr)
                    self.assertNotIn("Traceback", result.stderr)
            self.assertEqual(run("scan", str(empty)).returncode, 0)


if __name__ == "__main__":
    unittest.main()
