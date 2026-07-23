# Generated SpaceTimeDB bindings

The TypeScript bindings in `apps/web/src/generated/` are generated from `modules/game` and are committed to the repository.

## Why they are committed

- Vercel and ordinary frontend builds do not need the SpaceTimeDB CLI;
- schema changes are visible during code review;
- the generated client API can be versioned with the server module;
- CI can detect stale output deterministically.

## Commands

```bash
corepack pnpm bindings:generate
corepack pnpm bindings:check
```

`bindings:generate` deletes the old generated directory before regeneration. Hand-written adapters must remain outside that directory.

`bindings:check` regenerates into a temporary directory and performs a recursive diff. Any difference fails the command.

The active SpaceTimeDB CLI must exactly match the `spacetimedb` SDK version pinned in both
`modules/game/package.json` and `apps/web/package.json`. The generation script checks this before
running the generator. GitHub Actions installs the current CLI bootstrapper, then explicitly installs
and activates the SDK-matching version with `spacetime version install <version> --use --yes`.

Never edit generated files manually. Change `modules/game`, regenerate, and review the resulting API diff.
