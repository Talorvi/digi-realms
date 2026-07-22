# ADR 0002: Use versioned data-driven evolution requirement sets

- Status: Accepted
- Date: 2026-07-22

## Context

Digital Realms needs branching evolution that is deterministic, discoverable inside the game, versionable, and extensible without species-specific classes or reducers.

The Pulseglass manifest already references stable `requirementSetKey` values, but the project previously had no machine-readable contract for those definitions.

Raw requirements contain hidden thresholds and disqualifiers. They must remain server-private while still producing useful player-facing research hints and eligibility explanations.

## Decision

Evolution route requirements are authored as versioned JSON documents validated by `evolution-requirements.schema.json`.

Each document contains:

- hard gates;
- weighted route signals;
- deterministic tie-break policy;
- four levels of public hint text;
- evidence descriptors controlling how the server explains eligibility.

The requirement document references stable metric paths. An evaluator receives a versioned evidence snapshot and never reads UI state or arbitrary database columns directly.

## Consequences

### Positive

- ordinary routes are content changes rather than classes;
- balance and content releases can be versioned;
- route eligibility can be simulated and tested;
- hints and exact thresholds share one reviewed source;
- server-private rules are separated from public projections;
- multiple routes can qualify without random failure.

### Costs

- metric paths require a maintained registry;
- every content release needs reachability simulation;
- evidence snapshots and tie-breaking require explicit domain design;
- migrations must preserve historical ruleset references.

## Guardrails

- raw requirement documents are not shipped to the browser;
- evaluators are deterministic for the same evidence and ruleset version;
- weighted metrics are bounded before evaluation;
- repeated actions apply diminishing returns in their owning domain;
- route wording must not frame adaptive or recovery routes as failure;
- irreversible evolution stores the ruleset and content release used.

## Deferred work

DR-0008 provides the schema and two examples. The remaining Pulseglass requirement sets, the metric registry, evaluator, reachability simulator, and public projection are implemented in later evolution tasks.
