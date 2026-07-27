# Digital Realms — shared techniques and multi-battle implementation program

## Purpose

This roadmap changes the current deterministic one-versus-one combat slice into a reusable technique
library and position-independent team-combat engine without invalidating existing partner loadouts,
knowledge rows, practice-battle snapshots, or replay events.

The program activates the approved catalog from
[`content/techniques/shared-foundation-1.md`](../content/techniques/shared-foundation-1.md) in bounded
increments. Species-signature techniques remain part of the game and continue to define individual
creature identity.

## Current implementation audit

The current system already provides valuable boundaries that must be retained:

- `partnerTechniqueKnowledge` stores auditable partner-owned learning;
- `partnerCombatLoadout` stores four slots, strategy order, and optimistic revision;
- `validateCombatLoadout` is a pure domain rule;
- battles snapshot rules, statuses, techniques, combatants, result, and ordered events;
- practice commands and progression rewards are idempotent;
- historical battle results are immutable;
- content, rulesets, and releases are versioned.

The current constraints that require deliberate replacement are:

- `ResolveBattleInput` accepts exactly one `player` and one `opponent`;
- `CombatSide` and persistence summaries assume two combatants;
- effects can target only `self` or `opponent`;
- one accuracy roll covers the whole technique;
- the effect DSL supports only damage, barrier, energy, and simple status application;
- statuses support only fixed Attack, Defence, and Speed deltas with refresh stacking;
- automatic strategy is only an ordered technique-key list;
- technique priority does not currently participate in action initiative;
- combat content combines active techniques, statuses, profiles, and encounters in one ruleset file;
- technique ownership exists only on a partner, not at account level;
- `updateCombatLoadout` rejects every stage except Rookie even though Champion and Ultimate combat
  profiles already exist;
- reconnect reconciliation may replace an invalid loadout instead of exposing an explicit repair
  state;
- the Battle UI and caller-scoped projections assume one participant per side.

## Non-negotiable migration rules

1. Existing `partnerTechniqueKnowledge` rows keep their IDs, sources, and timestamps.
2. Existing `partnerCombatLoadout` rows keep their revision and equipped order unless an explicit
   player action or existing evolution-signature rule changes them.
3. Unlocking a shared technique never equips it automatically.
4. Evolution may make a shared technique dormant but never deletes its knowledge row.
5. Existing `practiceBattle` and `practiceBattleEvent` rows remain readable as legacy V1 replays.
6. New battle events use a versioned V2 shape rather than rewriting stored V1 JSON.
7. A new engine version must not change the result of existing V1 combat fixtures.
8. Runtime compatibility is server-authoritative and generated from validated content.
9. No species receives anatomy or affinity tags merely to make a technique available.
10. Bloom and Venom techniques remain catalog content until a compatible implemented species exists.

## Target architecture

### Technique content

Split technique authoring into three validated layers:

1. **Technique definition** — statistics, target pattern, tags, typed effects, presentation, and minimum
   stage.
2. **Creature capability profile** — anatomy and affinity tags demonstrated by the canonical creature
   brief.
3. **Resolved compatibility matrix** — generated stable technique keys available to a species and,
   when explicitly supported, an inherited route capability overlay.

The production combat release consumes a frozen resolved matrix. Reducers do not dynamically infer
anatomy from copy, and the browser does not receive hidden compatibility rules.

Suggested content paths:

```text
content/techniques/_schema/technique-catalog.schema.json
content/techniques/_schema/species-technique-capabilities.schema.json
content/techniques/shared-foundation-1.json
content/techniques/pulseglass-capabilities-1.json
```

The current Markdown catalog remains design documentation. The JSON catalog becomes the machine-readable
activation source and must preserve every approved stable key.

### Ownership and availability

Add an account-level `playerTechniqueUnlock` record:

```text
id = <player-id>:<technique-key>
playerId
techniqueKey
source
sourceRef
unlockedAt
contentRelease
rulesetVersion
```

Technique availability is resolved in this order:

```text
definition is released
AND player owns the shared unlock or the move is a signature grant
AND partner has an auditable knowledge row
AND current partner capability profile is compatible
AND minimum stage is satisfied
AND battle format allows the technique
```

Public availability states:

- `locked` — not owned by the account;
- `available_to_learn` — owned and compatible but not yet materialized for the partner;
- `known` — partner knowledge exists and the technique can be equipped;
- `dormant` — partner knows the technique but the current form is incompatible;
- `equipped` — known, compatible, and present in the active loadout;
- `format_restricted` — otherwise compatible but disabled by the selected battle format.

### Combat engine V2

Replace the two fixed combatants with two teams:

```ts
interface CombatTeamSnapshot {
  side: 'player' | 'opponent';
  combatants: readonly CombatantSnapshot[];
}

interface ResolveBattleV2Input {
  battleId: string;
  seed: number;
  format: BattleFormatDefinition;
  ruleset: CombatRulesetDefinition;
  techniques: readonly CombatTechniqueDefinition[];
  statuses: readonly CombatStatusDefinition[];
  fieldEffects: readonly FieldEffectDefinition[];
  teams: readonly [CombatTeamSnapshot, CombatTeamSnapshot];
}
```

The first team engine remains position-independent. It supports:

- self;
- one enemy;
- one ally;
- all enemies;
- all allies;
- all combatants;
- all other combatants;
- battlefield.

Rows, adjacency, cones, and movement tiles remain excluded.

### Action planning and initiative

Each active combatant first selects a legal technique and target preference. The engine then orders
planned actions deterministically by:

1. technique priority;
2. effective Speed;
3. stable combatant ID.

This replaces the current order in which Speed is resolved before the technique is selected and gives
the existing `priority` statistic its intended combat meaning.

### Multi-target resolution

The engine resolves the declared selector into a stable target list. Unless a technique explicitly
declares a shared roll, every target receives an independent seeded roll for:

- accuracy or avoidance;
- status application;
- resistance;
- conditional effect branches.

`technique_used` records the declared selector and resolved target IDs. Separate target-resolution
events record each roll and hit result. Damage, healing, barrier, energy, and status events remain one
event per affected combatant.

### Effect and status DSL

The V2 interpreter must add typed operators before activating techniques that require them:

- heal;
- remove or cleanse status;
- apply status with per-effect chance;
- generic stat, accuracy, resistance, healing, and energy-cost modifiers;
- periodic damage and healing;
- conditional effect;
- consume or transform status;
- contact reaction;
- field-effect creation and replacement;
- target redirection or guard;
- bounded repeated effect;
- switch or interception restrictions where a format supports those actions.

V1 operators remain supported by a V1 resolver or a compatibility adapter. Normal content never embeds
arbitrary JavaScript.

### Persistence

Keep the current practice tables as immutable legacy storage and add generic V2 tables:

```text
battle
battle_participant_snapshot
battle_event
```

The generic `battle` row stores format, seed, versions, result, winner, rounds, and complete frozen
definition snapshots. Participant rows store one immutable input and final result per combatant.

New caller-scoped projections:

```text
my_battles
my_battle_participants
my_battle_events
my_technique_library
my_partner_technique_availability
```

The client keeps a V1 replay parser for old `my_practice_battle_events` and adds a V2 parser for new
events.

## Delivery sequence

### Phase 19 — Shared library and compatibility foundation

Gate: **G20 — First shared technique library**.

Keep battle resolution one-versus-one. Add machine-readable shared content, species capabilities,
account ownership, dormant availability, and six pilot techniques that fit the current effect DSL.

Pilot techniques:

- `technique.shared.ember.furnace_pounce`;
- `technique.shared.current.undertow_grip`;
- `technique.shared.gale.wind_slice`;
- `technique.shared.stone.shard_cast`;
- `technique.shared.stone.stonehide`;
- `technique.shared.resonance.dissonant_snap`.

Required outcomes:

- all eleven implemented combat species receive at least one compatible pilot technique;
- one account unlock can serve multiple compatible partners;
- shared unlock materialization is idempotent;
- shared unlocks do not modify loadout revision;
- Champion and Ultimate loadouts become editable based on combat-profile availability rather than a
  Rookie-only condition;
- incompatible known moves are exposed as dormant and rejected by loadout validation;
- current V1 battle fixtures and historical replay projections remain unchanged.

Detailed tasks are defined in
[`agent-implementation-roadmap-phase-19.md`](agent-implementation-roadmap-phase-19.md).

### Phase 20 — Rich effect and status interpreter

Gate: **G21 — First rich shared technique effects**.

Keep V2 in one-versus-one mode while adding healing, cleanse, periodic effects, status chance,
generic modifiers, conditional effects, and contact reactions. Migrate current signature definitions to
the typed V2 schema without changing their stable keys or intended outcomes.

Activate compatible single-target and self techniques, including:

- Quick Claw;
- Crushing Bite;
- Cinder Spit;
- Pressure Jet;
- Dive Breaker;
- Quarry Slam;
- Thermal Shell;
- Echo Bolt.

Required proof:

- identical seeds produce identical per-effect rolls and events;
- V1 fixtures remain unchanged;
- DoT, regeneration, cleanse, status chance, and contact reaction are bounded;
- no status or trigger loop can exceed configured depth;
- UI presents power, accuracy, cost, cooldown, target, status chance, and compatibility state.

### Phase 21 — Generic teams and multi-target resolution

Provisional gate: **G22 — First bounded team battle**.

Replace fixed player/opponent combatants with two bounded teams, introduce target selectors and
strategy target preferences, create generic battle persistence, and deliver reward-free deterministic
PvE encounters with one to four partners against one to sixteen computer opponents. The same format
supports consent-gated player-owned teams up to 4v4 through frozen challenge and acceptance rosters.

Activate compatible team and area techniques:

- Tail Sweep;
- Rallying Roar;
- Cinder Fan;
- Riptide Arc;
- Cooling Mist;
- Crosswind Barrage;
- Tailwind Path;
- Faultline Wave;
- Resonant Wave;
- Harmonic Lattice.

Required proof:

- target order and random-roll consumption are deterministic;
- one defeated combatant does not prevent other legal actions unless the victory condition is met;
- victory requires all required opposing combatants to be defeated;
- all-enemy and all-ally effects produce one outcome per legal target;
- strategy target fallback uses stable IDs and never depends on client ordering;
- the V2 event stream can be replayed on desktop and mobile.
- 4v4 player-team shape and asymmetric PvE rosters preserve stable order and bounded roll counts;

### Phase 22 — Fields, global effects, and Pulseglass catalog completion

Provisional gate: **G23 — First field and global shared techniques**.

Add battle-owned field effects, replacement rules, friendly fire, global selectors, and final current
Pulseglass compatibility. Activate the remaining shared techniques supported by implemented anatomy,
including:

- Primal Challenge;
- Wildfire Front;
- Stormfront;
- Unstable Ground;
- Overload Chorus.

`High Tide` remains unavailable until an implemented Ultimate or Mega has a canonical aquatic body.
The five Bloom and five Venom techniques remain unavailable to the current Pulseglass roster and are
reserved for compatible future lines such as Underbloom Covenant. They must not be forced onto
Patchmire or another creature by inventing anatomy.

Required proof:

- field ownership, duration, replacement, and expiry are deterministic;
- all-combatant and all-other-combatant selectors correctly include allies and friendly fire;
- field and global events remain understandable in replay;
- balance simulations cover 1v1 and 2v2, first-action advantage, battle length, status uptime, energy
  economy, and dominant loadouts;
- all implemented Pulseglass species have a meaningful shared pool without losing signature identity.

## Proposed compatibility for implemented creatures

This is the implementation target to validate against canonical creature briefs. It does not grant the
techniques automatically.

| Species | Proposed shared technique pool |
|---|---|
| Cinderlyn | Quick Claw, Crushing Bite, Tail Sweep, Cinder Spit, Furnace Pounce |
| Mirebit | Quick Claw, Tail Sweep, Pressure Jet, Undertow Grip, Shard Cast, Echo Bolt |
| Rampartusk | Rallying Roar, Shard Cast, Quarry Slam, Faultline Wave, Stonehide |
| Patchmire | Shard Cast, Stonehide, Echo Bolt, Dissonant Snap, Resonant Wave |
| Tidecoil | Pressure Jet, Undertow Grip, Riptide Arc, Cooling Mist |
| Veilwing | Wind Slice, Dive Breaker, Crosswind Barrage, Tailwind Path, Echo Bolt, Dissonant Snap, Resonant Wave, Harmonic Lattice |
| Kilnkin | Cinder Spit, Furnace Pounce, Cinder Fan, Thermal Shell |
| Gravemaw | Crushing Bite, Tail Sweep, Rallying Roar, Shard Cast, Quarry Slam, Faultline Wave, Stonehide |
| Skyribbon | Wind Slice, Dive Breaker, Crosswind Barrage, Tailwind Path, Echo Bolt, Resonant Wave, Harmonic Lattice |
| Bastiora | Primal Challenge, Rallying Roar, Wind Slice, Crosswind Barrage, Tailwind Path, Stormfront, Shard Cast, Stonehide, Unstable Ground, Echo Bolt, Dissonant Snap, Resonant Wave, Harmonic Lattice, Overload Chorus |
| Kernox | Furnace Pounce, Cinder Fan, Thermal Shell, Wildfire Front, Pressure Jet, Cooling Mist, Shard Cast, Quarry Slam, Faultline Wave, Stonehide, Unstable Ground, Echo Bolt, Dissonant Snap |

Before implementation, each row must be checked against the creature record. A questionable move is
removed from the compatibility matrix rather than changing the creature solely to satisfy the catalog.

## Pilot migration grants

The first release should give existing partners one deterministic shared-technique proof without
flooding player accounts. The grant creates an account unlock and a compatible partner-knowledge row,
but leaves the loadout unchanged.

| Current species | Pilot grant |
|---|---|
| Cinderlyn | Furnace Pounce |
| Mirebit | Undertow Grip |
| Rampartusk | Stonehide |
| Patchmire | Dissonant Snap |
| Tidecoil | Undertow Grip |
| Veilwing | Wind Slice |
| Kilnkin | Furnace Pounce |
| Gravemaw | Shard Cast |
| Skyribbon | Wind Slice |
| Bastiora | Stonehide |
| Kernox | Shard Cast |

The account-level row is deduplicated when several partners grant the same technique. The source should
be `species_mastery_backfill` with a stable source reference containing the partner and release.

New partners should normally unlock shared techniques through training, research, trials, observation,
or legacy rather than receiving the whole compatibility pool at evolution.

## Loadout migration and repair

Change loadout handling from silent reconciliation to explicit state:

- `valid` — all equipped techniques are known, compatible, released, and format-legal;
- `repair_required` — one or more equipped techniques became dormant or unreleased;
- `missing` — no loadout exists for a combat-enabled partner.

Shared unlock and reconnect commands never overwrite a valid loadout. A battle command rejects
`repair_required` with exact incompatible technique keys. The player repairs the loadout through the
normal optimistic-revision command.

Existing evolution-signature inheritance may still initialize or replace signature slots when the
accepted evolution contract requires it. Shared techniques are excluded from that automatic rule.

## UI sequence

1. Add a Technique Library page showing account unlocks and discovery sources.
2. Extend the partner loadout editor with target, cost, cooldown, compatibility, and dormant states.
3. Keep the four active slots and ordered fallback strategy in Phase 19.
4. Add per-technique target preferences in Phase 21.
5. Replace the two fixed result cards with a participant list for V2 battles.
6. Group replay events by action and show per-target outcomes for area techniques.
7. Keep the V1 replay presentation available for legacy practice battles.

## Verification strategy

Every phase must run the normal repository verification plus focused checks:

- content-schema validation and duplicate stable-key checks;
- compatibility-resolution fixtures for every implemented species;
- idempotent account unlock and partner-knowledge materialization;
- loadout compatibility and dormant-state tests;
- V1 deterministic battle regression fixtures;
- V2 deterministic seed and random-consumption fixtures;
- target-selector property tests;
- status, trigger-depth, and effect-count caps;
- schema migration preserving battle, knowledge, loadout, progression, Journal, and partner-library
  counters;
- cross-stack desktop and mobile tests;
- isolated-Maincloud cleanup confirmation.

## Explicitly deferred

- synchronous turn-by-turn PvP after the current consent-gated deterministic resolution;
- spatial grids, rows, adjacency, cones, and movement tiles;
- more than two teams;
- real-time manual target selection during asynchronous resolution;
- equipment-granted actions;
- ultimate charge slots and reaction slots;
- Bloom and Venom runtime activation before compatible species implementation;
- retroactive automatic equipment of shared techniques;
- arbitrary scripting in technique content.
