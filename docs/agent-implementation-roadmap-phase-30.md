# Phase 30 — Cinematic 1v1 battle replay

## Goal

Turn immutable server-resolved 1v1 battles into an attractive, controllable visual replay without
introducing client-side combat authority.

## Delivered scope

1. A typed replay timeline and Battle Director that groups persisted events into cinematic beats.
2. Deterministic reconstruction of HP, energy, barriers, and statuses from stored event values.
3. A full-width replay route for practice and rich combat.
4. A biological arena with HUDs, round presentation, Battle Pressure, narration, floating values,
   barriers, and school-themed technique effects.
5. Playback controls for pause, stepping, 1x/1.5x/2x speed, skip, and restart.
6. Optional tactical access to the raw authoritative events for the active scene.
7. A result panel with largest impact, partner accuracy, barrier pressure, and status-shift summaries.
8. Temporary runtime use of tracked Underbloom Covenant atlas previews for current combatants.
9. Reduced-motion support and a responsive mobile layout.
10. Client-contract support for Combat Balance V2 `decision` results.

## Explicit non-goals

- Resolving any combat rule in the browser.
- Changing technique selection, target selection, or battle outcomes during playback.
- Canonical sprite assignment for Pulseglass species.
- Team-battle staging or 1–16 enemy choreography.
- Audio, music, voice, haptics, or unique per-technique cinematics.
- Replacing the Battle Hub's existing loadout and challenge workflows.

## Verification path

- Battle Director unit tests;
- web typecheck and unit tests;
- production web build including temporary atlas assets;
- repository formatting, lint, typecheck, architecture, content, bindings, test, and build checks;
- cross-stack replay smoke after the existing fast-profile random-event timing fixture is stable.
