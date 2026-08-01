# G36 — Technique presentation and persistent combat affordances

STATUS: VERIFIED LOCALLY AND ON ISOLATED MAINCLOUD DESKTOP AND MOBILE

## Required player path

1. The player opens an immutable 1v1 replay.
2. A known technique uses its explicit motion, trajectory, impact, timing, and camera profile.
3. An active barrier keeps the visual family of the technique that created it.
4. The barrier visibly breaks when authoritative events reduce it to zero.
5. The two highest-priority active statuses remain visible on the affected creature.
6. Tactical values and the final battle result remain identical to persisted events.

## Pass criteria

- all 34 client-public shared technique keys have explicit client presentation records;
- private and restricted technique keys are interpreted semantically only after they appear in an
  authoritative replay, without bundling their exact stable identifiers;
- an unknown future key receives a deterministic fallback instead of breaking the replay;
- presentation metadata never changes combat state or reducer input;
- barrier style is reconstructed from stored event sources and cleared only by stored values;
- no more than two persistent status effects render on one creature;
- reduced-motion mode suppresses status, barrier, camera, and shake animation loops;
- desktop and mobile rich-combat smoke verify Quick Claw as `slash` / `dash` / `physical`;
- full repository verification passes.

## Cross-stack fixture

The isolated fast module accepts a development-only `fixture.ready-cinderlyn:*` diagnostic request
for `replay_*` users. It invokes the real Pollen-to-Cinderlyn transition after the reliable
Blinkseed-to-Pollen scheduler has completed. Production module source, schema, reducers, and
bindings remain unchanged.
