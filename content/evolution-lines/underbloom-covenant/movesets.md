# Underbloom Covenant — Combat Roster and Launch Movesets

## Status and authority

- Design status: review.
- Covered forms: all 26 battle-ready Rookie, Champion, Ultimate, and Mega species.
- Equipped loadout size: four techniques.
- Default composition: one species-signature technique plus three compatible shared techniques.
- Shared-technique statistics and effects remain authoritative in
  [`shared-foundation-1.json`](../../techniques/shared-foundation-1.json).
- Species anatomy, affinities, combat mass, behavior profile, and the full compatible shared pool are
  machine-checked in
  [`underbloom-capabilities-1.json`](../../techniques/underbloom-capabilities-1.json).
- Creature records remain authoritative for signature identity, anatomy, ecology, and visual
  execution. The numbers below are implemented as the first Underbloom deterministic balance-lab
  target, not as an activated production combat ruleset.

This document does not make Underbloom Covenant a selectable starter or activate its signature
techniques in production combat. The repository now contains typed team-effect definitions,
Underbloom statuses and fields, spatial assignments, per-species combat profiles, role-aware AI
preferences, route-inheritance modifiers, and deterministic Pulseglass comparison tests in
`tools/combat-balance/underbloom-runtime.ts` and `tools/combat-balance/cross-egg-balance.ts`.

## Combat rules for the family

1. Underbloom wins through terrain, circulation, positioning, delayed value, cleansing, and bounded
   resource exchange rather than raw burst damage.
2. Spores are ordinary biological particles used for concealment, signaling, dispersal, and terrain
   control. They are not automatic disease or infection effects.
3. Venom-school access is limited to forms with explicit chemical anatomy. It represents selective
   scent, acids, deterrents, antidotes, and controlled decomposition rather than moral corruption.
4. Large-scale support never creates unlimited resources. It redistributes, preserves, converts, or
   spends a visible reserve.
5. Convergent forms keep one stable species moveset. Their predecessor changes a bounded inherited
   modifier instead of creating a duplicate species or an entirely separate technique catalog.
6. A default loadout is an onboarding recommendation, not a permanent restriction. Any shared
   technique in the species capability profile may replace one of the three shared slots.

## Early-stage actions

Egg, Fresh, and In-Training forms do not receive full four-slot combat loadouts.

| Form | Action | Purpose |
|---|---|---|
| Underbloom Egg | **Closed Earthstar** | Anchors the six lobes and reduces environmental disturbance; survival reflex only. |
| Sporeling | **Dust Sneeze** | Harmless short cloud that lowers nearby accuracy and rolls Sporeling away from danger. |
| Hyphlet | **Thread Taste** | Reveals nearby hazards, food, moisture, and changed terrain without producing a digital map. |

## Signature-technique balance targets

Notation: `PWR / ACC / EN / CD`. Power is `0` for techniques whose value comes from healing,
barriers, movement, cleansing, or battlefield effects.

### Rookie

| Species | Stable technique key | Category / target | Baseline | Mechanical identity |
|---|---|---|---|---|
| Mosscap | `technique.mosscap.dew_mantle` | support / party | `0 / 100% / 260 / 2` | Spends stored dew to heal over time and reduce Heat or Burn buildup. |
| Rootkin | `technique.rootkin.mutual_draw` | support / one ally | `0 / 100% / 220 / 1` | Creates a consensual short link that redistributes bounded healing, Energy, or harmful buildup. |
| Puffskip | `technique.puffskip.burstbound` | support / battlefield | `0 / 100% / 240 / 2` | Relocates and leaves one narrow spore wake that accelerates allies following the same route. |
| Plasmire | `technique.plasmire.unwalked_way` | control / battlefield | `0 / 100% / 240 / 1` | Rewards a route not used recently with movement and stronger control while old trails lose value. |

### Champion

| Species | Stable technique key | Category / target | Baseline | Mechanical identity |
|---|---|---|---|---|
| Bracketusk | `technique.bracketusk.shelfguard_ram` | defence / one enemy | `560 / 90% / 280 / 1` | Intercepts force, gains a bounded guard, then returns part of the impact through a short charge. |
| Lichenback | `technique.lichenback.pioneer_crust` | support / battlefield | `0 / 100% / 330 / 2` | Establishes durable living terrain that improves grip and reduces environmental damage. |
| Rhizohart | `technique.rhizohart.root_exchange` | support / party | `0 / 100% / 300 / 2` | Redistributes healing and Energy while drawing only a capped amount of harmful excess. |
| Orchidwisp | `technique.orchidwisp.threefold_bloom` | support / party | `0 / 100% / 300 / 2` | Coordinates host movement, mantle protection, and flower restoration; coherent assignments gain synergy. |
| Sporehorn | `technique.sporehorn.bellowsprint` | support / battlefield | `0 / 100% / 270 / 2` | Creates a curved concealment and movement corridor after a prepared run. |
| Stinkmaw | `technique.stinkmaw.carrion_beacon` | control / battlefield | `0 / 95% / 300 / 2` | Attracts selected targets, repels incompatible threats, and marks damaged material for recycling. |
| Mazeplasmod | `technique.mazeplasmod.memory_trail` | control / battlefield | `0 / 100% / 300 / 2` | Makes repeated hostile routes slower and exposes a safer unused alternative for allies. |
| Rotward | `technique.rotward.salvage_mantle` | defence / self | `0 / 100% / 250 / 1` | Converts one removable harmful status or broken battlefield resource into a temporary protective reserve. |

### Ultimate

| Species | Stable technique key | Category / target | Baseline | Mechanical identity |
|---|---|---|---|---|
| Canopyweaver | `technique.canopyweaver.commons_canopy` | support / battlefield | `0 / 100% / 380 / 3` | Opens a bounded commons that allocates moisture, protection, healing, and movement without crossing personal reserves. |
| Lichen Citadel | `technique.lichen_citadel.pioneer_rampart` | defence / battlefield | `0 / 100% / 340 / 2` | Raises one living ridge that blocks a route and becomes stable lichen terrain if preserved. |
| Orchid Pact | `technique.orchid_pact.reciprocal_bloom` | support / party | `0 / 100% / 380 / 3` | Participants declare priorities, then exchange bounded benefits and burdens until a safety limit is reached. |
| Spore Tempest | `technique.spore_tempest.succession_front` | control / battlefield | `0 / 100% / 410 / 3` | Advances through Sample, Carry, Settle, and Succession phases before leaving one selected terrain effect. |
| Labyrinth Sage | `technique.labyrinth_sage.the_way_already_tried` | control / battlefield | `0 / 95% / 320 / 2` | Repeated hostile actions accumulate physical route cost while allies receive one observed alternative. |
| Molder Regent | `technique.molder_regent.measured_rot` | control / battlefield | `360 / 95% / 330 / 2` | Samples and selectively decomposes approved armor, residue, barriers, or dead material inside a visible boundary. |
| Mycoforger | `technique.mycoforger.living_laminate` | defence / battlefield | `0 / 100% / 340 / 2` | Converts approved local material into one temporary shield, bridge, brace, edge, or splint with safe failure. |
| Hollow Nursery | `technique.hollow_nursery.cradle_chamber` | support / one ally | `0 / 100% / 320 / 2` | Shelters one consenting ally from targeting and terrain pressure while cleansing and recovery proceed. |

### Mega

| Species | Stable technique key | Category / target | Baseline | Mechanical identity |
|---|---|---|---|---|
| Worldroot Concord | `technique.worldroot_concord.common_ground` | support / party | `0 / 100% / 440 / 3` | Creates an opt-in commons that redistributes declared resources without averaging participants into one state. |
| Walking Biome | `technique.walking_biome.migration_of_worlds` | support / battlefield | `0 / 100% / 460 / 3` | Moves a complete beneficial terrain package while leaving filtered water, pioneer crust, and cover behind. |
| Thousandpath Oracle | `technique.thousandpath_oracle.before_the_first_step` | control / party | `0 / 100% / 400 / 3` | Presents several evidence-based routes with visible costs and uncertainty; the selected branch opens one response window. |
| Pale Renewal | `technique.pale_renewal.white_succession` | support / battlefield | `0 / 100% / 450 / 3` | Converts confirmed ruined terrain into staged cleansing, moisture, pioneer growth, and memorial protection. |
| Storm of Seeds | `technique.storm_of_seeds.continental_sowing` | control / battlefield | `0 / 100% / 460 / 3` | Releases sequenced protected cargo that establishes only while destination conditions remain suitable. |
| Crown Beneath Soil | `technique.crown_beneath_soil.foundation_dominion` | defence / battlefield | `0 / 100% / 450 / 3` | Builds a bounded underground support network that redistributes structural load and may be deliberately removed. |

## Default four-slot movesets

The signature occupies slot 1. Slots 2–4 are shared techniques already proven compatible by the
Underbloom capability catalog.

### Rookie loadouts

| Species | Slot 1 — signature | Slot 2 | Slot 3 | Slot 4 | Default battle loop |
|---|---|---|---|---|---|
| Mosscap | Dew Mantle | Mending Sap | Cooling Mist | Pollen Cloud | Absorb pressure, stabilize Heat, then conceal and sustain the party. |
| Rootkin | Mutual Draw | Thorn Lash | Overgrowth | Unstable Ground | Bind one target, establish shared terrain, and move resources only where needed. |
| Puffskip | Burstbound | Spore Dart | Tailwind Path | Dive Breaker | Open a route, accelerate allies, then disrupt an exposed target from a new angle. |
| Plasmire | Unwalked Way | Thorn Lash | Dissonant Snap | Harmonic Lattice | Sample new paths, deny repeated routes, and protect allies after repositioning. |

### Champion loadouts

| Species | Slot 1 — signature | Slot 2 | Slot 3 | Slot 4 | Default battle loop |
|---|---|---|---|---|---|
| Bracketusk | Shelfguard Ram | Quarry Slam | Faultline Wave | Overgrowth | Brace, intercept, return controlled force, then secure the contested lane. |
| Lichenback | Pioneer Crust | Mending Sap | Overgrowth | Unstable Ground | Convert dangerous ground into a durable recovery position and refuse displacement. |
| Rhizohart | Root Exchange | Mending Sap | Cooling Mist | Thorn Lash | Maintain reserves, heal the lowest ally, and stop enemies from breaking contact routes. |
| Orchidwisp | Threefold Bloom | Tailwind Path | Mending Sap | Pollen Cloud | Coordinate movement, healing, and concealment while keeping all three partners balanced. |
| Sporehorn | Bellowsprint | Dive Breaker | Spore Dart | Crosswind Barrage | Establish a curved lane, harass at range, and finish the run with a controlled impact. |
| Stinkmaw | Carrion Beacon | Toxic Mist | Antidote Secretion | Acid Spit | Shape enemy movement with scent, weaken grouped threats, and preserve an antidote response. |
| Mazeplasmod | Memory Trail | Dissonant Snap | Overgrowth | Harmonic Lattice | Punish repeated plans, expose alternatives, and turn explored ground into team protection. |
| Rotward | Salvage Mantle | Antidote Secretion | Overgrowth | Faultline Wave | Cleanse one burden into protection, stabilize the field, and rebuild after genuine damage. |

### Ultimate loadouts

| Species | Slot 1 — signature | Slot 2 | Slot 3 | Slot 4 | Default battle loop |
|---|---|---|---|---|---|
| Canopyweaver | Commons Canopy | Cooling Mist | Tailwind Path | Overgrowth | Establish a resource commons and continuously redirect support toward changing needs. |
| Lichen Citadel | Pioneer Rampart | Unstable Ground | Overgrowth | Faultline Wave | Deny a route, absorb retaliation, and turn the surviving barrier into useful terrain. |
| Orchid Pact | Reciprocal Bloom | Mending Sap | Tailwind Path | Harmonic Lattice | Negotiate party priorities, then reinforce the agreed movement, healing, and defence plan. |
| Spore Tempest | Succession Front | Stormfront | Pollen Cloud | Crosswind Barrage | Layer weather and spores, advance the front, and preserve a final succession effect. |
| Labyrinth Sage | The Way Already Tried | Harmonic Lattice | Overgrowth | Dissonant Snap | Record enemy repetition, reveal safer timing, and make the chosen route defensible. |
| Molder Regent | Measured Rot | Miasma Basin | Overgrowth | Toxic Mist | Bound the work area, separate living margins, and dismantle only approved hostile material. |
| Mycoforger | Living Laminate | Quarry Slam | Overgrowth | Pollen Cloud | Prepare local material, build the needed structure, then fight around its temporary advantage. |
| Hollow Nursery | Cradle Chamber | Mending Sap | Cooling Mist | Overgrowth | Shelter the most vulnerable ally while the rest of the team holds a stable recovery zone. |

### Mega loadouts

| Species | Slot 1 — signature | Slot 2 | Slot 3 | Slot 4 | Default battle loop |
|---|---|---|---|---|---|
| Worldroot Concord | Common Ground | Mending Sap | Cooling Mist | Harmonic Lattice | Collect opt-in contributions, protect minority needs, and close the network before overload. |
| Walking Biome | Migration of Worlds | High Tide | Overgrowth | Unstable Ground | Carry the team through hostile ground while keeping water, pioneer, soil, and shelter cycles active. |
| Thousandpath Oracle | Before the First Step | Stormfront | Harmonic Lattice | Overgrowth | Expose several viable routes, select one with known costs, and revise it after contact. |
| Pale Renewal | White Succession | Mending Sap | Antidote Secretion | Overgrowth | Cleanse first, preserve meaningful scars, and rebuild only as far as the environment can sustain. |
| Storm of Seeds | Continental Sowing | Stormfront | Pollen Cloud | Tailwind Path | Read destination conditions, carry protected propagules, and preserve a safe return current. |
| Crown Beneath Soil | Foundation Dominion | Unstable Ground | Overgrowth | Faultline Wave | Undermine hostile construction, redistribute collapse load, and leave removable support behind. |

## Convergent-route inheritance

Convergent evolution changes one modifier on the signature technique and one AI preference. It never
adds a fifth equipped slot.

| Inherited history | Signature mutation | AI weighting |
|---|---|---|
| Shelter or interception | Adds a small barrier, anchoring, or impact-resistance component. | Protect the lowest-defence ally or the most contested route. |
| Exchange or symbiosis | Redirects a bounded share of healing, Energy, or harmful buildup. | Preserve personal reserve before helping the next eligible ally. |
| Dispersal or movement | Adds a short corridor, displacement, acceleration, or safe return option. | Prefer a useful destination over maximum travel distance. |
| Mapping or exploration | Reveals one alternative route, target, or timing window after observed contact. | Avoid repeating the same route while an unsampled option remains viable. |
| Recovery or decomposition | Converts one removable burden or damaged resource into bounded protection or terrain value. | Cleanse living targets before processing objects, barriers, or dead material. |

The concrete predecessor modifier must be stored in the evolution decision snapshot so later forms
retain route history without changing stable species or technique keys.

## Production activation checklist

The deterministic balance-lab slice now covers all 26 signatures, role profiles, shared-technique
loadouts, route-history modifiers, and 1v1, 2v2, and 4v4 simulations. Before this design becomes a
released server-authoritative combat slice:

1. move the reviewed technique, status, field, spatial, and combatant definitions from the balance
   laboratory into a versioned generated production content release;
2. implement any signature-only reserve counters plus explicit consent and transfer bounds that
   cannot be represented by the current shared team-effect DSL;
3. persist signature unlocks, shared-technique knowledge, four-slot loadouts, route modifiers, and
   the selected predecessor-history variant;
4. add server-owned starter selection, hatching, growth, and all 60 evolution requirements;
5. add deterministic practice encounters and production balance gates for every released role
   cluster;
6. expose only released values in the Technique Journal and Digipedia.
