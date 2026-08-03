# G67 — continuous top-down auto-battle

## Gate

Production team combat and its replay no longer communicate or pace the encounter as a bounded
turn-based round sequence.

## Acceptance evidence

- production rules opt into the continuous timeline;
- a domain test resolves beyond `maximumRounds: 1` and observes tick-driven barrier decay;
- same-tick actions from different actors become one replay beat;
- one actor's consecutive consequences remain independently inspectable;
- the replay stage renders all concurrent actors, projectiles and telegraphs;
- the battlefield exposes the `top-down` camera contract and has no perspective transforms;
- player-facing team replay counters use ticks and timeline events;
- Phaser owns the canvas simulation while Vue owns controls, HUD and accessibility;
- sprites, obstacles, movement trails, projectiles and AoE use one tile-derived scale;
- compact, large and horde fixtures prove that changing battlefield size changes pixels per tile
  without distorting unit-to-field or effect-to-field ratios;
- unit, type, build and Playwright checks pass.

## Result

Passed when the Phase 62 verification path succeeds.
