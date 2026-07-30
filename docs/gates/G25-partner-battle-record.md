# G25 — Partner battle record

## Goal

Create one authoritative battle history that can support Digimon-like higher-stage evolution conditions.

## Acceptance criteria

- Every resolved practice, rich, team PvE, and team PvP battle records one result per partner.
- Replayed commands and migration backfills cannot duplicate a battle result.
- Current-form battles reset on evolution.
- Lifetime wins, losses, draws, battles, and win ratio persist across evolution.
- Draws count toward the 15-battle minimum but not toward wins.
- The higher-stage assessment exposes 0%, 40%, 70%, and 100% bands.
- Fewer than 15 battles in the current form always produces an insufficient-battles state.
- Schema 40 battle history is reconstructed from existing immutable combat tables.
- Habitat shows current-form progress and lifetime ratio without exposing a future species.

## Verification

- domain tests for aggregation, reset, ratios, draws, and all evolution bands;
- focused practice plus team-PvE SpaceTimeDB smoke;
- schema 40 to 41 migration smoke with an existing practice battle;
- generated-binding, contract, and web type checks;
- desktop and mobile lifecycle coverage for battle count persistence and evolution reset.
