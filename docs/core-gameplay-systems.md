# Digital Realms — Core Gameplay Systems Specification

## 1. Purpose

This document specifies the ten core systems that define the intended Digital Realms gameplay loop:

1. data-driven evolution with discoverable hints;
2. personality and bond;
3. elapsed-time care with meaningful food and training decisions;
4. expeditions;
5. technique loadouts and richer combat effects;
6. asynchronous PvP;
7. collection journal;
8. legacy and inheritance after death;
9. PvE challenge modes;
10. habitat customization.

The systems are designed as one connected product. A feature is not considered successful merely because it works in isolation. It should create decisions or information that matter in at least two other systems.

The intended loop is:

```text
Care and train a unique partner
→ shape personality, bond, statistics, and evolution eligibility
→ explore, battle, and gather research
→ discover and pursue evolution routes
→ preserve strong or meaningful partners in the library
→ build specialized PvP, PvE, and expedition teams
→ improve the habitat and account knowledge
→ pass selected legacy traits to a future generation
```

## 2. Shared design rules

### 2.1 Server authority

The client requests actions. It never submits authoritative outcomes.

The client may request:

- feed this partner with this food;
- perform this training activity;
- equip this technique;
- start this expedition;
- challenge this defence team;
- pursue this evolution route.

The server calculates:

- updated needs and condition;
- personality drift;
- bond changes;
- evolution eligibility;
- battle results;
- research rewards;
- expedition results;
- inheritance outcomes;
- all currencies and rewards.

### 2.2 Data-driven content

Normal content additions must not require new reducer source code.

Species, evolution routes, foods, training activities, techniques, statuses, expedition definitions, challenge modifiers, habitat objects, and journal rewards are published as validated, versioned content.

Custom engine code is reserved for genuinely new mechanics, not individual content records.

### 2.3 Deterministic domain engines

Given the same:

- input state;
- commands;
- ruleset version;
- content release;
- timestamp;
- random seed;

the domain engine must produce the same result.

This is mandatory for battle replay, expedition reports, balance testing, support investigations, and anti-cheat verification.

### 2.4 No chore inflation

Adding systems must not create ten bars that require constant attention.

The game should support:

- a useful two-minute session;
- a satisfying ten-to-twenty-minute session;
- safe absence for a normal workday or night;
- recovery after a longer absence;
- configurable notifications and quiet hours.

### 2.5 Horizontal progression before raw power

New systems should primarily provide:

- additional strategies;
- information;
- specialization;
- convenience;
- cosmetic expression;
- collection goals;

rather than unlimited permanent stat multiplication.

## 3. Data-driven evolution with discoverable hints

### 3.1 Goals

Evolution should be:

- influenced by how a partner was raised;
- understandable through in-game discovery;
- mysterious at first but not permanently opaque;
- expandable without species-specific source classes;
- debuggable by content designers;
- versioned so balance changes do not corrupt historical records.

### 3.2 Evolution content model

An evolution route contains:

```ts
interface EvolutionRouteDefinition {
  id: string;
  fromSpeciesId: string;
  toSpeciesId: string;
  stageTransition: string;
  priority: number;
  availability: AvailabilityRule[];
  requirements: EvolutionRequirement;
  optionalBonuses: EvolutionBonusCondition[];
  hintSetId: string;
  researchProfileId: string;
  evolutionDurationSeconds: number;
  consumes: CostDefinition[];
  contentVersion: string;
  rulesetVersion: string;
}
```

Requirements use a composable expression tree:

```ts
type EvolutionRequirement =
  | { kind: 'minimum_age'; hours: number }
  | { kind: 'level_at_least'; value: number }
  | { kind: 'care_mistakes_at_most'; value: number }
  | { kind: 'training_score_at_least'; category: string; value: number }
  | { kind: 'stat_range'; stat: string; min?: number; max?: number }
  | { kind: 'battle_wins_at_least'; value: number }
  | { kind: 'win_rate_at_least'; basisPoints: number; minimumBattles: number }
  | { kind: 'personality_trait_at_least'; trait: string; value: number }
  | { kind: 'bond_level_at_least'; value: number }
  | { kind: 'research_level_at_least'; speciesId: string; value: number }
  | { kind: 'environment_tag'; tag: string }
  | { kind: 'item_consumed'; itemId: string; amount: number }
  | { kind: 'memory_flag'; flag: string }
  | { kind: 'all'; children: EvolutionRequirement[] }
  | { kind: 'any'; children: EvolutionRequirement[] }
  | { kind: 'not'; child: EvolutionRequirement };
```

The evaluator returns structured evidence:

```ts
interface EvolutionEvaluation {
  routeId: string;
  eligible: boolean;
  progressBasisPoints: number;
  satisfied: RequirementEvidence[];
  unsatisfied: RequirementEvidence[];
  hidden: RequirementEvidence[];
  nextMilestone?: EvolutionMilestone;
}
```

The server may know exact requirements while the player-facing projection reveals only information supported by research.

### 3.3 Discovery and hint progression

Evolution information is revealed through a route-specific research dossier.

Recommended stages:

- **Unknown:** only a silhouette or no route at all.
- **Observed:** target species, broad stage, and environment clues become visible.
- **Hypothesized:** qualitative hints identify relevant dimensions, such as discipline, bond, weight, or battle experience.
- **Narrowed:** approximate values and categories are shown.
- **Researched:** exact common requirements are shown.
- **Mastered:** alternatives, inheritance interactions, exceptions, and optimized preparation are shown.

A hint is a content record, not generated prose embedded in code:

```ts
interface EvolutionHintDefinition {
  id: string;
  routeId: string;
  revealLevel: number;
  requirementPath?: string;
  specificity: 'flavor' | 'category' | 'range' | 'exact';
  localizationKey: string;
}
```

### 3.4 How research is gathered

Research points and observations can come from:

- encountering a species;
- surviving turns against it;
- seeing a new technique;
- seeing a new status interaction;
- defeating it;
- losing after collecting useful observations;
- using an analysis action;
- raising it;
- evolving into or from it;
- expedition encounters;
- habitat research projects;
- PvE bosses and trials;
- limited community research milestones.

The same weak encounter provides diminishing value. Novel observations and stronger variants provide more.

### 3.5 Pursuing a route

The player may mark one route as a current evolution objective.

This does not force the outcome. It changes presentation:

- the care screen highlights relevant dimensions already discovered;
- training and food descriptions show known route relevance;
- the journal tracks progress toward revealed conditions;
- warnings appear before actions that would make a known condition harder to satisfy;
- unknown requirements remain unknown.

The game must not expose hidden requirements through accidental client fields, error messages, generated bindings, or sorting order.

### 3.6 Multiple qualifying routes

When multiple routes qualify, the ruleset defines one of these policies per stage:

- player chooses among qualified routes;
- highest-priority route is selected;
- weighted selection influenced by route affinity;
- a special item allows choice while normal evolution uses priority.

For the main game, explicit player choice among discovered eligible routes is preferred. An optional classic-device mode may use less predictable evolution.

### 3.7 Evolution authoring validation

The content pipeline must reject:

- impossible requirement combinations;
- references to missing traits, items, or statistics;
- a route with no reachable path in the supported content set;
- duplicate active routes with ambiguous priority;
- hints that reveal conditions earlier than intended;
- cycles unless degeneration or cyclic evolution is explicitly supported;
- requirements unavailable in the release where the route is active.

Automated simulations should generate representative partner histories and verify that each intended route is reachable.

## 4. Personality and bond

### 4.1 Goals

Two partners of the same species should feel different because of their history.

Personality and bond should influence:

- evolution;
- battle behaviour and small modifiers;
- expedition decisions;
- habitat animation and preferences;
- training response;
- memories and legacy;

without making one early mistake permanently ruin a partner.

### 4.2 Personality model

Use continuous trait axes internally rather than assigning one immutable label at hatch.

Initial proposed traits:

- courage;
- discipline;
- curiosity;
- sociability;
- patience;
- aggression;
- playfulness;
- resilience.

Each trait can use a normalized integer range, for example `-1000` to `1000` or `0` to `10000` basis points.

Player-facing personality labels are derived from the strongest stable patterns:

- Brave;
- Calm;
- Disciplined;
- Curious;
- Protective;
- Fierce;
- Playful;
- Cautious;
- Independent;
- Adaptable.

A partner may have:

- one primary trait label;
- one secondary trait label;
- temporary mood;
- preferences generated from species tendencies and individual variation.

### 4.3 Personality development

Actions produce bounded personality impulses:

```text
Challenging battle        → courage, aggression, resilience
Repeated safe training    → discipline, patience
Exploration               → curiosity, courage
Frequent play             → playfulness, sociability
Protecting allies         → courage, sociability
Overtraining              → discipline increase but stress and patience decrease
Ignoring calls            → independence increase, bond decrease
```

Rules:

- repeated identical actions have diminishing personality impact;
- recent behaviour matters more than a single old event;
- established adult traits change more slowly than early-stage traits;
- species can define tendencies, but not hard personality locks;
- temporary event modifiers must not permanently rewrite personality unless clearly stated.

### 4.4 Mood and stress

Mood is a short-term summary. Stress is an operational pressure value.

Mood states might include:

- joyful;
- content;
- focused;
- restless;
- anxious;
- exhausted;
- upset.

Stress rises through:

- excessive training;
- repeated difficult battles;
- sickness;
- poor sleep;
- hunger;
- unsuitable habitat conditions;
- failed expeditions.

Stress falls through:

- rest;
- preferred food;
- play;
- successful low-risk activities;
- habitat interactions;
- medical recovery.

Mood and stress may affect training efficiency, expedition choices, and selected evolution routes. They should have small or situational combat effects, not overwhelming raw-stat penalties.

### 4.5 Bond model

Bond is an earned relationship between one player and one partner.

Recommended progression:

- Familiar;
- Trusted;
- Close;
- Devoted;
- Unbreakable.

Bond experience is gained from varied meaningful interaction:

- responding to legitimate care calls;
- completing training without overexertion;
- participating in battles and expeditions;
- recovering from sickness or injury;
- favourite activities;
- evolution and major memories;
- surviving a difficult challenge together.

Bond is reduced carefully. Normal absence should not destroy it. Severe neglect, repeated harmful actions, or release preparation may reduce it.

### 4.6 Bond rewards

Bond can unlock:

- additional habitat interactions;
- clearer communication of preferences;
- cosmetic animations;
- memory scenes;
- evolution options;
- expedition event choices;
- one battle reaction or passive enhancement;
- a stronger legacy contribution;
- titles and journal entries.

Avoid universal percentage damage bonuses at every bond level. Prefer unique utility, reliability, or situational effects.

### 4.7 Personality and bond in combat

Personality can influence automated strategy rather than directly override player commands.

Examples:

- Brave partners are more willing to use risky finishers.
- Protective partners prioritize guarding low-health allies.
- Patient partners preserve energy for planned combinations.
- Aggressive partners prefer damage when strategy priorities tie.
- Curious partners may gain additional research from novel opponents.

For competitive fairness:

- effects are declared in the combatant snapshot;
- modifiers are capped;
- personality never makes an illegal action;
- the player can inspect relevant tendencies before saving a defence strategy.

### 4.8 Persistence concepts

- `partner_personality_state`
- `partner_personality_event`
- `partner_preference`
- `partner_bond_state`
- `partner_bond_event`
- `partner_mood_snapshot`
- `partner_memory`

Raw events may be compacted after derived state is verified, while major memories remain permanently inspectable.

## 5. Elapsed-time care and meaningful choices

### 5.1 Goals

Care should reward preparation and knowledge, not frequent polling.

The game must not update every active partner once per minute. Current state is derived from the last authoritative snapshot and elapsed time when needed.

### 5.2 Authoritative care snapshot

A partner stores:

- hunger or satiety;
- energy;
- cleanliness;
- health;
- weight;
- mood inputs;
- stress;
- sickness and injuries;
- sleep state and schedule;
- active lifecycle modifiers;
- last calculated timestamp;
- next known threshold timestamp where useful.

The pure state transition is conceptually:

```ts
calculatePartnerState(
  snapshot,
  fromTimestamp,
  toTimestamp,
  speciesProfile,
  lifecycleRuleset,
  activeModifiers,
): PartnerStateTransition
```

The result includes:

- final state;
- crossed thresholds;
- care calls generated;
- care mistakes generated;
- sickness or recovery checks;
- major lifecycle events;
- next threshold forecast.

### 5.3 Piecewise calculation

The engine must process threshold crossings in chronological order rather than applying one naive formula across the entire duration.

Example:

```text
12:00 partner becomes hungry
13:00 hunger reaches critical threshold
14:00 a care mistake is recorded
15:30 sickness risk begins
```

This allows the same result whether the partner is opened every five minutes or after six hours.

### 5.4 Care calls and grace periods

A care call is an event with:

- reason;
- created timestamp;
- grace deadline;
- severity;
- resolution condition;
- whether it can generate a care mistake;
- notification eligibility.

The player should not be penalized for failing to respond within a few minutes. Grace periods should match the intended real-life cadence.

### 5.5 Food system

Food is not merely `+hunger`.

A food definition may include:

- satiety;
- energy;
- weight change;
- health impact;
- stress impact;
- mood impact;
- digestion duration;
- category and tags;
- species preferences;
- individual preference interactions;
- training preparation modifiers;
- sickness restrictions;
- evolution-relevant nutrition tags.

Example strategic choices:

```text
Balanced Meal
- reliable satiety
- neutral weight
- small recovery benefit

Protein Ration
- strength-training preparation
- increased weight
- lower mood for partners that dislike it

Energy Gel
- immediate energy
- low satiety
- stress increase if overused

Comfort Treat
- mood and bond opportunity
- weak nutrition
- high overfeeding risk
```

Overfeeding should consider satiety, recent feed frequency, digestion, and species profile rather than only checking whether one bar is already full.

### 5.6 Training system

Training activities target categories:

- strength;
- endurance;
- speed;
- technique;
- discipline;
- analysis;
- recovery or mobility.

A training definition includes:

- energy cost;
- hunger impact;
- stress impact;
- injury risk profile;
- duration;
- primary and secondary gains;
- personality impulses;
- habitat requirements;
- stage restrictions;
- diminishing-return group;
- relevant technique or evolution tags.

Training quality depends on:

- current energy and health;
- mood and stress;
- habitat equipment;
- bond;
- species aptitude;
- recent repetition;
- food preparation;
- injury state.

The player should compare options rather than always press the highest-number button.

### 5.7 Sleep and schedule

Each active partner has a preferred sleep window derived from species and player timezone.

The player can configure an approximate routine. The game should support:

- putting the partner to sleep early;
- automatic sleep after a configured window with reduced efficiency;
- quiet hours;
- recovery calculated from actual sleep duration;
- schedule changes with a transition period;
- vacation mode or caretaker mode for longer absences.

Missing one exact minute must never create a care mistake.

### 5.8 Sickness, injury, and recovery

Sickness and injury are conditions with:

- severity;
- cause category;
- treatment options;
- restrictions;
- recovery progression;
- relapse conditions;
- presentation and notification rules.

Normal care failures should first create recoverable problems, not immediate death.

### 5.9 Offline safeguards

Recommended safeguards:

- bounded care mistakes per offline interval;
- comeback recovery after a long absence;
- clear warning before a partner can enter a terminal state;
- vacation mode with reduced progression and decay;
- no hidden instant death from a short login delay;
- no notification spam for repeated unresolved calls.

### 5.10 Client prediction

The frontend may animate predicted bars from the last server snapshot, but every mutation submits the snapshot revision and is recalculated authoritatively by the server.

The UI should distinguish:

- predicted current display;
- pending command;
- confirmed authoritative result.

### 5.11 Stage-aware random events

Random events make an individual partner history feel less mechanical, but they must remain
server-authoritative, inspectable, and bounded. The browser never rolls an event and never submits a
desired event key. It may only resolve a choice that the server has already offered.

Eligibility may depend on:

- origin evolution line or Egg family, species, stage, current form sequence, and age band;
- current care snapshot, sleep state, health, mood, and stress;
- bond level, personality tendencies, preferences, and memories;
- habitat zone, active objects, environment affinity, expedition state, and season;
- prior event history, cooldowns, exclusions, and content release;
- whether another unresolved choice is already pending.

Useful event shapes include:

- **ambient event** — resolves automatically and creates a small visible consequence;
- **choice event** — offers two to four legal responses with different trade-offs;
- **timed choice** — expires into a declared safe default rather than an arbitrary punishment;
- **chain event** — unlocks a later event or permanent memory after an earlier resolution;
- **rare milestone event** — produces a large but capped consequence with clear presentation.

### 5.12 Event scope and pool composition

Event definitions are not restricted to one species. The catalog supports layered audiences:

- **universal** — ordinary situations reusable across all eligible partners;
- **stage-wide** — shared by all compatible Eggs, Fresh, In-Training, Rookie, or later stages;
- **origin-line** — tied to the Egg family or evolution line, such as `line.pulseglass`;
- **species/form** — unique to one or more current creatures;
- **route/history** — dependent on a prior evolution route, memory, or form-history fact;
- **contextual** — habitat, region, season, expedition, health, inventory, or world-state overlays.

The origin line is persistent partner provenance. It is copied from the chosen starter or Egg and
survives every evolution as `originLineKey`. It must not be inferred from the current species because
one globally stable species may appear in several evolution lines.

Examples of intended composition:

- a universal restless-night event can occur for any awake partner with low energy;
- a `line.pulseglass` event can refer to the First Pulse regardless of the partner's current form;
- a Pollen-specific event can involve its interpretation of repeated replies;
- a Mirebit event can require both `species.mirebit` and a damp habitat affinity;
- a route-history event can exist only for a partner that reached its form through recovery.

All matching definitions form the authoritative eligible set. The selector then applies configurable
per-scope budgets or weights. This prevents a large universal catalog from making Egg-family and
species identity events practically unreachable while still allowing every layer to compete in one
auditable selection process.

Event keys are globally unique. Specific events may declare exclusions or suppression relationships,
but they never override another definition by reusing its key.

Possible typed outcomes include:

- bounded changes to satiety, energy, hygiene, mood, stress, health, or weight;
- personality impulses, bond experience, preferences, memories, or environment affinity;
- evolution evidence, research observations, route hints, and journal entries;
- item, material, cosmetic, or habitat-object grants once inventory ownership exists;
- bounded changes to incubation, maturity, recovery, or project timers;
- sickness, injury, recovery, or temporary conditions once health systems exist;
- lifespan adjustment once death and revival systems exist.

Lifespan outcomes are exceptional. They must be rare, capped by content and domain rules, recorded in
an immutable ledger, and surfaced clearly to the player. A random event must never silently kill a
healthy partner, bypass revival rules, or turn a brief absence into irreversible loss. Large negative
effects should normally include a choice, warning, mitigation path, or recovery opportunity.

### 5.13 Randomness, fairness, and anti-farming

Selection uses an explicit injected random source and persists enough evidence to reproduce or audit
the result, such as a selection seed, roll value, eligible definition set, and event-pool version.
Randomness is evaluated at authoritative boundaries such as care reconciliation, completed actions,
stage transitions, scheduled deadlines, expedition resolution, or explicit world ticks. It is not
rerolled by page reload, reconnect, or opening the same screen repeatedly.

Required safeguards:

- scope budgets that preserve access to universal, origin-line, and species-specific content;
- per-pool and per-event cooldowns;
- one or a small bounded number of pending choices;
- idempotent choice resolution using `command_id`;
- no paid reroll loop and no reconnect farming;
- no hidden competitive combat modifier outside declared combat snapshots;
- no event outcome that violates inventory capacity, lifecycle invariants, or content-release rules;
- safe defaults for expired choices;
- event-frequency caps and optional bad-luck protection for required progression events;
- separate flavour randomness from reward-bearing randomness.

The event resolver emits explicit outcome commands or domain events to the owning subsystem. It does
not directly edit personality, inventory, evolution, lifecycle, or bond tables owned by another
domain.

## 6. Expeditions

### 6.1 Goals

Expeditions provide asynchronous exploration and make a varied partner library useful.

They generate:

- resources;
- evolution research;
- species observations;
- habitat materials;
- narrative events;
- technique data;
- challenge access;
- memories.

### 6.2 Expedition definition

```ts
interface ExpeditionDefinition {
  id: string;
  regionId: string;
  durationOptions: number[];
  teamSize: { min: number; max: number };
  entryRules: RequirementExpression;
  recommendedCapabilities: CapabilityRecommendation[];
  supplySlots: number;
  routeGeneratorId: string;
  encounterTableId: string;
  rewardTableId: string;
  riskProfileId: string;
  availability: AvailabilityRule[];
  rulesetVersion: string;
}
```

### 6.3 Team capabilities

Expedition capability tags include:

- scout;
- fighter;
- guardian;
- medic;
- analyst;
- navigator;
- gatherer;
- engineer;
- environmental specialist.

Capabilities derive from species, role, techniques, personality, equipment, habitat preparation, and bond.

### 6.4 Preparation

The player chooses:

- eligible partners;
- duration;
- supplies;
- risk preference where allowed;
- route focus, such as research, resources, or combat;
- optional specialist objective.

The UI shows recommendations, not exact guaranteed outcomes.

### 6.5 Resolution

At expedition start:

- bring partner state current;
- validate availability;
- create immutable expedition snapshots;
- reserve partners and supplies;
- store ruleset and content versions;
- derive a secure deterministic seed;
- schedule completion.

At completion:

- generate route nodes;
- evaluate team capabilities;
- resolve encounters and hazards;
- generate an ordered report;
- award rewards and research once;
- apply bounded fatigue or injuries;
- create memories;
- release activity locks.

### 6.6 Branching report events

Reports should explain why outcomes occurred.

Example:

```text
The team reached a corrupted bridge.

Curiosity allowed the scout to identify a hidden path.
The analyst recorded a new enemy technique.
The guardian prevented an injury during the crossing.
```

This makes team building understandable and supports player learning.

### 6.7 Failure model

Normal expeditions can result in:

- full success;
- partial success;
- safe withdrawal;
- rescue objective;
- temporary injury;
- consumed supplies;
- reduced rewards.

A healthy partner should not permanently die during a normal offline expedition. Any high-risk mode with permanent consequences requires explicit opt-in and strong warnings.

### 6.8 Expedition progression

Regions contain:

- discovery level;
- route mastery;
- species dossier progress;
- hazards and counters;
- bosses;
- rare nodes;
- event variants;
- unlockable fast routes;
- journal entries.

Repeated expeditions should unlock more choice and information, not only larger numbers.

## 7. Technique loadouts and richer combat effects

### 7.1 Goals

Combat should reward team building, timing, resource control, counterplay, and knowledge.

Species identity comes from:

- base statistics and affinities;
- available technique pools;
- passive traits;
- role tendencies;
- status interactions;
- evolution and inheritance;

not simply rarity.

### 7.2 Initial loadout

A battle-ready partner equips:

- four active techniques;
- one passive trait;
- one automated strategy profile;
- optional cosmetic battle presentation.

Later formats may add:

- one ultimate slot;
- one reaction slot;
- team support slot;
- equipment-granted action.

### 7.3 Technique categories

- attack;
- defence;
- support;
- recovery;
- control;
- disruption;
- setup;
- finisher;
- reaction;
- field.

Technique tags support content queries and interactions:

- physical;
- ranged;
- fire;
- water;
- data;
- contact;
- pulse;
- guard;
- cleanse;
- status;
- multi-hit;
- high-risk.

Shared techniques additionally belong to a reusable technique school. A school is not a rigid
creature type. It is a content and compatibility grouping such as Body, Ember, Current, Gale, Stone,
Bloom, Venom, or Resonance. A creature may be compatible with techniques from several schools when
its anatomy and affinities support them.

Stable-key convention:

- reusable library technique: `technique.shared.<school>.<name>`;
- species signature technique: `technique.<species>.<name>`;
- encounter-only technique: `technique.encounter.<encounter>.<name>`.

Signature techniques may bend the ordinary balance budget to create species identity, but they still
use the same target selectors and typed effect interpreter.

### 7.3A Target patterns and team formats

The first multi-combat target vocabulary is position-independent:

- self;
- one enemy;
- one ally, including self unless explicitly forbidden;
- all enemies;
- all allies;
- all combatants;
- all other combatants, including allies;
- battlefield.

`All enemies` is the standard safe area attack. `All combatants` and `all other combatants` are global
patterns and normally require a high cost, long cooldown, symmetrical drawback, friendly fire, or
setup. `Battlefield` creates a battle-owned field effect rather than attaching a status to one
creature.

The initial team implementation should not require a grid, rows, or adjacency. Later spatial selectors
may extend the target DSL without changing existing techniques.

### 7.4 Effect DSL

Techniques are interpreted from validated effects:

```ts
type CombatEffect =
  | DealDamage
  | Heal
  | ApplyStatus
  | RemoveStatus
  | ModifyStat
  | ModifyEnergy
  | AddBarrier
  | MoveInitiative
  | ChangeCooldown
  | SetFieldEffect
  | ConditionalEffect
  | RepeatEffect
  | SelectTargetEffect
  | TriggerTechniqueEffect;
```

Conditions use a safe declarative expression language:

```ts
type CombatCondition =
  | { kind: 'target_has_status'; statusId: string }
  | { kind: 'actor_health_below'; basisPoints: number }
  | { kind: 'energy_at_least'; value: number }
  | { kind: 'target_role'; role: string }
  | { kind: 'field_effect_active'; effectId: string }
  | { kind: 'all'; children: CombatCondition[] }
  | { kind: 'any'; children: CombatCondition[] };
```

No arbitrary JavaScript is allowed in normal technique content.

### 7.5 Battle roles

Primary roles:

- **Striker:** burst or sustained direct damage.
- **Defender:** barriers, guard, interception, mitigation.
- **Controller:** turn order, control, field shaping.
- **Disruptor:** energy denial, cooldown pressure, cleanse denial, marks.
- **Support:** buffs, cleansing, team setup.
- **Sustainer:** healing, regeneration, attrition resistance.
- **Specialist:** narrow counters or unusual win conditions.

Roles are tags and balance expectations, not rigid classes.

### 7.6 Status model

Every status declares:

- classification;
- duration unit;
- maximum stacks;
- stacking mode;
- refresh policy;
- resistance category;
- dispel category;
- trigger hooks;
- modifiers;
- periodic effects;
- presentation metadata.

Supported stacking modes:

- replace;
- refresh;
- stack intensity;
- stack duration;
- independent instances;
- unique per source.

Hard control must use strict duration caps, diminishing returns, immunity windows, or meaningful opportunity costs.

### 7.7 Combat resolution

The engine resolves:

1. start-of-round effects;
2. initiative and priority;
3. strategy or command selection;
4. legality and targeting;
5. costs and cooldowns;
6. accuracy, resistance, and avoidance;
7. ordered effects;
8. reactions and triggers;
9. defeats and substitutions;
10. end-of-turn effects;
11. victory conditions;
12. immutable events and rewards.

Trigger depth and repeated-effect counts must be capped to prevent infinite effect loops.

### 7.8 Unlocking and inheritance

Techniques can be unlocked through:

- species level progression;
- evolution;
- observing and researching them;
- training projects;
- PvE challenge rewards;
- expeditions;
- one inherited legacy technique;
- event content.

A partner may know more techniques than it can equip. Loadout limitation creates strategy.

Reusable technique progression has three separate questions:

1. **Has the player unlocked the technique?** An account-level technique-library record answers this
   and survives partner death, retirement, storage, and replacement.
2. **Is the current species compatible?** Compatibility is evaluated from explicit anatomy, affinity,
   minimum-stage, and exclusion tags published with the species and technique.
3. **Is the technique available to this partner?** Partner-owned knowledge remains the auditable,
   battle-snapshot source. A compatible account unlock may materialize a knowledge row, but never
   equips the technique automatically.

Evolution never deletes historical technique knowledge. An incompatible technique becomes dormant
and cannot be equipped until the partner reaches a compatible form again. Historical battle snapshots
remain unchanged.

The approved initial shared catalog and compatibility contract are defined in
[`technique-library-and-multi-battle.md`](technique-library-and-multi-battle.md).

### 7.9 Balance tooling

The project should support automated simulations for:

- role matchups;
- technique usage rates;
- status uptime;
- average battle length;
- first-actor advantage;
- dominant loadouts;
- unwinnable loops;
- energy economy;
- PvE boss completion rates.

## 8. Asynchronous PvP

### 8.1 Goals

Asynchronous PvP should provide competitive value without requiring both players online at the same time.

It should reuse the same battle engine as PvE.

### 8.2 Defence teams

A player saves a defence configuration containing:

- eligible partner snapshot references;
- loadouts;
- passive traits;
- strategy profiles;
- team order;
- format-specific selections;
- ruleset version;
- revision.

The actual challenge creates immutable combatant snapshots. Later changes to the owner's partners do not alter an already-created battle.

### 8.3 Strategy profiles

A strategy is an ordered set of declarative rules:

```text
1. Cleanse if affected by hard control and cleanse is available.
2. Heal if health is below 35%.
3. Use finisher when target is below 25%.
4. Apply mark if target is unmarked.
5. Preserve at least 30 energy unless the action can defeat the target.
6. Use the highest-priority legal fallback.
```

Strategy conditions and actions are validated. The engine always has a legal deterministic fallback.

### 8.4 Attacking

The initial release can allow the attacking player to:

- select a valid opponent;
- select an attack team;
- optionally choose a strategy profile;
- watch the fully resolved event replay.

A later version can support limited pre-battle tactical choices or turn-by-turn live combat, but the core engine must remain shared.

### 8.5 Matchmaking

Matchmaking considers:

- rating;
- team power band;
- stage or format restrictions;
- recent opponent history;
- region or latency only if live features are introduced;
- season eligibility;
- anti-collusion rules.

The opponent list must not reveal private loadouts or exact hidden strategy rules.

### 8.6 Rating and seasons

Use a versioned rating policy. Track:

- current rating;
- season peak;
- placement progress;
- match count;
- provisional status;
- decay where appropriate;
- season history.

Rewards should emphasize:

- cosmetics;
- titles;
- habitat trophies;
- journal badges;
- bounded currencies;

rather than exclusive permanent combat power.

### 8.7 Fairness and anti-exploit

- daily reward-bearing match limits or diminishing rewards;
- no reward from repeatedly fighting the same account;
- server-side ownership and eligibility checks;
- immutable battle snapshots;
- idempotent battle and reward commands;
- audit records for seed, ruleset, participants, and outcomes;
- detection of collusive win trading;
- separate PvE-only modifiers from competitive legal effects.

### 8.8 Research from PvP

PvP may award species and technique observations, but should not reveal:

- hidden evolution requirements beyond earned research;
- another player's private strategy settings;
- unreleased content;
- concealed loadout information outside battle events.

## 9. Collection journal

### 9.1 Goals

The collection journal is the player's long-term record, research interface, evolution guide, and history archive.

It should make collection richer than unlocking a portrait.

### 9.2 Species entry states

Each species can have progressive states:

- Unknown;
- Seen;
- Analyzed;
- Defeated;
- Hatched;
- Raised;
- Evolved;
- Mastered.

These are not necessarily linear. A player may defeat a species before raising it.

### 9.3 Species entry content

Depending on research level, an entry may show:

- name and silhouette;
- stage, type, and role tendencies;
- habitats and expedition regions;
- observed techniques;
- status resistances or vulnerabilities;
- discovered evolution routes;
- known route requirements and hints;
- food and activity tendencies;
- lore;
- owned individuals;
- best level and battle record;
- first-seen and first-raised memories;
- mastery objectives.

### 9.4 Technique journal

Technique entries track:

- first observed;
- first used;
- species known to use it;
- effect description;
- status interactions;
- mastery challenges;
- collection source hints;
- whether the player can currently equip it.

### 9.5 Individual partner archive

Every important partner has a personal page containing:

- nickname;
- birth and hatch information;
- evolution history;
- personality development;
- bond milestones;
- favourite food and activity;
- techniques mastered;
- battles and expeditions;
- achievements;
- revival history;
- legacy contribution;
- memorial or release record.

### 9.6 Mastery objectives

Species mastery should encourage varied use:

- raise the species;
- discover all normal routes;
- observe signature techniques;
- complete a region associated with it;
- win a role-specific challenge;
- reach a bond milestone;
- complete a care-quality objective.

Mastery rewards should primarily be cosmetics, lore, research convenience, habitat displays, and titles.

### 9.7 Journal UX

Support:

- evolution family tree;
- filters by stage, type, role, region, and completion;
- silhouettes for known unknowns;
- comparison of owned individuals;
- pinned research goals;
- recently updated entries;
- spoiler settings;
- shareable public summary that excludes private account data.

### 9.8 Persistence concepts

- `player_species_journal`
- `player_species_observation`
- `player_route_research`
- `player_technique_journal`
- `player_journal_milestone`
- `partner_archive_entry`
- `journal_pin`

## 10. Legacy and inheritance after death

### 10.1 Goals

Death should matter emotionally and mechanically, but should not erase all progress.

The system supports:

- one revival per partner;
- permanent death after revival is used;
- memorialization;
- controlled inheritance to a future generation;
- release as a deliberate irreversible choice.

### 10.2 One-time revival

Revival preserves:

- identity;
- nickname;
- personality;
- bond history;
- species and evolution history;
- techniques;
- journal and memories;
- lineage.

It consumes a scarce earnable resource or a dedicated recovery objective. It applies a recovery condition and permanently marks revival as used.

### 10.3 Legacy creation

When a partner permanently dies or is deliberately retired at an eligible lifecycle stage, the player may create one legacy record.

A legacy contains a limited selection from:

- one inheritable technique;
- one minor aptitude;
- one personality tendency;
- one expedition capability;
- one cosmetic marking or title lineage;
- one memory-based trait;
- a small starting bond or research affinity bonus.

The player may need to choose one primary and one cosmetic inheritance rather than receiving everything.

### 10.4 Descendant application

A legacy can be assigned to a future eligible egg before hatching.

Rules:

- species or egg compatibility may restrict some techniques;
- inherited combat effects use normalized values;
- descendants do not inherit level, raw battle statistics, currencies, or complete evolution eligibility;
- inheritance cannot bypass content availability or event restrictions;
- each egg accepts at most one primary lineage initially;
- a lineage chain records ancestry without multiplying bonuses every generation.

### 10.5 Anti-stacking policy

Inheritance should create identity and build direction, not exponential power.

Recommended policy:

- only the most recent active legacy grants mechanical effects;
- older ancestors remain visible in history;
- inherited modifiers use capped tiers;
- repeated inheritance of the same property may unlock cosmetics or titles instead of more power;
- release farming produces negligible or no useful inheritance.

### 10.6 Retirement versus release

- **Retirement:** available only for eligible mature partners, creates a positive legacy, preserves memorial data, removes active use.
- **Permanent death:** may create a legacy based on history and bond.
- **Release:** frees a slot but provides only a minimal non-farmable remembrance; it is not an efficient legacy strategy.

### 10.7 Memories as inheritance inputs

Major memories can qualify special legacy traits:

- survived a boss;
- completed a difficult expedition;
- reached maximum bond;
- mastered a role;
- evolved with exceptional care;
- returned through revival;
- protected an ally repeatedly.

The content system maps memory flags to allowed legacy options.

### 10.8 Persistence concepts

- `partner_death_record`
- `partner_revival_record`
- `partner_legacy`
- `legacy_option`
- `egg_legacy_assignment`
- `lineage_edge`
- `partner_memorial`

All legacy creation and application commands must be idempotent and auditable.

## 11. PvE challenge modes

### 11.1 Goals

PvE gives purpose to combat builds beyond ranked PvP and provides controlled teaching environments for roles, statuses, and team composition.

All modes use the shared combat engine with explicit format modifiers.

### 11.2 Practice encounters

- no or minimal entry cost;
- predictable opponent archetypes;
- tutorial explanations;
- ability to test defence strategies;
- reduced or no progression rewards after repeated clears.

### 11.3 Battle tower

A sequence of increasingly difficult floors.

Possible tower rules:

- health persists for a block of floors;
- limited team changes;
- branching route choices;
- temporary tower-only upgrades;
- checkpoints;
- seasonal reset with permanent cosmetic milestones.

### 11.4 Daily and weekly challenges

Rotating modifiers encourage different builds:

- only Rookie-stage partners;
- healing reduced;
- barriers stronger but expire quickly;
- status damage increased;
- energy regeneration disabled;
- one role receives a bonus;
- duplicated species forbidden;
- particular technique tags rewarded.

Players should be able to inspect modifiers before locking a team.

### 11.5 Type and role trials

Trials teach and test a theme:

- Defender Trial;
- Control Trial;
- Energy Management Trial;
- Virus/Data/Vaccine-style attribute trials;
- Expedition guardian qualification;
- status cleansing challenge.

Completion can unlock journal mastery, techniques, cosmetics, or habitat trophies.

### 11.6 Boss encounters

Bosses use the standard engine plus versioned boss mechanics:

- multiple phases;
- telegraphed charged actions;
- break bars;
- summoned adds;
- field effects;
- enrages;
- role checks;
- optional objectives.

Boss-specific mechanics should be represented through reusable effects and encounter scripting primitives, not one large custom reducer per boss.

### 11.7 Survival mode

Players fight successive opponents until defeat or withdrawal.

Choices between rounds may include:

- partial healing;
- technique cooldown recovery;
- temporary modifier selection;
- opponent preview;
- reward cash-out or continued risk.

### 11.8 Research simulations

Some PvE encounters exist primarily to gather data:

- observe a rare species safely;
- reproduce a known status interaction;
- test an evolution hypothesis;
- analyze a boss technique.

Rewards emphasize journal progress rather than currency.

### 11.9 Reward policy

PvE rewards can include:

- techniques;
- research data;
- habitat objects;
- expedition supplies;
- cosmetics;
- titles;
- bounded upgrade materials;
- revival or legacy progress through difficult long-term objectives.

Avoid making one repetitive mode the dominant source for every resource.

## 12. Habitat customization

### 12.1 Goals

The habitat is:

- the primary home screen;
- the selected partner's personal living space;
- a care and preparation interface;
- an expression of player identity;
- a progression surface;
- a place where memories and collection achievements become visible.

### 12.2 Layout model

Every raised partner owns a separate terrarium attached to its stable identity. The player may raise
up to four partners at once, therefore up to four personal terrariums may apply effects concurrently.
Selecting a partner only changes which terrarium is presented in detail.

The first version uses a bounded slot layout rather than unrestricted physics placement.

The initial functional layer has four exclusive slots:

- climate;
- humidity;
- lighting;
- terrain and water.

These slots derive bounded temperature, humidity, light, and water conditions from versioned content.
Species-specific preferred ranges turn those conditions into comfort, a bounded mood response,
environmental evolution evidence, and a server-owned biological-age-rate projection. The complete
natural-death and elapsed-lifespan system remains a later feature and must consume that projection
rather than recalculate it in the client.

Zones:

- living;
- sleeping;
- food;
- training;
- medical;
- research;
- expedition preparation;
- display;
- background and environment.

Each zone has:

- visual slots;
- functional slots;
- compatibility tags;
- maximum active effects;
- upgrade level.

This keeps the system usable on mobile and easy to validate server-side.

### 12.3 Object categories

- decoration;
- furniture;
- care equipment;
- training equipment;
- medical equipment;
- research equipment;
- expedition equipment;
- trophy;
- memorial;
- environmental theme;
- interactive toy.

### 12.4 Functional effect budget

Habitat power must be controlled through an explicit budget.

Rules:

- only one functional object is active in each terrarium slot;
- each raised partner has an independent four-slot budget;
- effects are categorized and capped;
- cosmetic duplicates do not stack;
- competitive battle effects require a whitelist;
- an object may unlock an option rather than provide a raw multiplier;
- strong convenience effects cannot create mandatory hourly collection.

Examples of healthy effects:

- raise or lower temperature, humidity, light, or water availability;
- contribute bounded environmental evidence when a compatible object is first established for a
  form;
- improve or worsen species-specific comfort and the projected biological-age pace;
- unlock a new training activity;
- reveal more accurate sickness information;
- add one expedition supply option;
- improve rest slightly;
- enable a habitat research project;
- reduce active-partner switching preparation;
- show a better evolution progress forecast.

### 12.5 Partner preferences and interaction

Personality and individual preferences affect habitat behaviour:

- favourite toy;
- preferred bed;
- disliked environment;
- curiosity toward new equipment;
- routines and idle animations;
- requests for interaction;
- memory events tied to major upgrades.

Preferences should mostly change mood, bond opportunities, animation, and small preparation effects.

### 12.6 Customization progression

Players obtain habitat content through:

- expeditions;
- PvE challenges;
- journal mastery;
- achievements;
- crafting projects;
- seasonal events;
- account milestones;
- optional paid cosmetics without exclusive combat power.

### 12.7 Habitat projects

Longer projects give the habitat strategic purpose:

- analyze a species data fragment;
- craft expedition supplies;
- rehabilitate an injured partner;
- study a technique;
- construct or upgrade an object;
- prepare an evolution environment.

Only a small number of projects can run concurrently.

### 12.8 Multiple residents

The raising library and the visual social habitat are separate concepts.

Rules:

- up to four partners in raising slots keep independent care state and personal terrariums;
- one partner is selected for the full Habitat interface at a time;
- moving a partner to the library preserves its terrarium and pauses terrarium effects;
- later habitat upgrades may display library partners as visitors or residents;
- visitors do not generate multiplied care chores;
- social interactions can create memories or bond opportunities;
- visual residents are projections, not independent minute-by-minute simulations.

### 12.9 Sharing

A player may share a read-only habitat view containing:

- public profile;
- selected partner;
- decorations;
- trophies;
- journal completion highlights;

without exposing private inventory, strategy, account identity, or hidden research.

## 13. Cross-system matrix

| Source system | Produces | Used by |
|---|---|---|
| Care | health, training, stress, personality events | evolution, expeditions, bond, journal |
| Random events | choices, memories, bounded modifiers, rewards, event evidence | care, personality, evolution, habitat, expeditions, journal, legacy |
| Personality and bond | tendencies, preferences, relationship milestones | evolution, combat AI, habitat, legacy |
| Battles | experience, technique observations, species research, memories | evolution research, journal, legacy |
| Asynchronous PvP | rating, competitive records, research observations | journal, events, habitat trophies |
| PvE challenges | techniques, mastery, boss data, cosmetics | loadouts, journal, habitat |
| Expeditions | materials, species data, injuries, memories | habitat, evolution, journal, legacy |
| Habitat | personal terrarium conditions, comfort, evolution evidence, care options, projects, preparation, customization | care, evolution, lifespan, expeditions, research, recovery |
| Journal | knowledge, pinned goals, mastery | evolution guidance, challenges, player direction |
| Legacy | technique or aptitude inheritance, lineage identity | future partners, collection history |

## 14. Architectural ownership

Recommended domain ownership:

### Partner Lifecycle

Owns:

- elapsed-time care state;
- food and training execution;
- sickness, injury, sleep, death;
- active partner and library state.

### Partner Identity and Relationship

Owns:

- personality;
- mood;
- preferences;
- bond;
- memories;
- revival and legacy eligibility.

### Event Orchestration

Owns:

- versioned event pools and eligibility evaluation;
- authoritative weighted selection and persisted roll evidence;
- pending event instances, legal choices, deadlines, and safe defaults;
- immutable event-resolution and outcome ledgers;
- event chains, cooldowns, exclusions, and anti-farming policy.

Event Orchestration requests typed effects from the owning domain. It does not directly mutate care,
personality, evolution, inventory, combat, or legacy state.

### Evolution and Research

Owns:

- evolution routes and evaluation;
- research dossiers;
- hints;
- route discovery;
- journal evolution projections.

### Combat

Owns:

- techniques and effects;
- statuses;
- battle snapshots;
- asynchronous PvP;
- PvE encounters;
- replay and rewards.

### Exploration

Owns:

- expeditions;
- regions;
- supplies;
- reports;
- expedition locks and rewards.

### Habitat

Owns:

- layout;
- placed objects;
- active functional effects;
- projects;
- public habitat projection.

### Collection Journal

Owns:

- species and technique entries;
- mastery;
- partner archive;
- pinned goals;
- public completion summaries.

### Legacy and Lineage

Owns:

- legacy options;
- retirement;
- inheritance assignment;
- ancestry graph;
- memorial records.

Cross-domain changes occur through explicit commands and domain events, not direct mutation of another domain's tables.

## 15. Suggested persistent records

### Partner and care

- `partner`
- `partner_state_snapshot`
- `partner_condition`
- `partner_care_call`
- `partner_care_action`
- `food_definition`
- `training_definition`

### Personality and relationship

- `partner_personality_state`
- `partner_personality_event`
- `partner_preference`
- `partner_bond_state`
- `partner_bond_event`
- `partner_memory`

### Random events

- `random_event_definition`
- `random_event_pool_definition`
- `partner_random_event`
- `partner_random_event_choice`
- `partner_random_event_outcome`
- `partner_random_event_cooldown`

### Evolution and research

- `evolution_route_definition`
- `evolution_requirement_definition`
- `evolution_hint_definition`
- `player_species_research`
- `player_route_research`
- `research_observation`

### Combat

- `technique_definition`
- `status_definition`
- `partner_known_technique`
- `partner_loadout`
- `strategy_profile`
- `battle`
- `battle_snapshot`
- `battle_event`
- `defence_team`
- `rating`
- `challenge_definition`
- `challenge_progress`

### Journal

- `player_species_journal`
- `player_technique_journal`
- `journal_milestone`
- `partner_archive_entry`
- `journal_pin`

### Exploration and habitat

- `region_definition`
- `expedition_definition`
- `expedition`
- `expedition_snapshot`
- `expedition_event`
- `habitat`
- `habitat_zone`
- `habitat_placement`
- `habitat_project`
- `habitat_object_definition`

### Legacy

- `partner_revival_record`
- `partner_legacy`
- `legacy_option`
- `egg_legacy_assignment`
- `lineage_edge`
- `partner_memorial`

## 16. Suggested reducer catalog

### Care and relationship

- `feed_partner`
- `start_training`
- `complete_training`
- `clean_partner`
- `put_partner_to_sleep`
- `wake_partner`
- `treat_partner`
- `play_with_partner`
- `respond_to_care_call`
- `set_active_partner`
- `store_partner`

### Random events

- `acknowledge_random_event`
- `resolve_random_event_choice`
- `dismiss_random_event`

### Evolution and research

- `pin_evolution_route`
- `evaluate_evolution_routes`
- `choose_evolution`
- `complete_evolution`
- `start_habitat_research_project`
- `claim_research_project`

### Loadouts and combat

- `save_partner_loadout`
- `save_strategy_profile`
- `save_defence_team`
- `start_practice_battle`
- `start_pve_challenge`
- `start_asynchronous_pvp_battle`
- `claim_battle_rewards`

### Expeditions

- `start_expedition`
- `complete_expedition`
- `claim_expedition_report`
- `start_rescue_objective`

### Journal and habitat

- `pin_journal_goal`
- `claim_journal_milestone`
- `place_habitat_object`
- `remove_habitat_object`
- `set_habitat_theme`
- `start_habitat_project`
- `claim_habitat_project`

### Revival and legacy

- `revive_partner`
- `retire_partner`
- `create_partner_legacy`
- `assign_legacy_to_egg`
- `release_partner`

Every state-changing command accepts a client-generated command ID and is safe against retries.

## 17. Domain events

Important events include:

- `PartnerStateAdvanced`
- `CareCallCreated`
- `CareMistakeRecorded`
- `PartnerFed`
- `TrainingCompleted`
- `PersonalityChanged`
- `BondLevelReached`
- `PartnerMemoryCreated`
- `RandomEventOffered`
- `RandomEventChoiceResolved`
- `RandomEventExpired`
- `RandomEventOutcomeApplied`
- `PartnerLifespanAdjusted`
- `EventRewardGranted`
- `ResearchObservationRecorded`
- `EvolutionHintUnlocked`
- `EvolutionRouteMastered`
- `PartnerEvolved`
- `LoadoutChanged`
- `BattleCompleted`
- `PvpRatingChanged`
- `ChallengeCompleted`
- `ExpeditionCompleted`
- `HabitatObjectPlaced`
- `HabitatProjectCompleted`
- `PartnerRevived`
- `PartnerPermanentlyDied`
- `PartnerLegacyCreated`
- `LegacyAssignedToEgg`
- `JournalMilestoneReached`

Consumers must be idempotent. A domain event is not a request to infer state by scanning unrelated tables.

## 18. Delivery sequence

### Phase 1 — Care foundation

- elapsed-time lifecycle engine;
- meaningful food and training definitions;
- mood and stress basics;
- active partner screen;
- care calls and safe offline behaviour.
- low-impact stage-aware ambient events with cooldown and no irreversible outcomes.

### Phase 2 — Personality, bond, and evolution discovery

- personality axes and derived labels;
- bond progression;
- memories;
- data-driven evolution evaluator;
- route hints and research dossier;
- initial journal.
- choice events that create personality, bond, memory, environment, and evolution evidence.

### Phase 3 — Combat and PvE foundation

- technique loadouts;
- reusable effect interpreter;
- statuses and battle roles;
- deterministic replay;
- practice battles;
- first challenge modes.
- post-training, recovery, and PvE encounter events that never alter ranked combat secretly.

### Phase 4 — Library, expeditions, and habitat

- limited partner library;
- expedition snapshots and reports;
- habitat slots and objects;
- habitat projects;
- expedition and habitat cross-rewards.
- region, habitat, and partner-library event pools with item and material outcomes.

### Phase 5 — Asynchronous PvP

- defence teams;
- strategy profiles;
- matchmaking;
- ratings and seasons;
- competitive safeguards;
- PvP journal and research integration.

### Phase 6 — Death, revival, and lineage

- one-time revival;
- permanent death and memorials;
- retirement;
- legacy choices;
- egg inheritance;
- lineage journal.
- rare, capped lifespan and recovery events integrated with revival, memorial, and legacy rules.

### Phase 7 — Content expansion

- additional species and routes;
- new status archetypes;
- battle tower and bosses;
- more expedition regions;
- deeper habitat customization;
- seasonal but returning content.
- additional stage-, species-, habitat-, expedition-, and season-specific event chains.

## 19. Minimum enjoyable content target

The first cohesive public alpha should contain at least:

- 12 to 18 species across multiple evolution branches;
- at least three meaningful routes from one early-stage family;
- 20 or more foods and training activities combined;
- eight personality labels derived from continuous traits;
- five bond levels;
- 30 to 40 techniques;
- 12 or more statuses;
- five represented battle roles;
- 18 to 24 lifecycle random events, including at least eight meaningful player-choice events;
- asynchronous one-versus-one PvP;
- practice battles, one trial series, and one multi-phase boss;
- three expedition regions;
- 20 habitat objects with at least eight functional unlocks;
- species, technique, and partner journal pages;
- one revival and one legacy path per partner identity.

## 20. Acceptance criteria

The system design is successful when:

- adding a normal species or evolution route requires data and tests, not a new class;
- the same partner state is produced regardless of how frequently it was opened;
- two members of the same species can develop meaningfully different personalities and histories;
- evolution requirements can be discovered entirely inside the game;
- players make real food, training, loadout, expedition, and habitat decisions;
- battles and expeditions can be replayed from stored inputs;
- asynchronous PvP does not require a separate combat engine;
- the journal provides useful long-term goals beyond raw completion percentage;
- permanent death matters but preserves a bounded legacy;
- inheritance cannot compound into unlimited power;
- habitat customization remains expressive without becoming pay-to-win;
- every reward-bearing command is idempotent;
- no core loop requires the player to log in every hour.
