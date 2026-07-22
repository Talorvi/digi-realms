# Web-to-SpaceTimeDB smoke test

The foundation cross-stack test proves that the Vue client can use committed generated bindings against the authoritative module.

```bash
corepack pnpm smoke:web:spacetime
```

The script uses isolated ports and a temporary database directory. It:

1. starts SpaceTimeDB;
2. publishes the current module to a unique database;
3. starts Vite with explicit environment values;
4. opens the development-only diagnostic route;
5. subscribes only to `module_info`;
6. verifies module and schema compatibility;
7. sends one explicit `development_ping` reducer call;
8. waits for the subscribed row to change;
9. confirms the same result with SQL;
10. stops the web and database processes.

The connection client retains the anonymous token only in memory for reconnects. It never automatically retries a reducer call.
