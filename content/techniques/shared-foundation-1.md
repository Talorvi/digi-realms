# Shared technique catalog — Foundation 1

Status: approved design catalog; not active in the production combat ruleset.

The canonical system rationale, targeting rules, statistics legend, and complete forty-technique table
are maintained in
[`docs/technique-library-and-multi-battle.md`](../../docs/technique-library-and-multi-battle.md).

## Catalog identity

- catalog key: `technique_catalog.shared.foundation`
- catalog version: `shared-foundation-1`
- stable-key prefix: `technique.shared.*`
- schools: Body, Ember, Current, Gale, Stone, Bloom, Venom, Resonance
- target patterns: self, single enemy, single ally, all enemies, all party allies, all allies, all combatants, all other
  combatants, battlefield
- size: 40 techniques

## Activation boundary

This file freezes the approved design catalog. Runtime activation requires typed combat effects,
species compatibility profiles, account-level unlock persistence, multi-target engine support,
strategy target selectors, content validation, and deterministic tests.

Species-signature techniques continue to use `technique.<species>.<name>` and do not need to be moved
into the shared namespace.

## Statistics legend

- Power uses the existing 1000-point direct-damage scale. `0` indicates a support, defence, recovery,
  or field technique.
- Accuracy is shown as a percentage but is stored as basis points when activated.
- Energy uses the existing 1000 maximum-energy scale.
- Cooldown is measured in complete rounds.
- Higher priority resolves earlier after format initiative rules.
- Status chance is rolled independently for each affected target.

Compatibility notation:

- `all:` every listed tag is required;
- `any:` at least one listed tag is required.

## Body school

Physical force, natural weapons, weight, rhythm, and intimidation.

| Stable key and technique | Tier / minimum stage | Target | Power | Accuracy | Energy | CD | Priority | Effect | Compatibility |
|---|---|---|---:|---:|---:|---:|---:|---|---|
| `technique.shared.body.quick_claw` — **Quick Claw** | basic / Rookie | single enemy | 330 | 98% | 120 | 0 | 60 | Fast contact damage with a 20% chance to inflict Bleeding for 2 rounds. | any: claws |
| `technique.shared.body.crushing_bite` — **Crushing Bite** | trained / Rookie | single enemy | 520 | 94% | 220 | 1 | 20 | Heavy bite damage with a 35% chance to inflict Armour Break for 2 rounds. | any: jaws |
| `technique.shared.body.tail_sweep` — **Tail Sweep** | trained / Rookie | all enemies | 300 | 92% | 260 | 1 | 30 | Damages and pushes every enemy, with a 30% chance per target to inflict Staggered; a blocked push can cause a wall impact. | all: tail |
| `technique.shared.body.rallying_roar` — **Rallying Roar** | advanced / Champion | all party allies | 0 | 100% | 240 | 2 | 50 | Grants Rallying Roar to the user's party for 2 rounds, increasing Attack and control resistance. | all: voice; any: Body affinity, heavy frame |
| `technique.shared.body.primal_challenge` — **Primal Challenge** | master / Ultimate | all combatants | 0 | 100% | 360 | 3 | 70 | For 3 rounds all combatants gain Attack but lose Defence; the user gains additional control resistance. | all: voice; any: Body affinity, heavy frame |

## Ember school

Heat, flame, combustion, thermal pressure, and heat-resistant anatomy.

| Stable key and technique | Tier / minimum stage | Target | Power | Accuracy | Energy | CD | Priority | Effect | Compatibility |
|---|---|---|---:|---:|---:|---:|---:|---|---|
| `technique.shared.ember.cinder_spit` — **Cinder Spit** | basic / Rookie | single enemy | 360 | 97% | 140 | 0 | 40 | Ranged heat damage with a 25% chance to inflict Burning for 2 rounds. | all: Ember affinity; any: breath weapon, heat gland |
| `technique.shared.ember.furnace_pounce` — **Furnace Pounce** | trained / Rookie | single enemy | 560 | 94% | 240 | 1 | 35 | A heated lunge that deals heavy damage and has a 40% chance to inflict Scorched for 2 rounds. | all: Ember affinity, limbs; any: claws, heat gland |
| `technique.shared.ember.cinder_fan` — **Cinder Fan** | advanced / Champion | all enemies | 320 | 93% | 300 | 1 | 25 | Damages all enemies and has a 35% chance per target to inflict Burning for 2 rounds. | all: Ember affinity; any: breath weapon, heat gland, sensory membrane |
| `technique.shared.ember.thermal_shell` — **Thermal Shell** | advanced / Champion | self | 0 | 100% | 220 | 2 | 60 | Creates a barrier and grants Heat Guard for 2 rounds; contact attackers can be Scorched. | all: Ember affinity, heat resistance |
| `technique.shared.ember.wildfire_front` — **Wildfire Front** | master / Ultimate | battlefield | 0 | 100% | 420 | 3 | 10 | Creates Wildfire for 3 rounds: Ember damage rises, healing is reduced, and non-resistant combatants take light end-of-round heat damage. | all: Ember affinity, heat resistance; any: breath weapon, heat gland |

## Current school

Water, pressure, mist, flow control, cooling, and aquatic motion.

| Stable key and technique | Tier / minimum stage | Target | Power | Accuracy | Energy | CD | Priority | Effect | Compatibility |
|---|---|---|---:|---:|---:|---:|---:|---|---|
| `technique.shared.current.pressure_jet` — **Pressure Jet** | basic / Rookie | single enemy | 350 | 98% | 140 | 0 | 45 | Accurate pressure damage with a 20% chance to inflict Soaked for 2 rounds. | all: Current affinity; any: pressure organ, breath weapon |
| `technique.shared.current.undertow_grip` — **Undertow Grip** | trained / Rookie | single enemy | 450 | 96% | 220 | 1 | 35 | Deals damage and inflicts Undertow for 2 rounds, reducing Speed and increasing switching cost. | all: Current affinity, aquatic body; any: tail, fins, tendrils |
| `technique.shared.current.riptide_arc` — **Riptide Arc** | advanced / Champion | all enemies | 310 | 94% | 290 | 1 | 30 | Damages all enemies and has a 45% chance per target to inflict Soaked for 2 rounds. | all: Current affinity, aquatic body; any: tail, fins, pressure organ |
| `technique.shared.current.cooling_mist` — **Cooling Mist** | advanced / Champion | all party allies | 0 | 100% | 280 | 2 | 55 | Restores moderate health, removes Burning from the user's party, and repairs one damaged allied dynamic obstacle for 240 durability. | all: Current affinity; any: pressure organ, breath weapon |
| `technique.shared.current.high_tide` — **High Tide** | master / Ultimate | battlefield | 0 | 100% | 400 | 3 | 20 | Creates High Tide for 3 rounds: Current techniques gain power, Ember techniques cost more energy, and Soaked lasts one extra round. | all: Current affinity, aquatic body; any: pressure organ, fins |

## Gale school

Wind, lift, rapid movement, aerial control, and atmospheric charge.

| Stable key and technique | Tier / minimum stage | Target | Power | Accuracy | Energy | CD | Priority | Effect | Compatibility |
|---|---|---|---:|---:|---:|---:|---:|---|---|
| `technique.shared.gale.wind_slice` — **Wind Slice** | basic / Rookie | single enemy | 340 | 98% | 130 | 0 | 55 | Fast ranged damage with high accuracy and no secondary effect. | all: Gale affinity; any: wings, fins, sensory membrane |
| `technique.shared.gale.dive_breaker` — **Dive Breaker** | trained / Rookie | single enemy | 510 | 95% | 220 | 1 | 70 | High-priority dive damage with a 30% chance to inflict Exposed for 2 rounds. | all: aerodynamic body; any: wings, Gale affinity |
| `technique.shared.gale.crosswind_barrage` — **Crosswind Barrage** | advanced / Champion | all enemies | 290 | 95% | 280 | 1 | 45 | Damages all enemies and has a 50% chance per target to reduce Accuracy for 2 rounds. | all: Gale affinity; any: wings, sensory membrane |
| `technique.shared.gale.tailwind_path` — **Tailwind Path** | advanced / Champion | all party allies | 0 | 100% | 240 | 2 | 75 | Grants Tailwind to the user's party for 2 rounds, increasing Speed and switching priority. | all: Gale affinity; any: wings, fins, sensory membrane |
| `technique.shared.gale.stormfront` — **Stormfront** | master / Ultimate | battlefield | 0 | 100% | 410 | 3 | 65 | Creates Stormfront for 3 rounds: Gale and Resonance techniques gain priority, while inaccurate projectiles suffer an additional penalty. | all: Gale affinity; any: wings, conductivity, sensory membrane |

## Stone school

Mineral armour, weight, impact, fault pressure, and terrain shaping.

| Stable key and technique | Tier / minimum stage | Target | Power | Accuracy | Energy | CD | Priority | Effect | Compatibility |
|---|---|---|---:|---:|---:|---:|---:|---|---|
| `technique.shared.stone.shard_cast` — **Shard Cast** | basic / Rookie | single enemy | 380 | 96% | 150 | 0 | 30 | Ranged mineral damage with a 15% chance to inflict Exposed for 2 rounds. | all: Stone affinity; any: mineral hide, horns |
| `technique.shared.stone.quarry_slam` — **Quarry Slam** | trained / Rookie | single enemy | 570 | 93% | 250 | 1 | 15 | Heavy impact damage with a 45% chance to inflict Armour Break for 2 rounds. | all: limbs; any: heavy frame, horns |
| `technique.shared.stone.faultline_wave` — **Faultline Wave** | advanced / Champion | all enemies | 340 | 91% | 310 | 2 | 10 | Damages all enemies, has a 35% chance per target to inflict Staggered, and deals seismic structural damage with 100 armour penetration to up to two destructible obstacles. | all: Stone affinity; any: heavy frame, burrowing |
| `technique.shared.stone.stonehide` — **Stonehide** | advanced / Champion | self | 0 | 100% | 210 | 2 | 65 | Creates a strong barrier and grants Defence Up for 2 rounds, but slightly lowers Speed. | any: mineral hide |
| `technique.shared.stone.unstable_ground` — **Unstable Ground** | master / Ultimate | battlefield | 0 | 100% | 390 | 3 | 5 | Creates a reinforced mineral obstacle with 1200 durability and mass 1800 for 3 rounds. Its core blocks movement, sight, and projectiles; its aura reduces speed to 70%, and the structure resists piercing damage. | all: Stone affinity; any: burrowing, heavy frame |

## Bloom school

Roots, tendrils, pollen, spores, sap, growth, and restorative biology.

| Stable key and technique | Tier / minimum stage | Target | Power | Accuracy | Energy | CD | Priority | Effect | Compatibility |
|---|---|---|---:|---:|---:|---:|---:|---|---|
| `technique.shared.bloom.thorn_lash` — **Thorn Lash** | basic / Rookie | single enemy | 330 | 97% | 150 | 0 | 40 | Deals damage and has a 30% chance to inflict Rooted for 1 round. | all: Bloom affinity; any: tendrils, roots |
| `technique.shared.bloom.spore_dart` — **Spore Dart** | trained / Rookie | single enemy | 280 | 98% | 170 | 0 | 35 | Light damage with a 55% chance to inflict Poisoned for 3 rounds. | all: Bloom affinity, spore sacs |
| `technique.shared.bloom.pollen_cloud` — **Pollen Cloud** | advanced / Champion | all enemies | 220 | 94% | 290 | 2 | 45 | Damages all enemies and has a 50% chance per target to reduce Accuracy and status resistance for 2 rounds. | all: Bloom affinity, spore sacs |
| `technique.shared.bloom.mending_sap` — **Mending Sap** | advanced / Champion | single ally | 0 | 100% | 230 | 1 | 60 | Restores health to one ally and grants Regeneration for 2 rounds. | all: Bloom affinity; any: sap gland, photosynthesis |
| `technique.shared.bloom.overgrowth` — **Overgrowth** | master / Ultimate | battlefield | 0 | 100% | 400 | 3 | 25 | Creates Overgrowth for 3 rounds: healing and barriers improve, contact attackers can be Rooted, and Ember damage clears one field stack. | all: Bloom affinity; any: roots, tendrils |

## Venom school

Venom, acid, irritants, toxins, antidotes, and chemical adaptation.

| Stable key and technique | Tier / minimum stage | Target | Power | Accuracy | Energy | CD | Priority | Effect | Compatibility |
|---|---|---|---:|---:|---:|---:|---:|---|---|
| `technique.shared.venom.venom_fang` — **Venom Fang** | basic / Rookie | single enemy | 350 | 96% | 160 | 0 | 35 | Deals contact damage with a 50% chance to inflict Poisoned for 3 rounds. | all: venom gland, jaws |
| `technique.shared.venom.acid_spit` — **Acid Spit** | trained / Rookie | single enemy | 390 | 95% | 210 | 1 | 25 | Deals damage with a 60% chance to inflict Corroded for 2 rounds, reducing Defence and barrier efficiency. | all: acid gland; any: jaws, breath weapon |
| `technique.shared.venom.toxic_mist` — **Toxic Mist** | advanced / Champion | all enemies | 240 | 93% | 300 | 2 | 40 | Damages all enemies and has a 45% chance per target to inflict Poisoned and Healing Down for 2 rounds. | all: Venom affinity; any: venom gland, acid gland, breath weapon |
| `technique.shared.venom.antidote_secretion` — **Antidote Secretion** | advanced / Champion | single ally | 0 | 100% | 200 | 1 | 70 | Removes Poison, Corrosion, or one chemical debuff from an ally and restores a small amount of health. | all: toxin resistance; any: venom gland, acid gland |
| `technique.shared.venom.miasma_basin` — **Miasma Basin** | master / Ultimate | battlefield | 0 | 100% | 410 | 3 | 15 | Creates Miasma for 3 rounds: healing is reduced, chemical statuses last longer, and toxin-resistant users recover energy each round. | all: Venom affinity, toxin resistance; any: venom gland, acid gland |

## Resonance school

Sound, vibration, electrical signalling, sensory waves, and harmonic fields.

| Stable key and technique | Tier / minimum stage | Target | Power | Accuracy | Energy | CD | Priority | Effect | Compatibility |
|---|---|---|---:|---:|---:|---:|---:|---|---|
| `technique.shared.resonance.echo_bolt` — **Echo Bolt** | basic / Rookie | single enemy | 350 | 98% | 140 | 0 | 50 | Accurate wave damage with a 20% chance to inflict Signal Drag for 2 rounds. | all: Resonance affinity; any: resonance organ, sensory membrane |
| `technique.shared.resonance.dissonant_snap` — **Dissonant Snap** | trained / Rookie | single enemy | 430 | 96% | 220 | 1 | 55 | Deals damage and drains 80 energy from the target. | all: Resonance affinity; any: voice, resonance organ, conductivity |
| `technique.shared.resonance.resonant_wave` — **Resonant Wave** | advanced / Champion | all enemies | 270 | 95% | 290 | 1 | 50 | Damages all enemies and has a 45% chance per target to inflict Disoriented for 1 round. | all: Resonance affinity, resonance organ |
| `technique.shared.resonance.harmonic_lattice` — **Harmonic Lattice** | advanced / Champion | all party allies | 0 | 100% | 270 | 2 | 65 | Creates a party barrier, grants Harmonic Guard with 40% field-damage and 50% field-slow resistance, and reinforces one allied dynamic obstacle by 260 maximum durability and one armour step. | all: Resonance affinity; any: sensory membrane, conductivity, resonance organ |
| `technique.shared.resonance.overload_chorus` — **Overload Chorus** | master / Ultimate | all other combatants | 240 | 92% | 430 | 3 | 80 | Damages every other combatant, ally or enemy, and has a 60% chance to inflict Disoriented for 1 round; the user becomes Exposed. | all: Resonance affinity, resonance organ; any: voice, conductivity |

## Shared versus signature techniques

This catalog is deliberately broad. A species should still receive signature techniques when its
combat identity depends on unique anatomy, a route-specific behaviour, a bespoke passive interaction,
or a move that would become visually implausible when shared widely.

Shared and signature techniques use the same effect interpreter, statuses, target selectors, event
stream, and balance tooling. A signature technique is not permission to embed arbitrary executable
logic.
