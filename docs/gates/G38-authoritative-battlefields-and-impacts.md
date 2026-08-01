# G38 — Authoritative battlefields and impact language

STATUS: VERIFIED LOCALLY AND ON ISOLATED MAINCLOUD DESKTOP AND MOBILE

## Required player path

1. A compatible partner starts rich combat with a battlefield technique.
2. The server records `technique_used` followed by an immutable `field_changed` event.
3. Replay keeps the previous arena during anticipation and travel.
4. The new field appears at impact and remains visible through subsequent rounds.
5. System events reduce the remaining duration and eventually remove the field.
6. Reloading or reconnecting reconstructs the same arena state from persisted events.
7. Damage, barrier absorption, barrier break, support, misses, and field creation use distinct impact
   affordances.

## Pass criteria

- all six canonical field techniques compile into `set_field` effects with three-round duration;
- deterministic battle resolution emits set, advanced, and expired field events;
- only one active field is present and replacement is explicit;
- field state never depends on client timers or inferred technique names;
- `field_changed` is supported by contracts, projections, logs, and replay reconstruction;
- reduced-motion mode disables looping field and impact animation;
- desktop and mobile smoke verify Wildfire Front at the impact phase and after reconnect;
- Quick Claw remains isolated from the V1 combat loadout;
- schema remains 49 and bindings remain compatible;
- full repository verification passes.

## Balance boundary

G38 makes field identity and duration authoritative. It does not assign combat modifiers to those
fields. Any mechanical bonuses, penalties, periodic effects, or school interactions require a
separate versioned balance phase so replay presentation cannot become hidden combat authority.
