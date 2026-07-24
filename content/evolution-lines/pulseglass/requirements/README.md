# Pulseglass Evolution Requirement Sets

This directory stores private, machine-readable requirement definitions referenced by `manifest.json`.

## Security boundary

Requirement files are server-side content. The client must not receive raw hard gates, weighted signals, thresholds, disqualifiers, tie-break priorities, or hidden evidence.

The client receives only:

- route visibility state;
- public hints appropriate to the player's research level;
- purpose-built eligibility evidence that the server has already filtered;
- the final authoritative evolution decision.

## Evaluation model

Each requirement set contains:

1. **hard gates** — conditions that must all pass;
2. **weighted signals** — bounded evidence contributing to route resonance;
3. **tie-break policy** — deterministic resolution when multiple routes qualify;
4. **public hints** — recognized, observed, researched, and mastered text;
5. **evidence descriptors** — definitions for the server's eligibility explanation.

Metrics are stable data paths such as `care.response_consistency`, not class names or database column references. The evaluator maps these metrics to a versioned partner-evidence snapshot.

## Versioning

- `schemaVersion` versions the file format.
- `rulesetVersion` identifies the evaluator and balance contract.
- Ongoing evolution decisions store the ruleset/content version they used.
- A balance change creates a new version rather than silently changing historical evidence.

## Authoring rules

- stable requirement keys must match the key referenced by the route manifest;
- route keys must exist in the same line manifest;
- all reward-bearing or irreversible evaluation is server-authoritative;
- repeated actions use bounded metrics or diminishing returns before reaching this layer;
- negative weights are allowed, but punishment wording is not;
- route reachability must be simulated before release;
- exact thresholds are exposed only at the mastered research level.

The foundation release currently contains executable requirement sets for the Pulseglass hatch,
Blinkseed → Pollen, Pollen → Cinderlyn, and Pollen → Mirebit routes. Later-stage manifest references
remain design contracts until their delivery phase.
