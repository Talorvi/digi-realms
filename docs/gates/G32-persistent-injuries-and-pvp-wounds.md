# G32 — Persistent injuries and PvP wounds

## Gate statement

Digital Realms passes G32 when a completed PvP battle can rarely create a treatable minor injury and very
rarely leave one lasting wound, while practice, PvE, care history, and temporary battle HP remain separate.

## Acceptance criteria

- [x] Injury state, events, calls, treatment, and recovery are server-authoritative.
- [x] Every injury increments the lifecycle injury-episode counter exactly once.
- [x] Injury calls cannot create Care Mistakes or remove Condition Hearts.
- [x] Active injuries block PvP and extreme training only.
- [x] Practice battles and team PvE never run post-battle injury resolution.
- [x] A defeated PvP partner uses a 2% minor-injury chance.
- [x] A PvP survivor at at most 10% HP uses a 0.5% chance.
- [x] A lasting wound is possible only after an injured PvP defeat at 5% conditional chance.
- [x] Every evaluation stores its eligibility, probabilities, rolls, source battle, and ruleset version.
- [x] The same player pair is eligible at most once in twenty-four hours.
- [x] Battles shorter than three rounds are ineligible.
- [x] One partner can hold at most one lasting wound.
- [x] Lasting modifiers are transparent and limited to 1.5–3% of one combat stat.
- [x] Treatment and library rest reconcile recovery without a minute cron.
- [x] Existing battles are not reevaluated during migration.
- [x] Existing partners migrate healthy with no retroactive events, wounds, or rolls.

## Verification commands

```bash
corepack pnpm verify
corepack pnpm smoke:web:spacetime
corepack pnpm smoke:migration:sanitation-injuries
```
