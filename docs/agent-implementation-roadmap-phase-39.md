# Phase 39 — Authoritative team deployment and tactics

## Goal

Move the Phase 38 formation and tactic choices from client-side compatibility controls into the
server-authoritative team battle snapshot and immutable replay stream.

## Delivered scope

1. Shared domain and public contracts define four predefined tactic keys and eight stable 4×2
   deployment slot keys.
2. Team practice and PvP challenge reducers accept tactic and deployment inputs instead of target
   preferences.
3. The server derives compatibility targeting from the chosen tactic while the round resolver remains
   active.
4. Player combatant snapshots persist tactic and deployment slot.
5. Team descriptors persist one tactic per side.
6. `battle_started` persists both tactics and combatant deployment entries.
7. Challenge acceptance revalidates the offered snapshot and supports legacy challenge payloads.
8. The Battle Hub provides per-partner slot selection, slot swapping, and a visible 4×2 formation
   preview.
9. The 2.5D replay starts authoritative player units in their persisted slots and displays both side
   tactics.
10. Reducer bindings, cross-stack tests, and active team smoke scripts use the new contract.

## Authority and compatibility

- The browser submits preparation intent only.
- Target choice remains server-owned.
- Completed battle tables and schema 49 are unchanged.
- Older replays without deployment data use stable presentation fallback positions.
- Older offered challenge snapshots retain their stored targeting strategy during acceptance.

## Follow-up implementation sequence

1. Canonical spatial metadata and target caps are delivered in Phase 40.
2. Starting coordinates and the first deterministic movement event are delivered in Phase 40.
3. Introduce tick progression and occupancy reservations in the domain.
4. Enforce range and geometric area queries before an action becomes legal.
5. Emit cast, interruption, recovery, projectile, and impact events.
6. Remove the temporary target-preference compatibility layer.

## Verification path

- domain tactic and deployment invariants;
- challenge snapshot compatibility tests;
- web formation and replay-director unit tests;
- generated binding drift check;
- complete repository verification;
- team-combat cross-stack smoke when external infrastructure is available.
