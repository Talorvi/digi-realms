# Phase 71 — First Reach regional dungeons

## Goal

Add a server-authoritative dungeon vertical slice that reuses production team combat, previews every
enemy formation, persists floor checkpoints, resets an attempt on defeat, awards only complete
clears, and exposes the system through a dedicated responsive application tab.

## Delivered scope

1. Seven versioned dungeons with 41 total floors across Nova Nest and the three current field
   regions.
2. Authored 1v1, 2v2, 4v4, 4v6, 4v8, 4v10, and 4v16 encounter formats within existing combat limits.
3. Regional non-obtainable field-fauna combat profiles using the active shared technique catalog.
4. Private persistent dungeon progress, immutable floor results, and idempotent complete-clear
   reward claims.
5. Checkpoint advancement after victory, exact continuation after reconnect, and whole-attempt reset
   after defeat.
6. Expected-attempt and expected-floor validation preventing stale requests from skipping the
   previewed checkpoint.
7. First-clear and repeat-clear reward policies with server-owned rebuild deadlines.
8. Caller-scoped dungeon, floor-preview, and floor-result views.
9. A Dungeons navigation tab with route selection, floor path, enemy formation preview, partner
   roster selection, deployment slots, tactics, result feedback, and replay links.

## Compatibility

Schema 55 adds dungeon progress, floor-result, and reward-claim tables. Existing schema-54 player,
partner, battle, expedition, weather, calendar, journal, health, and progression rows remain valid.
Dungeon floor battles are stored in the existing team-battle tables and do not introduce a parallel
replay format.

## Verification path

- dungeon-domain definition and checkpoint tests;
- domain, contracts, module, and web typechecks;
- SpaceTimeDB module build and generated-binding drift check;
- web production build and route rendering;
- deterministic floor and full-run balance simulation as the next tuning layer.
