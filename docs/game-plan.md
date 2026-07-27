# Digital Realms — Game Systems Plan

## 1. Purpose

This document defines the planned gameplay systems for Digital Realms. It expands the legacy virtual-pet loop into a connected game built around raising individual partner creatures, discovering evolution routes, preserving meaningful partners, preparing teams, exploring the world, and competing in server-authoritative battles.

The design must support years of additional species, techniques, events, habitats, expeditions, battle formats, and progression systems without requiring unrelated code to be rewritten.

The central product promise is:

> Raise a partner whose history, personality, care, battles, discoveries, and lineage determine what it becomes.

The ten approved core systems are specified in detail in [Core Gameplay Systems Specification](core-gameplay-systems.md). This plan remains the product-level overview; the detailed document defines mechanics, content models, domain ownership, reducers, persistence concepts, delivery order, and acceptance criteria.

## 2. Design pillars

### 2.1 Partners are individuals

Two creatures of the same species should not be interchangeable. A partner keeps its own:

- nickname;
- birth and evolution history;
- personality traits;
- bond with the player;
- training profile;
- battle record;
- learned techniques;
- injuries and notable memories;
- research contributions;
- revival state;
- lineage and inherited traits.

### 2.2 Every major system connects to other systems

A feature should affect at least two other gameplay areas.

Examples:

- battles improve combat progression and produce evolution research;
- expeditions produce materials, research, memories, and habitat resources;
- habitats improve care quality and expedition preparation;
- personality affects evolution, combat behaviour, and expedition outcomes;
- partner storage enables team building, events, asynchronous PvP, and lineage management.

### 2.3 The player makes trade-offs, not chores

Care actions should create interesting choices rather than merely refill bars. The game should reward planning but should not punish players for having work, travel, illness, or other responsibilities.

### 2.4 The server is authoritative

The client submits commands. It never determines outcomes involving:

- state decay;
- evolution eligibility;
- battle damage;
- random rolls;
- rewards;
- research progress;
- item consumption;
- revival;
- releasing a partner.

### 2.5 Content is data-driven and versioned

Species, techniques, statuses, roles, evolution conditions, expeditions, habitat objects, encounters, rewards, and events are content definitions. They must be validated and activated through versioned content releases.

### 2.6 Approved core system set

The following systems are committed parts of the target game rather than optional future ideas:

1. data-driven evolution with research-based discoverable hints;
2. continuous personality development and partner bond;
3. elapsed-time care with meaningful food, training, sleep, mood, and stress choices;
4. deterministic asynchronous expeditions;
5. limited technique loadouts, reusable effects, statuses, and battle roles;
6. asynchronous PvP with defence teams and strategy profiles;
7. a collection journal for species, techniques, routes, mastery, and partner histories;
8. one-time revival followed by memorial, retirement, and bounded legacy inheritance;
9. PvE practice, trials, rotating challenges, tower progression, and bosses;
10. habitat customization with functional effect budgets, projects, and partner interactions.

Their full mechanical specification is maintained in [Core Gameplay Systems Specification](core-gameplay-systems.md).

## 3. Core gameplay loops

### 3.1 Short session: two to five minutes

1. Open the habitat.
2. Review the active partner's condition and mood.
3. Perform one or two meaningful care actions.
4. Collect a finished expedition or research report.
5. Prepare a partner or team for the next activity.
6. Start an expedition, training session, or asynchronous battle.

### 3.2 Medium session: ten to twenty minutes

1. Adjust a technique loadout or battle strategy.
2. Complete PvE or asynchronous PvP battles.
3. Review newly gathered species data.
4. Improve the habitat or craft supplies.
5. Compare evolution routes and prepare for one of them.
6. Manage the active partner and the partner library.

### 3.3 Weekly loop

1. Develop or evolve at least one partner.
2. Improve a battle or expedition team.
3. Complete rotating challenges or events;
4. discover evolution information;
5. acquire habitat improvements;
6. decide which partners should remain active, enter the library, be revived, or be released.

### 3.4 Long-term loop

1. Discover species and evolution families.
2. Preserve important partners and lineages.
3. Build teams for different battle roles and event rules.
4. Complete difficult expeditions and PvE challenges.
5. Develop the habitat and account research.
6. Participate in ranked seasons and limited events.
7. Master multiple strategic archetypes rather than one strongest team.

## 4. Partner lifecycle and limited library

### 4.1 Partner states

A partner has one explicit lifecycle state:

- `active` — the creature currently living in the player's main habitat and participating in normal care;
- `library` — preserved and available for battles, events, expeditions, team building, and inspection;
- `expedition` — temporarily assigned to an expedition;
- `battle_locked` — included in an unresolved competitive battle snapshot;
- `deceased` — dead and eligible for its one permitted revival when all requirements are met;
- `released` — permanently removed from playable ownership while preserving minimal historical records;
- `memorial` — optional non-playable record retained after permanent death or release.

Only one partner is active by default. Later habitat upgrades may support multiple visible residents, but this must not multiply care chores.

### 4.2 The partner library

The library is a limited roster of preserved partners.

Proposed starting balance:

- four library slots at account creation;
- additional slots earned through progression, achievements, habitat upgrades, and major story milestones;
- a configurable maximum, initially targeted around twelve slots;
- event loan slots may temporarily hold event-specific creatures without consuming permanent capacity.

The exact values are balance configuration, not hardcoded domain rules.

A partner placed in the library:

- retains identity, history, personality, bond, techniques, progression, and revival state;
- does not experience normal hunger, mess, sickness, or age decay;
- may be used in PvP, PvE, events, and expeditions;
- may have its loadout and strategy edited when it is not locked by an activity;
- cannot receive normal active-partner care bonuses until returned to the habitat;
- does not produce passive resources simply by occupying a slot.

This is intentionally different from freezing unlimited creatures. Limited capacity forces meaningful collection and team-building decisions.

### 4.3 Saving an active partner

A living partner can be moved into the library when:

- it has completed the initial tutorial lifecycle threshold;
- it is not in combat, evolving, sick beyond a configured severity, or assigned to another activity;
- the player owns a free library slot;
- all pending state calculations have been applied.

Saving a partner is a server transaction:

1. resolve elapsed-time state;
2. validate eligibility;
3. clear or convert temporary habitat effects;
4. update lifecycle state;
5. create a memory event;
6. publish updated player projections.

The player may later select a library partner as the active partner. Switching should have a moderate cooldown or preparation cost so that habitat care cannot be optimized through constant swapping.

### 4.4 Battle and event usage

Library partners may be selected for:

- asynchronous PvP attack teams;
- asynchronous PvP defence teams;
- ranked seasons;
- event-restricted tournaments;
- PvE towers and boss fights;
- expedition teams;
- cooperative event objectives;
- practice simulations.

Competitive systems use immutable snapshots of eligible partner state. Later changes to the original partner do not alter a battle already in progress.

A snapshot contains at least:

- species and evolution stage;
- level and battle statistics;
- technique loadout;
- passive traits;
- personality-related combat modifiers;
- equipment or permitted habitat preparation effects;
- ruleset version;
- content release version.

### 4.5 One-time revival

Every partner may be revived at most once during its entire identity lifecycle.

Required fields include:

- `revival_count`;
- `revival_eligible`;
- `revived_at`;
- `death_cause`;
- `death_at`.

Revival rules:

- `revival_count` must be zero;
- the partner must be in the `deceased` state;
- the player must deliberately choose revival rather than receiving it automatically;
- revival consumes a scarce but earnable resource or completes a dedicated recovery objective;
- revival is idempotent and protected by a unique command identifier;
- the partner returns with the same identity, species, personality, history, unlocked techniques, and lineage;
- temporary battle locks and expedition assignments are cleared;
- `revival_count` becomes one permanently;
- the partner receives a temporary recovery condition that prevents immediate competitive use;
- a major memory record is created.

Revival should preserve emotional continuity. It should not clone the creature or create a second library entry.

The recovery condition may temporarily reduce stamina, training efficiency, or expedition eligibility. It must expire through time and care rather than require payment.

### 4.6 Permanent death after revival

A partner that dies after using its revival cannot be revived again. The player may:

- keep it as a memorial record;
- convert selected legacy progress into a future lineage bonus;
- release the record after explicit confirmation.

Permanent death should retain:

- encyclopedia discoveries;
- evolution knowledge;
- account achievements;
- battle and expedition history;
- lineage contributions;
- commemorative cosmetics or titles already earned.

### 4.7 Releasing a partner

Release is irreversible and must require strong confirmation.

Recommended flow:

1. Show the partner's history and consequences of release.
2. Require entering the nickname or using a hold-to-confirm interaction.
3. Block release while the partner is active, battle-locked, on expedition, or used by an unresolved trade.
4. Create a final release memory.
5. Remove it from playable rosters.
6. Preserve a minimal immutable memorial record for history and audit purposes.

Release may grant a small non-tradeable legacy token based on genuine progression, but it must never be profitable enough to encourage farming and discarding creatures.

A released creature cannot be revived.

## 5. Battle system

### 5.1 Initial battle formats

The first complete combat version should support:

- asynchronous one-versus-one PvP;
- PvE encounters using the same battle engine;
- server-resolved battles producing ordered events;
- four active techniques and one passive trait per partner;
- configurable battle strategy for defence and automated modes.

Later formats can add:

- player-versus-player team battles up to four-versus-four;
- asymmetric computer encounters with larger bounded enemy rosters;
- three-creature teams;
- cooperative bosses;
- live turn selection;
- tournament rule modifiers.

All formats must reuse the same effect resolution and status systems.

### 5.2 Battle roles

Roles describe strategic identity. They do not impose rigid classes and do not directly determine species power.

A species or build may have one primary role and optional secondary role tags.

### Striker

Purpose: produce high direct damage and finish weakened targets.

Typical mechanics:

- attack scaling;
- critical hits;
- execution bonuses;
- temporary self-buffs;
- defence penetration.

Weaknesses:

- limited sustain;
- vulnerable to control and attrition;
- often dependent on energy or setup.

### Defender

Purpose: absorb, redirect, or reduce damage.

Typical mechanics:

- guard;
- barriers;
- damage reduction;
- taunt or interception in team modes;
- resistance to control effects.

Weaknesses:

- low burst damage;
- susceptible to damage-over-time, dispels, or energy denial.

### Controller

Purpose: manipulate actions and tempo.

Typical mechanics:

- stun;
- silence;
- technique lock;
- speed changes;
- forced targeting;
- cooldown extension.

Weaknesses:

- lower direct damage;
- status resistance and cleansing can counter the role.

### Disruptor

Purpose: interfere with resources and prepared strategies.

Typical mechanics:

- energy drain;
- buff removal;
- accuracy reduction;
- passive suppression;
- increased technique costs.

Weaknesses:

- may struggle against straightforward basic attacks and high-resistance builds.

### Support

Purpose: improve allies and create favourable battle conditions.

Typical mechanics:

- healing;
- cleansing;
- buffs;
- shields;
- energy restoration;
- target protection.

Weaknesses:

- limited independent pressure;
- priority target in team formats.

### Sustainer

Purpose: survive through recovery and attrition.

Typical mechanics:

- regeneration;
- life drain;
- delayed healing;
- resistance growth;
- benefits from long battles.

Weaknesses:

- anti-healing and burst damage;
- slower match completion.

### Specialist

Purpose: exploit a specific condition, type, status, environment, or team synergy.

Typical mechanics:

- bonus against marked enemies;
- weather or field interaction;
- transformation under conditions;
- unusual risk-and-reward mechanics.

Specialists create variety but must not become mandatory in all content.

### 5.3 Technique loadout

Each battle-ready partner initially equips:

- four active techniques;
- one passive trait;
- one strategy profile for automated decisions.

Possible later additions:

- one ultimate technique with a battle-specific charge requirement;
- team support technique;
- reaction slot;
- equipment-granted technique.

A technique definition includes:

- stable content identifier;
- display information;
- technique category;
- target rules;
- base accuracy;
- energy cost;
- cooldown;
- priority;
- tags;
- typed effect list;
- animation and presentation references;
- unlock requirements;
- permitted species or inheritance rules;
- balance and content versions.

Techniques must be assembled from reusable effects instead of custom code per technique.

The long-term catalog separates reusable and signature techniques:

- `technique.shared.*` entries are unlocked in an account-wide library and may be equipped by any
  compatible partner;
- `technique.<species>.*` entries preserve individual species identity and may have narrower unlock or
  inheritance rules;
- account unlock, species compatibility, partner knowledge, and active loadout are distinct states;
- learning a shared technique never bypasses anatomy or stage compatibility;
- unlocking a technique never equips it automatically.

The first shared design catalog contains forty techniques across eight schools and is documented in
[`technique-library-and-multi-battle.md`](technique-library-and-multi-battle.md).

Initial target patterns are self, one enemy, one ally, all enemies, all allies, all combatants, all
other combatants, and battlefield. Team combat begins without positional rows or a grid. Position-based
selectors can be added later as target-DSL extensions.

### 5.4 Battle resources

The first battle model uses:

- health;
- energy;
- speed or initiative;
- cooldowns;
- statuses;
- optional barriers.

Energy creates sequencing decisions. Strong techniques should not be usable every turn without cost.

The engine may support basic regeneration, but regeneration rates belong to the active combat ruleset.

### 5.5 Status-effect model

Statuses are explicit battle entities with deterministic duration and stacking rules.

A status definition includes:

- stable identifier;
- beneficial, harmful, neutral, or field classification;
- duration unit;
- maximum stacks;
- refresh behaviour;
- dispel category;
- resistance category;
- trigger hooks;
- periodic effects;
- stat modifiers;
- presentation metadata.

### Damage-over-time statuses

Examples:

- `burn` — periodic damage and optional attack reduction;
- `poison` — periodic damage that may scale by stacks;
- `bleed` — damage triggered by actions or physical techniques;
- `corruption` — delayed damage or reduced healing.

### Control statuses

Examples:

- `stun` — prevents the next eligible action;
- `sleep` — prevents actions but may break on damage;
- `silence` — blocks selected technique categories;
- `root` — prevents switching or movement-related actions in team modes;
- `confusion` — alters target selection under deterministic rules.

Hard control must have diminishing returns, immunity windows, or strict duration limits in competitive modes.

### Debuffs

Examples:

- attack down;
- defence down;
- speed down;
- accuracy down;
- increased energy costs;
- healing reduction;
- vulnerability to a technique tag.

### Buffs

Examples:

- attack up;
- defence up;
- speed up;
- regeneration;
- barrier;
- guard;
- critical-rate increase;
- status resistance;
- energy regeneration.

### Marks and conditional statuses

Examples:

- exposed;
- hunted;
- charged;
- protected;
- overclocked;
- counter stance.

These are consumed or referenced by other techniques and are useful for role identity.

### Field effects

Field effects influence all eligible participants:

- weather;
- terrain;
- event hazards;
- boss phases;
- tournament rules.

They use the same trigger and modifier architecture as creature statuses but have battle-level ownership.

### 5.6 Status stacking rules

Every status declares one stacking mode:

- `replace` — new application replaces the previous instance;
- `refresh` — duration is refreshed without increasing power;
- `stack_intensity` — stacks increase strength to a maximum;
- `stack_duration` — duration accumulates to a maximum;
- `independent` — applications are tracked separately;
- `unique_source` — one instance per source.

The engine must never infer stacking from UI text.

### 5.7 Effect system

Techniques should be built from composable typed effects, for example:

```ts
export type TechniqueEffect =
  | DealDamageEffect
  | HealEffect
  | ApplyStatusEffect
  | RemoveStatusEffect
  | ModifyEnergyEffect
  | AddBarrierEffect
  | DispelEffect
  | ConditionalEffect
  | RepeatedEffect
  | ChangeCooldownEffect
  | SetFieldEffect;
```

A technique can then express sequences such as:

```text
Deal damage
→ if target is Burning, deal bonus damage
→ consume one Burning stack
→ restore energy to the attacker
```

The interpreter must validate effect definitions during content publishing. Arbitrary executable content scripts are not allowed in normal content files.

### 5.8 Battle resolution order

A deterministic resolution pipeline should include:

1. validate battle and command;
2. resolve start-of-turn effects;
3. select actor according to format and initiative rules;
4. validate selected technique and target;
5. pay costs;
6. resolve accuracy and avoidance;
7. apply ordered technique effects;
8. process triggered reactions;
9. process defeated participants;
10. process end-of-turn statuses;
11. evaluate victory conditions;
12. produce immutable battle events;
13. award progression only after an authoritative result.

The ruleset must define tie resolution, integer rounding, status ordering, and trigger limits.

### 5.9 Determinism and replay

A battle record stores:

- participant snapshots;
- strategy definitions or player commands;
- ruleset version;
- content release version;
- random seed or recorded random results;
- ordered battle events;
- final state;
- rewards.

The engine should be replayable in tests from the same inputs.

### 5.10 Automated strategy profiles

Asynchronous defence and expeditions need configurable behaviour.

Initial strategy rules may include:

- use healing below a health threshold;
- cleanse selected harmful statuses;
- preserve energy for an ultimate threshold;
- prioritize marked targets;
- use defensive techniques against charged attacks;
- prefer techniques by role tag;
- fallback to the cheapest available technique.

The player configures priorities. The server evaluates them deterministically.

### 5.11 Combat balance principles

- Every strong strategy needs multiple counterplay options.
- Hard control cannot create indefinite action denial.
- Healing and barriers need anti-sustain counters.
- Burst damage requires setup, resource cost, risk, or limited frequency.
- Species rarity must not directly imply competitive superiority.
- Event-exclusive techniques should eventually return or have functionally equivalent alternatives.
- PvE-only modifiers must be explicitly tagged and rejected in competitive battles.
- Balance values are versioned configuration.

## 6. Evolution research and transparent discovery

### 6.1 Purpose

Players should discover evolution requirements through play rather than rely entirely on external guides. Information must become progressively clearer without removing all mystery immediately.

Fighting, observing, raising, and exploring creatures produces research data.

### 6.2 Species research dossier

Every player owns a research dossier for each encountered species.

It records:

- total research points;
- research level;
- first-seen date;
- encounters;
- victories and defeats;
- techniques observed;
- statuses observed;
- habitats encountered;
- expedition observations;
- owned and raised count;
- evolution routes discovered;
- individual clues unlocked.

### 6.3 Gathering data from battles

Research can be awarded when the player:

- encounters a species for the first time;
- survives multiple turns against it;
- observes a new technique;
- observes a new status or role behaviour;
- defeats it;
- loses after observing substantial behaviour;
- completes optional scan or analysis actions;
- fights a stronger stage or rare variant;
- battles it under a new event condition.

Winning should not be the only useful result. A difficult loss may still produce valuable information.

Research rewards use diminishing returns for repeatedly farming the same weak encounter. Variety, new observations, and higher-quality encounters provide better progress.

### 6.4 Evolution clue thresholds

The following thresholds are a starting model and must remain configurable.

### Level 0 — Unknown

The species may appear as an unknown silhouette or name only.

### Level 1 — Recognized

Unlocks:

- basic encyclopedia entry;
- stage and broad type;
- known habitat;
- visible outgoing evolution silhouettes.

### Level 2 — Behaviour understood

Unlocks qualitative clues such as:

- "This route favours disciplined partners.";
- "Low care mistakes appear important.";
- "The creature responds to high battle experience.";
- "Weight may influence this evolution.".

### Level 3 — Requirements narrowed

Unlocks categories and approximate ranges:

- training category;
- approximate minimum level;
- care quality band;
- relevant personality trait;
- required environment or item category.

### Level 4 — Route researched

Unlocks most concrete requirements, but rare secret conditions may remain as explicit mysteries.

### Level 5 — Mastered

Unlocks:

- exact known requirements;
- alternative conditions;
- inheritance information;
- role and technique notes;
- lore and mastery reward.

### 6.5 Route-specific research

Research belongs partly to the species and partly to individual evolution routes.

A player may understand one evolution path fully while another remains unknown.

Example:

```text
Current species research: 72%

Known routes:
- Route A: mastered
- Route B: requirements narrowed
- Route C: undiscovered
```

This prevents a single progress bar from revealing an entire evolution family at once.

### 6.6 Research sources outside battle

Research may also come from:

- raising the species;
- successfully evolving into or from it;
- expeditions;
- habitat observation projects;
- NPC researchers;
- event challenges;
- rare data fragments;
- friends sharing limited non-secret findings;
- community research objectives.

Battle remains a major source, but players who prefer care and exploration can still progress.

### 6.7 Research integrity

Research events should include:

- source type;
- species or route identifier;
- awarded amount;
- unique source key when appropriate;
- timestamp;
- content release version;
- anti-farming modifiers.

Rewards must be idempotent. The same battle or expedition cannot award research twice.

Unreleased species and hidden event content must not be exposed by public views or generated bindings.

## 7. Habitat system

### 7.1 Purpose

The habitat is the player's home screen, care environment, preparation space, and main expression of personal style.

It should improve convenience, identity, and strategic preparation without becoming a mandatory passive-income spreadsheet.

### 7.2 Habitat zones

The initial habitat may contain:

- living area;
- food station;
- training area;
- medical area;
- sleeping area;
- research terminal;
- expedition preparation station;
- display area for memories and achievements.

Zones are functional concepts. The first UI may present them in one screen rather than separate rooms.

### 7.3 Habitat objects

Objects may provide:

- cosmetic appearance;
- new interaction animations;
- additional food or training options;
- improved care feedback;
- reduced recovery time;
- expedition supply capacity;
- research bonuses;
- quality-of-life automation with clear limits;
- display of trophies and memorials.

Examples:

- reinforced training dummy;
- diagnostic terminal;
- advanced bed;
- climate controller;
- research scanner;
- expedition map console;
- memory display.

### 7.4 Habitat progression

Habitat upgrades should be earned through:

- account progression;
- expedition materials;
- achievements;
- story milestones;
- seasonal cosmetics;
- crafting or construction projects.

Paid cosmetics may change appearance, but competitive advantages should be earnable through normal play and tightly capped.

### 7.5 Habitat effects

Habitat effects must be explicit and limited.

Good effects:

- slightly improved rest recovery;
- access to a new training type;
- better sickness diagnostics;
- one extra expedition supply slot;
- increased research from a completed analysis project;
- reduced partner-switch preparation time;
- better warning visibility.

Bad effects:

- large permanent battle-stat bonuses;
- unlimited passive resources;
- mandatory hourly collection;
- stacking dozens of invisible modifiers.

Competitive battles should receive a normalized, whitelisted subset of preparation effects.

### 7.6 Partner interaction

The active partner should visibly use the habitat:

- sleep in its selected bed;
- interact with toys or equipment;
- react to cleanliness and environment;
- display mood and personality through animations;
- remember notable habitat changes;
- request or prefer certain activities.

This is important for emotional attachment. The habitat must not feel like a static menu.

### 7.7 Library representation

Library partners may appear through:

- a roster terminal;
- holographic displays;
- scheduled habitat visits;
- trophy or memory panels;
- team-preparation interfaces.

The game should avoid rendering and updating every stored partner as if it were active.

## 8. Expeditions

### 8.1 Purpose

Expeditions provide asynchronous exploration, resource gathering, research, encounters, narrative, and a reason to build a varied library.

They should reward preparation and team composition without requiring the player to keep the application open.

### 8.2 Expedition structure

An expedition definition includes:

- region;
- duration options;
- entry requirements;
- recommended roles, types, traits, or stages;
- team size;
- supply slots;
- encounter table;
- event nodes;
- research opportunities;
- hazards;
- reward table;
- failure and partial-success outcomes;
- content version;
- event availability window.

### 8.3 Team selection

Expeditions may use one to three library partners depending on the region.

Team evaluation can consider:

- battle roles;
- stage and level;
- personality;
- bond;
- technique tags;
- status resistance;
- research knowledge;
- species abilities;
- supplies;
- habitat preparation.

A varied team should often outperform three copies of the same damage role.

### 8.4 Expedition roles

Expedition contribution tags may include:

- scout;
- fighter;
- guardian;
- medic;
- analyst;
- gatherer;
- navigator;
- specialist.

Battle roles can influence these, but expedition roles are separate enough to support non-combat utility.

### 8.5 Expedition resolution

Recommended model:

1. validate team and supplies;
2. snapshot relevant partner state;
3. reserve partners and consumed supplies;
4. schedule completion;
5. deterministically generate route nodes from a secure seed;
6. evaluate each node against team capabilities;
7. produce encounter and narrative events;
8. calculate partial or full success;
9. award resources and research exactly once;
10. apply bounded fatigue or injuries;
11. release partner locks;
12. present a readable expedition report.

### 8.6 Risk and failure

Failure should produce consequences without making offline expeditions feel reckless.

Possible consequences:

- lower rewards;
- fatigue;
- temporary injury;
- lost consumable supplies;
- incomplete research;
- a rescue objective;
- altered follow-up encounter.

Normal expeditions should not permanently kill a healthy library partner without an explicit high-risk warning and opt-in ruleset.

### 8.7 Expedition encounters and research

Enemy encounters during expeditions generate species data.

The expedition report can include:

- creature observed;
- techniques recorded;
- role behaviour identified;
- evolution clue fragment recovered;
- environmental relationship discovered;
- data quality based on the team analyst or scanner.

This creates a direct connection between expeditions and transparent evolution discovery.

### 8.8 Region progression

Regions should have:

- identity and visual theme;
- species families;
- hazards;
- role requirements;
- research mysteries;
- bosses;
- unlock conditions;
- rotating events.

Example region archetypes:

- abandoned network ruins;
- overgrown data forest;
- frozen archive;
- corrupted industrial sector;
- floating server islands;
- deep ocean data trench.

## 9. Cross-system interactions

The systems should deliberately reinforce one another.

### Battles → Research

Fighting an unfamiliar creature reveals techniques, role behaviour, status interactions, and evolution clues.

### Research → Evolution

Research transforms unknown routes into actionable hints and eventually precise requirements.

### Research → Battles

A researched species exposes common technique patterns, role tendencies, and status resistances without revealing private player loadouts.

### Library → PvP and events

The library preserves important partners and enables strategic teams for restricted events.

### Library → Expeditions

Stored partners gain meaningful use outside direct combat.

### Habitat → Care

Habitat equipment expands care choices and improves recovery convenience.

### Habitat → Expeditions

Preparation stations increase supply flexibility, analysis quality, or recovery options.

### Expeditions → Habitat

Expeditions return construction materials, cosmetics, research modules, and trophies.

### Expeditions → Evolution

Rare environments, encounters, or recovered items may satisfy or reveal special evolution conditions.

### Revival → Memory and lineage

Revival creates a permanent identity milestone and may influence later personality or lineage content without granting direct competitive superiority.

### Release → Account history

Release closes a partner's playable lifecycle but preserves discoveries, memories, and modest legacy progress.

## 10. Economy and reward boundaries

The game may use several resource categories, but each must have a clear purpose.

Recommended categories:

- common care resources;
- expedition supplies;
- habitat construction materials;
- research data or analysis capacity;
- event currency;
- scarce revival resource;
- cosmetic currency.

Rules:

- revival resources must be earnable and cannot create unlimited revival loops;
- release rewards must not enable profitable creature farming;
- competitive strength should come primarily from raising, build decisions, and mastery;
- paid content must not bypass evolution research or provide exclusive dominant techniques;
- expired events should eventually return important gameplay content.

## 11. Content model

The following systems should be represented as validated content definitions:

- species;
- species role affinities;
- base stats and growth profiles;
- techniques;
- effect definitions;
- statuses;
- passive traits;
- evolution routes and requirements;
- evolution clues;
- research thresholds;
- habitat objects and upgrades;
- expeditions;
- expedition nodes and encounters;
- regions;
- rewards;
- PvE opponents;
- event restrictions;
- battle rulesets.

Stable identifiers must not depend on display names.

## 12. Domain boundaries

Recommended backend modules:

```text
partner/
  lifecycle
  library
  revival
  release
  memories

combat/
  battle
  technique
  effect
  status
  role
  strategy
  reward

research/
  species-dossier
  observation
  evolution-clue
  mastery

habitat/
  layout
  object
  upgrade
  interaction
  preparation

expedition/
  definition
  team
  schedule
  resolution
  encounter
  report

content/
  release
  validation
  references
```

Cross-domain communication should use application services and explicit result objects. Combat code should not directly modify habitat tables. Expeditions should return a result that the reward and research services apply transactionally.

## 13. Suggested persistent concepts

This is a conceptual model, not final SpaceTimeDB syntax.

### Partner

- identity and owner;
- species;
- lifecycle state;
- active state snapshot;
- personality and bond;
- progression;
- revival count;
- lineage;
- content and ruleset versions.

### Partner library slot

- owner;
- slot index;
- assigned partner;
- unlock source;
- unlocked timestamp.

### Partner memory

- partner;
- event type;
- structured payload;
- timestamp;
- related battle, expedition, evolution, or revival identifier.

### Technique definition

- content identifier;
- targeting;
- costs;
- cooldown;
- tags;
- effect list;
- version.

### Status definition

- content identifier;
- stacking mode;
- maximum stacks;
- duration rules;
- triggers;
- modifiers;
- dispel and resistance categories.

### Battle and battle participant

- battle format;
- ruleset;
- participant snapshots;
- random source data;
- commands or strategies;
- status state;
- ordered events;
- result and reward state.

### Species research dossier

- player;
- species;
- points and level;
- observed techniques and behaviours;
- unlocked clues;
- mastery state.

### Research observation

- unique source key;
- player;
- species or evolution route;
- source type;
- observation type;
- amount;
- timestamp.

### Habitat

- owner;
- level;
- layout or theme;
- installed objects;
- active preparation projects.

### Expedition

- definition and content version;
- owner;
- partner snapshots;
- supplies;
- start and completion timestamps;
- secure random source;
- resolution state;
- report and reward state.

## 14. API and reducer commands

Illustrative commands:

```text
save_partner_to_library
activate_library_partner
assign_battle_loadout
save_battle_strategy
start_async_battle
resolve_or_advance_battle
claim_battle_result
start_expedition
complete_expedition
claim_expedition_report
install_habitat_object
start_habitat_project
complete_habitat_project
revive_partner
release_partner
```

All consequential commands require:

- authenticated sender;
- ownership validation;
- lifecycle-state validation;
- idempotency key;
- server timestamp;
- transactional reward processing;
- audit or memory event where appropriate.

## 15. Delivery plan

### Phase A — Elapsed-time care foundation

- deterministic lifecycle state calculation from timestamps;
- hunger, energy, cleanliness, sleep, health, weight, mood, and stress;
- care calls with grace periods and bounded offline consequences;
- meaningful food definitions with nutrition, preference, stress, and preparation effects;
- categorized training activities with energy, stress, injury, personality, and evolution impact;
- safe client prediction with authoritative server reconciliation;
- vacation and comeback safeguards.
- a small stage-aware event pool with server-side rolls, cooldowns, safe defaults, and only bounded,
  recoverable care effects.
- reusable universal and stage-wide events that do not require species-specific duplicates.

### Phase B — Personality, bond, and partner identity

- continuous personality axes and derived player-facing labels;
- individual food, habitat, and activity preferences;
- bond progression and bond milestones;
- major partner memories;
- personality and bond influence on evolution, expeditions, habitat behaviour, and automated combat strategy;
- explicit caps that prevent personality from becoming hidden competitive power.
- choice events that can create personality impulses, bond milestones, preferences, and permanent
  memories without exposing raw hidden route scores.
- origin-line event pools that preserve the identity of an Egg family such as `line.pulseglass`
  throughout later evolution stages.

### Phase C — Data-driven evolution and collection journal

- composable evolution requirement definitions;
- detailed server-side eligibility evidence;
- route-specific species research dossiers;
- discoverable hints from qualitative clues to exact requirements;
- battle, care, expedition, and habitat research sources;
- collection journal states such as Seen, Raised, Evolved, and Mastered;
- species, technique, evolution-family, and individual partner archive views;
- content validation and reachability simulations.
- event outcomes as explicit evolution evidence, research observations, route hints, and journal
  memories, with deterministic audit records.
- species-, form-, and route-history-specific events layered over the universal and origin-line pools.

### Phase D — Partner library and habitat

- explicit partner lifecycle states;
- limited library slots;
- save and activate flows;
- partner memories and archive integration;
- main habitat screen and active partner interactions;
- bounded zone and object placement model;
- functional effect budget and competitive whitelist;
- habitat projects, customization rewards, trophies, and memorial displays;
- library roster terminal and battle-ready snapshot generation.
- habitat- and resident-specific event pools, including item, cosmetic, material, and project-timer
  outcomes once inventory ownership is available.

### Phase E — Combat and PvE foundation

- health, energy, initiative, cooldowns, barriers, and statuses;
- four-technique loadouts and passive traits;
- declarative reusable effect interpreter;
- battle roles and role-based strategy options;
- deterministic one-versus-one engine with replayable event log;
- automated strategy profiles;
- practice battles, role trials, rotating challenges, battle tower foundation, and first multi-phase boss;
- technique and species observations feeding the journal.
- post-battle and recovery events whose effects are declared outside ranked combat resolution.

### Phase F — Expeditions

- region, route, encounter, hazard, and reward definitions;
- one-to-three-partner team assignment;
- capability tags, supplies, and route focus;
- deterministic scheduled resolution;
- readable branching reports that explain partner contributions;
- encounter-generated research and journal updates;
- bounded fatigue, injury, partial success, and rescue objectives;
- habitat materials and habitat preparation integration.
- reusable event-choice resolution shared with lifecycle events while expedition snapshots retain
  their own deterministic encounter sequence.

### Phase G — Asynchronous PvP

- saved defence teams and immutable combatant snapshots;
- configurable declarative strategy profiles;
- matchmaking, ratings, provisional placement, and seasons;
- idempotent battle rewards and anti-collusion controls;
- event restrictions and rotating competitive formats;
- research observations without exposing private strategy or hidden loadouts.

### Phase H — Revival, legacy, and lineage

- one-time revival and recovery condition;
- permanent death after revival is consumed;
- retirement, release, and memorial flows;
- bounded legacy selection;
- one inheritable technique or aptitude plus cosmetic lineage options;
- assignment of a legacy to a future egg;
- ancestry history without exponential bonus stacking;
- lineage pages in the collection journal.
- rare and capped events that may extend or shorten lifespan, always with immutable evidence,
  explicit warnings, lifecycle invariants, and no silent instant death.

### Phase I — Content and event expansion

- additional species and evolution families;
- new role and status archetypes;
- advanced PvE challenge modes and cooperative bosses;
- seasonal expedition routes and habitat themes;
- mastery objectives and community research;
- later team combat and live battle formats using the shared engine.
- expanded species-, stage-, habitat-, expedition-, and season-specific event chains with returning
  access to important rewards.

## 16. Minimum enjoyable release

The first cohesive public alpha containing these systems should include:

- one active partner and four limited library slots;
- deterministic elapsed-time care with safe offline handling;
- at least eight derived personality labels and five bond levels;
- meaningful food choices and at least six differentiated training activities;
- one-time revival, permanent memorials, retirement, and irreversible release;
- one bounded legacy assignment to a future egg;
- at least twelve to eighteen species across multiple reachable evolution branches;
- route-specific evolution research with qualitative, approximate, and exact hint levels;
- species, technique, evolution-family, and individual partner journal pages;
- at least thirty techniques and twelve reusable status effects;
- Striker, Defender, Controller, Disruptor, Support, and Sustainer builds represented;
- asynchronous one-versus-one PvP with defence strategies and immutable snapshots;
- practice encounters, one role-trial series, rotating challenges, and one multi-phase PvE boss;
- one customizable habitat with bounded functional slots, cosmetic objects, projects, trophies, and memorial displays;
- three expedition regions with different hazards, team recommendations, research opportunities, and reports;
- battle, expedition, care, evolution, bond, and lineage memories.

Content quantity should be large enough to test strategic variety and cross-system interaction, but the architecture must be validated before scaling to hundreds of species.

## 17. Testing requirements

### Elapsed-time care tests

- the same final state is produced whether calculated frequently or after one long interval;
- threshold events are processed in chronological order;
- food and training effects use server-side definitions and current authoritative state;
- repeated identical training receives configured diminishing returns;
- care calls create at most the configured mistakes during an offline interval;
- sleep schedules respect timezone and grace windows;
- client prediction cannot change authoritative outcomes.

### Personality and bond tests

- personality impulses are bounded and deterministic;
- repeated actions apply configured diminishing influence;
- derived labels match trait thresholds;
- bond rewards unlock once and cannot be duplicated by retries;
- normal offline absence does not erase established bond;
- competitive personality effects remain within configured caps.

### Partner lifecycle tests

- library capacity cannot be exceeded;
- a partner cannot exist in conflicting lifecycle states;
- battle-locked partners cannot be released or reassigned;
- revival succeeds exactly once;
- duplicate revival and release commands are harmless;
- release is irreversible;
- stored partners do not receive active care decay.

### Combat tests

- deterministic replay from identical inputs;
- effect ordering;
- status duration and stacking modes;
- control immunity or diminishing returns;
- energy and cooldown validation;
- simultaneous defeat and tie rules;
- strategy fallback behaviour;
- duplicate result claims do not duplicate rewards.

### Research tests

- observations are awarded once per source;
- diminishing returns apply correctly;
- clue thresholds unlock the expected information;
- unreleased routes never appear in public projections;
- route research is independent where required.

### Collection journal tests

- entry states unlock from the correct observations and ownership events;
- route research does not reveal hidden conditions prematurely;
- mastery rewards are granted once;
- private partner and strategy data never appears in public journal projections;
- lineage and memorial entries remain readable after playable records are retired.

### Habitat tests

- only installed and active objects apply effects;
- functional effect budgets and category caps are enforced;
- cosmetic duplicates do not stack mechanical effects;
- competitive preparation uses only whitelisted effects;
- project completion is idempotent;
- switching partners resolves preparation rules correctly;
- additional visual residents do not receive multiplied care simulation.

### Expedition tests

- partner locks are transactional;
- the same seed and snapshots produce the same report;
- rewards and research are granted once;
- failure consequences remain within configured bounds;
- normal expeditions cannot unexpectedly permanently kill partners.

### PvE challenge tests

- challenge modifiers are applied only to the selected ruleset;
- the same combat engine resolves practice, tower, trial, boss, and PvP battles;
- boss phase transitions are deterministic;
- challenge rewards and first-clear rewards are idempotent;
- invalid PvE-only modifiers are rejected from competitive snapshots.

### Legacy and inheritance tests

- each partner can be revived at most once;
- legacy creation is possible only from an eligible permanent outcome or retirement;
- an egg accepts only the configured number of active legacies;
- inherited techniques respect species and content compatibility;
- ancestry remains visible while old mechanical bonuses do not stack indefinitely;
- release cannot be exploited as the most efficient inheritance farm;
- duplicate legacy assignment commands do not duplicate effects.

## 18. Product safeguards

- Death should matter, but absence from the game should not immediately destroy weeks of progress.
- One-time revival must be valuable without becoming mandatory monetization.
- Legacy must preserve identity without allowing exponential inherited power.
- Limited library capacity should create decisions without forcing constant deletion.
- Elapsed-time care should reward planning without requiring hourly logins.
- Personality should emerge from varied play without permanently ruining a partner after one mistake.
- Bond should reward meaningful interaction rather than repetitive tapping.
- Research should reduce reliance on external guides without becoming a repetitive grind.
- The collection journal should guide goals without exposing unreleased or private information.
- Habitat upgrades should provide expression and convenience, not overwhelming competitive power.
- Expeditions should respect the player's time and never require the application to remain open.
- PvE rewards should be distributed across modes so one repetitive activity is not mandatory.
- Status effects must be readable in battle reports and understandable in the UI.
- Competitive battles must expose enough information for counterplay.

## 19. Intellectual-property boundary

The public production game should use original creature names, art, lore, terminology, and world design unless appropriate licences are obtained. The architecture and gameplay systems are intentionally generic enough to support an original digital-monster setting without depending on third-party intellectual property.

## 20. Definition of success

This design is successful when:

- players care about the identity and history of individual partners;
- stored partners remain useful instead of becoming inactive collection entries;
- battle builds have recognizable roles and counterplay;
- statuses create strategy without creating unreadable combat;
- fighting unfamiliar creatures advances meaningful evolution knowledge;
- evolution discovery is understandable without being fully spoiled immediately;
- habitats feel like homes and preparation spaces rather than passive-income dashboards;
- expeditions reward varied rosters and connect exploration to research;
- personality and bond make two partners of the same species feel meaningfully different;
- elapsed-time care produces identical outcomes regardless of how frequently the player opens the game;
- the journal creates long-term goals around species, techniques, routes, and individual histories;
- PvE challenges teach and test multiple battle roles instead of only damage output;
- revival, retirement, inheritance, and release create meaningful but bounded decisions;
- new content can be added primarily through validated definitions rather than new infrastructure code.
