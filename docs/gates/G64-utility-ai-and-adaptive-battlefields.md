# G64 — Utility AI and adaptive battlefields

## Gate intent

G64 proves that loadout order no longer acts as the combat AI, canonical creature roles influence
deterministic choices, and large team encounters receive an appropriately sized authoritative map.

## Acceptance criteria

- every new player combatant receives a content-defined behavior profile;
- missing historical profiles fall back to balanced;
- all available legal plans are scored before selection;
- support prioritizes needed support and attacks as fallback;
- team tactic still controls target preference;
- loadout order is only a deterministic tie-breaker;
- cast and technique events expose behavior profile and utility score;
- Compact, Standard, Large, and Horde dimensions are selected from roster bounds;
- battlefield dimensions and initial obstacles are immutable replay evidence;
- no technique range, speed, hitbox, projectile, or area value is scaled with battlefield size;
- old replays render on Standard 12×9;
- content, domain, module, web, build, and cross-stack verification pass;
- schema remains 49.

## Out of scope

- player-editable behavior profiles or per-technique utility sliders;
- machine-learning or language-model decisions during combat;
- hidden nondeterministic target selection;
- combatant-to-combatant collision damage;
- procedural obstacle generation;
- automatic scaling of technique ranges or movement speed.
