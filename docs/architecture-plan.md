# Digital Realms - Architecture and Implementation Plan

## 1. Executive summary

Digital Realms should be rebuilt as a browser-first, server-authoritative virtual-pet game with realtime synchronization. The recommended solution is a Vue 3 application hosted on Vercel and a TypeScript SpaceTimeDB module containing the persistent data, commands, scheduled work, subscriptions, and game rules.

The architecture should begin as a **modular monolith**. A game of this size does not benefit from microservices at the beginning. Splitting it prematurely would increase deployment, consistency, testing, and operational complexity. The important distinction is not the number of deployed services, but whether the code has clear domain boundaries and dependency rules.

The committed gameplay mechanics and their detailed technical expectations are defined in [Core Gameplay Systems Specification](core-gameplay-systems.md). This architecture must support those systems as first-class domains rather than treating them as later UI additions.

The legacy project already proves the central product loop:

1. A player receives an egg.
2. The egg hatches into a creature.
3. The player manages hunger, energy, weight, cleanliness, sleep, sickness, and care mistakes.
4. Care and activity influence branching evolution.
5. The creature gains experience through training and battle.
6. Species and techniques are added to the player's collection.
7. The player repeats the loop with new eggs and stronger creatures.

The rewrite should retain that loop while correcting the main architectural weaknesses of the legacy application:

- recurring updates over every active creature;
- species and evolution logic represented by PHP classes;
- game rules mixed into persistence models and controllers;
- weak authorization boundaries around player-owned creatures;
- insufficient automated coverage of game rules;
- no clear distinction between content data, player state, battle state, and derived views;
- no explicit rule-versioning strategy for future balance changes.

## 2. Product vision

Digital Realms is a persistent virtual-pet game with short daily interactions and long-term collection goals. It should feel good in two usage patterns:

- a player opens it briefly several times per day to care for a creature;
- a player spends a longer session managing a collection, planning evolutions, battling, or participating in an event.

The application must therefore be:

- fast to open on mobile;
- resilient to temporary disconnections;
- clear about time-sensitive pet needs;
- deterministic enough to test and balance;
- server-authoritative enough to resist trivial cheating;
- content-driven enough that adding a species does not require adding new application code;
- expandable without forcing unrelated domains to depend on each other.

## 3. Scope derived from the legacy README

### 3.1 Proven features to rebuild

The first production version should include:

- player registration and authentication;
- player profile and preferences, including timezone;
- starter egg selection;
- egg incubation and hatching;
- lifecycle stages: Baby, In-Training, Rookie, Champion, Ultimate, Mega;
- feeding;
- training;
- cleaning;
- sleep and wake-up behavior;
- hunger, energy, strength/training, weight, cleanliness, age, sickness, injury, care mistakes, and death;
- branching evolution;
- experience and levels;
- asynchronous server-resolved battles;
- techniques with power, accuracy, type, and energy cost;
- technique unlocks;
- species collection;
- player and creature statistics;
- evolution-tree and encyclopedia views;
- data-driven evolution routes with research-based discoverable hints;
- partner personality, preferences, mood, stress, bond, and memories;
- elapsed-time care with differentiated food and training choices;
- a limited partner library, one-time revival, retirement, release, memorials, and bounded inheritance;
- technique loadouts, reusable combat effects, status effects, and battle roles;
- asynchronous PvP defence teams, strategy profiles, ratings, and seasons;
- expeditions with deterministic reports and species research;
- a collection journal for species, techniques, evolution routes, and individual partners;
- PvE practice, trials, rotating challenges, towers, and boss encounters;
- a customizable habitat with bounded functional effects and projects.

### 3.2 Features deliberately postponed

These should not enter the first vertical slice:

- Jogress/fusion evolution;
- creature trading;
- player messaging;
- friends;
- live synchronous PvP;
- global seasonal events;
- cosmetic marketplace;
- premium shop;
- large story campaign;
- guilds or clans;
- native mobile application.

They should be anticipated by the architecture, but not implemented before the basic pet loop is stable.

## 4. Architectural principles

### 4.1 Server authority

The browser may predict animations and display derived values, but it must not decide authoritative outcomes.

The server validates and commits:

- ownership;
- action availability;
- resource costs;
- elapsed-time state changes;
- evolution eligibility;
- battle outcomes;
- rewards;
- unlocks;
- achievement progress;
- trade transfers when trading is introduced.

The client sends intent, not final state. For example, it sends `feed_pet(pet_id, food_id, command_id)`, not `set_hunger(100)`.

### 4.2 Modular monolith

One SpaceTimeDB module should own the transactional game state. Internally it is divided into bounded contexts. Contexts communicate through application services and explicit domain events, not through arbitrary direct table access.

This offers:

- atomic game transactions;
- one deployment unit;
- straightforward local development;
- less infrastructure;
- easier cross-domain consistency;
- the ability to extract a module later only if actual scale or organizational pressure demands it.

### 4.3 Pure domain core

Calculations should be written as pure functions wherever possible. A pure function accepts explicit inputs and produces a result without reading the database, clock, random generator, or global state.

Examples:

```ts
calculatePetState(snapshot, elapsed, rules): PetStateResult
resolveEvolutionCandidate(pet, availablePaths, rules): EvolutionDecision
calculateDamage(attacker, defender, technique, randomRolls, rules): DamageResult
awardBattleRewards(battleResult, rewardRules): RewardResult
```

The application layer supplies time, identity, data, and random values. This keeps tests fast and deterministic.

### 4.4 Data-driven content

The following should be content records, not separate source-code classes:

- species;
- stages;
- attributes/types;
- eggs;
- foods;
- training activities;
- techniques;
- species-technique availability;
- evolution paths;
- evolution conditions;
- achievements;
- items;
- quests;
- event definitions;
- cosmetic rewards.

Code implements reusable rule operators. Content combines those operators into specific gameplay definitions.

### 4.5 Versioned rules

Balance changes must not corrupt ongoing battles, incubations, or pets.

Every authoritative calculation should be associated with a ruleset version. At minimum:

- pets store the lifecycle ruleset version used for their current generation;
- battles store the combat ruleset version used when they begin;
- evolution paths store a content version;
- rewards store an economy version.

New content can be activated through a release record without rewriting historical records.

### 4.6 Narrow realtime subscriptions

The web application should subscribe only to data required by the current screen or player session. It should never subscribe to all public tables.

Typical subscriptions:

- current player summary;
- current player's active pets;
- current pet details;
- current player's collection summary;
- current active battle;
- one leaderboard page;
- currently active event summaries.

Historical battle logs, complete encyclopedias, and large rankings should be loaded on demand.

### 4.7 Derived state instead of minute-by-minute mutation

The legacy project updates every living creature every minute. The rewrite must avoid this.

A pet stores a snapshot and the timestamp at which that snapshot was authoritative:

```ts
interface PetSnapshot {
  hunger: number;
  energy: number;
  cleanliness: number;
  weight: number;
  health: number;
  isAsleep: boolean;
  stateCalculatedAt: Timestamp;
}
```

When a reducer reads or changes the pet, it calculates the current state from elapsed time:

```text
stored snapshot
+ elapsed duration
+ lifecycle rules
+ active modifiers
= current authoritative state
```

The resulting state is persisted only when an action or meaningful transition occurs.

Scheduled work is used for discrete deadlines, not constant stat decay. Suitable scheduled events include:

- an egg becoming hatchable;
- an expedition finishing;
- a marketplace listing expiring;
- an evolution animation becoming complete;
- a tournament round closing;
- an event starting or ending.

## 5. Recommended repository structure

Use a pnpm workspace:

```text
digital-realms/
├── apps/
│   └── web/
│       ├── src/
│       │   ├── app/
│       │   ├── assets/
│       │   ├── components/
│       │   ├── features/
│       │   │   ├── auth/
│       │   │   ├── hatchery/
│       │   │   ├── pet-care/
│       │   │   ├── collection/
│       │   │   ├── evolution/
│       │   │   ├── battle/
│       │   │   └── profile/
│       │   ├── layouts/
│       │   ├── router/
│       │   ├── services/
│       │   ├── stores/
│       │   ├── ui/
│       │   └── generated/
│       ├── public/
│       ├── tests/
│       └── vite.config.ts
├── modules/
│   └── game/
│       ├── src/
│       │   ├── index.ts
│       │   ├── schema/
│       │   ├── application/
│       │   │   ├── commands/
│       │   │   ├── queries/
│       │   │   └── policies/
│       │   ├── domain/
│       │   │   ├── player/
│       │   │   ├── lifecycle/
│       │   │   ├── evolution/
│       │   │   ├── combat/
│       │   │   ├── collection/
│       │   │   ├── progression/
│       │   │   ├── achievements/
│       │   │   └── social/
│       │   ├── infrastructure/
│       │   │   ├── repositories/
│       │   │   ├── projections/
│       │   │   ├── scheduling/
│       │   │   └── random/
│       │   ├── reducers/
│       │   ├── views/
│       │   └── content/
│       └── tests/
├── packages/
│   ├── contracts/
│   ├── design-system/
│   ├── eslint-config/
│   └── tsconfig/
├── content/
│   ├── species/
│   ├── evolutions/
│   ├── techniques/
│   ├── items/
│   └── releases/
├── tools/
│   ├── content-compiler/
│   ├── content-validator/
│   └── legacy-import/
├── docs/
│   ├── decisions/
│   ├── domain/
│   ├── runbooks/
│   └── architecture-plan.md
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

### 5.1 Dependency rules

The following constraints should be enforced through lint rules and code review:

```text
web features -> generated bindings + shared contracts
reducers -> application commands
application -> domain + repository interfaces
infrastructure -> domain + SpaceTimeDB APIs
domain -> no UI, database, network, generated bindings, or environment dependencies
```

A domain module must not import another domain's tables directly. Cross-domain work is coordinated by an application command.

## 6. Bounded contexts

### 6.1 Identity and Player

Responsibilities:

- map OIDC/SpaceTimeDB identity to a player;
- create player profile;
- username and display preferences;
- timezone and locale;
- account status and moderation state;
- tutorial progress;
- last-seen and presence summary.

Core entities:

- `Player`
- `PlayerPreference`
- `PlayerSession`
- `PlayerRestriction`

Important rule: identity is authentication data; player ID is the stable game-domain identifier. Do not use a provider-specific identity as the primary key throughout all game tables.

### 6.2 Content Catalog

Responsibilities:

- species definitions;
- egg definitions;
- stages and attributes;
- items and food;
- training activities;
- techniques;
- content releases;
- localized text keys;
- asset references.

Content should be authored outside reducer source code in reviewed JSON or TypeScript data files, validated, and imported by a controlled publishing process.

Core records:

- `SpeciesDefinition`
- `EggDefinition`
- `TechniqueDefinition`
- `TechniqueSchoolDefinition`
- `SpeciesTechniqueCompatibility`
- `ItemDefinition`
- `TrainingDefinition`
- `ContentRelease`

### 6.3 Pet Lifecycle

Responsibilities:

- eggs owned by players;
- incubation;
- hatching;
- active and stored pets;
- hunger, energy, cleanliness, weight, health, sleep, age;
- care actions;
- sickness, injury, treatment, death;
- care mistakes;
- lifecycle history.

The pet aggregate is the central consistency boundary for care actions.

Core entities and values:

- `Pet`
- `OwnedEgg`
- `PetStateSnapshot`
- `CareHistory`
- `Condition`
- `LifecycleModifier`

### 6.4 Partner Identity and Relationship

Responsibilities:

- continuous personality trait state and derived labels;
- individual preferences;
- mood and stress interpretation where it concerns relationship behaviour;
- bond progression and bond rewards;
- partner memories;
- revival eligibility and major lifecycle identity transitions;
- retirement, memorial, legacy options, and lineage history.

Core concepts:

- `PartnerPersonalityState`
- `PersonalityImpulse`
- `PartnerPreference`
- `BondState`
- `PartnerMemory`
- `RevivalRecord`
- `PartnerLegacy`
- `LineageEdge`

This context owns the identity of an individual partner across evolution and revival. Pet Lifecycle owns physiological state and death mechanics; Partner Identity and Relationship owns what remains meaningful about that individual and what may be inherited.

### 6.5 Evolution

Responsibilities:

- available evolution paths;
- rule evaluation;
- evolution readiness;
- evolution choice where multiple paths qualify;
- degeneration if introduced later;
- Jogress prerequisites in a later phase;
- evolution history.

Core concepts:

- `EvolutionPath`
- `EvolutionRequirement`
- `EvolutionDecision`
- `EvolutionHistory`

Evolution requirements should be composable predicates, for example:

```ts
type EvolutionRequirement =
  | { kind: 'minimum_age'; hours: number }
  | { kind: 'maximum_care_mistakes'; value: number }
  | { kind: 'minimum_training'; value: number }
  | { kind: 'minimum_battles'; value: number }
  | { kind: 'minimum_win_rate'; basisPoints: number }
  | { kind: 'weight_range'; min: number; max: number }
  | { kind: 'required_item'; itemDefinitionId: string }
  | { kind: 'required_species_unlock'; speciesDefinitionId: string }
  | { kind: 'all'; children: EvolutionRequirement[] }
  | { kind: 'any'; children: EvolutionRequirement[] };
```

The evaluator should return a detailed explanation, not only true or false. This powers the evolution guide UI and makes content debugging easier.

### 6.6 Progression and Collection

Responsibilities:

- player level and account experience if used;
- pet experience and level;
- species discovery;
- technique discovery;
- account-level reusable-technique unlocks;
- collection completion;
- milestones;
- titles and cosmetic rewards;
- statistics.

Avoid storing every statistic as a dedicated column. Use a typed stat key table for expandable counters, while keeping high-value indexed totals as explicit columns when needed for rankings.

Core concepts:

- `PlayerCollectionEntry`
- `TechniqueCollectionEntry`
- `PlayerTechniqueUnlock`
- `ProgressionLedger`
- `PlayerStat`
- `PetStat`

### 6.7 Combat

Responsibilities:

- combatant snapshots;
- legal techniques;
- target selection and resolved target sets;
- single-creature, area, team, global, friendly-fire, and battlefield effects;
- energy and cooldown rules;
- type interaction;
- damage calculation;
- accuracy and random rolls;
- battle turns and events;
- rewards;
- ranking updates;
- battle replay.

The first battle mode should be asynchronous and fully resolved by one command. Live turn-based battles can reuse the same engine later.

Core concepts:

- `Battle`
- `CombatantSnapshot`
- `BattleCommand`
- `BattleState`
- `BattleEvent`
- `BattleResult`
- `CombatRuleset`
- `TargetSelector`
- `ResolvedTargetSet`

Never calculate battle damage from mutable live pet rows after the battle starts. Create immutable combatant snapshots so the replay and result remain reproducible.

### 6.8 Evolution Research and Collection Journal

Responsibilities:

- species observations and research points;
- route-specific evolution research;
- staged hint disclosure;
- species, technique, and evolution-family journal entries;
- individual partner archive pages;
- mastery objectives;
- pinned research goals;
- public completion projections.

Core concepts:

- `SpeciesResearchDossier`
- `EvolutionRouteResearch`
- `ResearchObservation`
- `EvolutionHint`
- `SpeciesJournalEntry`
- `TechniqueJournalEntry`
- `PartnerArchiveEntry`
- `JournalMilestone`

This context consumes authoritative observations from care, evolution, battles, expeditions, and habitat projects. It must never infer hidden content by scanning internal tables or expose unreleased requirements through public views.

### 6.9 Habitat and Exploration

Responsibilities:

- habitat layout, zones, placements, themes, and effect budgets;
- active functional habitat effects;
- habitat projects and displays;
- expedition regions, definitions, teams, supplies, locks, and schedules;
- deterministic expedition reports, injuries, research, and rewards;
- public read-only habitat projection.

Core concepts:

- `Habitat`
- `HabitatZone`
- `HabitatPlacement`
- `HabitatObjectDefinition`
- `HabitatProject`
- `RegionDefinition`
- `ExpeditionDefinition`
- `ExpeditionSnapshot`
- `ExpeditionEvent`
- `ExpeditionResult`

Habitat effects are validated and capped. Expeditions snapshot participating partners at start and must not read mutable live combat or care statistics during completion.

### 6.10 Achievements and Quests

Responsibilities:

- achievement definitions;
- progress counters;
- claimable rewards;
- daily and weekly quests;
- tutorial objectives;
- seasonal objectives later.

This context should consume explicit domain events rather than inspecting unrelated tables after every action.

Example events:

- `EggHatched`
- `PetFed`
- `TrainingCompleted`
- `PetEvolved`
- `BattleCompleted`
- `SpeciesDiscovered`
- `CareMistakeRecorded`

### 6.11 Social and Economy - future contexts

Keep placeholders and design boundaries for:

- friends;
- messaging;
- trading;
- market listings;
- player rankings;
- seasonal events;
- shop and wallet;
- guilds.

Do not implement them inside the Player or Pet Lifecycle modules. They should reference stable IDs and react to domain events.

## 7. Persistence model

The exact SpaceTimeDB table syntax should be implemented after the scaffold is generated, but the logical schema should include the following.

### 7.1 Identity and player tables

- `player`
  - `id`
  - `identity`
  - `username`
  - `display_name`
  - `timezone`
  - `locale`
  - `status`
  - `created_at`
  - `last_seen_at`

- `player_preference`
  - `player_id`
  - notification and UI preferences

### 7.2 Content tables

- `content_release`
- `species_definition`
- `egg_definition`
- `technique_definition`
- `technique_school_definition`
- `status_definition`
- `species_technique`
- `species_technique_compatibility`
- `item_definition`
- `food_definition`
- `training_definition`
- `evolution_path`
- `evolution_requirement`
- `evolution_hint_definition`
- `habitat_object_definition`
- `region_definition`
- `expedition_definition`
- `challenge_definition`
- `achievement_definition`

Content records use stable string keys and immutable versioned IDs. Display names should be localization keys, not hard-coded English strings.

### 7.3 Lifecycle tables

- `owned_egg`
- `pet`
- `pet_condition`
- `pet_modifier`
- `pet_history`
- `pet_care_summary`

Recommended pet fields:

```text
id
owner_player_id
species_definition_id
nickname
generation
lifecycle_ruleset_version
status: active | stored | dead | retired
experience
level
hunger
energy
cleanliness
weight
health
training_score
care_mistakes
overfeeds
battle_count
battle_wins
is_asleep
state_calculated_at
born_at
died_at
created_at
updated_at
revision
```

The `revision` supports optimistic client feedback and easier diagnosis of stale commands even though authoritative reducer execution is transactional.

### 7.4 Relationship, memory, and legacy tables

- `partner_personality_state`
- `partner_personality_event`
- `partner_preference`
- `partner_bond_state`
- `partner_bond_event`
- `partner_memory`
- `partner_revival_record`
- `partner_legacy`
- `legacy_option`
- `egg_legacy_assignment`
- `lineage_edge`
- `partner_memorial`

Mechanical inheritance is intentionally bounded. Historical ancestry may be deep, but only the configured active legacy contributes mechanical effects.

### 7.5 Collection, research, and progression tables

- `player_species_unlock`
- `player_technique_unlock`
- `player_species_research`
- `player_route_research`
- `research_observation`
- `player_species_journal`
- `player_technique_journal`
- `partner_archive_entry`
- `journal_milestone`
- `journal_pin`
- `player_achievement`
- `player_stat`
- `pet_stat`
- `reward_grant`

Research observations and reward grants require unique source keys so retries cannot reveal clues or award progression twice.

### 7.6 Combat and challenge tables

- `partner_known_technique`
- `partner_loadout`
- `partner_dormant_technique_projection`
- `strategy_profile`
- `defence_team`
- `battle`
- `battle_participant`
- `battle_combatant_snapshot`
- `battle_event`
- `battle_reward`
- `rating`
- `rating_history`
- `challenge_progress`
- `challenge_attempt`

For compactness, battle events may later be archived as a serialized replay payload, but the first implementation should prioritize inspectability and deterministic replay.

`player_technique_unlock` represents account ownership of a reusable technique.
`partner_known_technique` remains the auditable per-partner availability record. Loadout validation must
require both partner knowledge and current species compatibility. Evolution may make a known technique
dormant, but must not delete the knowledge row or alter historical battle snapshots.

### 7.7 Habitat and exploration tables

- `habitat`
- `habitat_zone`
- `habitat_placement`
- `habitat_project`
- `expedition`
- `expedition_participant_snapshot`
- `expedition_supply_reservation`
- `expedition_event`
- `expedition_reward`
- `region_progress`

Habitat placements store explicit active-effect state and slot ownership. Expedition completion uses immutable participant snapshots and never reads mutable live partner rows to determine historical results.

### 7.8 Scheduling tables

- `scheduled_game_action`
- `egg_hatch_schedule`
- `training_completion_schedule`
- `expedition_completion_schedule`
- `habitat_project_schedule`
- `event_transition_schedule`
- `listing_expiration_schedule` later

Scheduled reducers must verify that they were invoked by the scheduler and that the target record is still eligible. Every scheduled action should be safe to run more than once.

## 8. Reducer design

Reducers are application entry points. They should follow one consistent pipeline:

```text
1. Authenticate sender
2. Validate command shape
3. Resolve player
4. Load aggregate and required reference data
5. Authorize ownership or role
6. Bring time-derived state current
7. Execute a pure domain operation
8. Persist all resulting changes atomically
9. Record domain events and idempotency key
10. Update player-facing projections
```

### 8.1 Initial reducer catalog

Identity and onboarding:

- `register_player`
- `update_player_profile`
- `start_tutorial`
- `complete_tutorial_step`

Eggs, partners, and library:

- `choose_starter_egg`
- `assign_legacy_to_egg`
- `hatch_egg`
- `rename_partner`
- `set_active_partner`
- `store_partner`
- `revive_partner`
- `retire_partner`
- `create_partner_legacy`
- `release_partner`

Care and relationship:

- `feed_partner`
- `start_training`
- `complete_training`
- `clean_partner`
- `put_partner_to_sleep`
- `wake_partner`
- `treat_partner`
- `play_with_partner`
- `respond_to_care_call`

Evolution and research:

- `pin_evolution_route`
- `evaluate_partner_evolution`
- `choose_evolution`
- `complete_evolution`
- `start_research_project`
- `claim_research_project`

Loadouts, combat, and challenges:

- `save_partner_loadout`
- `save_strategy_profile`
- `save_defence_team`
- `start_practice_battle`
- `start_pve_challenge`
- `start_asynchronous_pvp_battle`
- `claim_battle_rewards`

Habitat and expeditions:

- `place_habitat_object`
- `remove_habitat_object`
- `set_habitat_theme`
- `start_habitat_project`
- `claim_habitat_project`
- `start_expedition`
- `complete_expedition`
- `claim_expedition_report`
- `start_rescue_objective`

Journal, collection, and rewards:

- `pin_journal_goal`
- `claim_journal_milestone`
- `claim_achievement_reward`
- `claim_quest_reward`

Administration and content:

- `publish_content_release`
- `activate_ruleset`
- `grant_test_asset` in non-production environments only

### 8.2 Command idempotency

Mobile networks and browser retries can submit the same action more than once. Every player-triggered state-changing reducer should accept a `command_id` generated by the client.

A private `processed_command` table stores:

- player ID;
- command ID;
- reducer name;
- result reference;
- processed timestamp.

A duplicate command returns the existing result and does not repeat costs or rewards.

## 9. Pet-state calculation

### 9.1 State transition function

The lifecycle domain should expose one central calculation function:

```ts
interface CalculatePetStateInput {
  snapshot: PetStateSnapshot;
  from: Timestamp;
  to: Timestamp;
  species: SpeciesLifecycleProfile;
  rules: LifecycleRuleset;
  conditions: ActiveCondition[];
  modifiers: ActiveModifier[];
}

interface CalculatePetStateResult {
  state: PetStateSnapshot;
  transitions: LifecycleTransition[];
  generatedEvents: DomainEvent[];
}
```

It must handle long offline durations without looping once per minute. Use interval math and threshold crossing calculations.

### 9.2 Threshold transitions

Important transitions include:

- hunger reaches zero;
- cleanliness reaches zero;
- energy reaches maximum or minimum;
- sleep window begins;
- care-call grace period expires;
- sickness chance becomes eligible;
- death condition is reached;
- evolution age threshold is crossed.

Random outcomes such as sickness should be based on controlled random input and recorded in the event history. Avoid recalculating a random chance every time a player reconnects.

### 9.3 Client-side display

The client may animate hunger and energy from the last authoritative snapshot using the same public rate metadata, but must reconcile whenever an authoritative row update arrives.

## 10. Evolution engine

### 10.1 Requirements

The engine should support:

- multiple possible outcomes;
- mandatory and optional conditions;
- priority and fallback paths;
- hidden conditions;
- player-selected outcome when several paths qualify;
- random weighted outcome when design requires it;
- content and ruleset versions;
- detailed diagnostic output.

### 10.2 Evaluation result

```ts
interface EvolutionEvaluation {
  pathId: string;
  eligible: boolean;
  score: number;
  failedRequirements: RequirementResult[];
  passedRequirements: RequirementResult[];
  visibility: 'public' | 'hinted' | 'hidden';
}
```

This prevents evolution logic from becoming another hard-coded class hierarchy.

### 10.3 Jogress extension

Jogress should later be added as a separate evolution command that coordinates two pet aggregates and a `JogressRecipe`. It should not require changing the representation of ordinary evolution paths.

## 11. Combat engine

### 11.1 First release battle model

The first release should support server-resolved asynchronous battles:

1. Player selects an eligible pet and opponent.
2. The reducer calculates both current pet states.
3. It creates immutable combatant snapshots.
4. It resolves the battle using a seeded random source.
5. It stores ordered battle events.
6. It records the result and grants rewards exactly once.
7. Clients replay the event stream as an animation.

### 11.2 Determinism

A battle record stores:

- combat ruleset version;
- content release version;
- random seed or recorded rolls;
- combatant snapshots;
- ordered commands/events.

This allows replay, debugging, balance analysis, and anti-cheat review.

### 11.3 Future live PvP

Live PvP should reuse the same core types and transition functions. The difference is orchestration:

- asynchronous mode supplies commands through AI strategy;
- live mode waits for player commands with a turn deadline;
- both generate the same `BattleEvent` stream.

Do not create a separate live battle engine.

### 11.4 Technique and effect system

Techniques should combine reusable effects:

```ts
type TechniqueEffect =
  | { kind: 'damage'; coefficient: number; damageType: string }
  | { kind: 'heal'; amount: number }
  | { kind: 'modify_stat'; stat: string; stages: number; duration: number }
  | { kind: 'apply_status'; statusId: string; chanceBasisPoints: number }
  | { kind: 'restore_energy'; amount: number }
  | { kind: 'cleanse_status'; category: string };
```

This supports complex attacks without adding a new code path for every technique.

## 12. Public views and client data model

Internal tables should remain private by default. The client should receive purpose-built views/projections such as:

- `my_player_view`
- `my_active_pets_view`
- `my_pet_detail_view`
- `my_eggs_view`
- `my_collection_summary_view`
- `my_achievement_progress_view`
- `battle_detail_view`
- `public_player_profile_view`
- `leaderboard_page_view`
- `species_encyclopedia_view`

Views should hide:

- unreleased content;
- private rule conditions;
- anti-cheat values;
- moderation data;
- random seeds before a battle ends;
- private opponent information;
- internal economy ledgers.

The web feature layer maps generated rows into UI-specific view models. Components should not contain database query logic.

## 13. Frontend architecture

### 13.1 Feature-oriented structure

Organize the Vue app around user capabilities rather than technical file types.

Each feature may contain:

```text
battle/
├── components/
├── composables/
├── routes/
├── services/
├── state/
├── models/
└── tests/
```

Shared visual primitives belong in the design system. Feature-specific components remain inside the feature.

### 13.2 State ownership

Use three categories of client state:

1. **Authoritative server state** - SpaceTimeDB subscribed rows.
2. **Derived view state** - computed selectors/composables.
3. **Local UI state** - Pinia or component state for dialogs, filters, animations, and drafts.

Do not copy subscribed server rows into Pinia as a second source of truth.

### 13.3 Connection layer

Create a single adapter around generated bindings:

- connection lifecycle;
- token refresh;
- reconnect handling;
- scoped subscription creation;
- reducer invocation;
- command ID generation;
- normalized error mapping;
- telemetry.

Feature code should depend on this adapter, not on connection construction details.

### 13.4 Offline behavior

The PWA should cache the application shell and static encyclopedia assets. Gameplay commands require an authoritative connection.

When offline:

- show the last received pet snapshot;
- estimate visual stat changes locally and label them as pending synchronization;
- do not silently queue irreversible commands such as battle, trade, or shop purchase;
- care actions may be queued only after idempotency and stale-state behavior are intentionally designed.

## 14. Content pipeline

Content growth is a primary requirement. Adding dozens of species should not require application changes.

### 14.1 Source format

Store content in version-controlled files:

```text
content/species/agumon.json
content/evolutions/agumon-to-greymon.json
content/techniques/pepper-breath.json
content/releases/2026-001.json
```

Each file uses a JSON Schema or Zod schema.

### 14.2 Validation

The content validator should reject:

- duplicate stable keys;
- missing localization keys;
- missing assets;
- invalid stage transitions;
- evolution cycles unless explicitly allowed;
- unreachable species;
- techniques with invalid effect definitions;
- invalid numeric ranges;
- references to unreleased records;
- evolution paths without a fallback where required.

### 14.3 Publishing

A release process should:

1. validate all content;
2. compile it into importable records;
3. produce a content diff;
4. run balance and reachability tests;
5. publish to a staging database;
6. execute smoke tests;
7. activate the release in production.

Published content should normally be immutable. Corrections create a new version.

## 15. Domain events and audit trail

Use domain events as internal facts emitted by successful commands. They support achievements, analytics, notifications, and future integrations without coupling those systems to care or battle reducers.

Suggested event envelope:

```ts
interface DomainEventEnvelope<TPayload> {
  id: string;
  type: string;
  aggregateType: string;
  aggregateId: string;
  playerId?: string;
  occurredAt: Timestamp;
  rulesetVersion: string;
  causationCommandId?: string;
  correlationId?: string;
  payload: TPayload;
}
```

Do not attempt full event sourcing for the entire application initially. Keep current-state tables plus a selective append-only event history for important gameplay facts.

## 16. Security and anti-cheat

Every reducer must explicitly enforce:

- authenticated identity where required;
- player resolution;
- ownership;
- valid lifecycle status;
- valid action timing;
- allowed target;
- sufficient inventory or energy;
- rate limits/cooldowns;
- idempotency;
- administrative role for privileged commands.

Additional controls:

- internal tables private by default;
- no trust in IDs supplied by the client;
- bounded input lengths and numeric values;
- battle RNG generated server-side;
- reward grants unique by source;
- content publishing disabled for ordinary identities;
- moderation and support actions audited;
- separate local, preview, staging, and production databases;
- development-only reducers excluded or hard-disabled in production.

## 17. Testing strategy

### 17.1 Domain unit tests

Use table-driven tests for rules:

- pet state after 5 minutes, 6 hours, and several days;
- threshold crossings;
- sleep windows and timezone behavior;
- care-mistake timing;
- sickness and death conditions;
- every evolution path;
- battle damage boundaries;
- accuracy and energy behavior;
- level and reward thresholds;
- achievement progress.

### 17.2 Property and invariant tests

Important invariants:

- stats never exceed configured bounds;
- a dead pet cannot perform care or battle actions;
- rewards are never granted twice;
- battle HP cannot increase unless an effect explicitly heals;
- battle events always lead to the stored final result;
- evolution cannot regress stage unless a specific mechanic allows it;
- a pet belongs to exactly one player;
- one active-pet slot cannot contain multiple pets;
- content references always resolve.

### 17.3 Reducer integration tests

Run commands against a local SpaceTimeDB instance and assert:

- authorization failures;
- atomic rollback;
- schedule behavior;
- duplicate command handling;
- projection updates;
- subscription-visible changes;
- cross-domain events.

### 17.4 End-to-end tests

Critical Playwright journeys:

1. Sign in and create player.
2. Choose egg and hatch.
3. Feed, train, clean, and sleep pet.
4. Return after simulated elapsed time and see correct state.
5. Meet evolution requirements and evolve.
6. Start a battle and replay events.
7. Unlock a species and technique.
8. Recover from connection loss.

### 17.5 Content tests

Every content release must pass:

- schema validation;
- reference validation;
- evolution reachability;
- no accidental dead ends;
- expected signature technique coverage;
- basic automated battle simulations for obvious balance outliers.

## 18. Observability and operations

The project should capture structured logs for:

- reducer name;
- player ID where appropriate;
- command ID;
- correlation ID;
- duration;
- success/failure category;
- affected aggregate IDs;
- ruleset and content version.

Track product and technical metrics:

- daily and monthly active players;
- reducer failures;
- reconnect frequency;
- average active subscription size;
- state-calculation duration;
- battles per day;
- hatch-to-evolution conversion;
- care-mistake frequency;
- content-release errors;
- storage and egress growth.

Create runbooks for:

- bad content release rollback;
- accidental reward grant;
- account recovery;
- player-data correction;
- database export/backup;
- production module publish failure;
- authentication outage.

## 19. Legacy migration strategy

Do not port the Laravel code line by line. Treat it as a behavioral reference.

### 19.1 Extract legacy facts

Create a migration inventory for:

- species and stages;
- egg definitions;
- evolution links and requirements;
- foods and training activities;
- techniques and level requirements;
- player accounts;
- user-owned creatures;
- collections;
- stats;
- battle history.

### 19.2 Migration tooling

Build `tools/legacy-import` to:

1. export normalized JSON from the legacy database;
2. validate it against the new schemas;
3. map legacy IDs to stable new IDs;
4. report unsupported or inconsistent records;
5. import into a non-production SpaceTimeDB database;
6. produce reconciliation totals.

### 19.3 Compatibility decisions

Resolve explicitly before production migration:

- whether existing passwords can be migrated or users must link/reset accounts;
- whether living pets retain exact current state or are converted to a safe snapshot;
- how old evolution classes map to versioned evolution paths;
- whether historical battles are imported in full or summarized;
- how duplicate or invalid legacy data is handled.

## 20. Delivery roadmap

### Phase 0 - Foundation

Deliverables:

- pnpm workspace;
- Vue/Vite app;
- SpaceTimeDB TypeScript module;
- generated bindings workflow;
- local development commands;
- linting, formatting, type checking;
- unit and integration test harness;
- Vercel preview deployment;
- staging SpaceTimeDB database;
- ADRs and contribution guide.

Exit criteria:

- a developer can clone, install, run web and backend locally, execute tests, and deploy preview without manual hidden steps.

### Phase 1 - First vertical slice

Implement one complete playable path:

- authentication;
- player creation;
- one starter egg;
- incubation/hatching;
- one pet species;
- pet screen;
- feed, train, clean, sleep;
- elapsed-time state calculation;
- basic lifecycle history;
- responsive PWA shell.

Exit criteria:

- a new player can create an account, hatch a pet, leave, return later, and continue caring for it with correct server state.

### Phase 2 - Evolution and collection

Implement:

- all initial stages;
- data-driven species catalog;
- evolution requirement engine;
- multiple branching paths;
- species collection;
- encyclopedia;
- evolution tree;
- content validation and publishing tools.

Exit criteria:

- adding a normal species and evolution path requires content changes and tests, not a new reducer or species class.

### Phase 3 - Progression and health

Implement:

- experience and levels;
- sickness and injury;
- treatment;
- death and memorial history;
- player and pet statistics;
- achievements;
- notifications and care calls.

Exit criteria:

- the complete legacy care and progression loop is represented with tested rules.

### Phase 4 - Battle MVP

> Implementation-roadmap note: after G3, the agent roadmap names this next delivery stream
> “Phase 3 — deterministic combat and practice PvE.” The older product-phase number is preserved here
> as historical planning context. ADR 0013 records the naming decision.

Implement:

- technique catalog;
- reusable technique effects;
- combatant snapshots;
- deterministic asynchronous battle engine;
- battle replay;
- rewards;
- technique unlocks;
- practice opponents.

Exit criteria:

- two legal combatants can produce a reproducible server-authoritative battle and reward result.

### Phase 5 - Competitive and retention systems

Implement:

- player matchmaking;
- ratings and rankings;
- daily/weekly quests;
- pet storage;
- limited events;
- additional cosmetics;
- moderation tools.

### Phase 6 - Social and economy

Implement separately and only after the core economy is understood:

- friends;
- trading;
- messaging;
- marketplace;
- shop;
- live PvP;
- Jogress;
- story campaign.

## 21. Initial MVP content budget

To prove the architecture without creating excessive content work, start with:

- 2 starter eggs;
- 2 Baby species;
- 2 In-Training species;
- 4 Rookie species;
- 6 Champion species;
- 4 Ultimate species;
- 2 Mega species;
- 8 foods/items;
- 4 training activities;
- 20-30 techniques;
- 15 achievements;
- 10 tutorial/daily quests;
- 3 practice opponents.

The content set should intentionally exercise branching evolution, fallback evolution, multiple attributes, status effects, and collection unlocks.

## 22. Definition of architectural success

The architecture is succeeding when:

- a new species is primarily a content change;
- a new technique is composed from reusable effects;
- a new battle mode reuses the battle transition engine;
- a new achievement subscribes to domain events rather than editing pet reducers;
- no background process scans all pets each minute;
- reducers remain short and predictable;
- rules can be tested without starting SpaceTimeDB or a browser;
- historical battles remain reproducible after balance updates;
- client reconnects do not duplicate actions or rewards;
- internal tables are not accidentally exposed to players;
- preview, staging, and production releases are repeatable.

## 23. Immediate next implementation steps

1. Scaffold the pnpm workspace and Vite/Vue application.
2. Initialize a SpaceTimeDB TypeScript module and generated bindings.
3. Add architecture lint boundaries.
4. Implement player identity mapping.
5. Define the first species, egg, lifecycle ruleset, and food as validated content.
6. Implement `calculatePetState` with exhaustive tests.
7. Implement `choose_starter_egg`, scheduled hatch readiness, and `hatch_egg`.
8. Add scoped player and pet views/subscriptions.
9. Build the pet-care screen.
10. Add idempotent `feed_pet`, `train_pet`, `clean_pet`, and sleep reducers.
11. Deploy the web app to a Vercel preview environment and the module to a staging SpaceTimeDB database.
12. Run the complete first vertical-slice E2E test before expanding content.

This sequence validates the hardest architectural assumptions early: identity, realtime state, elapsed-time calculation, content definitions, command idempotency, generated bindings, and deployment.
