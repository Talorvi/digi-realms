# G42 — Team Battle Director

STATUS: VERIFIED LOCALLY

## Required player path

1. The player completes or opens a persisted team battle.
2. Battle Hub links to the dedicated team replay route.
3. The director reconstructs all combatants before playback begins.
4. Multi-target techniques appear as one action with per-target outcomes.
5. A defeated combatant remains visible and marked while surviving allies continue.
6. Every persisted unit receives actor, target, hit, victory, and defeat presentation, including all
   sixteen computer opponents in a 4v16 encounter.
7. The result view explains why the roster won or lost and recommends one team adjustment.

## Pass criteria

- 2v2 through 4v4 and asymmetric 4v16 rosters preserve stable side and ordinal ordering;
- target rolls and damage events are grouped under their initiating technique;
- partial defeat does not remove or incorrectly defeat another combatant;
- replay completion matches the persisted winner and reason;
- beta-owned players see the result from their own perspective;
- larger PvE rosters remain reconstructable and fully visible without reserve or wave semantics;
- schema 49 and combat resolution remain unchanged;
- web typecheck and unit tests pass.

## Presentation boundary

G42 is the team replay director, not a new team-combat rules release. Formation AI, substitutions,
team fields, and final multi-unit art remain future work.
