# ADR 0029 — Kernox compression and sequence evidence

## Status

Accepted.

## Decision

Kernox is the second convergent Ultimate species and is reached through:

- Gravemaw → Kernox;
- Kilnkin → Kernox;
- Tidecoil → Kernox.

Kernox represents controlled force rather than unrestricted damage. Its common setup technique,
Core Compression, applies a generic bounded combat status for two rounds. The status increases
attack and defence while reducing speed, allowing the next selected release to benefit from stored
force without adding a Kernox-specific branch to the deterministic combat engine.

Kernox receives two common techniques and one route-linked inherited release:

- Mass Vector Release from Gravemaw;
- Furnace Cadence Release from Kilnkin;
- Depth Pressure Levy from Tidecoil.

Evolution readiness requires evidence that the source Champion can use both of its defining
techniques during the same completed practice battle. This evidence is derived from immutable
practice-battle events rather than client state or a mutable counter.

## Consequences

- compression remains a reusable status composition instead of a species class;
- source Champions must demonstrate varied technique sequencing rather than repeat one optimal
  action;
- each Kernox is mechanically distinguishable through its inherited release;
- immutable evolution decisions preserve sequence, training, calibration, bond, health, maturity,
  level, and practice evidence;
- a dedicated consume-status effect is deferred until multiple content cases require explicit
  one-use consumption semantics;
- visual materials, passive traits, Habitat animation, and journal-memory inheritance remain future
  extensions of the convergent-route model.
