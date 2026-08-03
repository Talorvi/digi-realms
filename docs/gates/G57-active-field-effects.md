# G57 — Active field effects

## Gate

Dynamic battlefield fields apply authoritative periodic health effects and movement costs, and replay
reconstructs the exact field state and outcomes.

## Acceptance criteria

- physical obstacle radius and effect radius are independent;
- field target scope is relative to the creator side;
- periodic damage uses balance mitigation and barriers;
- periodic healing uses recovery scaling and does not revive defeated units;
- lethal field damage uses normal interruption and defeat ordering;
- movement speed is recalculated for every authoritative movement tick;
- overlapping movement modifiers are deterministic and bounded;
- creation/removal replans use current field modifiers;
- `field_effect_applied` is persisted and accepted by the client;
- replay shows field auras and exact health transitions;
- post-battle team damage includes field damage;
- old replay events remain compatible;
- schema-49 migration and desktop/mobile Maincloud smokes pass.

## Result

Passed locally and against the bounded-team cross-stack smoke matrix.
