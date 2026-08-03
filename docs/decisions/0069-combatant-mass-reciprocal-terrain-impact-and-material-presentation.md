# Decision 0069 — Combatant mass, reciprocal terrain impact, and material presentation

## Status

Accepted.

## Context

Forced movement previously displaced every combatant by the same authored distance and wall impact
only damaged the displaced unit. This made light and heavy species physically interchangeable and
made destructible terrain immune to the same collision that injured a combatant. Team replay also
lacked material-specific collision feedback and did not expose movement affinity during the movement
beat itself.

## Decision

1. Every canonical species capability profile defines `combatMassMilliUnits` between 500 and 3000.
2. Historical or non-species combatants without an authored mass use 1000 milli-units.
3. Push and pull distance is multiplied by `1000 / combatantMassMilliUnits` and clamped to 50–150%.
4. Self-propelled dash ignores mass adjustment and keeps its authored distance.
5. Collision blocked force is calculated from the mass-adjusted distance, not from force already
   cancelled by the target's own mass.
6. Immutable forced-movement and collision events preserve authored distance, mass-adjusted distance,
   actual distance, and combatant mass.
7. A collision with destructible dynamic terrain also applies reciprocal structural damage to that
   terrain.
8. Reciprocal raw terrain damage is `impactDistance × combatantMassMilliUnits / 10000`, bounded to
   1–2000.
9. Reciprocal terrain damage uses the existing terrain armour and resistance pipeline with the
   `structural.impact` tag.
10. Static terrain and the battlefield edge do not receive reciprocal damage.
11. `terrain_damaged` identifies whether its source was a technique or collision and records the
    impacting combatant and material class.
12. Authoritative event order is forced movement, combatant collision damage, reciprocal terrain
    damage and optional removal, then optional combatant defeat and movement replanning.
13. Team replay exposes mass adjustment and movement affinity in narration and presentation.
14. Organic, mineral, constructed, and energy terrain use distinct synthesized audio cues and
    procedural impact particles without requiring binary audio or texture assets.

## Canonical mass values

- Cinderlyn 900; Mirebit 1100.
- Rampartusk 1800; Patchmire 1300; Tidecoil 1000; Veilwing 800; Kilnkin 1100;
  Gravemaw 1700; Skyribbon 850.
- Bastiora 1900; Kernox 2000; Hearthloom 1500.
- Auralith Sovereign 2200; Kinetarch 1800.

## Consequences

- Heavy species resist involuntary displacement but create stronger reciprocal terrain impacts.
- Light species are easier to push and pull, while voluntary dash remains predictable.
- Dynamic cover can be broken by using a combatant as an impact body.
- Old schema-49 battle snapshots remain readable because combatant mass is optional on input and
  defaults to 1000 during reconstruction.
- Material feedback remains deterministic and accessibility-controlled through existing replay
  preferences.

## Versioning

- Module identity advances to `0.70.0-combat-mass-reciprocal-terrain-impact`.
- Persistent schema remains version 49.
