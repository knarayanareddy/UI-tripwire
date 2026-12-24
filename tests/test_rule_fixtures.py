from __future__ import annotations

import importlib.util
import unittest
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).resolve().parents[1]
SCANNER = ROOT / "repo-kit" / "scripts" / "ui_tripwire.py"
RULES = ROOT / "repo-kit" / "rules" / "ui-tripwire-rules.json"
FIXTURES = ROOT / "tests" / "fixtures" / "rules"


def load_scanner() -> ModuleType:
    spec = importlib.util.spec_from_file_location("ui_tripwire_under_test", SCANNER)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class RuleFixtureTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.scanner = load_scanner()
        cls.rules = cls.scanner.load_rules(RULES)
        cls.static = [rule for rule in cls.rules if rule["detect"] == "static"]

    def fixture_file(self, rule_id: str, kind: str) -> Path | None:
        matches = sorted((FIXTURES / rule_id).glob(f"{kind}.*"))
        return matches[0] if len(matches) == 1 else None

    def test_every_static_rule_has_one_positive_and_one_negative_fixture(self) -> None:
        self.assertEqual(52, len(self.static))
        with self.subTest("no missing fixtures"):
            missing = [
                f"{rule['id']} {kind}"
                for rule in self.static
                for kind in ("positive", "negative")
                if self.fixture_file(rule["id"], kind) is None
            ]
            self.assertEqual([], missing)

    def test_fixture_extensions_match_rule_kinds(self) -> None:
        for rule in self.static:
            allowed = self.scanner.KIND_EXT.get(rule.get("kinds", "web"), self.scanner.WEB_EXT)
            for kind in ("positive", "negative"):
                with self.subTest(rule=rule["id"], kind=kind):
                    fixture = self.fixture_file(rule["id"], kind)
                    self.assertIsNotNone(fixture)
                    assert fixture is not None
                    self.assertIn(fixture.suffix.lower(), allowed)

    def test_positive_fixtures_trigger_their_rule(self) -> None:
        for rule in self.static:
            with self.subTest(rule=rule["id"]):
                fixture = self.fixture_file(rule["id"], "positive")
                self.assertIsNotNone(fixture)
                assert fixture is not None
                findings, _, _ = self.scanner.scan(fixture, self.rules, {rule["id"]}, set())
                self.assertIn(rule["id"], {item["rule"] for item in findings})

    def test_negative_fixtures_do_not_trigger_their_rule(self) -> None:
        for rule in self.static:
            with self.subTest(rule=rule["id"]):
                fixture = self.fixture_file(rule["id"], "negative")
                self.assertIsNotNone(fixture)
                assert fixture is not None
                findings, _, _ = self.scanner.scan(fixture, self.rules, {rule["id"]}, set())
                self.assertNotIn(rule["id"], {item["rule"] for item in findings})

    def test_no_orphan_fixture_directories(self) -> None:
        expected = {rule["id"] for rule in self.static}
        present = {path.name for path in FIXTURES.iterdir() if path.is_dir()}
        self.assertEqual(set(), present - expected)


if __name__ == "__main__":
    unittest.main()
