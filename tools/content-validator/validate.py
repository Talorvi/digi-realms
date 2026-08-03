#!/usr/bin/env python3
"""Validate Digital Realms evolution-line content without modifying project files."""
from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Iterable

try:
    import yaml
except ImportError as exc:  # pragma: no cover - environment guard
    raise SystemExit("PyYAML is required for frontmatter validation: python3 -m pip install pyyaml") from exc

STAGES = ["Egg", "Fresh", "In-Training", "Rookie", "Champion", "Ultimate", "Mega"]
CORE_SECTIONS = ["## Digipedia summary", "## Evolution", "## Production notes"]
FULL_SECTIONS = [
    "## Digipedia summary",
    "## Concept and purpose",
    "## Visual design",
    "## Personality and bond",
    "## Care profile",
    "## Habitat behaviour",
    "## Combat identity",
    "## World and ecology",
    "## Evolution",
    "## Collection journal",
    "## Production notes",
    "## Originality review",
]
FIRST_SESSION_KEYS = {
    "egg.pulseglass.first_signal",
    "species.blinkseed",
    "species.pollen",
    "species.cinderlyn",
    "species.mirebit",
}
EVOLUTION_METRICS = {
    "incubation.elapsed_seconds",
    "onboarding.acknowledgement_completed",
    "lifecycle.stage_elapsed_seconds",
    "lifecycle.is_active",
    "care.response_consistency",
    "care.unresolved_calls",
    "care.expired_call_count",
    "care.balanced_meal_count",
    "care.dense_ration_count",
    "care.light_explorer_meal_count",
    "care.form_mistake_count",
    "care.hunger_mistake_count",
    "care.exhaustion_mistake_count",
    "care.sleep_preparation_mistake_count",
    "care.current_mistake_streak",
    "care.longest_mistake_streak",
    "care.successful_responses_since_mistake",
    "care.recovery_after_mistake_count",
    "care.pulse_focus_count",
    "training.controlled_impact_count",
    "training.crosswind_balance_count",
    "training.perimeter_coordination_count",
    "training.precision_release_count",
    "training.restorative_weaving_count",
    "training.guardian_intercept_count",
    "training.pressure_endurance_count",
    "training.threat_identification_count",
    "training.rhythm_vent_count",
    "training.current_form_count",
    "training.overclock_sprint_count",
    "bond.experience_normalized",
    "progression.level",
    "combat.practice_battle_count",
    "combat.route_mastery_technique_use_count",
    "combat.dual_technique_battle_count",
    "combat.recovery_technique_use_count",
    "combat.protection_technique_use_count",
    "combat.compression_technique_use_count",
    "combat.release_technique_use_count",
    "combat.distinct_battle_kind_count",
    "health.is_healthy",
    "health.signal_strain_count",
    "health.recovered_memory_count",
    "environment.warmth_affinity",
    "environment.moisture_affinity",
    "environment.exploration_affinity",
    "environment.distinct_exposure_count",
    "environment.low_light_exposure_count",
    "environment.quarry_impact_exposure_count",
    "environment.open_air_current_exposure_count",
    "environment.settlement_corridor_exposure_count",
    "environment.tri_core_calibration_exposure_count",
    "environment.community_repair_project_count",
    "personality.open_expression",
    "personality.patient_adaptation",
    "personality.discipline",
    "personality.protective",
    "personality.protective_restraint",
    "personality.energetic_expression",
    "personality.power_expression",
    "personality.curious_calm_expression",
    "personality.resilience",
    "wellbeing.mood",
    "wellbeing.energy",
    "wellbeing.satiety",
    "wellbeing.care_stability",
    "evolution.evidence.response_consistency",
    "evolution.evidence.adaptive_listening",
    "evolution.higher_priority_route_ready",
    "evolution.patchmire_recovery_signal_ready",
}


@dataclass
class ValidationReport:
    errors: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    def error(self, message: str) -> None:
        self.errors.append(message)

    def warning(self, message: str) -> None:
        self.warnings.append(message)

    @property
    def ok(self) -> bool:
        return not self.errors


def load_json(path: Path, report: ValidationReport) -> Any | None:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        report.error(f"{path}: file does not exist")
    except json.JSONDecodeError as exc:
        report.error(f"{path}:{exc.lineno}:{exc.colno}: invalid JSON: {exc.msg}")
    return None


def resolve_ref(root_schema: dict[str, Any], ref: str) -> dict[str, Any]:
    if not ref.startswith("#/"):
        raise ValueError(f"unsupported external schema reference {ref!r}")
    value: Any = root_schema
    for part in ref[2:].split("/"):
        value = value[part.replace("~1", "/").replace("~0", "~")]
    if not isinstance(value, dict):
        raise ValueError(f"schema reference {ref!r} does not resolve to an object")
    return value


def type_matches(value: Any, expected: str) -> bool:
    return {
        "null": value is None,
        "object": isinstance(value, dict),
        "array": isinstance(value, list),
        "string": isinstance(value, str),
        "boolean": isinstance(value, bool),
        "integer": isinstance(value, int) and not isinstance(value, bool),
        "number": isinstance(value, (int, float)) and not isinstance(value, bool),
    }.get(expected, False)


def validate_schema_value(
    value: Any,
    schema: dict[str, Any],
    root_schema: dict[str, Any],
    location: str,
    errors: list[str],
) -> None:
    if "$ref" in schema:
        try:
            schema = resolve_ref(root_schema, schema["$ref"])
        except (KeyError, ValueError) as exc:
            errors.append(f"{location}: {exc}")
            return

    if "oneOf" in schema:
        matches = 0
        for option in schema["oneOf"]:
            local: list[str] = []
            validate_schema_value(value, option, root_schema, location, local)
            if not local:
                matches += 1
        if matches != 1:
            errors.append(f"{location}: must match exactly one schema option, matched {matches}")
            return

    if "anyOf" in schema:
        for option in schema["anyOf"]:
            local: list[str] = []
            validate_schema_value(value, option, root_schema, location, local)
            if not local:
                break
        else:
            errors.append(f"{location}: does not match any schema option")
            return

    if "const" in schema and value != schema["const"]:
        errors.append(f"{location}: expected constant {schema['const']!r}, got {value!r}")
    if "enum" in schema and value not in schema["enum"]:
        errors.append(f"{location}: {value!r} is not one of {schema['enum']!r}")

    expected_type = schema.get("type")
    if expected_type is not None:
        expected_types = [expected_type] if isinstance(expected_type, str) else expected_type
        if not any(type_matches(value, item) for item in expected_types):
            errors.append(f"{location}: expected type {expected_types!r}, got {type(value).__name__}")
            return

    if isinstance(value, str):
        if len(value) < schema.get("minLength", 0):
            errors.append(f"{location}: string is shorter than minLength")
        pattern = schema.get("pattern")
        if pattern and re.search(pattern, value) is None:
            errors.append(f"{location}: {value!r} does not match pattern {pattern!r}")

    if isinstance(value, (int, float)) and not isinstance(value, bool):
        if "minimum" in schema and value < schema["minimum"]:
            errors.append(f"{location}: {value} is lower than minimum {schema['minimum']}")
        if "maximum" in schema and value > schema["maximum"]:
            errors.append(f"{location}: {value} is greater than maximum {schema['maximum']}")

    if isinstance(value, list):
        if len(value) < schema.get("minItems", 0):
            errors.append(f"{location}: array has fewer items than minItems")
        if schema.get("uniqueItems"):
            normalized = [json.dumps(item, sort_keys=True) for item in value]
            if len(normalized) != len(set(normalized)):
                errors.append(f"{location}: array items must be unique")
        prefix = schema.get("prefixItems", [])
        for index, item_schema in enumerate(prefix):
            if index < len(value):
                validate_schema_value(value[index], item_schema, root_schema, f"{location}[{index}]", errors)
        items = schema.get("items")
        if items is False and len(value) > len(prefix):
            errors.append(f"{location}: additional array items are not allowed")
        elif isinstance(items, dict):
            start = len(prefix) if prefix else 0
            for index, item in enumerate(value[start:], start=start):
                validate_schema_value(item, items, root_schema, f"{location}[{index}]", errors)

    if isinstance(value, dict):
        properties = schema.get("properties", {})
        for required in schema.get("required", []):
            if required not in value:
                errors.append(f"{location}: missing required property {required!r}")
        if schema.get("additionalProperties") is False:
            extras = sorted(set(value) - set(properties))
            for extra in extras:
                errors.append(f"{location}: unknown property {extra!r}")
        for key, child in value.items():
            child_schema = properties.get(key)
            if isinstance(child_schema, dict):
                validate_schema_value(child, child_schema, root_schema, f"{location}.{key}", errors)


def validate_against_schema(instance: Any, schema: dict[str, Any], label: str, report: ValidationReport) -> None:
    errors: list[str] = []
    validate_schema_value(instance, schema, schema, label, errors)
    for error in errors:
        report.error(error)


def parse_frontmatter(path: Path, report: ValidationReport) -> tuple[dict[str, Any], str] | None:
    try:
        text = path.read_text(encoding="utf-8")
    except FileNotFoundError:
        report.error(f"{path}: creature document is missing")
        return None
    if not text.startswith("---\n"):
        report.error(f"{path}: missing YAML frontmatter")
        return None
    parts = text.split("---", 2)
    if len(parts) != 3:
        report.error(f"{path}: unterminated YAML frontmatter")
        return None
    try:
        frontmatter = yaml.safe_load(parts[1]) or {}
    except yaml.YAMLError as exc:
        report.error(f"{path}: invalid YAML frontmatter: {exc}")
        return None
    if not isinstance(frontmatter, dict):
        report.error(f"{path}: frontmatter must be an object")
        return None
    return frontmatter, parts[2]


def find_duplicate(values: Iterable[str]) -> set[str]:
    seen: set[str] = set()
    duplicates: set[str] = set()
    for value in values:
        if value in seen:
            duplicates.add(value)
        seen.add(value)
    return duplicates


def validate_markdown_links(project_root: Path, report: ValidationReport) -> None:
    pattern = re.compile(r"\[[^\]]+\]\(([^)]+)\)")
    for path in project_root.rglob("*.md"):
        if any(part in {".git", "node_modules"} for part in path.parts):
            continue
        text = path.read_text(encoding="utf-8")
        for target in pattern.findall(text):
            clean = target.split("#", 1)[0].strip()
            if not clean or clean.startswith(("http://", "https://", "mailto:", "sandbox:")):
                continue
            candidate = (path.parent / clean).resolve()
            if not candidate.exists():
                report.error(f"{path}: broken local Markdown link {target!r}")


def validate_requirements(
    project_root: Path,
    line_root: Path,
    route_keys: set[str],
    report: ValidationReport,
) -> dict[str, dict[str, Any]]:
    requirements_dir = line_root / "requirements"
    schema_path = project_root / "content/evolution-lines/_schema/evolution-requirements.schema.json"
    if not requirements_dir.exists():
        report.warning(f"{requirements_dir}: no machine-readable requirement definitions yet")
        return {}
    if not schema_path.exists():
        report.error(f"{schema_path}: requirements directory exists but schema is missing")
        return {}
    schema = load_json(schema_path, report)
    if schema is None:
        return {}
    definitions: dict[str, dict[str, Any]] = {}
    for path in sorted(requirements_dir.glob("*.json")):
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("requirementSetKey")
        if isinstance(key, str):
            if key in definitions:
                report.error(f"duplicate requirementSetKey {key!r}")
            definitions[key] = data
        route_key = data.get("routeKey")
        if route_key not in route_keys:
            report.error(f"{path}: unknown routeKey {route_key!r}")

        evidence_by_key = {
            item.get("key"): item
            for item in data.get("evidence", [])
            if isinstance(item, dict) and isinstance(item.get("key"), str)
        }
        referenced_evidence: list[str] = []
        for collection_name in ("hardGates", "weightedSignals"):
            entries = data.get(collection_name, [])
            if not isinstance(entries, list):
                continue
            entry_ids = [
                entry.get("id")
                for entry in entries
                if isinstance(entry, dict) and isinstance(entry.get("id"), str)
            ]
            for duplicate in sorted(find_duplicate(entry_ids)):
                report.error(f"{path}: duplicate {collection_name} id {duplicate!r}")
            for entry in entries:
                if not isinstance(entry, dict):
                    continue
                condition = entry.get("condition")
                metric = condition.get("metric") if isinstance(condition, dict) else None
                if metric not in EVOLUTION_METRICS:
                    report.error(f"{path}: unknown evolution metric {metric!r}")
                evidence_key = entry.get("evidenceKey")
                if isinstance(evidence_key, str):
                    referenced_evidence.append(evidence_key)
                    descriptor = evidence_by_key.get(evidence_key)
                    if descriptor is None:
                        report.error(
                            f"{path}: {collection_name} entry references missing evidence {evidence_key!r}"
                        )
                    elif descriptor.get("metric") != metric:
                        report.error(
                            f"{path}: evidence {evidence_key!r} uses metric {descriptor.get('metric')!r}; expected {metric!r}"
                        )

        for evidence_key, descriptor in evidence_by_key.items():
            metric = descriptor.get("metric")
            if metric not in EVOLUTION_METRICS:
                report.error(f"{path}: evidence {evidence_key!r} uses unknown metric {metric!r}")
            if evidence_key not in referenced_evidence:
                report.error(f"{path}: evidence {evidence_key!r} is not referenced by a gate or signal")

        threshold = data.get("resonanceThreshold")
        signals = data.get("weightedSignals", [])
        if isinstance(threshold, (int, float)) and isinstance(signals, list):
            maximum_positive_score = sum(
                min(
                    float(signal.get("weight", 0)),
                    abs(float(signal.get("cap")))
                    if isinstance(signal.get("cap"), (int, float))
                    else float(signal.get("weight", 0)),
                )
                for signal in signals
                if isinstance(signal, dict) and float(signal.get("weight", 0)) > 0
            )
            if threshold > maximum_positive_score:
                report.error(
                    f"{path}: resonanceThreshold {threshold} exceeds maximum positive score {maximum_positive_score:g}"
                )
    return definitions


def validate_starter_catalogs(
    project_root: Path,
    manifest: dict[str, Any],
    node_map: dict[str, dict[str, Any]],
    route_map: dict[str, dict[str, Any]],
    requirement_sets: dict[str, dict[str, Any]],
    report: ValidationReport,
) -> None:
    starter_root = project_root / "content/starters"
    schema_path = starter_root / "_schema/starter-catalog.schema.json"
    if not starter_root.exists():
        report.error(f"{starter_root}: starter catalog directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_keys: list[str] = []
    egg_keys: list[str] = []
    catalog_paths = sorted(path for path in starter_root.glob("*.json") if path.is_file())
    if not catalog_paths:
        report.error(f"{starter_root}: no starter catalogs found")
        return

    for path in catalog_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        ruleset_version = data.get("rulesetVersion")
        for index, starter in enumerate(data.get("starters", [])):
            if not isinstance(starter, dict):
                continue
            location = f"{path}.starters[{index}]"
            key = starter.get("key")
            egg_key = starter.get("eggKey")
            route_key = starter.get("hatchRouteKey")
            requirement_key = starter.get("requirementSetKey")
            initial_species_key = starter.get("initialSpeciesKey")
            if isinstance(key, str):
                starter_keys.append(key)
            if isinstance(egg_key, str):
                egg_keys.append(egg_key)

            if starter.get("lineKey") != manifest.get("lineKey"):
                report.error(f"{location}: lineKey does not match the Pulseglass manifest")

            egg = node_map.get(egg_key)
            if egg is None:
                report.error(f"{location}: unknown eggKey {egg_key!r}")
            elif egg.get("stage") != "Egg":
                report.error(f"{location}: eggKey {egg_key!r} does not reference an Egg node")

            target = node_map.get(initial_species_key)
            if target is None:
                report.error(f"{location}: unknown initialSpeciesKey {initial_species_key!r}")

            route = route_map.get(route_key)
            if route is None:
                report.error(f"{location}: unknown hatchRouteKey {route_key!r}")
            else:
                if route.get("from") != egg_key:
                    report.error(f"{location}: hatch route does not start from eggKey")
                if route.get("to") != initial_species_key:
                    report.error(f"{location}: hatch route does not target initialSpeciesKey")
                if route.get("requirementSetKey") != requirement_key:
                    report.error(f"{location}: hatch route uses a different requirementSetKey")

            requirement = requirement_sets.get(requirement_key)
            if requirement is None:
                report.error(f"{location}: unknown requirementSetKey {requirement_key!r}")
            else:
                if requirement.get("routeKey") != route_key:
                    report.error(f"{location}: requirement set uses a different routeKey")
                if requirement.get("rulesetVersion") != ruleset_version:
                    report.error(f"{location}: requirement set uses a different rulesetVersion")

    for duplicate in sorted(find_duplicate(starter_keys)):
        report.error(f"duplicate starter key {duplicate!r}")
    for duplicate in sorted(find_duplicate(egg_keys)):
        report.error(f"duplicate starter egg key {duplicate!r}")


def validate_care_rulesets(project_root: Path, report: ValidationReport) -> None:
    care_root = project_root / "content/care"
    schema_path = care_root / "_schema/care-ruleset.schema.json"
    if not care_root.exists():
        report.error(f"{care_root}: care ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    ruleset_keys: list[str] = []
    ruleset_paths = sorted(path for path in care_root.glob("*.json") if path.is_file())
    if not ruleset_paths:
        report.error(f"{care_root}: no care rulesets found")
        return

    for path in ruleset_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        release = data.get("contentRelease")
        version = data.get("rulesetVersion")
        if (release, version) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )

        for collection_name in ("foods", "trainingActivities"):
            options = data.get(collection_name, [])
            if not isinstance(options, list):
                continue
            option_keys = [
                option.get("key")
                for option in options
                if isinstance(option, dict) and isinstance(option.get("key"), str)
            ]
            for duplicate in sorted(find_duplicate(option_keys)):
                report.error(f"{path}: duplicate {collection_name} key {duplicate!r}")

    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate care ruleset key {duplicate!r}")


def validate_care_call_rulesets(
    project_root: Path,
    node_map: dict[str, dict[str, Any]],
    report: ValidationReport,
) -> None:
    care_call_root = project_root / "content/care-calls"
    schema_path = care_call_root / "_schema/care-call-ruleset.schema.json"
    if not care_call_root.exists():
        report.error(f"{care_call_root}: care-call ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    bond_event_keys: set[str] = set()
    for bond_path in sorted((project_root / "content/bond").glob("*.json")):
        bond = load_json(bond_path, report)
        if not isinstance(bond, dict):
            continue
        for event in bond.get("events", []):
            if isinstance(event, dict) and isinstance(event.get("key"), str):
                bond_event_keys.add(event["key"])

    ruleset_keys: list[str] = []
    ruleset_paths = sorted(path for path in care_call_root.glob("*.json") if path.is_file())
    if not ruleset_paths:
        report.error(f"{care_call_root}: no care-call rulesets found")
        return

    for path in ruleset_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        release = data.get("contentRelease")
        version = data.get("rulesetVersion")
        if (release, version) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )

        call_keys: list[str] = []
        schedule_slots: list[tuple[str, int]] = []
        for call in data.get("calls", []):
            if not isinstance(call, dict):
                continue
            call_key = call.get("key")
            if isinstance(call_key, str):
                call_keys.append(call_key)
            offset = call.get("availableAfterSeconds")
            for species_key in call.get("eligibleSpeciesKeys", []):
                node = node_map.get(species_key)
                if node is None:
                    report.error(f"{path}: care call references unknown species {species_key!r}")
                    continue
                if node.get("stage") not in call.get("eligibleStages", []):
                    report.error(
                        f"{path}: care call {call_key!r} excludes canonical stage {node.get('stage')!r}"
                    )
                if isinstance(offset, int):
                    schedule_slots.append((species_key, offset))
            bond_event_key = call.get("bondEventKey")
            if bond_event_key not in bond_event_keys:
                report.error(
                    f"{path}: care call {call_key!r} references unknown bond event {bond_event_key!r}"
                )

        for duplicate in sorted(find_duplicate(call_keys)):
            report.error(f"{path}: duplicate care-call key {duplicate!r}")
        for duplicate in sorted(find_duplicate(schedule_slots)):
            report.error(
                f"{path}: duplicate care-call schedule for species {duplicate[0]!r} at {duplicate[1]} seconds"
            )

    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate care-call ruleset key {duplicate!r}")


def validate_bond_rulesets(project_root: Path, report: ValidationReport) -> None:
    bond_root = project_root / "content/bond"
    schema_path = bond_root / "_schema/bond-ruleset.schema.json"
    if not bond_root.exists():
        report.error(f"{bond_root}: bond ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    ruleset_keys: list[str] = []
    ruleset_paths = sorted(path for path in bond_root.glob("*.json") if path.is_file())
    if not ruleset_paths:
        report.error(f"{bond_root}: no bond rulesets found")
        return

    for path in ruleset_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        release = data.get("contentRelease")
        version = data.get("rulesetVersion")
        if (release, version) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )

        levels = data.get("levels", [])
        if isinstance(levels, list):
            level_keys = [
                level.get("key")
                for level in levels
                if isinstance(level, dict) and isinstance(level.get("key"), str)
            ]
            for duplicate in sorted(find_duplicate(level_keys)):
                report.error(f"{path}: duplicate bond level key {duplicate!r}")
        events = data.get("events", [])
        if isinstance(events, list):
            event_keys = [
                event.get("key")
                for event in events
                if isinstance(event, dict) and isinstance(event.get("key"), str)
            ]
            for duplicate in sorted(find_duplicate(event_keys)):
                report.error(f"{path}: duplicate bond event key {duplicate!r}")

    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate bond ruleset key {duplicate!r}")


def validate_personality_rulesets(project_root: Path, report: ValidationReport) -> None:
    personality_root = project_root / "content/personality"
    schema_path = personality_root / "_schema/personality-ruleset.schema.json"
    if not personality_root.exists():
        report.error(f"{personality_root}: personality ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    training_keys: set[str] = set()
    for care_path in sorted((project_root / "content/care").glob("*.json")):
        care = load_json(care_path, report)
        if not isinstance(care, dict):
            continue
        for activity in care.get("trainingActivities", []):
            if isinstance(activity, dict) and isinstance(activity.get("key"), str):
                training_keys.add(activity["key"])

    random_event_keys: set[str] = set()
    for event_path in sorted((project_root / "content/events").glob("*.json")):
        event_catalog = load_json(event_path, report)
        if not isinstance(event_catalog, dict):
            continue
        for event in event_catalog.get("events", []):
            if isinstance(event, dict) and isinstance(event.get("key"), str):
                random_event_keys.add(event["key"])

    ruleset_keys: list[str] = []
    ruleset_paths = sorted(path for path in personality_root.glob("*.json") if path.is_file())
    if not ruleset_paths:
        report.error(f"{personality_root}: no personality rulesets found")
        return

    for path in ruleset_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        release = data.get("contentRelease")
        version = data.get("rulesetVersion")
        if (release, version) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )

        impulse_keys: list[str] = []
        source_action_keys: list[str] = []
        for impulse in data.get("impulses", []):
            if not isinstance(impulse, dict):
                continue
            impulse_key = impulse.get("key")
            if isinstance(impulse_key, str):
                impulse_keys.append(impulse_key)
            action_key = impulse.get("sourceActionKey")
            if isinstance(action_key, str):
                source_action_keys.append(action_key)
                source_kind = impulse.get("sourceKind")
                if source_kind == "train" and action_key not in training_keys:
                    report.error(
                        f"{path}: personality impulse references unknown training {action_key!r}"
                    )
                elif source_kind == "random_event" and action_key not in random_event_keys:
                    report.error(
                        f"{path}: personality impulse references unknown random event {action_key!r}"
                    )
        for duplicate in sorted(find_duplicate(impulse_keys)):
            report.error(f"{path}: duplicate personality impulse key {duplicate!r}")
        for duplicate in sorted(find_duplicate(source_action_keys)):
            report.error(f"{path}: duplicate personality source action key {duplicate!r}")

    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate personality ruleset key {duplicate!r}")


def validate_environment_rulesets(project_root: Path, report: ValidationReport) -> None:
    environment_root = project_root / "content/environment"
    schema_path = environment_root / "_schema/environment-ruleset.schema.json"
    if not environment_root.exists():
        report.error(f"{environment_root}: environment ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    manifest_path = project_root / "content/evolution-lines/pulseglass/manifest.json"
    manifest = load_json(manifest_path, report)
    node_map: dict[str, dict] = {}
    if isinstance(manifest, dict):
        node_map = {
            node.get("key"): node
            for node in manifest.get("nodes", [])
            if isinstance(node, dict) and isinstance(node.get("key"), str)
        }

    ruleset_keys: list[str] = []
    ruleset_paths = sorted(path for path in environment_root.glob("*.json") if path.is_file())
    if not ruleset_paths:
        report.error(f"{environment_root}: no environment rulesets found")
        return

    for path in ruleset_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        release = data.get("contentRelease")
        version = data.get("rulesetVersion")
        if (release, version) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )

        exposure_keys: list[str] = []
        for exposure in data.get("exposures", []):
            if not isinstance(exposure, dict):
                continue
            exposure_key = exposure.get("key")
            if isinstance(exposure_key, str):
                exposure_keys.append(exposure_key)
            eligible_stages = set(exposure.get("eligibleStages", []))
            for species_key in exposure.get("eligibleSpeciesKeys", []):
                if not isinstance(species_key, str):
                    continue
                node = node_map.get(species_key)
                if node is None:
                    report.error(
                        f"{path}: environment exposure references unknown species {species_key!r}"
                    )
                    continue
                stage = node.get("stage")
                if stage not in eligible_stages:
                    report.error(
                        f"{path}: environment exposure {exposure_key!r} does not include species stage {stage!r}"
                    )
        for duplicate in sorted(find_duplicate(exposure_keys)):
            report.error(f"{path}: duplicate environment exposure key {duplicate!r}")

    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate environment ruleset key {duplicate!r}")


def validate_combat_rulesets(
    project_root: Path,
    node_map: dict[str, dict[str, Any]],
    report: ValidationReport,
) -> None:
    combat_root = project_root / "content/combat"
    schema_path = combat_root / "_schema/combat-ruleset.schema.json"
    if not combat_root.exists():
        report.error(f"{combat_root}: combat ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    ruleset_keys: list[str] = []
    ruleset_paths = sorted(path for path in combat_root.glob("*.json") if path.is_file())
    if not ruleset_paths:
        report.error(f"{combat_root}: no combat rulesets found")
        return

    for path in ruleset_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        release = data.get("contentRelease")
        version = data.get("rulesetVersion")
        if (release, version) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )

        techniques = [item for item in data.get("techniques", []) if isinstance(item, dict)]
        statuses = [item for item in data.get("statuses", []) if isinstance(item, dict)]
        status_keys = [
            item["key"] for item in statuses if isinstance(item.get("key"), str)
        ]
        known_statuses = set(status_keys)
        for duplicate in sorted(find_duplicate(status_keys)):
            report.error(f"{path}: duplicate combat status key {duplicate!r}")
        technique_keys = [
            item["key"] for item in techniques if isinstance(item.get("key"), str)
        ]
        known_techniques = set(technique_keys)
        for duplicate in sorted(find_duplicate(technique_keys)):
            report.error(f"{path}: duplicate technique key {duplicate!r}")
        for technique in techniques:
            technique_key = technique.get("key")
            for effect in technique.get("effects", []):
                if not isinstance(effect, dict) or effect.get("kind") != "apply_status":
                    continue
                status_key = effect.get("statusKey")
                if status_key not in known_statuses:
                    report.error(
                        f"{path}: technique {technique_key!r} references unknown status {status_key!r}"
                    )

        profiles = [
            item for item in data.get("combatantProfiles", []) if isinstance(item, dict)
        ]
        profile_keys = [item["key"] for item in profiles if isinstance(item.get("key"), str)]
        known_profiles = set(profile_keys)
        for duplicate in sorted(find_duplicate(profile_keys)):
            report.error(f"{path}: duplicate combatant profile key {duplicate!r}")
        for profile in profiles:
            profile_key = profile.get("key")
            species_key = profile.get("speciesKey")
            if isinstance(species_key, str) and species_key not in node_map:
                report.error(
                    f"{path}: combatant profile {profile_key!r} references unknown species {species_key!r}"
                )
            equipped = {
                value for value in profile.get("techniqueKeys", []) if isinstance(value, str)
            }
            initial = {
                value
                for value in profile.get("initialTechniqueKeys", [])
                if isinstance(value, str)
            }
            for technique_key in equipped:
                if technique_key not in known_techniques:
                    report.error(
                        f"{path}: combatant profile {profile_key!r} references unknown technique {technique_key!r}"
                    )
            for technique_key in initial:
                if technique_key not in equipped:
                    report.error(
                        f"{path}: combatant profile {profile_key!r} initial set references ineligible technique {technique_key!r}"
                    )
            for technique_key in profile.get("strategyTechniqueKeys", []):
                if isinstance(technique_key, str) and technique_key not in initial:
                    report.error(
                        f"{path}: combatant profile {profile_key!r} strategy references non-initial technique {technique_key!r}"
                    )

        encounters = [
            item for item in data.get("practiceEncounters", []) if isinstance(item, dict)
        ]
        encounter_keys = [
            item["key"] for item in encounters if isinstance(item.get("key"), str)
        ]
        for duplicate in sorted(find_duplicate(encounter_keys)):
            report.error(f"{path}: duplicate practice encounter key {duplicate!r}")
        for encounter in encounters:
            encounter_key = encounter.get("key")
            opponent_profile_key = encounter.get("opponentProfileKey")
            if opponent_profile_key not in known_profiles:
                report.error(
                    f"{path}: practice encounter {encounter_key!r} references unknown opponent profile {opponent_profile_key!r}"
                )
            eligible_stages = set(encounter.get("eligibleStages", []))
            for species_key in encounter.get("eligibleSpeciesKeys", []):
                node = node_map.get(species_key)
                if node is None:
                    report.error(
                        f"{path}: practice encounter {encounter_key!r} references unknown species {species_key!r}"
                    )
                    continue
                if node.get("stage") not in eligible_stages:
                    report.error(
                        f"{path}: practice encounter {encounter_key!r} excludes canonical stage {node.get('stage')!r} for {species_key!r}"
                    )

    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate combat ruleset key {duplicate!r}")


def validate_shared_technique_catalogs(
    project_root: Path,
    node_map: dict[str, dict[str, Any]],
    report: ValidationReport,
) -> None:
    technique_root = project_root / "content/techniques"
    catalog_schema_path = technique_root / "_schema/technique-catalog.schema.json"
    capability_schema_path = (
        technique_root / "_schema/species-technique-capabilities.schema.json"
    )
    rich_status_schema_path = technique_root / "_schema/shared-status-catalog.schema.json"
    team_effect_schema_path = (
        technique_root / "_schema/shared-team-effect-catalog.schema.json"
    )
    if not technique_root.exists():
        report.error(f"{technique_root}: shared technique directory is missing")
        return
    catalog_schema = load_json(catalog_schema_path, report)
    capability_schema = load_json(capability_schema_path, report)
    rich_status_schema = load_json(rich_status_schema_path, report)
    team_effect_schema = load_json(team_effect_schema_path, report)
    if (
        not isinstance(catalog_schema, dict)
        or not isinstance(capability_schema, dict)
        or not isinstance(rich_status_schema, dict)
        or not isinstance(team_effect_schema, dict)
    ):
        return

    catalog_path = technique_root / "shared-foundation-1.json"
    capability_path = technique_root / "pulseglass-capabilities-1.json"
    rich_status_path = technique_root / "shared-statuses-1.json"
    team_effect_path = technique_root / "shared-team-effects-1.json"
    catalog = load_json(catalog_path, report)
    capabilities = load_json(capability_path, report)
    rich_status_catalog = load_json(rich_status_path, report)
    team_effect_catalog = load_json(team_effect_path, report)
    if (
        not isinstance(catalog, dict)
        or not isinstance(capabilities, dict)
        or not isinstance(rich_status_catalog, dict)
        or not isinstance(team_effect_catalog, dict)
    ):
        return
    validate_against_schema(catalog, catalog_schema, str(catalog_path), report)
    validate_against_schema(capabilities, capability_schema, str(capability_path), report)
    validate_against_schema(
        rich_status_catalog, rich_status_schema, str(rich_status_path), report
    )
    validate_against_schema(
        team_effect_catalog, team_effect_schema, str(team_effect_path), report
    )

    if catalog.get("contentRelease") != capabilities.get("contentRelease"):
        report.error(f"{technique_root}: technique and capability content releases differ")
    if catalog.get("rulesetVersion") != capabilities.get("rulesetVersion"):
        report.error(f"{technique_root}: technique and capability ruleset versions differ")

    techniques = [item for item in catalog.get("techniques", []) if isinstance(item, dict)]
    technique_keys = [
        item["key"] for item in techniques if isinstance(item.get("key"), str)
    ]
    known_techniques = set(technique_keys)
    known_statuses = {
        value for value in catalog.get("statusKeys", []) if isinstance(value, str)
    }
    for duplicate in sorted(find_duplicate(technique_keys)):
        report.error(f"{catalog_path}: duplicate shared technique key {duplicate!r}")
    if len(technique_keys) != 40:
        report.error(f"{catalog_path}: expected exactly 40 shared techniques")

    pilot_keys: set[str] = set()
    for technique in techniques:
        technique_key = technique.get("key")
        target_pattern = technique.get("targetPattern")
        if technique.get("activationState") == "pilot" and isinstance(technique_key, str):
            pilot_keys.add(technique_key)
            if target_pattern not in {"self", "single_enemy"}:
                report.error(
                    f"{catalog_path}: pilot technique {technique_key!r} uses unsupported Phase 19 target {target_pattern!r}"
                )
        effects = [item for item in technique.get("effects", []) if isinstance(item, dict)]
        for effect in effects:
            effect_target = effect.get("targetPattern")
            terrain_side_effect = (
                effect.get("kind")
                in {
                    "set_field",
                    "clear_field",
                    "damage_obstacle",
                    "repair_obstacle",
                    "reinforce_obstacle",
                }
                and effect_target == "battlefield"
            )
            if effect_target not in {target_pattern, "self"} and not terrain_side_effect:
                report.error(
                    f"{catalog_path}: technique {technique_key!r} effect target {effect_target!r} does not match {target_pattern!r}"
                )
            if effect.get("kind") == "apply_status":
                status_key = effect.get("statusKey")
                if status_key not in known_statuses:
                    report.error(
                        f"{catalog_path}: technique {technique_key!r} references unknown catalog status {status_key!r}"
                    )
            if effect.get("kind") == "damage_obstacle":
                armour_penetration = effect.get("armourPenetration", 0)
                if not isinstance(armour_penetration, int) or not 0 <= armour_penetration <= 1000:
                    report.error(
                        f"{catalog_path}: technique {technique_key!r} damage_obstacle armourPenetration must be between 0 and 1000"
                    )
                structural_tags = effect.get("structuralTags", ["structural.generic"])
                if (
                    not isinstance(structural_tags, list)
                    or not 1 <= len(structural_tags) <= 8
                    or len(set(structural_tags)) != len(structural_tags)
                    or any(
                        not isinstance(tag, str)
                        or re.fullmatch(r"structural\.[a-z0-9_.-]+", tag) is None
                        for tag in structural_tags
                    )
                ):
                    report.error(
                        f"{catalog_path}: technique {technique_key!r} damage_obstacle structuralTags are invalid"
                    )
            if effect.get("kind") in {"repair_obstacle", "reinforce_obstacle"}:
                amount = effect.get("amount")
                maximum_targets = effect.get("maximumTargets")
                if not isinstance(amount, int) or not 1 <= amount <= 5000:
                    report.error(
                        f"{catalog_path}: technique {technique_key!r} {effect.get('kind')} amount must be between 1 and 5000"
                    )
                if not isinstance(maximum_targets, int) or not 1 <= maximum_targets <= 16:
                    report.error(
                        f"{catalog_path}: technique {technique_key!r} {effect.get('kind')} maximumTargets must be between 1 and 16"
                    )
                armour_steps = effect.get("armourSteps", 0)
                if effect.get("kind") == "reinforce_obstacle" and (
                    not isinstance(armour_steps, int) or not 0 <= armour_steps <= 3
                ):
                    report.error(
                        f"{catalog_path}: technique {technique_key!r} reinforce_obstacle armourSteps must be between 0 and 3"
                    )
    if len(pilot_keys) != 6:
        report.error(f"{catalog_path}: expected exactly six Phase 19 pilot techniques")

    expected_rich_technique_keys = {
        "technique.shared.body.quick_claw",
        "technique.shared.body.crushing_bite",
        "technique.shared.ember.cinder_spit",
        "technique.shared.current.pressure_jet",
        "technique.shared.gale.dive_breaker",
        "technique.shared.stone.quarry_slam",
        "technique.shared.ember.thermal_shell",
        "technique.shared.resonance.echo_bolt",
        "technique.shared.ember.wildfire_front",
        "technique.shared.current.high_tide",
        "technique.shared.gale.stormfront",
        "technique.shared.stone.unstable_ground",
        "technique.shared.bloom.overgrowth",
        "technique.shared.venom.miasma_basin",
    }
    activated_rich_technique_keys = {
        value
        for value in rich_status_catalog.get("activatedTechniqueKeys", [])
        if isinstance(value, str)
    }
    if activated_rich_technique_keys != expected_rich_technique_keys:
        report.error(
            f"{rich_status_path}: expected the reviewed fourteen-technique field activation set"
        )
    technique_by_key = {
        item["key"]: item
        for item in techniques
        if isinstance(item.get("key"), str)
    }
    rich_statuses = [
        item
        for item in rich_status_catalog.get("statuses", [])
        if isinstance(item, dict)
    ]
    rich_status_keys = [
        item["key"] for item in rich_statuses if isinstance(item.get("key"), str)
    ]
    for duplicate in sorted(find_duplicate(rich_status_keys)):
        report.error(f"{rich_status_path}: duplicate rich status key {duplicate!r}")
    if len(rich_status_keys) != 7:
        report.error(f"{rich_status_path}: expected exactly seven rich statuses")
    known_rich_statuses = set(rich_status_keys)
    for technique_key in activated_rich_technique_keys:
        technique = technique_by_key.get(technique_key)
        if technique is None:
            report.error(
                f"{rich_status_path}: activates unknown shared technique {technique_key!r}"
            )
            continue
        if technique.get("activationState") != "approved":
            report.error(
                f"{rich_status_path}: {technique_key!r} must remain approved until V2 runtime release"
            )
        if technique.get("targetPattern") not in {"self", "single_enemy", "battlefield"}:
            report.error(
                f"{rich_status_path}: {technique_key!r} uses unsupported rich-combat target"
            )
        for effect in technique.get("effects", []):
            if not isinstance(effect, dict):
                continue
            if (
                effect.get("kind") == "apply_status"
                and effect.get("statusKey") not in known_rich_statuses
            ):
                report.error(
                    f"{rich_status_path}: {technique_key!r} references undefined rich status {effect.get('statusKey')!r}"
                )
            if effect.get("kind") == "set_field":
                if (
                    technique.get("targetPattern") != "battlefield"
                    or effect.get("targetPattern") != "battlefield"
                ):
                    report.error(
                        f"{rich_status_path}: field technique {technique_key!r} must target the battlefield"
                    )
                duration_rounds = effect.get("durationRounds")
                if (
                    not isinstance(effect.get("fieldKey"), str)
                    or not isinstance(duration_rounds, int)
                    or duration_rounds <= 0
                ):
                    report.error(
                        f"{rich_status_path}: field technique {technique_key!r} requires fieldKey and positive durationRounds"
                    )
    for status in rich_statuses:
        status_key = status.get("key")
        for periodic_index, effect in enumerate(status.get("periodicEffects", [])):
            if not isinstance(effect, dict):
                continue
            amount = effect.get("amount")
            if effect.get("kind") == "modify_energy":
                if amount == 0:
                    report.error(
                        f"{rich_status_path}: {status_key!r} periodic effect {periodic_index} requires non-zero energy amount"
                    )
            elif not isinstance(amount, int) or amount <= 0:
                report.error(
                    f"{rich_status_path}: {status_key!r} periodic effect {periodic_index} requires positive amount"
                )
        for reaction_index, reaction in enumerate(status.get("contactReactions", [])):
            if not isinstance(reaction, dict):
                continue
            for effect_index, effect in enumerate(reaction.get("effects", [])):
                if not isinstance(effect, dict):
                    continue
                if effect.get("kind") != "apply_status":
                    report.error(
                        f"{rich_status_path}: {status_key!r} reaction {reaction_index}:{effect_index} uses unsupported effect"
                    )
                if effect.get("statusKey") not in known_rich_statuses:
                    report.error(
                        f"{rich_status_path}: {status_key!r} reaction references unknown status {effect.get('statusKey')!r}"
                    )

    expected_team_technique_keys = {
        "technique.shared.body.tail_sweep",
        "technique.shared.body.rallying_roar",
        "technique.shared.ember.cinder_spit",
        "technique.shared.ember.cinder_fan",
        "technique.shared.current.riptide_arc",
        "technique.shared.current.cooling_mist",
        "technique.shared.gale.crosswind_barrage",
        "technique.shared.gale.tailwind_path",
        "technique.shared.stone.faultline_wave",
        "technique.shared.stone.unstable_ground",
        "technique.shared.resonance.resonant_wave",
        "technique.shared.resonance.harmonic_lattice",
    }
    activated_team_technique_keys = {
        value
        for value in team_effect_catalog.get("activatedTechniqueKeys", [])
        if isinstance(value, str)
    }
    if activated_team_technique_keys != expected_team_technique_keys:
        report.error(
            f"{team_effect_path}: expected the reviewed twelve-technique bounded-team activation set"
        )
    team_rules = team_effect_catalog.get("teamRules", {})
    expected_team_limits = {
        "maximumPlayerCombatantsPerTeam": 4,
        "maximumComputerCombatantsPerTeam": 16,
        "maximumTotalCombatants": 20,
    }
    for key, expected in expected_team_limits.items():
        if team_rules.get(key) != expected:
            report.error(
                f"{team_effect_path}: {key} must equal {expected} for the bounded PvP/PvE contract"
            )
    required_shared_team_statuses = {
        value
        for value in team_effect_catalog.get("requiredSharedStatusKeys", [])
        if isinstance(value, str)
    }
    if required_shared_team_statuses != {"status.burning", "status.soaked"}:
        report.error(
            f"{team_effect_path}: team effects must reuse exactly Burning and Soaked from Phase 20"
        )
    if not required_shared_team_statuses.issubset(known_rich_statuses):
        report.error(
            f"{team_effect_path}: required shared team statuses are missing from the rich-status catalog"
        )
    team_statuses = [
        item
        for item in team_effect_catalog.get("statuses", [])
        if isinstance(item, dict)
    ]
    team_status_keys = [
        item["key"] for item in team_statuses if isinstance(item.get("key"), str)
    ]
    for duplicate in sorted(find_duplicate(team_status_keys)):
        report.error(f"{team_effect_path}: duplicate team status key {duplicate!r}")
    if len(team_status_keys) != 6:
        report.error(f"{team_effect_path}: expected exactly six team-owned statuses")
    if set(team_status_keys) & known_rich_statuses:
        report.error(
            f"{team_effect_path}: team-owned statuses must not duplicate Phase 20 status definitions"
        )
    for status in team_statuses:
        for key in (
            "fieldDamageResistanceBasisPoints",
            "fieldMovementResistanceBasisPoints",
        ):
            value = status.get(key, 0)
            if not isinstance(value, int) or not 0 <= value <= 10000:
                report.error(
                    f"{team_effect_path}: status {status.get('key')!r} {key} must be between 0 and 10000"
                )
    known_team_statuses = set(team_status_keys) | required_shared_team_statuses
    spatial_profiles = catalog.get("spatialProfiles", {})
    spatial_assignments = catalog.get("spatialAssignments", {})
    for technique_key in activated_team_technique_keys:
        technique = technique_by_key.get(technique_key)
        if technique is None:
            report.error(
                f"{team_effect_path}: activates unknown shared technique {technique_key!r}"
            )
            continue
        if technique.get("activationState") != "approved":
            report.error(
                f"{team_effect_path}: {technique_key!r} must remain approved until team runtime release"
            )
        target_pattern = technique.get("targetPattern")
        bounded_team_target = target_pattern in {
            "all_enemies",
            "all_party_allies",
            "all_allies",
            "battlefield",
        }
        if target_pattern == "single_enemy":
            profile_key = (
                spatial_assignments.get(technique_key)
                if isinstance(spatial_assignments, dict)
                else None
            )
            profile = (
                spatial_profiles.get(profile_key)
                if isinstance(spatial_profiles, dict) and isinstance(profile_key, str)
                else None
            )
            bounded_team_target = bool(
                isinstance(profile, dict)
                and profile.get("targeting") == "unit"
                and profile.get("shape") == "single"
                and profile.get("maximumTargets") == 1
                and isinstance(profile.get("projectileSpeedMilliTilesPerTick"), int)
                and profile.get("projectileSpeedMilliTilesPerTick", 0) > 0
                and isinstance(profile.get("projectileRadiusMilliTiles"), int)
                and profile.get("projectileRadiusMilliTiles", 0) > 0
                and profile.get("projectileCollision") in {"target_only", "first_enemy"}
            )
        if not bounded_team_target:
            report.error(
                f"{team_effect_path}: {technique_key!r} must use a bounded team target or a complete single-target projectile profile"
            )
        for effect in technique.get("effects", []):
            if not isinstance(effect, dict) or effect.get("kind") != "apply_status":
                continue
            if effect.get("statusKey") not in known_team_statuses:
                report.error(
                    f"{team_effect_path}: {technique_key!r} references undefined team status {effect.get('statusKey')!r}"
                )

    def compatible(technique: dict[str, Any], profile: dict[str, Any]) -> bool:
        capability_tags = {
            value
            for field in ("affinities", "anatomy")
            for value in profile.get(field, [])
            if isinstance(value, str)
        }
        compatibility = technique.get("compatibility")
        if not isinstance(compatibility, dict):
            return False
        required_all = {
            value for value in compatibility.get("requiredAll", []) if isinstance(value, str)
        }
        required_any = {
            value for value in compatibility.get("requiredAny", []) if isinstance(value, str)
        }
        forbidden = {
            value for value in compatibility.get("forbidden", []) if isinstance(value, str)
        }
        if not required_all.issubset(capability_tags):
            return False
        if required_any and capability_tags.isdisjoint(required_any):
            return False
        if not capability_tags.isdisjoint(forbidden):
            return False
        profile_forbidden = {
            value for value in profile.get("forbidden", []) if isinstance(value, str)
        }
        technique_tags = {
            value for value in technique.get("tags", []) if isinstance(value, str)
        }
        return profile_forbidden.isdisjoint(technique_tags)

    profiles = [item for item in capabilities.get("profiles", []) if isinstance(item, dict)]
    species_keys = [
        item["speciesKey"] for item in profiles if isinstance(item.get("speciesKey"), str)
    ]
    for duplicate in sorted(find_duplicate(species_keys)):
        report.error(f"{capability_path}: duplicate species capability profile {duplicate!r}")
    if len(species_keys) != 14:
        report.error(f"{capability_path}: expected 14 implemented combat species profiles")

    behavior_profile_keys = {
        "balanced",
        "support",
        "guardian",
        "striker",
        "controller",
        "artillery",
        "skirmisher",
        "terrain_specialist",
        "bruiser",
        "setup_striker",
    }
    for profile in profiles:
        species_key = profile.get("speciesKey")
        node = node_map.get(species_key) if isinstance(species_key, str) else None
        if node is None:
            report.error(f"{capability_path}: unknown capability species {species_key!r}")
            continue
        if node.get("stage") != profile.get("stage"):
            report.error(
                f"{capability_path}: capability stage for {species_key!r} does not match manifest"
            )
        if profile.get("behaviorProfileKey") not in behavior_profile_keys:
            report.error(
                f"{capability_path}: invalid behavior profile for {species_key!r}"
            )
        affinity_tags = {
            value for value in profile.get("affinities", []) if isinstance(value, str)
        }
        anatomy_tags = {
            value for value in profile.get("anatomy", []) if isinstance(value, str)
        }
        if not affinity_tags.isdisjoint(anatomy_tags):
            report.error(
                f"{capability_path}: affinity and anatomy tags overlap for {species_key!r}"
            )
        forbidden_tags = {
            value for value in profile.get("forbidden", []) if isinstance(value, str)
        }
        if not forbidden_tags.isdisjoint(affinity_tags | anatomy_tags):
            report.error(
                f"{capability_path}: forbidden tags conflict with capabilities for {species_key!r}"
            )
        actual = sorted(
            technique["key"]
            for technique in techniques
            if isinstance(technique.get("key"), str) and compatible(technique, profile)
        )
        expected = sorted(
            value
            for value in profile.get("expectedTechniqueKeys", [])
            if isinstance(value, str)
        )
        if actual != expected:
            report.error(
                f"{capability_path}: resolved compatibility drift for {species_key!r}; expected {expected!r}, got {actual!r}"
            )
        for technique_key in expected:
            if technique_key not in known_techniques:
                report.error(
                    f"{capability_path}: {species_key!r} expects unknown technique {technique_key!r}"
                )
        pilot_key = profile.get("pilotGrantTechniqueKey")
        if pilot_key not in actual:
            report.error(
                f"{capability_path}: pilot grant {pilot_key!r} is incompatible with {species_key!r}"
            )
        if pilot_key not in pilot_keys:
            report.error(
                f"{capability_path}: pilot grant {pilot_key!r} is not an active Phase 19 pilot"
            )

    for school in ("bloom", "venom"):
        prefix = f"technique.shared.{school}."
        if any(
            any(key.startswith(prefix) for key in profile.get("expectedTechniqueKeys", []))
            for profile in profiles
        ):
            report.error(
                f"{capability_path}: current Pulseglass profiles must not claim {school} techniques"
            )


def validate_health_rulesets(project_root: Path, report: ValidationReport) -> None:
    health_root = project_root / "content/health"
    schema_path = health_root / "_schema/health-ruleset.schema.json"
    if not health_root.exists():
        report.error(f"{health_root}: health ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    training_keys: set[str] = set()
    for care_path in sorted((project_root / "content/care").glob("*.json")):
        care = load_json(care_path, report)
        if not isinstance(care, dict):
            continue
        for training in care.get("trainingActivities", []):
            if isinstance(training, dict) and isinstance(training.get("key"), str):
                training_keys.add(training["key"])

    ruleset_keys: list[str] = []
    ruleset_paths = sorted(path for path in health_root.glob("*.json") if path.is_file())
    if not ruleset_paths:
        report.error(f"{health_root}: no health rulesets found")
        return

    for path in ruleset_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        if (data.get("contentRelease"), data.get("rulesetVersion")) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )

        conditions = [
            item for item in data.get("conditions", []) if isinstance(item, dict)
        ]
        treatments = [
            item for item in data.get("treatments", []) if isinstance(item, dict)
        ]
        condition_keys = [
            item["key"] for item in conditions if isinstance(item.get("key"), str)
        ]
        treatment_keys = [
            item["key"] for item in treatments if isinstance(item.get("key"), str)
        ]
        known_conditions = set(condition_keys)
        known_treatments = set(treatment_keys)
        for duplicate in sorted(find_duplicate(condition_keys)):
            report.error(f"{path}: duplicate health condition key {duplicate!r}")
        for duplicate in sorted(find_duplicate(treatment_keys)):
            report.error(f"{path}: duplicate health treatment key {duplicate!r}")

        for condition in conditions:
            condition_key = condition.get("key")
            trigger = condition.get("trigger")
            if isinstance(trigger, dict):
                action_key = trigger.get("actionKey")
                if action_key not in training_keys:
                    report.error(
                        f"{path}: condition {condition_key!r} references unknown training {action_key!r}"
                    )
            for treatment_key in condition.get("treatmentKeys", []):
                if treatment_key not in known_treatments:
                    report.error(
                        f"{path}: condition {condition_key!r} references unknown treatment {treatment_key!r}"
                    )

        for treatment in treatments:
            treatment_key = treatment.get("key")
            for condition_key in treatment.get("eligibleConditionKeys", []):
                if condition_key not in known_conditions:
                    report.error(
                        f"{path}: treatment {treatment_key!r} references unknown condition {condition_key!r}"
                    )

    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate health ruleset key {duplicate!r}")


def validate_sanitation_rulesets(project_root: Path, report: ValidationReport) -> None:
    sanitation_root = project_root / "content/sanitation"
    schema_path = sanitation_root / "_schema/sanitation-ruleset.schema.json"
    if not sanitation_root.exists():
        report.error(f"{sanitation_root}: sanitation ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    food_keys: set[str] = set()
    for care_path in sorted((project_root / "content/care").glob("*.json")):
        care = load_json(care_path, report)
        if not isinstance(care, dict):
            continue
        for food in care.get("foods", []):
            if isinstance(food, dict) and isinstance(food.get("key"), str):
                food_keys.add(food["key"])

    ruleset_keys: list[str] = []
    paths = sorted(path for path in sanitation_root.glob("*.json") if path.is_file())
    if not paths:
        report.error(f"{sanitation_root}: no sanitation rulesets found")
        return
    for path in paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        if (data.get("contentRelease"), data.get("rulesetVersion")) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )
        minimum = data.get("spawnDelayMinimumSeconds")
        maximum = data.get("spawnDelayMaximumSeconds")
        if isinstance(minimum, int) and isinstance(maximum, int) and maximum < minimum:
            report.error(f"{path}: maximum waste-spawn delay is below the minimum")
        stale = data.get("staleAfterSeconds")
        decomposing = data.get("decomposingAfterSeconds")
        if isinstance(stale, int) and isinstance(decomposing, int) and decomposing <= stale:
            report.error(f"{path}: decomposition must begin after stale waste")
        source_keys: list[str] = []
        for source in data.get("digestionSources", []):
            if not isinstance(source, dict):
                continue
            food_key = source.get("foodKey")
            if isinstance(food_key, str):
                source_keys.append(food_key)
                if food_key not in food_keys:
                    report.error(
                        f"{path}: sanitation digestion source references unknown food {food_key!r}"
                    )
        for duplicate in sorted(find_duplicate(source_keys)):
            report.error(f"{path}: duplicate sanitation food key {duplicate!r}")
        waste_keys = [
            item["key"]
            for item in data.get("wasteKinds", [])
            if isinstance(item, dict) and isinstance(item.get("key"), str)
        ]
        for duplicate in sorted(find_duplicate(waste_keys)):
            report.error(f"{path}: duplicate waste key {duplicate!r}")
        call = data.get("careCall")
        if isinstance(call, dict) and call.get("canGenerateCareMistake") is not False:
            report.error(f"{path}: sanitation call must not generate a Care Mistake")
    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate sanitation ruleset key {duplicate!r}")


def validate_injury_rulesets(
    project_root: Path, node_map: dict[str, dict[str, Any]], report: ValidationReport
) -> None:
    injury_root = project_root / "content/injury"
    schema_path = injury_root / "_schema/injury-ruleset.schema.json"
    if not injury_root.exists():
        report.error(f"{injury_root}: injury ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    combat_species: set[str] = set()
    for combat_path in sorted((project_root / "content/combat").glob("*.json")):
        combat = load_json(combat_path, report)
        if not isinstance(combat, dict):
            continue
        for profile in combat.get("combatantProfiles", []):
            if isinstance(profile, dict) and isinstance(profile.get("speciesKey"), str):
                combat_species.add(profile["speciesKey"])

    ruleset_keys: list[str] = []
    paths = sorted(path for path in injury_root.glob("*.json") if path.is_file())
    if not paths:
        report.error(f"{injury_root}: no injury rulesets found")
        return
    for path in paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        if (data.get("contentRelease"), data.get("rulesetVersion")) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )

        injuries = [item for item in data.get("injuries", []) if isinstance(item, dict)]
        treatments = [item for item in data.get("treatments", []) if isinstance(item, dict)]
        wounds = [item for item in data.get("permanentWounds", []) if isinstance(item, dict)]
        injury_keys = [item["key"] for item in injuries if isinstance(item.get("key"), str)]
        treatment_keys = [
            item["key"] for item in treatments if isinstance(item.get("key"), str)
        ]
        wound_keys = [item["key"] for item in wounds if isinstance(item.get("key"), str)]
        known_injuries = set(injury_keys)
        known_treatments = set(treatment_keys)
        known_wounds = set(wound_keys)
        for duplicate in sorted(find_duplicate(injury_keys)):
            report.error(f"{path}: duplicate injury key {duplicate!r}")
        for duplicate in sorted(find_duplicate(treatment_keys)):
            report.error(f"{path}: duplicate injury treatment key {duplicate!r}")
        for duplicate in sorted(find_duplicate(wound_keys)):
            report.error(f"{path}: duplicate permanent wound key {duplicate!r}")
        for injury in injuries:
            injury_key = injury.get("key")
            wound_key = injury.get("permanentWoundKey")
            if wound_key not in known_wounds:
                report.error(
                    f"{path}: injury {injury_key!r} references unknown permanent wound {wound_key!r}"
                )
            for treatment_key in injury.get("treatmentKeys", []):
                if treatment_key not in known_treatments:
                    report.error(
                        f"{path}: injury {injury_key!r} references unknown treatment {treatment_key!r}"
                    )
        for treatment in treatments:
            for injury_key in treatment.get("eligibleInjuryKeys", []):
                if injury_key not in known_injuries:
                    report.error(
                        f"{path}: injury treatment references unknown injury {injury_key!r}"
                    )
        for wound in wounds:
            for injury_key in wound.get("sourceInjuryKeys", []):
                if injury_key not in known_injuries:
                    report.error(
                        f"{path}: permanent wound references unknown injury {injury_key!r}"
                    )

        anatomy_species: list[str] = []
        for profile in data.get("anatomyProfiles", []):
            if not isinstance(profile, dict):
                continue
            profile_key = profile.get("key")
            for species_key in profile.get("speciesKeys", []):
                if not isinstance(species_key, str):
                    continue
                anatomy_species.append(species_key)
                if species_key not in combat_species or species_key not in node_map:
                    report.error(
                        f"{path}: injury anatomy {profile_key!r} references unknown combat species {species_key!r}"
                    )
        for duplicate in sorted(find_duplicate(anatomy_species)):
            report.error(f"{path}: species {duplicate!r} appears in multiple injury anatomy profiles")
        for species_key in sorted(combat_species - set(anatomy_species)):
            report.error(f"{path}: missing injury anatomy profile for {species_key!r}")
        call = data.get("careCall")
        if isinstance(call, dict) and call.get("canGenerateCareMistake") is not False:
            report.error(f"{path}: injury call must not generate a Care Mistake")
    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate injury ruleset key {duplicate!r}")


def validate_lifecycle_rulesets(project_root: Path, report: ValidationReport) -> None:
    lifecycle_root = project_root / "content/lifecycle"
    schema_path = lifecycle_root / "_schema/lifecycle-ruleset.schema.json"
    if not lifecycle_root.exists():
        report.error(f"{lifecycle_root}: lifecycle ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    ruleset_keys: list[str] = []
    ruleset_paths = sorted(path for path in lifecycle_root.glob("*.json") if path.is_file())
    if not ruleset_paths:
        report.error(f"{lifecycle_root}: no lifecycle rulesets found")
        return

    for path in ruleset_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        if (data.get("contentRelease"), data.get("rulesetVersion")) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )

        biological_age = data.get("biologicalAge")
        if isinstance(biological_age, dict):
            thresholds = [
                biological_age.get("matureAgeSeconds"),
                biological_age.get("seniorAgeSeconds"),
                biological_age.get("frailAgeSeconds"),
                biological_age.get("naturalDeathAgeSeconds"),
            ]
            if all(isinstance(value, int) for value in thresholds) and thresholds != sorted(
                thresholds
            ):
                report.error(f"{path}: biological age thresholds must be increasing")
            if len(set(value for value in thresholds if isinstance(value, int))) != len(
                thresholds
            ):
                report.error(f"{path}: biological age thresholds must be strictly increasing")

        rescue = data.get("rescue")
        if isinstance(rescue, dict):
            maximum = rescue.get("maximumPointsPerInput")
            required = rescue.get("requiredPoints")
            if isinstance(maximum, int) and isinstance(required, int) and maximum > required:
                report.error(f"{path}: maximum rescue input exceeds required rescue points")

    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate lifecycle ruleset key {duplicate!r}")


def validate_rest_rulesets(project_root: Path, report: ValidationReport) -> None:
    rest_root = project_root / "content/rest"
    schema_path = rest_root / "_schema/rest-ruleset.schema.json"
    if not rest_root.exists():
        report.error(f"{rest_root}: rest ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    ruleset_keys: list[str] = []
    ruleset_paths = sorted(path for path in rest_root.glob("*.json") if path.is_file())
    if not ruleset_paths:
        report.error(f"{rest_root}: no rest rulesets found")
        return
    for path in ruleset_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        if (data.get("contentRelease"), data.get("rulesetVersion")) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )
        active = data.get("activeDurationMinutes")
        resting = data.get("restDurationMinutes")
        if isinstance(active, int) and isinstance(resting, int) and active + resting != 1440:
            report.error(f"{path}: active and rest windows must total 1440 minutes")

    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate rest ruleset key {duplicate!r}")


def validate_progression_rulesets(project_root: Path, report: ValidationReport) -> None:
    progression_root = project_root / "content/progression"
    schema_path = progression_root / "_schema/progression-ruleset.schema.json"
    if not progression_root.exists():
        report.error(f"{progression_root}: progression ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    encounter_keys: set[str] = set()
    technique_keys: set[str] = set()
    eligible_techniques_by_species: dict[str, set[str]] = {}
    initial_techniques_by_species: dict[str, set[str]] = {}
    for combat_path in sorted((project_root / "content/combat").glob("*.json")):
        combat = load_json(combat_path, report)
        if not isinstance(combat, dict):
            continue
        for technique in combat.get("techniques", []):
            if isinstance(technique, dict) and isinstance(technique.get("key"), str):
                technique_keys.add(technique["key"])
        for profile in combat.get("combatantProfiles", []):
            if not isinstance(profile, dict) or not isinstance(profile.get("speciesKey"), str):
                continue
            species_key = profile["speciesKey"]
            eligible_techniques_by_species[species_key] = {
                value for value in profile.get("techniqueKeys", []) if isinstance(value, str)
            }
            initial_techniques_by_species[species_key] = {
                value
                for value in profile.get("initialTechniqueKeys", [])
                if isinstance(value, str)
            }
        for encounter in combat.get("practiceEncounters", []):
            if isinstance(encounter, dict) and isinstance(encounter.get("key"), str):
                encounter_keys.add(encounter["key"])

    ruleset_keys: list[str] = []
    ruleset_paths = sorted(path for path in progression_root.glob("*.json") if path.is_file())
    if not ruleset_paths:
        report.error(f"{progression_root}: no progression rulesets found")
        return

    for path in ruleset_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        if (data.get("contentRelease"), data.get("rulesetVersion")) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )

        levels = [item for item in data.get("levels", []) if isinstance(item, dict)]
        if levels:
            first = levels[0]
            if first.get("level") != 1 or first.get("minimumExperience") != 0:
                report.error(f"{path}: levels must start at level 1 with zero experience")
            previous_level = 0
            previous_experience = -1
            for level in levels:
                current_level = level.get("level")
                current_experience = level.get("minimumExperience")
                if not isinstance(current_level, int) or current_level != previous_level + 1:
                    report.error(f"{path}: progression levels must be consecutive")
                    break
                if (
                    not isinstance(current_experience, int)
                    or current_experience <= previous_experience
                ):
                    report.error(
                        f"{path}: progression experience thresholds must increase strictly"
                    )
                    break
                previous_level = current_level
                previous_experience = current_experience
            if data.get("maximumLevel") != levels[-1].get("level"):
                report.error(f"{path}: maximumLevel must equal the final configured level")

        reward_keys: list[str] = []
        for reward in data.get("rewards", []):
            if not isinstance(reward, dict):
                continue
            reward_key = reward.get("key")
            if isinstance(reward_key, str):
                reward_keys.append(reward_key)
            if reward.get("sourceKind") == "practice_battle":
                source_key = reward.get("sourceKey")
                if source_key not in encounter_keys:
                    report.error(
                        f"{path}: progression reward {reward_key!r} references unknown encounter {source_key!r}"
                    )
        for duplicate in sorted(find_duplicate(reward_keys)):
            report.error(f"{path}: duplicate progression reward key {duplicate!r}")

        unlock_keys: list[str] = []
        unlock_targets: list[str] = []
        maximum_level = data.get("maximumLevel")
        for unlock in data.get("techniqueUnlocks", []):
            if not isinstance(unlock, dict):
                continue
            unlock_key = unlock.get("key")
            species_key = unlock.get("speciesKey")
            technique_key = unlock.get("techniqueKey")
            required_level = unlock.get("requiredLevel")
            if isinstance(unlock_key, str):
                unlock_keys.append(unlock_key)
            if isinstance(species_key, str) and isinstance(technique_key, str):
                unlock_targets.append(f"{species_key}:{technique_key}")
            if technique_key not in technique_keys:
                report.error(
                    f"{path}: technique unlock {unlock_key!r} references unknown technique {technique_key!r}"
                )
            eligible = eligible_techniques_by_species.get(species_key, set())
            initial = initial_techniques_by_species.get(species_key, set())
            if technique_key not in eligible:
                report.error(
                    f"{path}: technique unlock {unlock_key!r} is not eligible for species {species_key!r}"
                )
            if technique_key in initial:
                report.error(
                    f"{path}: technique unlock {unlock_key!r} references an initial technique"
                )
            if (
                not isinstance(required_level, int)
                or not isinstance(maximum_level, int)
                or required_level < 2
                or required_level > maximum_level
            ):
                report.error(
                    f"{path}: technique unlock {unlock_key!r} has an invalid required level"
                )
        for duplicate in sorted(find_duplicate(unlock_keys)):
            report.error(f"{path}: duplicate technique unlock key {duplicate!r}")
        for duplicate in sorted(find_duplicate(unlock_targets)):
            report.error(f"{path}: duplicate species/technique unlock target {duplicate!r}")

    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate progression ruleset key {duplicate!r}")


def validate_library_rulesets(project_root: Path, report: ValidationReport) -> None:
    library_root = project_root / "content/library"
    schema_path = library_root / "_schema/library-ruleset.schema.json"
    if not library_root.exists():
        report.error(f"{library_root}: library ruleset directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_keys: set[str] = set()
    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if not isinstance(starter, dict):
            continue
        release = starter.get("contentRelease")
        version = starter.get("rulesetVersion")
        if isinstance(release, str) and isinstance(version, str):
            starter_pairs.add((release, version))
        for entry in starter.get("starters", []):
            if isinstance(entry, dict) and isinstance(entry.get("key"), str):
                starter_keys.add(entry["key"])

    ruleset_paths = sorted(path for path in library_root.glob("*.json") if path.is_file())
    if not ruleset_paths:
        report.error(f"{library_root}: no library rulesets found")
        return

    ruleset_keys: list[str] = []
    for path in ruleset_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        key = data.get("rulesetKey")
        if isinstance(key, str):
            ruleset_keys.append(key)
        if (data.get("contentRelease"), data.get("rulesetVersion")) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )

        milestone_keys: list[str] = []
        raising_total = data.get("baseRaisingSlots", 0)
        library_total = data.get("baseLibrarySlots", 0)
        for milestone in data.get("milestones", []):
            if not isinstance(milestone, dict):
                continue
            milestone_key = milestone.get("key")
            if isinstance(milestone_key, str):
                milestone_keys.append(milestone_key)
            if milestone.get("raisingSlotsDelta") != 1 or milestone.get("librarySlotsDelta") != 4:
                report.error(f"{path}: each milestone must add 1 raising slot and 4 library slots")
            raising_total += milestone.get("raisingSlotsDelta", 0)
            library_total += milestone.get("librarySlotsDelta", 0)
        for duplicate in sorted(find_duplicate(milestone_keys)):
            report.error(f"{path}: duplicate library milestone key {duplicate!r}")
        if raising_total != data.get("maximumRaisingSlots"):
            report.error(f"{path}: milestone path must reach maximumRaisingSlots exactly")
        if library_total != data.get("maximumLibrarySlots"):
            report.error(f"{path}: milestone path must reach maximumLibrarySlots exactly")

        companion = data.get("tutorialCompanionEgg")
        if isinstance(companion, dict):
            if companion.get("milestoneKey") not in milestone_keys:
                report.error(f"{path}: tutorial companion milestoneKey is unknown")
            if companion.get("starterKey") not in starter_keys:
                report.error(f"{path}: tutorial companion starterKey is unknown")

    for duplicate in sorted(find_duplicate(ruleset_keys)):
        report.error(f"duplicate library ruleset key {duplicate!r}")


def validate_evolution_growth_rulesets(
    project_root: Path,
    node_map: dict[str, dict[str, Any]],
    route_map: dict[str, dict[str, Any]],
    report: ValidationReport,
) -> None:
    line_root = project_root / "content/evolution-lines/pulseglass"
    schema_path = project_root / "content/evolution-lines/_schema/evolution-growth-ruleset.schema.json"
    ruleset_path = line_root / "growth-ruleset.json"
    schema = load_json(schema_path, report)
    ruleset = load_json(ruleset_path, report)
    if not isinstance(schema, dict) or not isinstance(ruleset, dict):
        return
    validate_against_schema(ruleset, schema, str(ruleset_path), report)

    seen_species: set[str] = set()
    for index, form in enumerate(ruleset.get("forms", [])):
        if not isinstance(form, dict):
            continue
        prefix = f"{ruleset_path}.forms[{index}]"
        species_key = form.get("sourceSpeciesKey")
        if not isinstance(species_key, str):
            continue
        if species_key in seen_species:
            report.error(f"{prefix}: duplicate sourceSpeciesKey {species_key!r}")
        seen_species.add(species_key)
        node = node_map.get(species_key)
        if node is None:
            report.error(f"{prefix}: references unknown species {species_key!r}")
            continue
        if form.get("stage") != node.get("stage"):
            report.error(
                f"{prefix}: stage {form.get('stage')!r} does not match manifest stage {node.get('stage')!r}"
            )
        fallback = form.get("fallbackRouteKey")
        if isinstance(fallback, str):
            route = route_map.get(fallback)
            if route is None or route.get("from") != species_key:
                report.error(
                    f"{prefix}: fallback route {fallback!r} is not a manifest route from {species_key!r}"
                )

    blinkseed = next(
        (
            form
            for form in ruleset.get("forms", [])
            if isinstance(form, dict) and form.get("sourceSpeciesKey") == "species.blinkseed"
        ),
        None,
    )
    if not isinstance(blinkseed, dict) or blinkseed.get("enabled") is not True:
        report.error(f"{ruleset_path}: automatic Blinkseed growth must be enabled")
    if ruleset.get("pauseWhileResting") is not True:
        report.error(f"{ruleset_path}: pauseWhileResting must remain enabled")
    if ruleset.get("rulesetVersion") != "pulseglass-foundation-1":
        report.error(f"{ruleset_path}: rulesetVersion must match the active foundation ruleset")
    if ruleset.get("contentRelease") != "pulseglass-foundation-1":
        report.error(f"{ruleset_path}: contentRelease must match the active foundation release")


def validate_random_event_catalogs(
    project_root: Path,
    manifest: dict,
    node_map: dict[str, dict],
    route_map: dict[str, dict],
    report: ValidationReport,
) -> None:
    events_root = project_root / "content/events"
    schema_path = events_root / "_schema/random-event-catalog.schema.json"
    if not events_root.exists():
        report.error(f"{events_root}: random-event catalog directory is missing")
        return
    schema = load_json(schema_path, report)
    if not isinstance(schema, dict):
        return

    starter_pairs: set[tuple[str, str]] = set()
    for starter_path in sorted((project_root / "content/starters").glob("*.json")):
        starter = load_json(starter_path, report)
        if isinstance(starter, dict):
            release = starter.get("contentRelease")
            version = starter.get("rulesetVersion")
            if isinstance(release, str) and isinstance(version, str):
                starter_pairs.add((release, version))

    operator_capabilities = {
        "journal_observation": "journal",
        "research_clue": "research",
        "care_delta": "care",
        "personality_impulse": "personality",
        "bond_event": "bond",
        "environment_exposure": "environment",
        "evolution_evidence": "evolution",
        "growth_timer_delta": "growth_timer",
        "item_grant": "inventory",
        "health_condition": "health",
        "injury": "health",
        "lifespan_delta": "lifespan",
    }
    active_capabilities = {
        "journal",
        "research",
        "care",
        "personality",
        "bond",
        "environment",
        "evolution",
        "growth_timer",
    }

    def collect_definition_keys(directory: str, collection: str) -> set[str]:
        keys: set[str] = set()
        for definition_path in sorted((project_root / directory).glob("*.json")):
            definition = load_json(definition_path, report)
            if not isinstance(definition, dict):
                continue
            for item in definition.get(collection, []):
                if isinstance(item, dict) and isinstance(item.get("key"), str):
                    keys.add(item["key"])
        return keys

    bond_event_keys = collect_definition_keys("content/bond", "events")
    personality_impulse_keys = collect_definition_keys("content/personality", "impulses")
    environment_exposure_keys = collect_definition_keys("content/environment", "exposures")
    line_key = manifest.get("lineKey")
    catalog_keys: list[str] = []
    all_event_keys: list[str] = []
    prior_references: list[tuple[Path, str]] = []
    foundation_scopes: set[str] = set()
    foundation_has_line = False
    foundation_has_pollen = False

    catalog_paths = sorted(path for path in events_root.glob("*.json") if path.is_file())
    if not catalog_paths:
        report.error(f"{events_root}: no random-event catalogs found")
        return

    for path in catalog_paths:
        data = load_json(path, report)
        if not isinstance(data, dict):
            continue
        validate_against_schema(data, schema, str(path), report)
        catalog_key = data.get("catalogKey")
        if isinstance(catalog_key, str):
            catalog_keys.append(catalog_key)
        release = data.get("contentRelease")
        version = data.get("rulesetVersion")
        if (release, version) not in starter_pairs:
            report.error(
                f"{path}: contentRelease/rulesetVersion does not match a starter catalog"
            )
        if data.get("catalogVersion") != version:
            report.error(f"{path}: catalogVersion must match rulesetVersion")

        enabled_capabilities = set(data.get("enabledOutcomeCapabilities", []))
        for capability in sorted(enabled_capabilities - active_capabilities):
            report.error(
                f"{path}: outcome capability {capability!r} is reserved until its owning gameplay domain is enabled"
            )
        event_keys: list[str] = []
        for event in data.get("events", []):
            if not isinstance(event, dict):
                continue
            event_key = event.get("key")
            if isinstance(event_key, str):
                event_keys.append(event_key)
                all_event_keys.append(event_key)
            primary_scope = event.get("primaryScope")
            eligibility = event.get("eligibility")
            if not isinstance(eligibility, dict):
                continue

            stages = set(eligibility.get("stages", []))
            species_keys = eligibility.get("speciesKeys", [])
            origin_line_keys = eligibility.get("originLineKeys", [])
            required_route_keys = eligibility.get("requiredRouteKeys", [])
            required_prior_keys = eligibility.get("requiredPriorEventKeys", [])
            excluded_prior_keys = eligibility.get("excludedPriorEventKeys", [])
            context = eligibility.get("context", {})

            for species_key in species_keys:
                if not isinstance(species_key, str):
                    continue
                node = node_map.get(species_key)
                if node is None:
                    report.error(f"{path}: random event references unknown species {species_key!r}")
                    continue
                stage = node.get("stage")
                if stages and stage not in stages:
                    report.error(
                        f"{path}: random event {event_key!r} excludes canonical stage {stage!r} of {species_key!r}"
                    )
            for origin_line_key in origin_line_keys:
                if origin_line_key != line_key:
                    report.error(
                        f"{path}: random event references unknown origin line {origin_line_key!r}"
                    )
            for route_key in required_route_keys:
                if route_key not in route_map:
                    report.error(f"{path}: random event references unknown route {route_key!r}")
            for prior_key in [*required_prior_keys, *excluded_prior_keys]:
                if isinstance(prior_key, str):
                    prior_references.append((path, prior_key))
            overlap = set(required_prior_keys) & set(excluded_prior_keys)
            for prior_key in sorted(overlap):
                report.error(
                    f"{path}: prior event {prior_key!r} cannot be both required and excluded"
                )

            selector_present = {
                "universal": True,
                "stage": bool(stages),
                "origin_line": bool(origin_line_keys),
                "species": bool(species_keys),
                "route_history": bool(required_route_keys or required_prior_keys),
                "contextual": isinstance(context, dict)
                and any(bool(context.get(key, [])) for key in (
                    "habitatKeys",
                    "regionKeys",
                    "seasonKeys",
                    "expeditionStates",
                    "healthStates",
                )),
            }
            if primary_scope in selector_present and not selector_present[primary_scope]:
                report.error(
                    f"{path}: primary scope {primary_scope!r} requires a matching selector"
                )

            shape = event.get("shape")
            choices = event.get("choices", [])
            automatic_outcomes = event.get("automaticOutcomes", [])
            response_window = event.get("responseWindowSeconds")
            default_choice = event.get("defaultChoiceKey")
            choice_keys = [
                choice.get("key")
                for choice in choices
                if isinstance(choice, dict) and isinstance(choice.get("key"), str)
            ]
            if len(choice_keys) != len(set(choice_keys)):
                report.error(f"{path}: event {event_key!r} has duplicate choice keys")
            if shape in {"choice", "timed_choice"}:
                if not 2 <= len(choices) <= 4:
                    report.error(
                        f"{path}: event {event_key!r} must define two to four choices"
                    )
                if automatic_outcomes:
                    report.error(
                        f"{path}: choice event {event_key!r} must not define automatic outcomes"
                    )
            else:
                if choices:
                    report.error(f"{path}: event {event_key!r} must not define choices")
                if not automatic_outcomes:
                    report.error(f"{path}: event {event_key!r} must define an automatic outcome")
            if shape == "timed_choice":
                if not isinstance(response_window, int) or response_window <= 0:
                    report.error(
                        f"{path}: timed event {event_key!r} requires a positive response window"
                    )
                if default_choice not in choice_keys:
                    report.error(
                        f"{path}: timed event {event_key!r} requires a legal default choice"
                    )
            elif response_window is not None or default_choice is not None:
                report.error(
                    f"{path}: only timed events may define a response window or default choice"
                )

            outcomes = list(automatic_outcomes)
            for choice in choices:
                if isinstance(choice, dict):
                    outcomes.extend(choice.get("outcomes", []))
            for outcome in outcomes:
                if not isinstance(outcome, dict):
                    continue
                operator = outcome.get("operator")
                capability = operator_capabilities.get(operator)
                if capability is not None and capability not in enabled_capabilities:
                    report.error(
                        f"{path}: event {event_key!r} uses disabled outcome capability {capability!r}"
                    )
                if operator == "personality_impulse":
                    impulse_key = outcome.get("impulseKey")
                    if impulse_key not in personality_impulse_keys:
                        report.error(
                            f"{path}: event {event_key!r} references unknown personality impulse {impulse_key!r}"
                        )
                elif operator == "bond_event":
                    bond_event_key = outcome.get("eventKey")
                    if bond_event_key not in bond_event_keys:
                        report.error(
                            f"{path}: event {event_key!r} references unknown bond event {bond_event_key!r}"
                        )
                elif operator == "environment_exposure":
                    exposure_key = outcome.get("exposureKey")
                    if exposure_key not in environment_exposure_keys:
                        report.error(
                            f"{path}: event {event_key!r} references unknown environment exposure {exposure_key!r}"
                        )

            if data.get("catalogVersion") == "pulseglass-foundation-1":
                if isinstance(primary_scope, str):
                    foundation_scopes.add(primary_scope)
                if primary_scope == "origin_line" and line_key in origin_line_keys:
                    foundation_has_line = True
                if primary_scope == "species" and "species.pollen" in species_keys:
                    foundation_has_pollen = True

        for duplicate in sorted(find_duplicate(event_keys)):
            report.error(f"{path}: duplicate random-event key {duplicate!r}")

    for duplicate in sorted(find_duplicate(catalog_keys)):
        report.error(f"duplicate random-event catalog key {duplicate!r}")
    for duplicate in sorted(find_duplicate(all_event_keys)):
        report.error(f"duplicate global random-event key {duplicate!r}")
    known_event_keys = set(all_event_keys)
    for path, prior_key in prior_references:
        if prior_key not in known_event_keys:
            report.error(f"{path}: random event references unknown prior event {prior_key!r}")
    if "universal" not in foundation_scopes:
        report.error("foundation random-event catalog must include a universal definition")
    if not foundation_has_line:
        report.error("foundation random-event catalog must include a Pulseglass origin-line definition")
    if not foundation_has_pollen:
        report.error("foundation random-event catalog must include a Pollen species definition")


def validate_project(project_root: Path) -> ValidationReport:
    project_root = project_root.resolve()
    report = ValidationReport()
    line_root = project_root / "content/evolution-lines/pulseglass"
    manifest_path = line_root / "manifest.json"
    schema_path = project_root / "content/evolution-lines/_schema/evolution-line.schema.json"

    manifest = load_json(manifest_path, report)
    schema = load_json(schema_path, report)
    if manifest is None or schema is None:
        return report
    validate_against_schema(manifest, schema, str(manifest_path), report)

    nodes = manifest.get("nodes", [])
    routes = manifest.get("routes", [])
    node_keys = [node.get("key") for node in nodes if isinstance(node.get("key"), str)]
    route_keys = [route.get("key") for route in routes if isinstance(route.get("key"), str)]
    for duplicate in sorted(find_duplicate(node_keys)):
        report.error(f"duplicate node key {duplicate!r}")
    for duplicate in sorted(find_duplicate(route_keys)):
        report.error(f"duplicate route key {duplicate!r}")

    node_map = {node.get("key"): node for node in nodes if isinstance(node.get("key"), str)}
    route_map = {route.get("key"): route for route in routes if isinstance(route.get("key"), str)}
    incoming: dict[str, list[str]] = {key: [] for key in node_map}
    outgoing: dict[str, list[str]] = {key: [] for key in node_map}
    for route in routes:
        source, target = route.get("from"), route.get("to")
        if source not in node_map:
            report.error(f"{manifest_path}: route {route.get('key')!r} has missing source {source!r}")
        if target not in node_map:
            report.error(f"{manifest_path}: route {route.get('key')!r} has missing target {target!r}")
        if source in node_map and target in node_map:
            outgoing[source].append(target)
            incoming[target].append(source)
            source_stage = node_map[source].get("stage")
            target_stage = node_map[target].get("stage")
            if source_stage in STAGES and target_stage in STAGES and STAGES.index(target_stage) <= STAGES.index(source_stage):
                report.error(f"{manifest_path}: route {route.get('key')!r} does not move to a later stage")

    for node in nodes:
        key = node.get("key")
        document = node.get("document")
        if not isinstance(document, str):
            continue
        document_path = line_root / document
        parsed = parse_frontmatter(document_path, report)
        if parsed is None:
            continue
        frontmatter, body = parsed
        comparisons = {
            "stableKey": key,
            "lineKey": manifest.get("lineKey"),
            "stage": node.get("stage"),
            "alignment": node.get("alignment"),
            "primaryRole": node.get("primaryRole"),
            "secondaryRoles": node.get("secondaryRoles", []),
            "previousForms": incoming.get(key, []),
            "nextForms": outgoing.get(key, []),
            "assetDirectory": node.get("assetDirectory"),
        }
        for field_name, expected in comparisons.items():
            if frontmatter.get(field_name) != expected:
                report.error(
                    f"{document_path}: frontmatter {field_name}={frontmatter.get(field_name)!r}; expected {expected!r}"
                )
        for section in CORE_SECTIONS:
            if section not in body:
                report.error(f"{document_path}: missing required section {section!r}")
        missing_full = [section for section in FULL_SECTIONS if section not in body]
        if key in FIRST_SESSION_KEYS:
            for section in missing_full:
                report.error(f"{document_path}: frozen first-session brief is missing {section!r}")
        else:
            for section in missing_full:
                report.warning(f"{document_path}: concept record is missing template section {section!r}")

        asset_directory = node.get("assetDirectory")
        if isinstance(asset_directory, str):
            asset_path = line_root / asset_directory
            if not asset_path.is_dir():
                report.error(f"{asset_path}: asset directory declared by {key!r} is missing")
            elif not (asset_path / "README.md").is_file():
                report.error(f"{asset_path}: asset workspace README.md is missing")

    requirement_sets = validate_requirements(project_root, line_root, set(route_keys), report)
    validate_starter_catalogs(project_root, manifest, node_map, route_map, requirement_sets, report)
    validate_care_rulesets(project_root, report)
    validate_care_call_rulesets(project_root, node_map, report)
    validate_bond_rulesets(project_root, report)
    validate_personality_rulesets(project_root, report)
    validate_environment_rulesets(project_root, report)
    validate_combat_rulesets(project_root, node_map, report)
    validate_shared_technique_catalogs(project_root, node_map, report)
    validate_health_rulesets(project_root, report)
    validate_sanitation_rulesets(project_root, report)
    validate_injury_rulesets(project_root, node_map, report)
    validate_lifecycle_rulesets(project_root, report)
    validate_rest_rulesets(project_root, report)
    validate_progression_rulesets(project_root, report)
    validate_library_rulesets(project_root, report)
    validate_evolution_growth_rulesets(project_root, node_map, route_map, report)
    validate_random_event_catalogs(project_root, manifest, node_map, route_map, report)
    validate_markdown_links(project_root, report)
    return report


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project_root", nargs="?", default=".", type=Path)
    parser.add_argument("--warnings-as-errors", action="store_true")
    args = parser.parse_args(argv)
    report = validate_project(args.project_root)
    for warning in report.warnings:
        print(f"WARNING: {warning}")
    for error in report.errors:
        print(f"ERROR: {error}")
    print(f"Validation complete: {len(report.errors)} error(s), {len(report.warnings)} warning(s)")
    if report.errors or (args.warnings_as_errors and report.warnings):
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
