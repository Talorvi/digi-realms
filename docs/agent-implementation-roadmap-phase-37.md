# Phase 37 — Team Battle Director

## Goal

Provide a dedicated immutable replay director for bounded simultaneous team combat, including
asymmetric 4v16 PvE, while preserving the existing server-authored event stream.

## Delivered scope

1. Team battle events reconstruct per-combatant health, energy, barrier, status, and defeated state.
2. Round starts, waits, actions, partial defeats, and the final result become directed replay beats.
3. Per-target rolls, damage, barrier absorption, status changes, and defeat outcomes are grouped
   under the initiating multi-target technique.
4. The stage renders every combatant on both sides with stable roster order, using a denser layout for
   larger simultaneous encounters.
5. Larger bounded PvE rosters remain fully visible; no participant is presented as a reserve, wave, or
   substitute because all living combatants are active in the authoritative battle.
6. Actor, target, hit, and defeated poses reuse the G39 runtime sprite pipeline.
7. The director supports manual stepping, replay, speed control, and skipping.
8. Team post-battle analysis compares aggregate damage, per-target reliability, survivors, and
   forced waits.
9. The team explanation produces one roster-level tactical adjustment.

## Authority and compatibility

- The director consumes existing `my_team_battles`, `my_team_battle_combatants`, and
  `my_team_battle_events` projections.
- No team resolution rule, target preference, random roll, or persisted outcome changes.
- Schema 49 remains unchanged.
- The same replay path supports PvP and bounded PvE histories.

## Explicit non-goals

- Real-time player commands during replay.
- Formation movement, substitutions, reserves, or lane mechanics.
- Bespoke choreography for future participant counts above the current twenty-combatant bound.
- Final canonical team sprite atlases or bespoke multi-unit technique choreography.

## Verification path

- multi-target grouping, partial-defeat, and team-analysis unit tests;
- web typecheck and unit tests;
- production build;
- manual 2v2, 4v4, asymmetric PvE, mobile, and reduced-motion replay checks.
