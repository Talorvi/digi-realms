# Digital Realms — shared technique library and multi-battle design

## 1. Purpose

This document defines the first reusable technique library for Digital Realms and the targeting model
needed by future multi-creature battles.

The design adapts the strongest idea from the technique system referenced in the Digimon World guide:
the player builds a persistent library, while each creature can use only techniques compatible with
its body and specialities. The names, schools, compatibility model, targeting model, and statistics
below are original to Digital Realms.

The catalog contains:

- forty shared techniques;
- eight technique schools;
- seventeen Rookie-accessible, fifteen Champion-accessible, and eight Ultimate-accessible entries;
- sixteen single-enemy techniques;
- eight all-enemy techniques;
- eight direct ally, self, or team-support techniques;
- six battlefield techniques;
- one all-combatant technique;
- one friendly-fire global technique.

Species-signature techniques remain valid and are expected to coexist with this catalog.

## 2. Player progression model

### 2.1 Unlock once, use where compatible

The player owns a persistent Technique Library. Unlocking a shared technique records it at account
level. The unlock can come from:

- observing an enemy technique and completing its research;
- technique-focused training or a training minigame;
- level or evolution milestones;
- PvE trials, bosses, expeditions, or field research;
- legacy inheritance;
- limited events that later receive a functionally equivalent return path.

An account unlock does not mean every partner can use the technique. The backend evaluates the current
species compatibility profile and minimum stage.

### 2.2 Existing partner knowledge remains useful

The current `partner_technique_knowledge` boundary remains the authoritative per-partner audit record.
When a shared technique becomes available, the backend creates one idempotent knowledge row with an
exact unlock source. The technique is not automatically equipped.

When evolution makes a technique incompatible:

- the knowledge row is preserved;
- the active loadout must be repaired before battle if it contains that technique;
- the technique is displayed as dormant with a compatibility explanation;
- it becomes equipable again if a later form is compatible.

### 2.3 Loadout pressure

Partners still equip four active techniques. A healthy loadout normally contains:

- one reliable low-cost action;
- one high-impact action;
- one area, control, or defensive answer;
- one role-defining support, setup, reaction, or field option.

The catalog intentionally avoids making the most expensive technique automatically best.

## 3. Compatibility contract

A species publishes explicit compatibility tags. Technique eligibility is true only when:

1. the species meets the minimum stage;
2. every `requiredAll` tag is present;
3. at least one `requiredAny` tag is present when that list is non-empty;
4. no `forbidden` tag is present;
5. format rules do not ban the technique.

Tags belong to two groups:

- **affinity:** Body, Ember, Current, Gale, Stone, Bloom, Venom, Resonance;
- **anatomy:** claws, jaws, tail, voice, heavy frame, limbs, breath weapon, heat gland,
  heat resistance, aquatic body, pressure organ, fins, wings, aerodynamic body, mineral hide, horns,
  burrowing, roots, tendrils, spore sacs, sap gland, photosynthesis, venom gland, acid gland, toxin
  resistance, resonance organ, conductivity, sensory membrane.

Compatibility tags describe demonstrated capability, not visual decoration. A creature may satisfy a
tag through biological, mineral, fungal, mythic, or other coherent anatomy.

## 4. Target patterns for multi battles

| Pattern | Meaning | One-versus-one behaviour |
|---|---|---|
| `self` | The user only. | Unchanged. |
| `single_enemy` | One chosen enemy. | The opposing creature. |
| `single_ally` | One chosen ally; self is legal unless forbidden. | Usually self. |
| `all_enemies` | Every active enemy. | The opposing creature. |
| `all_party_allies` | Every active ally in the user's party, including the user. | The user. |
| `all_allies` | Every active ally, including the user. | The user. |
| `all_combatants` | Everyone on both teams, including the user. | Both creatures. |
| `all_other_combatants` | Everyone except the user; friendly fire is possible. | The opposing creature. |
| `battlefield` | A battle-owned field effect. | Applies to the whole duel. |

The first team format is position-independent. There are no rows, cones, adjacent slots, or movement
tiles. These can be added later through new selectors such as `front_row`, `adjacent`, or `cone`
without changing existing target meanings.

Each affected target receives its own deterministic accuracy, resistance, and status roll unless the
technique explicitly uses a shared roll. Friendly support patterns always pass the primary accuracy
check and are not weakened by offensive Accuracy Down. The immutable event stream stores the resolved
target list and per-target result.

## 5. Statistics and balance scale

- **Power:** direct-damage coefficient on the existing 1000-point combat scale. `0` means the primary
  purpose is support, recovery, defence, or a field effect.
- **Accuracy:** basis points shown as a percentage in the catalog.
- **Energy:** cost against the existing 1000 maximum-energy scale.
- **Cooldown:** number of complete rounds before reuse.
- **Priority:** higher values resolve earlier after format initiative rules are applied.
- **Status chance:** rolled independently for each legal target unless declared otherwise.

These values are approved starting balance targets, not production promises. Activation requires
simulation against the current ruleset and versioned runtime definitions.

Area and global budget guidelines:

- all-enemy direct damage should normally be 55–75% of a same-tier single-target technique;
- all-ally healing, barriers, or buffs should normally be weaker per recipient than single-ally
  equivalents;
- hard control from an area technique lasts at most one action and must respect immunity windows;
- battlefield effects normally cost 390–420 energy and have a three-round cooldown;
- all-combatant or friendly-fire actions require a symmetrical drawback, self-debuff, or difficult
  compatibility requirement;
- status chance is evaluated per target so a single roll cannot disable an entire enemy team.

## 6. Shared technique catalog

The canonical forty-technique table is stored in
[`content/techniques/shared-foundation-1.md`](../content/techniques/shared-foundation-1.md).

Catalog distribution:

| School | Basic or trained | Advanced | Master | Main roles |
|---|---:|---:|---:|---|
| Body | 3 | 1 | 1 | contact, area control, team aggression, risky global buff |
| Ember | 2 | 2 | 1 | burn, burst, counter barrier, damaging field |
| Current | 2 | 2 | 1 | pressure, slow, team recovery, resource field |
| Gale | 2 | 2 | 1 | priority, accuracy control, team speed, initiative field |
| Stone | 2 | 2 | 1 | impact, armour break, area stagger, defence, terrain field |
| Bloom | 2 | 2 | 1 | root, poison, accuracy control, healing, growth field |
| Venom | 2 | 2 | 1 | poison, corrosion, anti-healing, cleanse, chemical field |
| Resonance | 2 | 2 | 1 | energy denial, disorientation, team barrier, friendly fire |

Compatibility notation used by the catalog:

- `all:` every listed tag is required;
- `any:` at least one listed tag is required;
- minimum stage is shown next to the tier.

## 7. Signature and encounter techniques

Shared techniques provide a reusable vocabulary, not the whole moveset.

Species-signature techniques should be added when at least one condition is true:

- the move depends on anatomy unique to that species;
- it communicates a major evolution-route decision;
- it needs a bespoke animation or passive interaction;
- sharing it would erase the species' strategic identity;
- it intentionally bends a normal energy, targeting, or effect budget.

Signature keys use `technique.<species>.<name>`. They may still inherit shared tags, target selectors,
statuses, fields, and effect operators. A signature move should not introduce custom executable code.

Encounter-only boss actions use `technique.encounter.<encounter>.<name>`. They must be rejected by
normal player loadout validation.

## 8. Multi-battle behavior and target selectors

Automatic and asynchronous team battles separate three responsibilities:

- the loadout defines which techniques are available;
- a canonical behavior profile scores every legal and useful action plan;
- the team tactic provides target preference and the stable target fallback.

Behavior profiles include support, guardian, striker, controller, artillery, skirmisher, terrain
specialist, bruiser, setup striker, and balanced fallback. Utility scoring considers current health,
predicted damage and defeat, cleanse urgency, protection, status value, number of affected targets,
terrain interaction, movement, energy, cast time, and recovery. Strategy order is only a stable
tie-breaker after score.

Target preferences include:

- lowest-health ally;
- ally with a removable harmful status;
- enemy with the lowest health;
- enemy with the highest current Attack;
- marked enemy;
- enemy without the technique's intended status;
- preserve current target when still legal;
- deterministic stable-ID fallback.

The browser configures loadout, formation, and team tactic. The backend resolves the final technique,
legal target list, movement plan, behavior profile, and utility score and records them in the battle
event stream.

Pulseglass is the first automated utility baseline. Its matrix distinguishes resource-blocked waits,
intentional rejection of redundant actions, stale casts, and invalid waits despite a legal action.
Exact mirrors verify deterministic side neutrality, while non-mirror solo win rates remain diagnostic
because support and guardian identities are primarily team roles rather than solo-duel promises.

## 9. Activation sequence

The repository-level implementation program is defined in
[`agent-implementation-roadmap-combat-technique-program.md`](agent-implementation-roadmap-combat-technique-program.md).
The first bounded delivery phase is
[`agent-implementation-roadmap-phase-19.md`](agent-implementation-roadmap-phase-19.md).

The shared catalog should be implemented in focused phases:

1. publish species compatibility profiles and validator rules;
2. add account-level shared-technique unlock persistence;
3. materialize compatible partner knowledge without automatic equipment;
4. generalize combatants from two fixed participants to teams;
5. add target selectors and per-target seeded rolls;
6. add healing, cleansing, damage-over-time, field effects, friendly fire, and missing statuses to the
   typed effect DSL;
7. activate a small representative subset before activating all forty entries;
8. run simulation, migration, replay, desktop, and mobile verification.

The first activation subset should exercise one single-target attack, one all-enemy attack, one
all-ally support technique, one battlefield effect, and one global friendly-fire technique.

