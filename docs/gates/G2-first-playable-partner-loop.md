# G2 — First Playable Partner Loop

STATUS: IN PROGRESS

- Evaluation date: 2026-07-22
- Scope: DR-0201 through DR-0251
- Previous gate: G1 `PASSED`

## Completed identity slice

DR-0201 through DR-0207 are complete.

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

## Temporary authentication boundary

Until the OIDC task is implemented, the browser persists the SpaceTimeDB-issued session token in origin-scoped local storage. The token key is scoped by SpaceTimeDB server origin and database name. It is never included in logs, environment variables, generated bindings, or repository files.

This is sufficient to validate the Identity-to-player mapping and return-session behavior, but production account recovery and cross-device login still require OIDC account linking.

## Remaining blockers

G2 remains in progress until DR-0210 through DR-0251 deliver:

- validated starter egg and lifecycle content;
- owned egg state;
- incubation and hatch readiness;
- partner creation and private projection;
- elapsed-time state calculation;
- idempotent feed, train, clean, sleep, and wake commands;
- responsive Habitat partner care UI;
- complete staging E2E for leave and return.

