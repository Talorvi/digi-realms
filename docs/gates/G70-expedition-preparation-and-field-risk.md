# G70 — expedition preparation and field risk

## Gate

Expedition preparation has persistent inventory and durability, changes the authoritative route
outcomes, and can produce private health consequences only when an event becomes visible.

## Acceptance evidence

- starter field rations and medical kits are granted once per player;
- consumables are spent and equipment durability decreases atomically at departure;
- crafting and repair recipes spend expedition materials through an idempotent command;
- run rows preserve packed provisions and equipment;
- event rows preserve raw risk, adjusted risk, deterministic roll, and adverse outcome privately;
- unrevealed caller rows expose none of the hazard, mitigation, or consequence details;
- field rations reduce setbacks across a deterministic route sample;
- medical kits and matching equipment reduce event risk;
- the sealed sample case increases preserved material yield across a deterministic sample;
- revealed hazards reuse persistent health and injury records without permanent wounds;
- desktop and mobile show inventory, durability, packed preparation, and live consequences;
- schema 49-to-52 migration preserves partner history and grants empty equipment plus starter
  supplies idempotently.

## Result

Passed.

- repository verification: 59 test files and 426 tests passed;
- schema 49-to-52 migration preserved partner and journal history and granted starter supplies
  idempotently;
- dedicated preparation smoke passed on desktop and mobile with crafting, consumption, durability,
  a revealed Signal Strain consequence, zero permanent wounds, and 16 seconds of frozen partner
  time per fixture;
- complete cross-stack regression passed 9 of 9 desktop tests, 6 of 6 mobile tests, and 1 of 1
  unavailable-backend tests;
- production web build, SpaceTimeDB module build, generated-binding drift check, and server-private
  bundle check passed;
- released non-destructively to permanent Maincloud staging as part of module
  `0.74.0-regional-weather-fronts`, schema 53.
