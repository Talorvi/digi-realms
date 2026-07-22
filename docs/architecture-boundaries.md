# Enforced architecture boundaries

Digital Realms uses `dependency-cruiser` to enforce the dependency direction defined in `AGENTS.md`.

## Checks

- no circular dependencies;
- no unresolvable imports;
- pure domain code cannot import web, backend runtime, Vue, Pinia, Vue Router, or SpaceTimeDB;
- content parsing cannot import web, backend runtime, or framework runtime;
- the SpaceTimeDB module cannot import web code;
- web code cannot import backend source files;
- hand-written web code must access generated bindings through `services/spacetime/module-bindings.ts`;
- one bounded domain context cannot directly import another bounded context.

## Commands

```bash
corepack pnpm architecture:check
corepack pnpm architecture:test
```

The second command runs an intentionally invalid fixture and succeeds only when the expected boundary violation is detected.
