# G55 — Dynamic terrain lifecycle

## Gate

Dynamic battlefield fields are authoritative, bounded, immutable, and replayable.

## Acceptance criteria

- [x] `set_field` can compile to a server-owned obstacle profile.
- [x] `clear_field` can remove matching dynamic terrain.
- [x] Created terrain has stable identity and legal collision-free placement.
- [x] Creation, refresh, destruction, replacement, and expiry have immutable events.
- [x] Static encounter terrain is not removable through ordinary clear effects.
- [x] Terrain mutations immediately affect movement, line of sight, projectiles, and displacement.
- [x] Active movement replans preserve completed path prefixes and original deadlines.
- [x] Replay obstacle state changes at the authoritative event boundary.
- [x] Existing schema-49 battles migrate byte-for-byte.
- [x] Canonical Unstable Ground executes as bounded dynamic terrain.

## Evidence

- `packages/domain/src/combat/team-combat.test.ts`
- `packages/test-support/src/team-combat-content.test.ts`
- `apps/web/src/features/battle-replay/team/team-battle-director.test.ts`
- `tools/spacetime/smoke-team-combat-migration.sh`
- `tools/spacetime/smoke-team-combat-foundation.sh`
