# ADR 0045 — Persistent injuries and PvP wounds

## Status

Accepted — 2026-07-31.

## Context

The lifecycle aggregate already stored an injury-episode counter, but no gameplay path could create an
injury. Battle HP was deliberately temporary and separate from persistent health. The game needs rare
physical consequences for competitive PvP without making ordinary practice, PvE, or every defeat
punishing.

Illness and physical injury also require different restrictions and histories. Extending the existing
health-condition row would make concurrent illness, wound care, and lasting anatomical marks ambiguous.

## Decision

- Injuries use their own persistent aggregate, immutable event ledger, care call, and treatment reducer.
- The first lifecycle is `healthy → untreated → recovering → healthy`.
- A permanent candidate becomes one lasting wound only after treatment and recovery. The active injury
  then clears normally.
- Minor injuries block PvP and extreme training. Calm and normal training, ordinary care, feeding,
  cleaning, rest, practice battles, and PvE remain available.
- Injury calls never generate Care Mistakes or remove Condition Hearts.
- Every newly applied injury calls the existing lifecycle `recordInjuryEpisode` path exactly once.
- Post-battle injury resolution runs only after a completed consent-based team PvP battle.
- Practice, rich practice, team PvE, cancelled battles, immediate invalid outcomes, and historical battles
  cannot create a wound.
- A defeated partner has a 2% minor-injury chance. A survivor at at most 10% battle HP has a 0.5% chance.
- A permanent candidate is rolled only after a defeated partner receives a minor injury. Its conditional
  chance is 5%, producing an effective 0.1% chance per qualifying defeated partner.
- The server records eligibility, configured chances, deterministic rolls, selected injury, body region,
  battle, opponent, ruleset version, and result for every evaluated partner.
- The deterministic seed includes battle identity, battle seed, partner identity, and ruleset version.
- Only the first qualifying battle between the same player pair in twenty-four hours is eligible. At
  least three completed rounds are required.
- A partner with an active injury, a non-stable mortality state, or an existing maximum permanent-wound
  count cannot receive the corresponding new consequence.
- The first content slice permits one permanent wound per partner. Its transparent combat modifier is
  limited to 1.5–3% on one stat.
- Battle HP remains temporary. The permanent wound modifier is applied when constructing later combat
  snapshots; it does not mutate care health or historical battle records.
- Resting-library partners freeze injury recovery and injury-call timing.

## Migration

- Schema 48 adds injury state, events, calls, permanent wounds, and the immutable PvP roll ledger.
- Existing `injuryEpisodeCount` is preserved.
- Existing partners backfill to `healthy` revision zero.
- No old battle is reevaluated and no retroactive injury, permanent wound, event, or roll is created.

## Consequences

- PvP gains a rare physical risk while routine play remains safe from persistent battle damage.
- Every wound can be explained and reproduced from an authoritative audit record.
- A lasting wound matters mechanically but does not invalidate a long-lived partner or block evolution.
- Future expedition or high-risk content can use the injury aggregate without being enabled implicitly in
  this slice.
