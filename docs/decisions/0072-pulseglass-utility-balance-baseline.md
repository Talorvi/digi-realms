# Decision 0072 — Pulseglass utility balance baseline

## Status

Accepted.

## Context

The first role-aware utility implementation was intentionally heuristic. It selected meaningful
actions, but the repository had no automated way to distinguish four different causes of an idle
round:

- the combatant was still recovering;
- every technique was blocked by cooldown or Energy;
- every available technique was intentionally rejected as redundant or not useful;
- a legal action existed but the selector failed to use it.

Small deterministic samples also exposed an alpha-side initiative bias in exact mirrors and
duplicate non-healing support casts in teams. Balancing all future creature families at once would
hide these engine-level problems, so Pulseglass becomes the first bounded behavior baseline.

## Decision

1. Pulseglass utility balance is verified through a dedicated deterministic matrix using the same
   generated content, compiler, combat profiles, behavior profiles, spatial rules, battlefield
   profiles, and obstacle templates as the authoritative backend.
2. The matrix runs 400 seeds for every same-stage Pulseglass duel and reports win rate, decision
   rate, duration, resource waits, intentional idle decisions, stale casts, and invalid waits.
3. Exact 1v1 mirrors must remain within 40–60% across 400 seeds. Non-mirror win rates are reported
   rather than forced toward 50%, because support, guardian, and specialist identities are not
   intended to be equally strong in solo combat.
4. Representative 2v2 compositions verify observable profile behavior:
   - Support performs support actions in at least 25% of its actions;
   - Striker performs offensive actions in at least 90%;
   - Controller performs control actions in at least 70%;
   - Skirmisher remains offense-majority and support-minority;
   - Bruiser and Setup Striker perform offensive actions in at least 70%;
   - Guardian demonstrates a combined support, control, and terrain identity.
5. Exact 2v2 mirrors run in both canonical and reversed loadout order. Each side must remain within
   35–65% across 400 seeds with no draws.
6. Equal-initiative ordering uses a seeded per-round side preference and a seeded combatant
   tie-break. Stable IDs remain the final deterministic fallback only.
7. Multiple allies reserve exclusive non-healing support plans during provisional and live action
   selection. A second combatant must choose another useful action instead of casting an already
   reserved barrier, cleanse, or refresh-only beneficial status over the same targets.
8. Healing is not reserved exclusively because multiple heals can remain useful after earlier
   damage and healing resolve.
9. Every `combatant_waited` event records counts for cooldown-blocked, Energy-blocked, not-useful,
   and still-legal techniques. A wait with a positive legal-technique count is a balance failure.
10. Skirmisher weights favor damage, control, mobility, and area pressure more strongly while
    reducing barrier, buff, healing, cleanse, and terrain preference.
11. Pulseglass team combat rules advance to `combat-team-3-pulseglass-utility-balance`.

## Consequences

- Exact 1v1 mirrors now resolve near 50% instead of favoring alpha by roughly 74–79%.
- The tested 2v2 mirror baseline ranges from 36.0% to 51.5% alpha wins depending on roster and
  loadout order, within the accepted 35–65% team bound.
- Representative duplicate support waste remains below 3%; the most demanding tested composition
  resolves at approximately 2.27% stale casts.
- The matrix reports zero waits while a legal technique remains available.
- High idle rates for narrow specialist loadouts are now attributable to cooldown or Energy rather
  than silently classified as poor AI.
- Extreme non-mirror solo matchups remain visible in reports and are not disguised by role-agnostic
  stat normalization.

## Versioning

- Team combat ruleset: `combat-team-3-pulseglass-utility-balance`.
- SpaceTimeDB table schema remains 49.
- Module identity remains `0.70.0-combat-mass-reciprocal-terrain-impact` because no persistent table
  shape changes.
