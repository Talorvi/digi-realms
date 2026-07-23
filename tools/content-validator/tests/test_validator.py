#!/usr/bin/env python3
from __future__ import annotations

import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "tools/content-validator"))
from validate import validate_project  # noqa: E402

FIXTURES = Path(__file__).parent / "fixtures"


class ValidatorFixtureTests(unittest.TestCase):
    def make_project(self) -> tuple[tempfile.TemporaryDirectory[str], Path]:
        temp = tempfile.TemporaryDirectory()
        target = Path(temp.name)
        shutil.copytree(ROOT / "content", target / "content")
        shutil.copytree(ROOT / "docs", target / "docs")
        return temp, target

    def apply_mutation(self, project: Path, mutation: str) -> None:
        line = project / "content/evolution-lines/pulseglass"
        manifest_path = line / "manifest.json"
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        if mutation == "duplicate_node":
            manifest["nodes"].append(dict(manifest["nodes"][0]))
        elif mutation == "missing_endpoint":
            manifest["routes"][0]["from"] = "species.missing"
        elif mutation == "wrong_stage":
            manifest["routes"][0]["to"] = "egg.pulseglass.first_signal"
        elif mutation == "missing_document":
            manifest["nodes"][0]["document"] = "creatures/missing.md"
        elif mutation == "frontmatter_mismatch":
            path = line / manifest["nodes"][0]["document"]
            text = path.read_text(encoding="utf-8").replace(
                "stableKey: egg.pulseglass.first_signal", "stableKey: egg.wrong"
            )
            path.write_text(text, encoding="utf-8")
        elif mutation == "missing_section":
            path = line / "creatures/cinderlyn.md"
            text = path.read_text(encoding="utf-8").replace("## Production notes", "## Removed production notes")
            path.write_text(text, encoding="utf-8")
        elif mutation == "starter_missing_requirement":
            starter_path = project / "content/starters/pulseglass-foundation-1.json"
            starter = json.loads(starter_path.read_text(encoding="utf-8"))
            starter["starters"][0]["requirementSetKey"] = "requirements.missing"
            starter_path.write_text(json.dumps(starter, indent=2) + "\n", encoding="utf-8")
        elif mutation == "care_version_mismatch":
            care_path = project / "content/care/pulseglass-foundation-1.json"
            care = json.loads(care_path.read_text(encoding="utf-8"))
            care["rulesetVersion"] = "pulseglass-mismatched-rules"
            care_path.write_text(json.dumps(care, indent=2) + "\n", encoding="utf-8")
        elif mutation == "bond_version_mismatch":
            bond_path = project / "content/bond/pulseglass-foundation-1.json"
            bond = json.loads(bond_path.read_text(encoding="utf-8"))
            bond["rulesetVersion"] = "pulseglass-mismatched-rules"
            bond_path.write_text(json.dumps(bond, indent=2) + "\n", encoding="utf-8")
        elif mutation == "personality_unknown_training":
            personality_path = project / "content/personality/pulseglass-foundation-1.json"
            personality = json.loads(personality_path.read_text(encoding="utf-8"))
            personality["impulses"][0]["sourceActionKey"] = "training.missing"
            personality_path.write_text(
                json.dumps(personality, indent=2) + "\n", encoding="utf-8"
            )
        elif mutation == "environment_unknown_species":
            environment_path = project / "content/environment/pulseglass-foundation-1.json"
            environment = json.loads(environment_path.read_text(encoding="utf-8"))
            environment["exposures"][0]["eligibleSpeciesKeys"] = ["species.missing"]
            environment_path.write_text(
                json.dumps(environment, indent=2) + "\n", encoding="utf-8"
            )
        elif mutation == "random_event_unknown_species":
            events_path = project / "content/events/pulseglass-foundation-1.json"
            events = json.loads(events_path.read_text(encoding="utf-8"))
            events["events"][2]["eligibility"]["speciesKeys"] = ["species.missing"]
            events_path.write_text(json.dumps(events, indent=2) + "\n", encoding="utf-8")
        else:
            raise AssertionError(f"unknown fixture mutation {mutation}")
        if mutation not in {
            "frontmatter_mismatch",
            "missing_section",
            "starter_missing_requirement",
            "care_version_mismatch",
            "bond_version_mismatch",
            "personality_unknown_training",
            "environment_unknown_species",
            "random_event_unknown_species",
        }:
            manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    def test_current_project_passes(self) -> None:
        report = validate_project(ROOT)
        self.assertEqual([], report.errors, "\n".join(report.errors))

    def test_invalid_fixtures_fail_with_expected_message(self) -> None:
        for fixture_path in sorted(FIXTURES.glob("*.json")):
            fixture = json.loads(fixture_path.read_text(encoding="utf-8"))
            with self.subTest(fixture=fixture_path.name):
                temp, project = self.make_project()
                try:
                    self.apply_mutation(project, fixture["mutation"])
                    report = validate_project(project)
                    self.assertTrue(report.errors)
                    self.assertIn(fixture["expected"], "\n".join(report.errors))
                finally:
                    temp.cleanup()


if __name__ == "__main__":
    unittest.main(verbosity=2)
