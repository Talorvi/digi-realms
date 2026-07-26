# Digital Realms — First Egg Creature Roster

## 1. Purpose

This document translates the complete evolution tree implemented in the legacy Laravel project into an original first creature roster for Digital Realms.

The goal is not to rename the existing Digimon while preserving their visual identities. The goal is to preserve the useful **mechanical topology** of the legacy tree while rebuilding every creature, motif, role, technique, habitat relationship, and evolutionary explanation from first principles.

This roster is intended to become:

- the first Egg received by a new player;
- the first complete evolution family implemented in the new application;
- the tutorial family for care, personality, bond, training, research, battle roles, status effects, recovery, and evolution discovery;
- the reference content set used to validate the data-driven evolution engine;
- the first production benchmark for creature illustrations, portraits, animation, VFX, sound, and journal presentation.

It is a production and systems benchmark, not the mandatory aesthetic template for the complete bestiary.

Pulseglass deliberately uses a signal, receiver, mineral-data, and memory theme. Later families should not inherit its rings, cores, cyan accents, antennae, circuitry-adjacent language, or data-material vocabulary by default. The wider bestiary should draw freely from animals, extinct organisms, plants, fungi, microorganisms, viruses, natural phenomena, and carefully researched mythological and folkloric traditions, with overt digital motifs used only when central to a specific family.

The current bestiary-wide policy is defined in [Creature Design Principles](creature-design-principles.md). Where this historical planning document sounds more digitally prescriptive than that policy, interpret the language as Pulseglass-specific rather than as a rule for all Digital Realms creatures.

All public names in this document are working names. They require a final linguistic, search-collision, trademark, and originality review before production approval.

## 2. What is preserved from the legacy tree

The legacy tree contains the following playable forms after the Egg:

- one Fresh;
- one In-Training;
- two Rookies;
- seven Champions;
- three Ultimates;
- two Megas.

The translated roster preserves this exact launch topology:

```text
Egg
└── Fresh
    └── In-Training
        ├── Rookie A
        │   ├── Champion A1
        │   ├── Champion A2
        │   ├── Champion Shared 1
        │   ├── Champion Shared 2
        │   └── Champion Shared 3
        └── Rookie B
            ├── Champion Shared 1
            ├── Champion Shared 2
            ├── Champion B1
            ├── Champion B2
            └── Champion Shared 3

Champion A1 ─┐
Shared 1 ────┼── Ultimate I ─── Mega I
Champion B1 ─┘

Champion A2 ─┐
Shared 2 ────┼── Ultimate II ── Mega II
Champion B2 ─┘

Shared 3 ─────── Ultimate III
```

The legacy inputs are also preserved conceptually:

- age and developmental maturity;
- care mistakes;
- training volume;
- overfeeding or excessive body mass;
- battle participation;
- battle performance and win rate;
- improved care during the Ultimate stage.

The new rules must not copy the legacy implementation literally where it was brittle. In particular:

- evolution should not depend on an opaque one-time random roll;
- dividing wins by zero battles must be impossible;
- care routes should use understandable scored requirements;
- undesirable branches must retain dignity and future potential;
- newer systems such as personality, bond, habitat, research, technique use, and expeditions should enrich the original conditions;
- exact values must remain versioned content configuration.

## 3. Translation map

| Legacy form | Digital Realms working form | Stage | Primary design translation |
|---|---|---|---|
| Digi-Egg | Pulseglass Egg | Egg | dormant adaptive heartbeat signal |
| Botamon | Blinkseed | Fresh | unstable pulse mote |
| Koromon | Pollen | In-Training | antenna-eared signal bud |
| Agumon | Cinderlyn | Rookie | bold warm-blooded relay scout |
| Betamon | Mirebit | Rookie | resilient amphibious data scavenger |
| Greymon | Rampartusk | Champion | armored territorial protector |
| Tyranomon | Gravemaw | Champion | momentum-driven heavy predator |
| Devimon | Veilwing | Champion | nocturnal interception glider |
| Meramon | Kilnkin | Champion | living heat-and-motion engine |
| Numemon | Patchmire | Champion | damaged-data recycler and survivor |
| Airdramon | Skyribbon | Champion | high-altitude current reader |
| Seadramon | Tidecoil | Champion | deep-pressure aquatic controller |
| MetalGreymon | Bastiora | Ultimate | mobile interception citadel |
| Mamemon | Kernox | Ultimate | pressure-compression battle artisan |
| Monzaemon | Hearthloom | Ultimate | walking sanctuary woven from reclaimed data |
| BlitzGreymon | Auralith Sovereign | Mega | world-scale guardian of connected signals |
| BanchoMamemon | Kinetarch | Mega | sovereign master of stored momentum |

The mappings above preserve **function and route position**, not anatomy.

They also do not establish a global requirement that every translated or newly authored creature must expose visible data, signal, receiver, or technological anatomy.

## 4. Evolution tree

```mermaid
flowchart TD
    E[Pulseglass Egg] --> F[Blinkseed — Fresh]
    F --> I[Pollen — In-Training]

    I -->|stable care, responsive bond| R1[Cinderlyn — Rookie]
    I -->|adaptive care, unresolved calls or wet affinity| R2[Mirebit — Rookie]

    R1 -->|discipline + high training| C1[Rampartusk]
    R1 -->|mass + impulse + moderate training| C2[Gravemaw]
    R1 -->|good care + restraint| C3[Veilwing]
    R1 -->|intense training + excess energy| C4[Kilnkin]
    R1 -->|inconsistent care or low development| C5[Patchmire]

    R2 -->|discipline + high training| C3
    R2 -->|good care + warm energy use| C4
    R2 -->|agility + wind affinity + controlled weight| C6[Skyribbon]
    R2 -->|mass + aquatic affinity| C7[Tidecoil]
    R2 -->|inconsistent care or unsuitable overtraining| C5

    C1 --> U1[Bastiora — Ultimate]
    C3 --> U1
    C6 --> U1

    C2 --> U2[Kernox — Ultimate]
    C4 --> U2
    C7 --> U2

    C5 --> U3[Hearthloom — Ultimate]

    U1 --> M1[Auralith Sovereign — Mega]
    U2 --> M2[Kinetarch — Mega]

    U3 -. future researched route .-> M3[Unknown sanctuary Mega]
```

## 5. Evolution-family thesis

### 5.1 Primary concept

**A living signal that adapts according to how it is received, shaped, protected, overloaded, or repaired.**

Every member of the family carries a self-generating rhythm called the **First Pulse**. It is not a heart in the biological sense. It is a repeating identity packet that preserves memory, emotional imprint, and continuity while the creature rewrites its body.

### 5.2 Secondary concept

**Connection versus isolation.**

Care, bond, combat behaviour, environment, and stress determine whether the signal becomes:

- a beacon;
- a shield;
- a weapon;
- a pressure engine;
- a hidden listener;
- a self-sufficient scavenger;
- a sanctuary for other damaged signals.

### 5.3 Emotional arc

```text
Potential
→ first attempt at connection
→ everyday partner identity
→ adaptation to treatment and experience
→ chosen doctrine
→ world-level responsibility
```

The family should teach the player that evolution is not limited to becoming a larger version of the same organism. This does not make animal, plant, fungal, microbial, or mythic forms less valid. Every form is an answer to the question:

> What did this partner learn its inner signal was for?

### 5.4 Recurring motifs

Every major route must preserve at least two of the following:

- a broken circular pulse-ring with one open gap;
- a three-beat light sequence: short, short, long;
- one cyan signal accent inherited from the Egg;
- a chest, forehead, throat, or body cavity where the pulse can be seen;
- paired antenna-like structures;
- techniques that transmit, redirect, compress, mask, recycle, or protect energy;
- an audible three-note motif transformed by the current body and material.

### 5.5 Shared materials

The family begins with translucent signal glass and soft dark data matter.

Later branches reinterpret those materials as:

- ceramic armor;
- woven shadow membrane;
- furnace glass;
- wet conductive skin;
- pressure-polished stone;
- reclaimed fabric and cable;
- orbital crystal and metallic infrastructure.

## 6. Attribute model

The legacy project used Vaccine, Data, Virus, and Free. Digital Realms should not inherit those public labels automatically.

For this roster, use provisional **signal alignments**:

- `Aegis` — integrity, protection, stabilization, restoration;
- `Flux` — adaptation, exchange, transformation, environmental synchronization;
- `Fracture` — instability, aggressive rewriting, corruption tolerance, hazardous power;
- `Unbound` — no dominant alignment or an early-stage identity that has not stabilized.

These are working content terms and may be renamed globally later.

| Creature | Working alignment |
|---|---|
| Blinkseed | Unbound |
| Pollen | Unbound |
| Cinderlyn | Aegis |
| Mirebit | Fracture |
| Rampartusk | Aegis |
| Gravemaw | Flux |
| Veilwing | Fracture |
| Kilnkin | Flux |
| Patchmire | Fracture |
| Skyribbon | Aegis |
| Tidecoil | Flux |
| Bastiora | Fracture |
| Kernox | Flux |
| Hearthloom | Aegis |
| Auralith Sovereign | Fracture |
| Kinetarch | Flux |

Alignment must not imply morality. Fracture creatures are not automatically evil, and Aegis creatures are not automatically benevolent.

## 7. The first Egg

# Pulseglass Egg

### Stable key

`egg.pulseglass.first_signal`

### Stage

Egg

### One-sentence pitch

A dark glass Egg whose broken ring pattern flashes like a signal searching for someone willing to answer.

### Visual design

- asymmetrical oval shell;
- deep charcoal translucent material;
- one incomplete cyan ring embedded beneath the shell;
- three tiny lights that blink short, short, long;
- fine gold cracks that appear only when touched;
- no animal markings;
- no explicit indication of the two Rookie outcomes.

### Interaction

The Egg responds to the player through:

- faint pulses when the player enters the Habitat;
- warmer light after care tutorial actions;
- subtle synchronization with UI sounds;
- a small rotation toward the cursor or touch point;
- stronger signal clarity as hatching approaches.

### Narrative origin

Every new player receives one Pulseglass Egg from the **Nova Nest Signal Nursery**. The Nursery claims these Eggs are recovered from the oldest still-active relay below the city. No two Eggs produce exactly the same partner personality, even though they share the same initial family.

### Product purpose

The Egg teaches:

- Habitat navigation;
- reading a readiness state;
- responding to a non-verbal creature;
- the first journal entry;
- the principle that evolution information starts incomplete.

## 8. Fresh stage

# Blinkseed

### Stable key

`species.blinkseed`

### One-sentence pitch

A thumb-sized floating bead of dark data that can only express itself by blinking its ring-eye and releasing soft signal pops.

### Concept

- primary: newly stabilized identity packet;
- secondary: seeking acknowledgement;
- emotional theme: uncertainty and first trust;
- ecological function: detects active signals and drifts toward them.

### Visual language

- one rounded teardrop body;
- no true limbs;
- one large ring-shaped eye with a visible gap;
- a short transparent tail like a fiber-optic droplet;
- charcoal body, cyan eye, one warm gold internal spark;
- gelatinous but not biological slime.

### Personality expression

Blinkseed communicates through rhythm:

- rapid blinking when excited;
- a dim slow pulse when tired;
- turning its eye gap away when stressed;
- synchronizing its three-beat rhythm with the player after positive interaction.

### Habitat behaviour

- floats around the incubation stand;
- follows light reflections;
- sleeps inside the Egg shell fragments;
- emits a ping when the player returns.

### Combat role

No formal role. Defensive utility only.

### Signature technique

**Soft Ping**

- very low neutral damage;
- high accuracy;
- briefly reveals one hidden enemy property in tutorial encounters;
- produces a harmless circular ripple.

### Evolution

Blinkseed stabilizes into Pollen after a short onboarding period and one successful interaction sequence.

The exact time should be configuration, not hardcoded. Recommended first-session target: 10–20 minutes of real time, with no need to keep the application open.

## 9. In-Training stage

# Pollen

### Stable key

`species.pollen`

### Pronunciation note

Working pronunciation: `POL-en`. The name must undergo collision and localization review.

### One-sentence pitch

A round signal bud with antenna ears and springy feet that records the emotional “shape” of every response it receives.

### Concept

- primary: signal beginning to interpret its environment;
- secondary: impressionability;
- emotional theme: learning whether the world is safe, unpredictable, warm, or distant;
- ecological function: maps local communication patterns.

### Visual language

- round body with a soft underside;
- two broad antenna ears, one slightly bent;
- two tiny spring-like feet;
- incomplete pulse-ring on the forehead;
- cyan core visible through a small chest window;
- charcoal, cream, and cyan with a branch-neutral gold accent.

### Unique visual hook

Its antenna ears change orientation like a living signal meter.

### Habitat behaviour

- listens to household devices;
- imitates notification sounds incorrectly;
- curls around the player terminal while sleeping;
- becomes fascinated by water reflections and warm lamps, foreshadowing both Rookies.

### Signature technique

**Pulse Pop**

- small burst of neutral damage;
- may apply one turn of `Exposed` in tutorial combat;
- animation uses the family three-beat pattern.

### Rookie branch philosophy

Pollen does not have a “good” and “bad” Rookie.

It develops one of two survival interpretations:

- **Cinderlyn:** connection is reliable, so the signal can be broadcast openly;
- **Mirebit:** connection is inconsistent, so the signal becomes self-sufficient and environment-sensitive.

### Route to Cinderlyn

Legacy inspiration: zero to two care mistakes.

Production route should consider:

- high response consistency;
- low unresolved care calls;
- rising bond;
- balanced food use;
- normal stress;
- preference for warm or open Habitat interactions.

### Route to Mirebit

Legacy inspiration: three or more care mistakes.

Production route should consider:

- several unresolved care calls;
- irregular schedule;
- higher resilience development;
- water, recovery, or scavenging interactions;
- cautious or independent personality movement.

Mirebit must not be presented as punishment. Its route is an adaptation to uncertainty and should unlock equally valid strategic futures.

## 10. Rookie stage

# Cinderlyn

### Stable key

`species.cinderlyn`

### One-sentence pitch

A bright-eyed relay marten with charcoal forearms and ribbon antennas that turns trust into warm kinetic sparks.

### Primary identity

Cinderlyn is the approachable mascot candidate of the first family. It should be expressive, agile, easy to animate, and immediately recognizable at small scale.

### Visual language

- small marten-like body with upright and quadrupedal movement;
- long tail ending in a glass pulse capsule;
- two short ribbon antennas swept backward;
- charcoal forearms and lower legs resembling heat-resistant gloves;
- warm amber body, cream face, cyan signal line, gold eyes;
- broken ring marking around one shoulder rather than the forehead.

### Shape language

- rounded torso for friendliness;
- triangular ears and forearms for energy;
- long curved tail for motion;
- one asymmetric antenna bend inherited from Pollen.

### Personality tendencies

Common:

- Brave;
- Curious;
- Social;
- Impulsive.

Uncommon:

- Calm Cinderlyn carefully regulates its heat;
- Disciplined Cinderlyn acts as a precise scout;
- Cautious Cinderlyn hides its tail light.

### Preferred care

- warm protein meals;
- speed or strength training;
- interactive play;
- exploration toys;
- open sleeping spaces near the player terminal.

### Habitat interactions

- chases projected route lines;
- warms cold Habitat objects;
- taps its tail capsule against inactive terminals;
- curls around the player avatar display when bond is high.

### Primary battle roles

- flexible Striker;
- secondary Scout/Disruptor.

### Signature techniques

**Ember Packet**

- accurate light damage;
- applies a small `Warm Signal` buff to the user;
- repeated use can enable heat-tag techniques.

**Relay Pounce**

- priority movement attack;
- gains power against `Exposed` targets;
- visually leaves three pulse afterimages.

### Champion branches

- Rampartusk through discipline and high training;
- Gravemaw through body mass, appetite, and forceful behaviour;
- Veilwing through restraint, bond, and lower physical specialization;
- Kilnkin through intense training combined with excess energy and stress;
- Patchmire through inconsistent care, low development, or destabilization.

# Mirebit

### Stable key

`species.mirebit`

### One-sentence pitch

A low-slung amphibious scavenger with a translucent throat lantern that stores discarded signals and replays them as electric ripples.

### Primary identity

Mirebit is not the “wrong Rookie.” It is the more cautious and adaptive partner identity, suited to players whose early care produced irregular signals or who prefer environmental and control-oriented gameplay.

### Visual language

- compact amphibious body with four short legs;
- wide expressive mouth but no frog imitation;
- two cable whiskers that sense current;
- translucent throat lantern showing captured signal fragments;
- smooth ink-blue skin with mint underside;
- cyan core light and one amber eye marking;
- tail shaped like a flattened conductive paddle.

### Shape language

- low rectangle and rounded wedge;
- broad feet for a stable silhouette;
- long whisker arcs for curiosity;
- throat lantern as the iconic hook.

### Personality tendencies

Common:

- Cautious;
- Curious;
- Independent;
- Resourceful.

Uncommon:

- Loyal Mirebit follows the player silently;
- Mischievous Mirebit replays distorted UI sounds;
- Disciplined Mirebit carefully catalogs every collected signal.

### Preferred care

- moisture-rich food;
- intelligence or endurance training;
- water features;
- scavenging puzzles;
- darker sleeping spaces.

### Habitat interactions

- hides small objects in shallow water;
- samples broken equipment without damaging it;
- projects captured sounds from its throat lantern;
- sits near sick or stressed partners when bond is high.

### Primary battle roles

- Controller;
- secondary Disruptor/Sustainer.

### Signature techniques

**Static Ripple**

- moderate electric damage;
- may reduce Speed;
- stronger when Mirebit has recently gained Energy.

**Mire Cache**

- stores one minor harmful status or debuff;
- later transfers or cleanses it through another technique;
- introduces the player to status manipulation.

### Champion branches

- Veilwing through disciplined training and stable care;
- Kilnkin through stable care and warm-energy development;
- Skyribbon through controlled weight, agility, and wind-region affinity;
- Tidecoil through body mass, aquatic affinity, and endurance;
- Patchmire through inconsistent care, underdevelopment, or unsuitable overtraining.

## 11. Champion stage

# Rampartusk

### Stable key

`species.rampartusk`

### Legacy topology position

Cinderlyn’s disciplined high-training branch.

### One-sentence pitch

A six-legged ceramic-plated guardian whose hollow antenna tusks turn incoming force into warning signals and defensive shockwaves.

### Concept

- primary: protection through visible strength;
- secondary: territorial responsibility;
- transformation cause: high training, low care instability, protective or disciplined personality;
- controlled territory: roads, gates, and settlement approaches.

### Visual language

- low six-legged body combining boar, armored vehicle, and signal tower logic;
- two hollow forward tusks with open ring cross-sections;
- cream ceramic plates over dark flexible data tissue;
- amber body heat beneath plate seams;
- cyan signal lines that light when allies are threatened;
- no dinosaur skull or recognizable Greymon-like anatomy.

### Roles

- Defender;
- secondary Striker.

### Signature technique

**Citadel Charge**

- physical damage;
- applies `Guard` to the lowest-health ally or self;
- additional effect when Rampartusk intercepted damage during the previous turn.

### Natural statuses

- Guard;
- Barrier;
- Taunt;
- Stagger resistance.

### Habitat and world role

Rampartusk commonly guards the outer routes of Nova Nest and Stormwatch. Creature-built settlements use its low-frequency pulse to warn of approaching corruption storms.

### Evolution convergence

Rampartusk reaches Bastiora by mastering interception. Its heavy ground-defense data is rewritten into mobile fortress architecture.

# Gravemaw

### Stable key

`species.gravemaw`

### Legacy topology position

Cinderlyn’s moderate-training, high-overfeeding, higher-care-mistake branch.

### One-sentence pitch

A dense quarry predator that stores excess mass as gravitational momentum and fights by turning short movements into catastrophic impacts.

### Concept

- primary: appetite converted into momentum;
- secondary: impulsive self-assertion;
- transformation cause: increased body mass, moderate training, force-oriented habits, unresolved care calls;
- controlled territory: quarry floors and volcanic plains.

### Visual language

- broad triangular torso with a small head set low between shoulders;
- powerful rear legs and one heavy balancing tail;
- layered stone-rubber hide rather than dinosaur scales;
- circular cavity in the abdomen where compressed mass visibly rotates;
- burnt orange, slate, and cyan;
- blunt jaw plates used as impact surfaces rather than teeth-first aggression.

### Roles

- Striker;
- secondary Bruiser/Disruptor.

### Signature technique

**Mass Driver**

- very high physical damage;
- consumes stored Momentum stacks;
- applies `Slow` to the user if fired without sufficient preparation.

### Natural statuses

- Momentum;
- Stagger;
- Armor Break;
- Self-Slow.

### Habitat and world role

Gravemaw opens collapsed routes in the Ember Badlands and is respected by mining settlements. Well-bonded individuals learn to direct their impacts away from fragile structures.

### Evolution convergence

Gravemaw reaches Kernox by learning that strength is not size but controlled compression and release.

# Veilwing

### Stable key

`species.veilwing`

### Legacy topology position

Shared Champion reachable from both Rookies through stable care with different training profiles.

### One-sentence pitch

A silent crescent glider that folds light and sound into a cloak, intercepting threats before they reach the signal it protects.

### Concept

- primary: protection through concealment;
- secondary: listening before acting;
- transformation cause: good care, restraint, bond, nocturnal activity, or disciplined sensory training;
- controlled territory: ruins, rooftops, and moonlit relay routes.

### Visual language

- manta-like body with two long grasping forelimbs;
- no humanoid demon anatomy;
- dark textile-like wing membrane woven from signal noise;
- one narrow cyan pulse slit across the chest;
- pale ceramic mask without a mouth;
- asymmetric trailing ribbon shaped like the open pulse-ring.

### Roles

- Controller;
- secondary Defender/Disruptor.

### Signature technique

**Quiet Eclipse**

- applies `Accuracy Down` and `Silence` to the target under a clear conditional rule;
- grants a small Barrier to an ally;
- emits no impact sound until the effect resolves.

### Natural statuses

- Veil;
- Silence;
- Accuracy Down;
- Intercept.

### Habitat and world role

Veilwing patrols the Deep Circuit Ruins and guides travelers around unstable data echoes. It is feared by those who mistake silence for hostility, but many city listening towers are maintained by Veilwing colonies.

### Evolution convergence

Veilwing reaches Bastiora by externalizing its protective field. Concealment becomes an entire mobile defensive perimeter.

# Kilnkin

### Stable key

`species.kilnkin`

### Legacy topology position

Shared Champion reached through heat, training intensity, or excess stored energy.

### One-sentence pitch

A long-limbed ceramic furnace creature that vents emotion through rhythmic footwork, turning excess energy into heat, motion, and controlled combustion.

### Concept

- primary: energy seeking useful release;
- secondary: discipline versus burnout;
- transformation cause: high energy intake, sustained training, warm Habitat influence, impulsive personality, or elevated stress;
- controlled territory: foundries, thermal vents, and industrial streets.

### Visual language

- upright but non-human proportions;
- narrow kiln torso with transparent heat chamber;
- long spring-jointed legs and broad heat-dispersal feet;
- two short chimney horns positioned asymmetrically;
- ceramic white, furnace black, orange, and cyan;
- pulse-ring appears as the rotating furnace door.

### Roles

- Striker;
- secondary Disruptor.

### Signature technique

**Furnace Step**

- multi-hit heat technique;
- applies Burn;
- gains Speed for each successful hit;
- excessive use increases Overheat risk.

### Natural statuses

- Burn;
- Overheat;
- Speed Up;
- Energy regeneration.

### Habitat and world role

Kilnkin works alongside creature smiths in Gearford and performs ceremonial heat-dances during city restarts. Stressed individuals can accidentally scorch their own pulse pathways, creating recovery quests.

### Evolution convergence

Kilnkin reaches Kernox by compressing heat and motion into a stable central core rather than continuously venting them.

# Patchmire

### Stable key

`species.patchmire`

### Legacy topology position

Shared unstable Champion reached through low development, inconsistent care, or unsuitable training.

### One-sentence pitch

A soft-bodied recycler made from abandoned patches, broken icons, and discarded interface fragments that survives by repairing everything except itself.

### Design requirement

Patchmire must never be treated as a joke or humiliation branch.

It represents:

- resilience;
- damage accumulation;
- improvisation;
- environmental cleanup;
- the possibility of recovery through relationship and purpose.

### Visual language

- low flowing body that carries visible fragments within it;
- one expressive face formed from mismatched UI glyphs;
- cable tendrils used for sorting debris;
- dark teal recycled data with magenta warning fragments and cyan pulse flashes;
- incomplete ring appears as a rotating set of mismatched pieces;
- silhouette resembles a mobile recycling pool, not excrement or parody slime.

### Roles

- Sustainer;
- secondary Controller/Disruptor.

### Signature technique

**Scrap Bloom**

- absorbs one minor field fragment or removable status;
- restores Health or Energy based on what was absorbed;
- leaves a temporary `Reclaimed Patch` buff;
- against enemies, may apply `Corrosion` rather than crude filth damage.

### Natural statuses

- Corrosion;
- Regeneration;
- Status absorption;
- Unstable Patch.

### Habitat and world role

Patchmire colonies clean broken infrastructure beneath Nova Nest, Gearford, and the Deep Circuit Ruins. They build surprisingly beautiful mosaics from unusable interface fragments.

### Evolution convergence

Patchmire reaches Hearthloom when repeated care and bond teach it to apply its repair instinct inward and then outward to others.

# Skyribbon

### Stable key

`species.skyribbon`

### Legacy topology position

Mirebit’s moderate-training, controlled-weight aerial branch.

### One-sentence pitch

A long kite-like current reader whose transparent body writes weather maps across the sky as it rides pressure differences between floating islands.

### Concept

- primary: adaptation through environmental reading;
- secondary: freedom without losing connection;
- transformation cause: agility training, controlled feeding, wind exposure, exploration, and curious personality;
- controlled territory: highland passes and aerial routes.

### Visual language

- long ribbon body supported by four wide membrane fins;
- head is a simple wedge with cable whiskers inherited from Mirebit;
- transparent sections show moving weather symbols;
- pearl, sky cyan, charcoal, and one amber navigation light;
- open ring motif appears in its looping flight path.

### Roles

- Controller;
- secondary Scout/Support.

### Signature technique

**Crosswind Spiral**

- wind damage;
- reduces target Speed;
- increases user Evasion or initiative;
- changes direction based on current field effect.

### Natural statuses

- Tailwind;
- Slow;
- Evasion Up;
- Mark.

### Habitat and world role

Skyribbon maps routes between Cloudveil Isles and Thunderpeak Highlands. Creature-built settlements use its shed weather glyphs to plan expeditions.

### Evolution convergence

Skyribbon reaches Bastiora by converting passive current reading into active protection of entire routes and settlements.

# Tidecoil

### Stable key

`species.tidecoil`

### Legacy topology position

Mirebit’s moderate-training, high-body-mass aquatic branch.

### One-sentence pitch

A heavy ribbon eel encased in flexible pressure rings that stores deep-water force and releases it as locking currents.

### Concept

- primary: pressure and endurance;
- secondary: patience beneath apparent heaviness;
- transformation cause: aquatic exposure, endurance training, higher weight, ample feeding, and patient personality;
- controlled territory: deep trenches, harbor foundations, and submerged archives.

### Visual language

- serpentine aquatic body with no dragon imitation;
- segmented floating pressure rings around the torso;
- broad paddle head with two luminous cable whiskers;
- dark navy, sea glass, copper, and cyan;
- throat lantern inherited from Mirebit becomes a pressure gauge.

### Roles

- Controller;
- secondary Defender/Disruptor.

### Signature technique

**Pressure Lock**

- water/force damage;
- applies Root or increased Energy cost;
- gains power when the target has already acted repeatedly.

### Natural statuses

- Root;
- Energy Tax;
- Soaked;
- Pressure Guard.

### Habitat and world role

Tidecoil reinforces Coral Port foundations and guards the routes into the Deep Ocean Data Trench. Some individuals serve as living locks for submerged creature archives.

### Evolution convergence

Tidecoil reaches Kernox by condensing environmental pressure into a portable, deliberate combat core.

## 12. Ultimate stage

# Bastiora

### Stable key

`species.bastiora`

### Previous forms

- Rampartusk;
- Veilwing;
- Skyribbon.

### One-sentence pitch

A mobile interception citadel whose shield-wings, listening spires, and route-control field protect entire settlements rather than a single body.

### Ultimate doctrine

**Protection through control of space.**

The three Champion routes arrive at the same doctrine differently:

- Rampartusk contributes physical interception and territorial duty;
- Veilwing contributes concealment, listening, and threat prediction;
- Skyribbon contributes mobility, weather reading, and route awareness.

### Visual language

- broad flying body combining manta, fortress, and relay station logic;
- two massive shield-wings with hollow centers;
- multiple short listening spires rather than horns;
- central pulse chamber suspended below the body;
- ceramic armor, shadow textile, and translucent signal glass;
- dark steel, pale ceramic, cyan, and inherited branch accents;
- silhouette must read as a creature carrying architecture, not a conventional aircraft.

### Roles

- Defender;
- secondary Controller.

### Signature technique

**Interception Lattice**

- creates a team Barrier;
- marks attackers who strike protected allies;
- triggers a counter pulse against the first marked attacker;
- in one-versus-one combat, converts part of prevented damage into Energy.

### Additional technique identity

- route inherited Rampartusk version emphasizes Guard;
- route inherited Veilwing version emphasizes Veil or Silence resistance;
- route inherited Skyribbon version emphasizes initiative and field control.

The species is shared, but individual route history remains mechanically and visually meaningful through one inherited trait or technique mutation.

### World role

Bastiora individuals become mobile civil-defense networks. Stormwatch Fortress was built around a dormant Bastiora shell, and active individuals guide evacuation routes during corruption fronts.

### Mega thesis

Bastiora asks whether protection can expand beyond one territory without becoming control over everyone it protects.

# Kernox

### Stable key

`species.kernox`

### Previous forms

- Gravemaw;
- Kilnkin;
- Tidecoil.

### One-sentence pitch

A compact pressure-forged battle artisan that stores mass, heat, and depth inside three orbiting cores, releasing them with exact martial timing.

### Ultimate doctrine

**Power is compression plus judgment.**

The three Champion routes contribute:

- Gravemaw: mass and momentum;
- Kilnkin: heat and rhythmic movement;
- Tidecoil: pressure and endurance.

### Visual language

- medium-height tripod or digitigrade body rather than a small ball creature;
- central dark torso with three visible orbiting cores;
- floating forearm tools connected by pulse lines;
- face represented by a narrow expressive visor;
- polished stone, furnace ceramic, pressure glass, and copper;
- branch history changes which of the three cores glows most strongly;
- controlled compact silhouette communicating density without resembling Mamemon.

### Roles

- Striker;
- secondary Disruptor.

### Signature technique

**Core Compression**

- spends a turn or resource to store Pressure;
- next damaging technique consumes Pressure for amplified effect;
- may convert Burn, Momentum, Soaked, or Energy into different bonus effects;
- rewards deliberate sequencing rather than automatic burst.

### Additional technique identity

- Gravemaw route favors physical impact and Armor Break;
- Kilnkin route favors Burn and initiative;
- Tidecoil route favors Energy Tax and control.

### World role

Kernox are precision builders and duel adjudicators in Gearford. Their ability to measure force makes them valuable in construction, competition, and disaster stabilization.

### Mega thesis

Kernox asks whether absolute mastery of force should be used to dominate, compete, create, or protect.

# Hearthloom

### Stable key

`species.hearthloom`

### Previous form

- Patchmire.

### One-sentence pitch

A towering soft-bodied sanctuary that weaves discarded data into warm rooms, protective cloth, and restorative memories for injured creatures.

### Ultimate doctrine

**Nothing damaged is automatically worthless.**

Hearthloom is the recovery destination of the first tree. It proves that an unstable Champion can become one of the most socially valuable creatures in the roster.

### Visual language

- tall mobile shelter with four soft supporting limbs;
- layered cloth, cable, glass, and repaired interface panels;
- face appears in a hanging lantern beneath a hood-like canopy;
- interior cavity visibly contains small safe alcoves;
- mismatched Patchmire fragments become deliberate mosaic patterns;
- warm cream, teal, muted magenta, cyan, and amber;
- open pulse-ring becomes a doorway symbol.

### Roles

- Support;
- secondary Sustainer/Defender.

### Signature technique

**Sanctuary Weave**

- heals an ally or self;
- removes one eligible harmful status;
- converts the removed status into a temporary protective patch;
- gains a stronger effect when bond or recovery memories are high.

### Natural statuses

- Regeneration;
- Cleanse;
- Patch Barrier;
- Comfort.

### Habitat and world role

Hearthloom can temporarily serve as a field clinic, expedition shelter, or community nursery. Bloomhollow maintains a public memory garden inside an ancient Hearthloom that chose to become part of the village.

### Launch endpoint policy

The legacy Monzaemon route has no Mega. The launch roster should preserve Hearthloom as the terminal known form, but it must not be a canonical dead end.

Recommended presentation:

- Hearthloom is fully viable in Ultimate-restricted and normalized content;
- its journal shows one heavily obscured outgoing route after sufficient research;
- the future Mega is not required for launch balance;
- the later route should involve community protection, memorial data, and Habitat legacy rather than ordinary battle wins;
- no player should feel punished for reaching Hearthloom.

## 13. Mega stage

# Auralith Sovereign

### Stable key

`species.auralith_sovereign`

### Previous form

- Bastiora.

### One-sentence pitch

A world-scale guardian intelligence embodied as an orbiting ring-citadel that preserves communication between isolated regions without ruling the voices it connects.

### Final thesis

**Connection protected without ownership.**

Auralith Sovereign concludes the protection line by evolving from a mobile fortress into a distributed guardian. Its “body” consists of several orbiting structures linked by visible pulse pathways around a small central identity core.

### Visual language

- compact central creature-core surrounded by three large orbital ring segments;
- ring segments resemble a city, shield, and antenna network simultaneously;
- no conventional giant armored dragon body;
- controlled asymmetry: one ring is incomplete, preserving the family motif;
- materials combine storm glass, white ceramic, dark metal, and cyan lightning;
- inherited route accent appears in one orbital structure;
- silhouette communicates authority through spatial composition rather than detail overload.

### Roles

- Defender;
- secondary Controller/Support.

### Signature technique

**Worldline Aegis**

- establishes a large field effect protecting allies or key objectives;
- redirects a portion of damage through orbital segments;
- marks hostile actions and answers with precise lightning pulses;
- in PvE, can protect structures or expedition objectives;
- in PvP, uses normalized values and strict counterplay windows.

### Counterplay

- field removal;
- Energy denial;
- repeated low-damage attacks that exhaust segments;
- techniques that punish Barrier dependence;
- disruption during lattice reconfiguration.

### World role

Very few Auralith Sovereigns exist. They maintain long-distance routes between Cloudveil Isles, Nova Nest, Stormwatch, and remote signal colonies. Their lore must emphasize consent and decentralization so the form does not become a benevolent surveillance god by default.

### Mega requirements

The legacy conditions were maturity, battle-performance chance, and fewer than two care mistakes during the final stage.

The new route should require:

- Bastiora maturity;
- high Interception or Protection mastery;
- strong bond;
- sustained low severe-care-instability during the Bastiora stage;
- successful completion of a settlement-protection challenge;
- sufficient route research;
- a full, deterministic evolution resonance meter.

# Kinetarch

### Stable key

`species.kinetarch`

### Previous form

- Kernox.

### One-sentence pitch

A lean sovereign of motion that can stop, store, redirect, and release force through floating judgment rings, winning through perfect timing rather than size.

### Final thesis

**Power becomes meaningful only when its release is chosen.**

Kinetarch concludes the compression line by abandoning unnecessary mass. It becomes smaller and more elegant than many Ultimates, demonstrating that Mega does not mean larger.

### Visual language

- tall, narrow, non-human body with three floating kinetic rings;
- no gang uniform, cape imitation, or humanoid martial-artist costume;
- limbs taper into geometric force conductors rather than hands and feet;
- central chest contains a silent black pressure point surrounded by cyan light;
- polished dark stone, copper, glass, and branch-specific core color;
- pose emphasizes stillness before explosive movement;
- ring positions visibly communicate current stored force.

### Roles

- Striker;
- secondary Disruptor/Controller.

### Signature technique

**Zero-Momentum Verdict**

- records force spent by both combatants over several actions;
- cancels or reduces one incoming momentum-based action;
- releases stored value as one precise strike;
- cannot be looped without rebuilding the meter;
- clear UI and battle-log presentation are mandatory.

### Counterplay

- status damage that does not feed its preferred meter;
- Energy disruption;
- baiting the defensive release;
- barriers and delayed effects;
- forcing inefficient targets.

### World role

Kinetarch individuals serve as neutral arbiters during high-risk construction, duels, and reactor restarts. Their authority comes from precision and reputation, not a mandatory social hierarchy.

### Mega requirements

The new route should require:

- Kernox maturity;
- high Energy-efficiency or Pressure mastery;
- strong battle performance across varied opponents;
- low severe-care-instability during the Kernox stage;
- completion of a precision trial rather than only raw victories;
- sufficient route research;
- deterministic full evolution resonance.

## 14. Future sanctuary Mega direction

The future Mega after Hearthloom is deliberately not part of the translated launch roster.

Working codename: **Havenwake**.

It should not simply be a larger Hearthloom.

Possible final thesis:

> A creature once made from discarded fragments becomes a moving refuge that reconnects abandoned settlements and carries their memories without erasing their differences.

Potential form directions:

- distributed convoy-creature rather than one body;
- walking garden-city;
- constellation of small shelters linked by one identity;
- mobile archive that can temporarily manifest safe spaces.

Potential requirements:

- Hearthloom maturity;
- high bond;
- several memorial or recovery memories;
- completion of Habitat restoration projects;
- successful rescue expeditions;
- support-role mastery;
- community research threshold.

This route should be developed only after Habitat, expeditions, memorials, and community systems exist.

## 15. Modernized evolution rule model

## 15.1 Why the legacy random check should be replaced

The legacy Champion-to-Ultimate and Ultimate-to-Mega transitions use battle count, age, a win-rate-derived percentage, and a random roll.

That captures useful intent but creates poor UX:

- a qualified partner may fail without understandable cause;
- the player cannot plan reliably;
- repeated checks can feel arbitrary;
- low battle counts can create invalid calculations;
- the system does not use newer relationship and role systems.

The new system should use deterministic **evolution resonance**.

## 15.2 Evolution resonance

A route accumulates resonance from relevant actions.

Examples:

- qualifying battle completed;
- role-specific action performed;
- care objective maintained;
- personality expression reinforced;
- expedition or Habitat objective completed;
- route clue researched;
- bond milestone reached.

Win rate affects how quickly combat resonance grows, but never creates a one-time random failure.

Conceptual formula:

```text
route resonance
= maturity contribution
+ care contribution
+ role mastery contribution
+ battle contribution
+ bond contribution
+ environment contribution
+ special objective contribution
```

When all hard gates pass and resonance reaches the threshold, evolution is guaranteed.

## 15.3 Hard gates and weighted preferences

Each route may contain:

- hard requirements that must be met;
- weighted preferences that increase route score;
- disqualifiers for mutually exclusive states;
- fallback routes;
- tie-breaking rules;
- player choice when multiple researched routes qualify.

Example:

```ts
type EvolutionRouteDefinition = {
  fromSpeciesId: string;
  toSpeciesId: string;
  minimumMaturity: number;
  hardRequirements: Requirement[];
  weightedSignals: WeightedSignal[];
  disqualifiers: Requirement[];
  resonanceThreshold: number;
  hintSetId: string;
  rulesetVersion: string;
};
```

## 16. Route requirements and discovery hints

Exact values below are starting design targets, not final balance.

### Pollen → Cinderlyn

- thematic hint: “It opens its signal when the world answers consistently.”
- category hint: response quality, bond, balanced care;
- approximate hint: few unresolved calls and stable mood;
- mastered text: maintain high care stability during In-Training and reach the required bond emergence score.

### Pollen → Mirebit

- thematic hint: “It learns to carry its own signal when replies arrive irregularly.”
- category hint: resilience, unresolved calls, environment;
- approximate hint: several missed calls or strong water/scavenging affinity;
- mastered text: reach the required resilience score through irregular care or environmental adaptation.

### Cinderlyn → Rampartusk

- thematic hint: “Its warmth becomes a wall when discipline gives it purpose.”
- category hint: training volume, care quality, protective behaviour;
- approximate hint: high Strength or Endurance training with few severe mistakes;
- mastered text: satisfy the configured training threshold, low-instability gate, and Defender-expression score.

### Cinderlyn → Gravemaw

- thematic hint: “Stored abundance becomes momentum when patience gives way to impact.”
- category hint: body mass, feeding pattern, moderate training;
- approximate hint: repeated excess feeding, increased weight, and force-oriented activity;
- mastered text: meet the configured weight/overfeed band, moderate training range, and Impulsive or power-expression score.

### Cinderlyn or Mirebit → Veilwing

- thematic hint: “A protected signal need not always announce itself.”
- category hint: care stability, sensory behaviour, restraint;
- approximate hint: stable care with lower physical specialization or disciplined sensory training;
- mastered text: meet route-specific care and training conditions plus the required Calm, Cautious, or protective-expression score.

### Cinderlyn or Mirebit → Kilnkin

- thematic hint: “Energy without an outlet learns to dance or burn.”
- category hint: heat, energy intake, training intensity, stress;
- approximate hint: high stored energy or warm development combined with sustained activity;
- mastered text: meet the route’s heat/energy threshold and either high training or stable warm-affinity conditions.

### Cinderlyn or Mirebit → Patchmire

- thematic hint: “When its pattern cannot stabilize, it survives by rebuilding from what others discard.”
- category hint: instability, low development, unsuitable care/training balance;
- approximate hint: low effective training, repeated unresolved needs, or overtraining under unstable care;
- mastered text: meet the fallback instability conditions after no higher-priority branch qualifies.

The journal must frame Patchmire as adaptive survival, not player shame.

### Mirebit → Skyribbon

- thematic hint: “A light body and a curious signal learn to read the open current.”
- category hint: agility, controlled weight, wind exposure;
- approximate hint: moderate training, limited overfeeding, aerial expeditions;
- mastered text: meet Agility training, weight band, care-instability band, and wind-affinity requirements.

### Mirebit → Tidecoil

- thematic hint: “What grows heavy at the surface learns patience in the deep.”
- category hint: body mass, endurance, aquatic environment;
- approximate hint: moderate training, increased weight, and repeated aquatic exposure;
- mastered text: meet the configured endurance, weight/overfeed, and aquatic-affinity thresholds.

### Rampartusk, Veilwing, or Skyribbon → Bastiora

- thematic hint: “Three paths discover that protection means controlling where danger can travel.”
- category hint: maturity, battles, Defender/Controller role mastery;
- approximate hint: sufficient qualifying battles and repeated interception, concealment, or field-control actions;
- mastered text: meet maturity, battle participation, route-specific role mastery, and full resonance requirements.

### Gravemaw, Kilnkin, or Tidecoil → Kernox

- thematic hint: “Mass, heat, and depth become the same thing when pressure is understood.”
- category hint: maturity, battles, resource sequencing, pressure mastery;
- approximate hint: sufficient qualifying battles and repeated Momentum, Burn, or Energy-control interactions;
- mastered text: meet maturity, battle participation, route-specific pressure mastery, and full resonance requirements.

### Patchmire → Hearthloom

- thematic hint: “It becomes whole when repair is finally turned inward—and then shared.”
- category hint: recovery, bond, support actions, stable care;
- approximate hint: restore care stability, build bond, and perform recovery or support objectives;
- mastered text: meet maturity, recovery-memory, bond, support-mastery, and full resonance requirements.

### Bastiora → Auralith Sovereign

- thematic hint: “The final shield protects every voice without deciding what it may say.”
- category hint: exceptional protection mastery, care stability, bond, settlement challenge;
- approximate hint: sustain excellent care as Bastiora and complete a major protection objective;
- mastered text: meet maturity, low-instability gate, bond, Interception mastery, route research, and settlement-protection objective.

### Kernox → Kinetarch

- thematic hint: “The final strike begins with knowing when not to move.”
- category hint: precision, efficiency, varied battle success, care stability;
- approximate hint: master pressure sequencing and complete a precision trial;
- mastered text: meet maturity, low-instability gate, Energy-efficiency mastery, varied-opponent performance, route research, and precision-trial objective.

## 17. Battle-role coverage

The first roster should intentionally teach the complete combat vocabulary.

| Creature | Primary role | Secondary role | Key lesson |
|---|---|---|---|
| Cinderlyn | Striker | Disruptor | priority and setup |
| Mirebit | Controller | Sustainer | status storage and transfer |
| Rampartusk | Defender | Striker | guard and interception |
| Gravemaw | Striker | Disruptor | momentum and risk |
| Veilwing | Controller | Defender | concealment and accuracy control |
| Kilnkin | Striker | Disruptor | burn, speed, and overheat |
| Patchmire | Sustainer | Controller | recycling statuses |
| Skyribbon | Controller | Support | initiative and field adaptation |
| Tidecoil | Controller | Defender | energy taxation and locking |
| Bastiora | Defender | Controller | team protection and counterplay |
| Kernox | Striker | Disruptor | delayed burst and resource sequencing |
| Hearthloom | Support | Sustainer | cleanse and restorative conversion |
| Auralith Sovereign | Defender | Controller | field-scale protection |
| Kinetarch | Striker | Controller | force recording and precise release |

Species roles are defaults, not hard classes. Technique loadouts and inherited route traits should support alternate builds.

## 18. Status-effect coverage

The roster should launch with enough statuses to validate the richer combat engine:

- `Guard`;
- `Barrier`;
- `Taunt`;
- `Exposed`;
- `Burn`;
- `Overheat`;
- `Corrosion`;
- `Regeneration`;
- `Silence`;
- `Accuracy Down`;
- `Veil`;
- `Slow`;
- `Tailwind`;
- `Root`;
- `Energy Tax`;
- `Soaked`;
- `Momentum`;
- `Pressure`;
- `Patch Barrier`;
- `Comfort`.

Not all statuses need to be available in the first vertical slice. Their definitions should nevertheless be planned before finalizing technique animation and battle UI.

## 19. Region and settlement integration

| Creature | Primary regions | Settlement or ecological relationship |
|---|---|---|
| Pulseglass Egg | Nova Nest | distributed by the Signal Nursery |
| Blinkseed | Nova Nest | newborn nursery life |
| Pollen | Nova Nest | maps Habitat signals |
| Cinderlyn | Verdant Bloomwilds, Nova Nest | scouts paths and warms small devices |
| Mirebit | Moonroot Marsh, Coral Byte Coast | scavenges damaged data and samples water networks |
| Rampartusk | Thunderpeak Highlands, Nova Nest | guards roads and gates |
| Gravemaw | Ember Badlands | quarry clearing and controlled demolition |
| Veilwing | Deep Circuit Ruins, Moonroot Marsh | silent route patrol and listening towers |
| Kilnkin | Gearford, Ember Badlands | foundry work and heat ceremonies |
| Patchmire | Deep Circuit Ruins, Gearford | infrastructure recycling and mosaic construction |
| Skyribbon | Cloudveil Isles, Thunderpeak Highlands | weather mapping and aerial navigation |
| Tidecoil | Coral Byte Coast, deep trench routes | harbor reinforcement and archive guarding |
| Bastiora | Stormwatch, regional routes | mobile civil defense |
| Kernox | Gearford | precision construction and duel arbitration |
| Hearthloom | Bloomhollow, Nova Nest | clinic, nursery, and expedition shelter |
| Auralith Sovereign | Cloudveil routes, world relay layer | long-distance communication protection |
| Kinetarch | Gearford, competitive circuits | high-risk force control and neutral adjudication |

## 20. Habitat interaction matrix

Every first-roster creature needs at least three memorable Habitat behaviours.

| Creature | Idle behaviour | Bond behaviour | Stress behaviour |
|---|---|---|---|
| Blinkseed | follows reflections | synchronizes pulse | dims and hides in shell fragment |
| Pollen | imitates device sounds | rests on terminal | antenna ears fold inward |
| Cinderlyn | chases route projections | curls around avatar display | overheats tail capsule |
| Mirebit | caches small objects | replays familiar voice patterns | hides in water and goes silent |
| Rampartusk | patrols doorways | stands between player and alerts | repeatedly checks exits |
| Gravemaw | pushes heavy décor | carefully carries player trophies | stomps and creates harmless tremors |
| Veilwing | hangs beneath high structures | forms a quiet canopy | erases its visible outline |
| Kilnkin | performs rhythmic steps | warms selected resting space | vents sparks and paces |
| Patchmire | sorts discarded fragments | builds a mosaic of shared memories | loses shape and scatters icons |
| Skyribbon | circles ceiling currents | draws symbols above the partner bed | becomes tangled in its own wake |
| Tidecoil | rests around water features | creates a calm current | tightens pressure rings |
| Bastiora | projects safe-route lines | lowers a shield-wing as shelter | overextends warning fields |
| Kernox | aligns objects precisely | demonstrates controlled light patterns | cores orbit too quickly |
| Hearthloom | repairs décor | opens a warm interior alcove | closes all curtains and isolates |
| Auralith Sovereign | appears as a remote orbital projection | dedicates one relay light to the player | disconnects outer segments temporarily |
| Kinetarch | remains perfectly still | mirrors player-selected rhythm | rings lock in rigid positions |

## 21. Personality and bond integration

The same species must support individual differences.

Examples:

- Brave Mirebit aggressively transfers stored debuffs instead of holding them;
- Calm Cinderlyn becomes a precise ranged scout rather than a reckless striker;
- Loyal Veilwing prioritizes ally interception;
- Curious Rampartusk uses sensory tusks for exploration;
- Disciplined Kilnkin manages Overheat more efficiently;
- Mischievous Patchmire rearranges UI decorations but gains creative recycling events;
- Protective Kernox converts Pressure into barriers rather than pure damage;
- Aggressive Hearthloom becomes a battlefield triage fortress rather than a passive healer.

Bond should affect:

- animation;
- optional technique mutations;
- evolution route score where thematically justified;
- memory events;
- Habitat interaction;
- expedition outcomes;
- revival and recovery stories.

Bond must not become a universal raw-stat multiplier.

## 22. Collection-journal structure

Each roster entry should unlock in stages.

### Seen

- silhouette;
- stage;
- broad alignment;
- encountered region.

### Observed

- basic visual entry;
- common role;
- one observed technique;
- one behaviour note.

### Researched

- more techniques;
- common statuses;
- habitat relationship;
- qualitative evolution hints.

### Raised

- complete personality tendencies;
- care preferences;
- individual partner archive;
- route-specific observations.

### Mastered

- exact known evolution requirements;
- alternate route information;
- inherited technique options;
- detailed lore;
- mastery cosmetic or title.

The journal must show the route taken by each individual partner, including convergent routes into Bastiora or Kernox.

## 23. First-player experience

The first family should introduce systems in this order:

1. Receive Pulseglass Egg in the Nova Nest Signal Nursery.
2. Learn Habitat navigation through Egg responses.
3. Hatch Blinkseed and perform one low-stakes care interaction.
4. Observe Blinkseed become Pollen.
5. Learn food, rest, and play while Pollen records care patterns.
6. Reach Cinderlyn or Mirebit without labeling either result as failure.
7. Unlock training categories and personality feedback.
8. Encounter one unfamiliar Champion in PvE and gather research.
9. See multiple Champion silhouettes in the evolution journal.
10. Reach a Champion through understandable behaviour.
11. Learn role mastery and technique loadouts.
12. Accumulate deterministic evolution resonance through PvE, expeditions, and care.
13. Reach an Ultimate and save the partner to the limited library.
14. Begin a new Pulseglass generation or continue toward Mega.

## 24. Content and production requirements

## 24.1 Illustration requirements

Each species requires:

- primary full-body key art;
- neutral journal portrait;
- happy portrait;
- worried or stressed portrait;
- battle portrait;
- silhouette asset;
- Habitat scale reference;
- front, side, and back design sheet for 3D or animation production;
- material callouts;
- pulse-motif callout;
- route-inheritance variant callouts for convergent Ultimates.

## 24.2 Animation requirements

At minimum:

- idle;
- locomotion;
- happy interaction;
- stressed interaction;
- sleep;
- eating;
- training response;
- signature technique;
- hit reaction;
- defeat;
- evolution transition pose.

Rookies require additional emotional animation because they are the primary partner identities.

## 24.3 Audio requirements

All family members reinterpret the three-note First Pulse.

Examples:

- Blinkseed: soft digital plinks;
- Pollen: toy-like antenna chirps;
- Cinderlyn: warm percussive spark;
- Mirebit: wet electric resonance;
- Rampartusk: ceramic bass horn;
- Veilwing: nearly inaudible filtered chime;
- Kilnkin: furnace rhythm;
- Patchmire: layered recovered UI sounds;
- Skyribbon: wind whistle;
- Tidecoil: deep sonar pulse;
- Bastiora: city-warning chord;
- Kernox: compressed metallic knock;
- Hearthloom: soft fabric-and-bell harmony;
- Auralith Sovereign: multi-location relay chorus;
- Kinetarch: silence followed by one exact impact tone.

## 24.4 Complexity budget

- Fresh and In-Training must remain extremely inexpensive to animate;
- Rookies need expressive faces and flexible Habitat interaction;
- Champions may add one major mechanical or material system each;
- Ultimates may contain multiple moving parts but need clear dominant masses;
- Megas may use complex VFX and orbiting components, but must remain readable at battle-card scale;
- route inheritance variants should reuse rigging and materials rather than require separate species models.

## 25. Data-authoring outline

Suggested content files:

```text
content/
  eggs/
    pulseglass-first-signal.json
  species/
    blinkseed.json
    pollen.json
    cinderlyn.json
    mirebit.json
    rampartusk.json
    gravemaw.json
    veilwing.json
    kilnkin.json
    patchmire.json
    skyribbon.json
    tidecoil.json
    bastiora.json
    kernox.json
    hearthloom.json
    auralith-sovereign.json
    kinetarch.json
  evolution-routes/
    first-signal-routes.json
  techniques/
    first-signal-techniques.json
  statuses/
    first-signal-statuses.json
  research-hints/
    first-signal-hints.json
```

Each route must include:

- stable source and destination IDs;
- maturity gate;
- hard requirements;
- weighted signals;
- fallback priority;
- resonance threshold;
- research hint levels;
- version;
- migration notes from legacy conditions.

## 26. Legacy migration notes

This roster is a conceptual translation, not a direct data migration.

If existing test accounts or legacy records are migrated, use a one-time mapping:

| Legacy species | New working species |
|---|---|
| Botamon | Blinkseed |
| Koromon | Pollen |
| Agumon | Cinderlyn |
| Betamon | Mirebit |
| Greymon | Rampartusk |
| Tyranomon | Gravemaw |
| Devimon | Veilwing |
| Meramon | Kilnkin |
| Numemon | Patchmire |
| Airdramon | Skyribbon |
| Seadramon | Tidecoil |
| Metal Greymon | Bastiora |
| Mamemon | Kernox |
| Monzaemon | Hearthloom |
| Blitz Greymon | Auralith Sovereign |
| Bancho Mamemon | Kinetarch |

Migration must preserve:

- individual identity;
- nickname;
- age and lifecycle history where meaningful;
- battle record;
- care summary;
- bond approximation if derivable;
- collection unlocks;
- technique unlock conversion;
- revival state;
- memorial history.

Legacy signature techniques should not retain protected names. They should map to original techniques or become historical migration records.

## 27. Originality review risks

Before visual production, specifically review:

- Cinderlyn must not read as Agumon, Guilmon, or a generic fire mascot;
- Mirebit must not read as Betamon or a standard electric frog;
- Rampartusk must avoid dinosaur-skull and Greymon helmet language;
- Veilwing must avoid humanoid demon anatomy, leather clothing, or Devimon silhouette;
- Kilnkin must avoid a human body made only of fire;
- Patchmire must avoid Numemon’s joke and waste imagery;
- Skyribbon and Tidecoil must avoid dragon-serpent heads and classic Airdramon/Seadramon silhouettes;
- Bastiora must not become MetalGreymon with different armor;
- Kernox must not become a ball with gloves or a Bancho-style character;
- Hearthloom must not become a teddy-bear mascot;
- Auralith Sovereign must not become a red mechanical dragon;
- Kinetarch must not depend on school-gang, martial-uniform, or humanoid-anime shorthand.

Each form should be reviewed as a complete impression, not only as a checklist of changed details.

## 28. Validation checklist for the first roster

The first roster is ready for concept-art production only when:

- the complete tree can be understood without Digimon references;
- every transition has a documented data-change cause;
- every major route preserves at least two continuity anchors;
- Cinderlyn and Mirebit are both emotionally appealing Rookie identities;
- all seven Champions have distinct silhouettes and roles;
- convergence into Bastiora and Kernox feels conceptually earned;
- Patchmire and Hearthloom form a dignified recovery story;
- both Megas conclude a philosophy rather than merely adding armor;
- evolution hints exist at all research levels;
- route requirements can be represented by the planned data DSL;
- the roster covers core combat roles and status interactions;
- every creature has meaningful Habitat and regional behaviour;
- each species remains recognizable at mobile portrait size;
- the asset complexity is feasible for the first production milestone;
- originality review passes.

## 29. Recommended implementation order

### Step 1 — Mechanical skeleton

Implement stable species IDs and the full route graph using placeholder assets.

### Step 2 — First-session forms

Produce Pulseglass Egg, Blinkseed, Pollen, Cinderlyn, and Mirebit first.

These forms validate:

- onboarding;
- elapsed-time care;
- personality and bond;
- Rookie route selection;
- Habitat emotional readability.

### Step 3 — Champion breadth

Implement Patchmire, Rampartusk, Veilwing, Kilnkin, Gravemaw, Skyribbon, and Tidecoil.

Patchmire should be produced early because it validates the fallback and recovery philosophy.

### Step 4 — Combat doctrines

Implement Bastiora, Kernox, and Hearthloom alongside role mastery, status effects, and deterministic evolution resonance.

### Step 5 — Mega conclusions

Implement Auralith Sovereign and Kinetarch only after Ultimate combat identity and route inheritance are working.

### Step 6 — Research and content polish

Complete exact hints, journal lore, expedition encounters, settlement relationships, animation variants, and audio motifs.

## 30. Definition of success

This translation succeeds when:

- the legacy tree’s branching and convergence remain mechanically recognizable to the developers;
- players cannot identify the roster as renamed Digimon;
- the Pulseglass family feels like a coherent original mythology;
- surprising transformations remain understandable through care and experience;
- both Rookies can become beloved first partners;
- every branch has strategic and narrative value;
- players learn the game’s major systems through one family;
- the family can support repeated generations without feeling identical;
- future Eggs can use completely different concepts without changing the evolution engine;
- the first roster establishes a distinctive Digital Realms visual and emotional identity.
