# G2 — First Playable Partner Loop

STATUS: PASSED

- Evaluation date: 2026-07-22
- Scope: DR-0201 through DR-0251
- Previous gate: G1 `PASSED`

## Completed implementation

DR-0201 through DR-0250 are complete locally.

The implementation now provides:

- a stable UUID v7 `player_id` separate from SpaceTimeDB `Identity`;
- one private player row per authenticated Identity;
- normalized, unique lowercase usernames;
- editable display name, timezone, and locale;
- a private underlying player table;
- a caller-scoped public `my_player` view;
- `register_player` and `update_player_profile` reducers;
- safe sender-facing reducer errors through `SenderError`;
- generated client bindings with drift enforcement;
- a global client session adapter;
- persisted SpaceTimeDB session credentials scoped to server and database;
- `/onboarding` profile creation;
- route protection for registered and unregistered sessions.
- a versioned starter catalog, canonical 600-second hatch policy, and versioned care ruleset;
- one immutable starter selection and private owned Egg per player;
- caller-scoped `my_eggs` and `my_active_partner` projections;
- acknowledgement-gated, server-authoritative hatch into Blinkseed;
- private partner and active-partner persistence;
- fixed-point elapsed-time care with per-stat remainders independent of reconciliation frequency;
- feed, train, clean, sleep, and wake reducers;
- UUID command ledger with idempotent duplicate handling and cross-reducer reuse rejection;
- responsive starter, incubation, hatch, and Habitat care screens.

## Verified scenarios

- a new browser Identity sees no player profile;
- registration creates exactly one stable player ID;
- reloading restores the same Identity and player ID;
- a second isolated browser Identity cannot observe the first profile;
- duplicate usernames are rejected without creating a player;
- repeated registration by one Identity is rejected;
- profile updates preserve ownership and username;
- backend unavailability disables authoritative actions;
- private player rows are absent from generated client bindings.
- private Egg, partner, active selection, and command-ledger rows are absent from generated bindings;
- an Egg cannot hatch without acknowledgement or before its authoritative ready timestamp;
- local end-to-end smoke hatches a partner and performs every care command;
- duplicate care commands do not apply state twice;
- elapsed state is reconciled after reconnect and produces the same result regardless of calculation frequency;
- care actions are rejected while the partner sleeps and work again after wake.

## Temporary authentication boundary

Until the OIDC task is implemented, the browser persists the SpaceTimeDB-issued session token in origin-scoped local storage. The token key is scoped by SpaceTimeDB server origin and database name. It is never included in logs, environment variables, generated bindings, or repository files.

This is sufficient to validate the Identity-to-player mapping and return-session behavior, but production account recovery and cross-device login still require OIDC account linking.

## Local evidence

- `corepack pnpm verify` — passed;
- architecture boundaries — 100 modules, 150 dependencies, 0 violations;
- content validation — 0 errors and 59 known non-blocking later-form warnings;
- Vitest — 45/45 tests passed;
- standard Playwright — 18/18 desktop/mobile tests passed;
- cross-stack Playwright — onboarding, starter, hatch, care, reload, isolation, and unavailable backend passed;
- local SpaceTimeDB staging gate — module `0.2.0-partner-loop`, schema `2` passed;
- production Vue/PWA build — passed.

The local cross-stack script publishes a temporary module copy with a zero-second incubation override
so the complete hatch path finishes quickly. The tracked production module and generated content
retain the canonical 600-second hatch requirement.

## Shared staging evidence

- database: `digital-realms-staging-talorvi`;
- migration mode: `--delete-data=never`;
- module: `digital-realms-game`;
- module version: `0.2.0-partner-loop`;
- schema version: `2`;
- private tables and caller-scoped views passed the staging schema gate;
- committed generated bindings match the published Maincloud schema.

## Vercel → Maincloud canonical-loop evidence

- deployment: `https://digi-realms-web-2j65.vercel.app/`;
- test: `apps/web/e2e-cross-stack/remote-canonical-loop.spec.ts`;
- duration: 10.1 minutes;
- new staging identity registered player `g2_mrwb7f7x`;
- Pulseglass Egg preserved the canonical 600-second incubation window;
- acknowledgement persisted across reload;
- hatch became available only after the authoritative `ready_at` threshold;
- hatch created active `species.blinkseed` at stage `Fresh`;
- `feed_partner` advanced the partner revision through the private realtime projection;
- reload preserved the same active partner;
- Maincloud SQL confirmed partner state revision `3` and one `feed_partner` ledger entry.

## Gate decision

G2 is `PASSED`. DR-0201 through DR-0251 now provide the first complete playable partner loop across
versioned content, deterministic domain logic, private SpaceTimeDB persistence, generated bindings,
responsive PWA UI, local verification, Maincloud migration, and Vercel production hosting.

