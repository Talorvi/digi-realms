# Phase 60 — Pulseglass utility balance baseline

## Goal

Turn the first heuristic utility profiles into a repeatable Pulseglass-only balance baseline while
preserving deterministic server authority and explicit role differences.

## Delivered scope

1. Added `pnpm combat:balance:utility` for the authoritative Pulseglass team utility matrix.
2. Reused generated server content and the production team-technique compiler instead of defining a
   parallel balance ruleset.
3. Added canonical role-aware test loadouts from every active compatible team technique.
4. Added 400-seed same-stage duel reports and 400-seed canonical/reversed 2v2 mirror checks.
5. Added representative 2v2 role matrices for Support, Guardian, Striker, Controller, Skirmisher,
   Bruiser, and Setup Striker.
6. Added per-species and per-profile action-category reporting.
7. Removed stable-ID side bias from equal initiative through seeded per-round ordering.
8. Added provisional and live exclusive-support reservations to avoid redundant barriers,
   cleanses, and refresh-only beneficial statuses.
9. Added authoritative wait diagnostics for cooldown, Energy, usefulness, and unexpected legal
   actions.
10. Tuned Skirmisher utility toward offense-majority behavior without creating empty cooldown turns.
11. Added domain regressions for mirror neutrality, support reservation, and wait classification.
12. Advanced team combat to `combat-team-3-pulseglass-utility-balance` without changing schema 49.

## Pulseglass baseline

- all tested exact 1v1 mirrors remain within 40–60% across 400 seeds;
- all tested exact 2v2 mirrors remain within 35–65% in canonical and reversed loadout order;
- no tested match produces a draw;
- no tested wait occurs while a legal technique remains available;
- intentional idle remains at or below 8% of action opportunities;
- stale support casts remain at or below 3%;
- Support resolves approximately 72% support-category actions in the representative matrix;
- Striker resolves 100% offense-category actions;
- Controller resolves approximately 88% control-category actions;
- Skirmisher resolves approximately 54% offense and 46% support-category actions;
- Bruiser and Setup Striker resolve above 97% offense-category actions.

Action categories may overlap. For example, an attack that also displaces a target counts as both
offense and control, while a terrain-damaging attack may also count as terrain interaction.

## Follow-up implementation sequence

1. Keep non-mirror solo win rates as diagnostic evidence until player-facing PvP formats and full
   loadout availability are finalized.
2. Add cross-family matrices when a second egg family receives authoritative combat profiles.
3. Compare new-family profiles against the Pulseglass role baseline before changing global utility
   weights.
4. Add explicit threat and incoming-cast evidence when interception or guard-redirection techniques
   enter the active catalog.
5. Revisit narrow one-technique active loadouts as more shared techniques move from planned to active.

## Verification path

- `pnpm combat:balance:utility`;
- domain typecheck and tests;
- content generation and drift check;
- full repository verification;
- SpaceTimeDB module build;
- desktop and mobile team-combat cross-stack smoke;
- persisted ruleset and wait-diagnostic evidence in the immutable event stream.
