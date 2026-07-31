# G31 — Organic waste and sanitation

## Gate statement

Digital Realms passes G31 when feeding can produce delayed physical waste in the correct personal
terrarium, waste ages and affects sanitation offline, and the existing partner-washing action cleans both
the creature and enclosure without producing a Care Mistake.

## Acceptance criteria

- [x] Foods contribute versioned digestion units.
- [x] Pending waste uses one persisted server-authoritative schedule.
- [x] Waste can appear while the player is disconnected.
- [x] At most three physical waste objects are visible per terrarium.
- [x] Overflow becomes sanitation pressure rather than unbounded objects.
- [x] Fresh, stale, and decomposing thresholds affect offline care deterministically.
- [x] Dirty and hazardous sanitation change hygiene and mood rates.
- [x] Waste position and visual variant survive reconnects.
- [x] `cleanPartner` removes every active object and clears sanitation pressure.
- [x] There is no separate cleaning reducer or button.
- [x] Sanitation calls cannot create Care Mistakes or remove Condition Hearts.
- [x] Resting-library partners freeze waste timing and ageing.
- [x] Existing partners migrate with a clean terrarium and no retroactive waste.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm smoke:web:spacetime
corepack pnpm smoke:migration:sanitation-injuries
```
