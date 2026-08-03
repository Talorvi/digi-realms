# G45 — Canonical spatial profiles and movement

## Gate statement

Team combat uses canonical shared spatial profiles for every technique, enforces bounded target counts,
and records deterministic server-owned movement before a range-dependent action.

## Acceptance criteria

- all forty shared techniques have one valid spatial assignment;
- profiles are reusable and validated by schema and runtime parsing;
- active team techniques compile their canonical profile;
- `maximumTargets` is enforced before target rolls;
- 4v16 remains simultaneous and visible without waves or reserves;
- starting coordinates derive from authoritative deployment slots;
- movement is emitted before the corresponding technique event;
- final combatant results retain their coordinates;
- replay consumes authoritative profile and movement data;
- older replay payloads retain a deterministic fallback;
- schema remains 49 and server-private content remains outside the web bundle.

## Explicit non-goals

- continuous real-time simulation;
- full A* pathfinding;
- final AoE geometry queries;
- cast interruption and projectile simulation;
- manual movement commands during battle.

## Verification

- content, domain, test-support, and web unit suites;
- generated runtime content drift check;
- complete workspace typecheck, lint, architecture, and build verification;
- local module migration smoke from `0.52.0-team-deployment-tactics` to
  `0.53.0-spatial-technique-profiles`.
