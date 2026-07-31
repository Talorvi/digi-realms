# G35 — Cinematic battle replay

STATUS: VERIFIED LOCALLY; CROSS-STACK REPLAY ASSERTION PENDING RANDOM-EVENT FIXTURE STABILITY

## Required player path

1. The player completes an authoritative practice or rich 1v1 battle.
2. Battle Hub exposes the immutable result and an animated replay action.
3. The player opens the full-width replay.
4. The replay groups each technique and its effects into one understandable scene.
5. HP, energy, barriers, statuses, rounds, and the final result match the stored events.
6. The player may pause, step, change speed, skip, inspect the tactical log, and replay.
7. The result panel explains important statistics without changing rewards or progression.

## Pass criteria

- no browser code re-runs combat or randomness;
- practice and rich combat use one presentation pipeline;
- all expected persisted events are present before playback starts;
- 1v1 replay renders at desktop and mobile widths without horizontal scrolling;
- reduced-motion users receive a stable presentation;
- Combat Balance V2 `decision` results are accepted by web contracts;
- temporary fungal sprites are presentation-only and clearly documented as non-canonical;
- web typecheck, unit tests, build, and full repository verification pass;
- cross-stack verification reaches the replay after the unrelated Pollen random-event fixture no
  longer times out before combat.
