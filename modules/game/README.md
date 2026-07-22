# @digital-realms/game-module

Authoritative SpaceTimeDB module for Digital Realms.

## Foundation scope

The current module intentionally contains only:

- the public `module_info` technical table with module and schema versions;
- the `development_ping` reducer used by local integration checks.

It does not contain player, partner, care, evolution, battle, inventory, or economy state.

## Commands

From the repository root:

```bash
corepack pnpm build:db
corepack pnpm publish:db:local
```

The SpaceTimeDB launcher is installed at `~/.local/bin/spacetime`; scripts add that directory to `PATH` explicitly.
