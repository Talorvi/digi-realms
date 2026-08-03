import type {
  TeamBehaviorProfileKey,
  TeamFieldObstacleProfileSource,
  TeamSharedTechniqueSource,
  TeamStatusSource,
} from '../../packages/domain/src/combat/index.js';

export type UnderbloomActionPreference = 'offense' | 'support' | 'control' | 'terrain';

export interface UnderbloomCombatStats {
  readonly maximumHealth: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
}

export interface UnderbloomManifestRoute {
  readonly key: string;
  readonly from: string;
  readonly to: string;
  readonly method: string;
  readonly inherits: readonly string[];
}

function technique(source: TeamSharedTechniqueSource): Readonly<TeamSharedTechniqueSource> {
  return Object.freeze({
    ...source,
    effects: Object.freeze(source.effects.map((effect) => Object.freeze({ ...effect }))),
  });
}

export const underbloomStatusSources: readonly TeamStatusSource[] = Object.freeze([
  Object.freeze({
    key: 'status.underbloom.mycelial_guard',
    displayName: 'Mycelial Guard',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 130,
    speedDelta: -20,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 0,
  }),
  Object.freeze({
    key: 'status.underbloom.dew_regeneration',
    displayName: 'Dew Regeneration',
    durationRounds: 3,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 20,
    speedDelta: 0,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 80,
  }),
  Object.freeze({
    key: 'status.underbloom.root_bound',
    displayName: 'Root Bound',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: -170,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 0,
    interruptsMovement: true,
  }),
  Object.freeze({
    key: 'status.underbloom.spore_haze',
    displayName: 'Spore Haze',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: -30,
    accuracyDeltaBasisPoints: -1100,
    periodicDamage: 0,
    periodicHealing: 0,
  }),
  Object.freeze({
    key: 'status.underbloom.route_memory',
    displayName: 'Route Memory',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 20,
    defenceDelta: 20,
    speedDelta: 130,
    accuracyDeltaBasisPoints: 250,
    periodicDamage: 0,
    periodicHealing: 0,
  }),
  Object.freeze({
    key: 'status.underbloom.reciprocal_bloom',
    displayName: 'Reciprocal Bloom',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 70,
    defenceDelta: 70,
    speedDelta: 20,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 45,
  }),
  Object.freeze({
    key: 'status.underbloom.corroded',
    displayName: 'Corroded',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: -150,
    speedDelta: -20,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 35,
    periodicHealing: 0,
  }),
  Object.freeze({
    key: 'status.underbloom.miasma_suppression',
    displayName: 'Miasma Suppression',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: -100,
    defenceDelta: -30,
    speedDelta: -70,
    accuracyDeltaBasisPoints: -400,
    periodicDamage: 45,
    periodicHealing: 0,
  }),
  Object.freeze({
    key: 'status.underbloom.nursery_shelter',
    displayName: 'Nursery Shelter',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 170,
    speedDelta: -40,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 70,
  }),
  Object.freeze({
    key: 'status.underbloom.succession_mark',
    displayName: 'Succession Mark',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: -40,
    defenceDelta: -80,
    speedDelta: -90,
    accuracyDeltaBasisPoints: -300,
    periodicDamage: 30,
    periodicHealing: 0,
  }),
]);

export const underbloomFieldProfiles: Readonly<Record<string, TeamFieldObstacleProfileSource>> =
  Object.freeze({
    'field.overgrowth': Object.freeze({
      radiusMilliTiles: 900,
      blocksMovement: true,
      blocksLineOfSight: false,
      blocksProjectiles: false,
      maximumDurability: 1000,
      effectRadiusMilliTiles: 2400,
      fieldEffectTarget: 'allies',
      periodicDamage: 0,
      periodicHealing: 70,
      movementSpeedBasisPoints: 9200,
      movementAffinityCapabilities: Object.freeze(['affinity.bloom', 'roots']),
      movementAffinitySpeedBasisPoints: 11400,
      materialClass: 'organic',
      armourClass: 'standard',
      massMilliUnits: 950,
      resistanceTags: Object.freeze(['structural.seismic']),
    }),
    'field.miasma': Object.freeze({
      radiusMilliTiles: 950,
      blocksMovement: false,
      blocksLineOfSight: true,
      blocksProjectiles: false,
      maximumDurability: 850,
      effectRadiusMilliTiles: 2500,
      fieldEffectTarget: 'enemies',
      periodicDamage: 65,
      periodicHealing: 0,
      movementSpeedBasisPoints: 8500,
      damageImmunityCapabilities: Object.freeze(['affinity.venom', 'toxin_resistance']),
      materialClass: 'organic',
      armourClass: 'fragile',
      massMilliUnits: 700,
      resistanceTags: Object.freeze(['structural.piercing']),
    }),
    'field.underbloom.commons_canopy': Object.freeze({
      radiusMilliTiles: 1050,
      blocksMovement: false,
      blocksLineOfSight: false,
      blocksProjectiles: true,
      maximumDurability: 1300,
      effectRadiusMilliTiles: 2800,
      fieldEffectTarget: 'allies',
      periodicDamage: 0,
      periodicHealing: 95,
      movementSpeedBasisPoints: 9600,
      movementAffinityCapabilities: Object.freeze(['affinity.bloom', 'symbiotic_network']),
      movementAffinitySpeedBasisPoints: 11000,
      materialClass: 'organic',
      armourClass: 'reinforced',
      massMilliUnits: 1400,
      resistanceTags: Object.freeze(['structural.piercing', 'structural.seismic']),
    }),
    'field.underbloom.pioneer_rampart': Object.freeze({
      radiusMilliTiles: 850,
      blocksMovement: true,
      blocksLineOfSight: true,
      blocksProjectiles: true,
      maximumDurability: 1750,
      effectRadiusMilliTiles: 2100,
      fieldEffectTarget: 'allies',
      periodicDamage: 0,
      periodicHealing: 35,
      movementSpeedBasisPoints: 8800,
      materialClass: 'organic',
      armourClass: 'fortified',
      massMilliUnits: 2200,
      resistanceTags: Object.freeze(['structural.piercing', 'structural.seismic']),
    }),
    'field.underbloom.foundation_network': Object.freeze({
      radiusMilliTiles: 1100,
      blocksMovement: true,
      blocksLineOfSight: false,
      blocksProjectiles: false,
      maximumDurability: 1800,
      effectRadiusMilliTiles: 3000,
      fieldEffectTarget: 'allies',
      periodicDamage: 0,
      periodicHealing: 80,
      movementSpeedBasisPoints: 9000,
      movementAffinityCapabilities: Object.freeze(['affinity.bloom', 'roots']),
      movementAffinitySpeedBasisPoints: 11600,
      materialClass: 'organic',
      armourClass: 'fortified',
      massMilliUnits: 2400,
      resistanceTags: Object.freeze(['structural.piercing', 'structural.seismic']),
    }),
  });

export const underbloomSignatureSources: readonly TeamSharedTechniqueSource[] = Object.freeze([
  technique({
    key: 'technique.mosscap.dew_mantle',
    displayName: 'Dew Mantle',
    targetPattern: 'all_party_allies',
    energyCost: 260,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 65,
    effects: [
      { kind: 'heal', targetPattern: 'all_party_allies', amount: 150 },
      {
        kind: 'apply_status',
        targetPattern: 'all_party_allies',
        statusKey: 'status.underbloom.dew_regeneration',
        chanceBasisPoints: 10000,
      },
    ],
  }),
  technique({
    key: 'technique.rootkin.mutual_draw',
    displayName: 'Mutual Draw',
    targetPattern: 'single_ally',
    energyCost: 220,
    accuracyBasisPoints: 10000,
    cooldownRounds: 1,
    priority: 60,
    effects: [
      { kind: 'heal', targetPattern: 'single_ally', amount: 230 },
      { kind: 'add_barrier', targetPattern: 'single_ally', amount: 130 },
    ],
  }),
  technique({
    key: 'technique.puffskip.burstbound',
    displayName: 'Burstbound',
    targetPattern: 'all_party_allies',
    energyCost: 240,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 70,
    effects: [
      {
        kind: 'apply_status',
        targetPattern: 'all_party_allies',
        statusKey: 'status.underbloom.route_memory',
        chanceBasisPoints: 10000,
      },
      { kind: 'force_movement', targetPattern: 'self', mode: 'dash', distanceMilliTiles: 900 },
    ],
  }),
  technique({
    key: 'technique.plasmire.unwalked_way',
    displayName: 'Unwalked Way',
    targetPattern: 'all_enemies',
    energyCost: 240,
    accuracyBasisPoints: 9500,
    cooldownRounds: 1,
    priority: 45,
    effects: [
      { kind: 'deal_damage', targetPattern: 'all_enemies', power: 210 },
      {
        kind: 'apply_status',
        targetPattern: 'all_enemies',
        statusKey: 'status.underbloom.root_bound',
        chanceBasisPoints: 5500,
      },
    ],
  }),
  technique({
    key: 'technique.bracketusk.shelfguard_ram',
    displayName: 'Shelfguard Ram',
    targetPattern: 'single_enemy',
    energyCost: 280,
    accuracyBasisPoints: 9000,
    cooldownRounds: 1,
    priority: 40,
    effects: [
      { kind: 'deal_damage', targetPattern: 'single_enemy', power: 560 },
      { kind: 'add_barrier', targetPattern: 'self', amount: 280 },
    ],
  }),
  technique({
    key: 'technique.lichen_citadel.pioneer_rampart',
    displayName: 'Pioneer Rampart',
    targetPattern: 'all_party_allies',
    energyCost: 340,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 55,
    effects: [
      {
        kind: 'set_field',
        targetPattern: 'battlefield',
        fieldKey: 'field.underbloom.pioneer_rampart',
        durationRounds: 3,
      },
      { kind: 'add_barrier', targetPattern: 'all_party_allies', amount: 150 },
    ],
  }),
  technique({
    key: 'technique.lichenback.pioneer_crust',
    displayName: 'Pioneer Crust',
    targetPattern: 'all_party_allies',
    energyCost: 330,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 45,
    effects: [
      {
        kind: 'set_field',
        targetPattern: 'battlefield',
        fieldKey: 'field.overgrowth',
        durationRounds: 3,
      },
      {
        kind: 'apply_status',
        targetPattern: 'all_party_allies',
        statusKey: 'status.underbloom.mycelial_guard',
        chanceBasisPoints: 10000,
      },
    ],
  }),
  technique({
    key: 'technique.rhizohart.root_exchange',
    displayName: 'Root Exchange',
    targetPattern: 'all_party_allies',
    energyCost: 300,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 65,
    effects: [
      { kind: 'heal', targetPattern: 'all_party_allies', amount: 190 },
      { kind: 'add_barrier', targetPattern: 'all_party_allies', amount: 100 },
    ],
  }),
  technique({
    key: 'technique.orchidwisp.threefold_bloom',
    displayName: 'Threefold Bloom',
    targetPattern: 'all_party_allies',
    energyCost: 300,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 70,
    effects: [
      { kind: 'heal', targetPattern: 'all_party_allies', amount: 145 },
      {
        kind: 'apply_status',
        targetPattern: 'all_party_allies',
        statusKey: 'status.underbloom.reciprocal_bloom',
        chanceBasisPoints: 10000,
      },
    ],
  }),
  technique({
    key: 'technique.sporehorn.bellowsprint',
    displayName: 'Bellowsprint',
    targetPattern: 'all_party_allies',
    energyCost: 270,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 75,
    effects: [
      {
        kind: 'apply_status',
        targetPattern: 'self',
        statusKey: 'status.underbloom.route_memory',
        chanceBasisPoints: 10000,
      },
      { kind: 'force_movement', targetPattern: 'self', mode: 'dash', distanceMilliTiles: 1200 },
    ],
  }),
  technique({
    key: 'technique.stinkmaw.carrion_beacon',
    displayName: 'Carrion Beacon',
    targetPattern: 'all_enemies',
    energyCost: 300,
    accuracyBasisPoints: 9500,
    cooldownRounds: 2,
    priority: 45,
    effects: [
      {
        kind: 'apply_status',
        targetPattern: 'all_enemies',
        statusKey: 'status.underbloom.miasma_suppression',
        chanceBasisPoints: 7500,
      },
      {
        kind: 'force_movement',
        targetPattern: 'all_enemies',
        mode: 'pull',
        distanceMilliTiles: 700,
      },
    ],
  }),
  technique({
    key: 'technique.mazeplasmod.memory_trail',
    displayName: 'Memory Trail',
    targetPattern: 'all_enemies',
    energyCost: 300,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 50,
    effects: [
      {
        kind: 'apply_status',
        targetPattern: 'all_enemies',
        statusKey: 'status.underbloom.root_bound',
        chanceBasisPoints: 7000,
      },
      {
        kind: 'apply_status',
        targetPattern: 'self',
        statusKey: 'status.underbloom.route_memory',
        chanceBasisPoints: 10000,
      },
    ],
  }),
  technique({
    key: 'technique.rotward.salvage_mantle',
    displayName: 'Salvage Mantle',
    targetPattern: 'self',
    energyCost: 250,
    accuracyBasisPoints: 10000,
    cooldownRounds: 1,
    priority: 70,
    effects: [
      { kind: 'remove_status', targetPattern: 'self', statusKey: 'status.poisoned' },
      { kind: 'add_barrier', targetPattern: 'self', amount: 360 },
    ],
  }),
  technique({
    key: 'technique.canopyweaver.commons_canopy',
    displayName: 'Commons Canopy',
    targetPattern: 'all_party_allies',
    energyCost: 380,
    accuracyBasisPoints: 10000,
    cooldownRounds: 3,
    priority: 65,
    effects: [
      {
        kind: 'set_field',
        targetPattern: 'battlefield',
        fieldKey: 'field.underbloom.commons_canopy',
        durationRounds: 3,
      },
      { kind: 'heal', targetPattern: 'all_party_allies', amount: 170 },
    ],
  }),
  technique({
    key: 'technique.orchid_pact.reciprocal_bloom',
    displayName: 'Reciprocal Bloom',
    targetPattern: 'all_party_allies',
    energyCost: 380,
    accuracyBasisPoints: 10000,
    cooldownRounds: 3,
    priority: 75,
    effects: [
      { kind: 'heal', targetPattern: 'all_party_allies', amount: 230 },
      {
        kind: 'apply_status',
        targetPattern: 'all_party_allies',
        statusKey: 'status.underbloom.reciprocal_bloom',
        chanceBasisPoints: 10000,
      },
    ],
  }),
  technique({
    key: 'technique.spore_tempest.succession_front',
    displayName: 'Succession Front',
    targetPattern: 'all_enemies',
    energyCost: 410,
    accuracyBasisPoints: 10000,
    cooldownRounds: 3,
    priority: 35,
    effects: [
      {
        kind: 'set_field',
        targetPattern: 'battlefield',
        fieldKey: 'field.miasma',
        durationRounds: 3,
      },
      {
        kind: 'apply_status',
        targetPattern: 'all_enemies',
        statusKey: 'status.underbloom.succession_mark',
        chanceBasisPoints: 7500,
      },
    ],
  }),
  technique({
    key: 'technique.labyrinth_sage.the_way_already_tried',
    displayName: 'The Way Already Tried',
    targetPattern: 'all_enemies',
    energyCost: 320,
    accuracyBasisPoints: 9500,
    cooldownRounds: 2,
    priority: 55,
    effects: [
      { kind: 'deal_damage', targetPattern: 'all_enemies', power: 300 },
      {
        kind: 'apply_status',
        targetPattern: 'all_enemies',
        statusKey: 'status.underbloom.root_bound',
        chanceBasisPoints: 7000,
      },
    ],
  }),
  technique({
    key: 'technique.molder_regent.measured_rot',
    displayName: 'Measured Rot',
    targetPattern: 'all_enemies',
    energyCost: 330,
    accuracyBasisPoints: 9500,
    cooldownRounds: 2,
    priority: 45,
    effects: [
      { kind: 'deal_damage', targetPattern: 'all_enemies', power: 360 },
      {
        kind: 'apply_status',
        targetPattern: 'all_enemies',
        statusKey: 'status.underbloom.corroded',
        chanceBasisPoints: 7000,
      },
      {
        kind: 'damage_obstacle',
        targetPattern: 'battlefield',
        power: 420,
        maximumTargets: 2,
        armourPenetration: 250,
        structuralTags: ['structural.piercing'],
      },
    ],
  }),
  technique({
    key: 'technique.mycoforger.living_laminate',
    displayName: 'Living Laminate',
    targetPattern: 'all_party_allies',
    energyCost: 340,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 60,
    effects: [
      {
        kind: 'repair_obstacle',
        targetPattern: 'battlefield',
        amount: 420,
        maximumTargets: 2,
      },
      {
        kind: 'reinforce_obstacle',
        targetPattern: 'battlefield',
        amount: 260,
        maximumTargets: 1,
        armourSteps: 1,
      },
      { kind: 'add_barrier', targetPattern: 'all_party_allies', amount: 120 },
    ],
  }),
  technique({
    key: 'technique.hollow_nursery.cradle_chamber',
    displayName: 'Cradle Chamber',
    targetPattern: 'single_ally',
    energyCost: 320,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 80,
    effects: [
      { kind: 'heal', targetPattern: 'single_ally', amount: 310 },
      { kind: 'add_barrier', targetPattern: 'single_ally', amount: 260 },
      {
        kind: 'apply_status',
        targetPattern: 'single_ally',
        statusKey: 'status.underbloom.nursery_shelter',
        chanceBasisPoints: 10000,
      },
    ],
  }),
  technique({
    key: 'technique.worldroot_concord.common_ground',
    displayName: 'Common Ground',
    targetPattern: 'all_party_allies',
    energyCost: 440,
    accuracyBasisPoints: 10000,
    cooldownRounds: 3,
    priority: 85,
    effects: [
      { kind: 'heal', targetPattern: 'all_party_allies', amount: 260 },
      { kind: 'add_barrier', targetPattern: 'all_party_allies', amount: 180 },
      {
        kind: 'apply_status',
        targetPattern: 'all_party_allies',
        statusKey: 'status.underbloom.reciprocal_bloom',
        chanceBasisPoints: 10000,
      },
    ],
  }),
  technique({
    key: 'technique.walking_biome.migration_of_worlds',
    displayName: 'Migration of Worlds',
    targetPattern: 'all_party_allies',
    energyCost: 460,
    accuracyBasisPoints: 10000,
    cooldownRounds: 3,
    priority: 60,
    effects: [
      {
        kind: 'set_field',
        targetPattern: 'battlefield',
        fieldKey: 'field.underbloom.commons_canopy',
        durationRounds: 4,
      },
      { kind: 'heal', targetPattern: 'all_party_allies', amount: 220 },
      { kind: 'add_barrier', targetPattern: 'all_party_allies', amount: 140 },
    ],
  }),
  technique({
    key: 'technique.thousandpath_oracle.before_the_first_step',
    displayName: 'Before the First Step',
    targetPattern: 'all_enemies',
    energyCost: 400,
    accuracyBasisPoints: 10000,
    cooldownRounds: 3,
    priority: 90,
    effects: [
      {
        kind: 'apply_status',
        targetPattern: 'self',
        statusKey: 'status.underbloom.route_memory',
        chanceBasisPoints: 10000,
      },
      {
        kind: 'apply_status',
        targetPattern: 'all_enemies',
        statusKey: 'status.disoriented',
        chanceBasisPoints: 6500,
      },
    ],
  }),
  technique({
    key: 'technique.pale_renewal.white_succession',
    displayName: 'White Succession',
    targetPattern: 'all_party_allies',
    energyCost: 450,
    accuracyBasisPoints: 10000,
    cooldownRounds: 3,
    priority: 80,
    effects: [
      { kind: 'clear_field', targetPattern: 'battlefield', fieldKey: 'field.miasma' },
      { kind: 'heal', targetPattern: 'all_party_allies', amount: 300 },
      {
        kind: 'apply_status',
        targetPattern: 'all_party_allies',
        statusKey: 'status.underbloom.dew_regeneration',
        chanceBasisPoints: 10000,
      },
    ],
  }),
  technique({
    key: 'technique.storm_of_seeds.continental_sowing',
    displayName: 'Continental Sowing',
    targetPattern: 'all_enemies',
    energyCost: 460,
    accuracyBasisPoints: 10000,
    cooldownRounds: 3,
    priority: 50,
    effects: [
      {
        kind: 'set_field',
        targetPattern: 'battlefield',
        fieldKey: 'field.overgrowth',
        durationRounds: 4,
      },
      {
        kind: 'apply_status',
        targetPattern: 'all_enemies',
        statusKey: 'status.underbloom.spore_haze',
        chanceBasisPoints: 8000,
      },
      { kind: 'deal_damage', targetPattern: 'all_enemies', power: 320 },
    ],
  }),
  technique({
    key: 'technique.crown_beneath_soil.foundation_dominion',
    displayName: 'Foundation Dominion',
    targetPattern: 'all_party_allies',
    energyCost: 450,
    accuracyBasisPoints: 10000,
    cooldownRounds: 3,
    priority: 65,
    effects: [
      {
        kind: 'set_field',
        targetPattern: 'battlefield',
        fieldKey: 'field.underbloom.foundation_network',
        durationRounds: 4,
      },
      {
        kind: 'reinforce_obstacle',
        targetPattern: 'battlefield',
        amount: 420,
        maximumTargets: 2,
        armourSteps: 1,
      },
      { kind: 'add_barrier', targetPattern: 'all_party_allies', amount: 170 },
    ],
  }),
]);

export const underbloomInheritanceSources: readonly TeamSharedTechniqueSource[] = Object.freeze([
  technique({
    key: 'technique.underbloom.inheritance.shelter',
    displayName: 'Inherited Shelter',
    targetPattern: 'all_party_allies',
    energyCost: 220,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 70,
    effects: [
      { kind: 'add_barrier', targetPattern: 'all_party_allies', amount: 150 },
      {
        kind: 'apply_status',
        targetPattern: 'all_party_allies',
        statusKey: 'status.underbloom.mycelial_guard',
        chanceBasisPoints: 10000,
      },
    ],
  }),
  technique({
    key: 'technique.underbloom.inheritance.exchange',
    displayName: 'Inherited Exchange',
    targetPattern: 'single_ally',
    energyCost: 210,
    accuracyBasisPoints: 10000,
    cooldownRounds: 1,
    priority: 65,
    effects: [
      { kind: 'heal', targetPattern: 'single_ally', amount: 210 },
      { kind: 'add_barrier', targetPattern: 'single_ally', amount: 90 },
    ],
  }),
  technique({
    key: 'technique.underbloom.inheritance.dispersal',
    displayName: 'Inherited Dispersal',
    targetPattern: 'all_party_allies',
    energyCost: 220,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 75,
    effects: [
      {
        kind: 'apply_status',
        targetPattern: 'all_party_allies',
        statusKey: 'status.underbloom.route_memory',
        chanceBasisPoints: 10000,
      },
    ],
  }),
  technique({
    key: 'technique.underbloom.inheritance.mapping',
    displayName: 'Inherited Mapping',
    targetPattern: 'all_enemies',
    energyCost: 220,
    accuracyBasisPoints: 9500,
    cooldownRounds: 2,
    priority: 55,
    effects: [
      {
        kind: 'apply_status',
        targetPattern: 'all_enemies',
        statusKey: 'status.underbloom.root_bound',
        chanceBasisPoints: 5500,
      },
      { kind: 'deal_damage', targetPattern: 'all_enemies', power: 170 },
    ],
  }),
  technique({
    key: 'technique.underbloom.inheritance.recovery',
    displayName: 'Inherited Recovery',
    targetPattern: 'self',
    energyCost: 210,
    accuracyBasisPoints: 10000,
    cooldownRounds: 2,
    priority: 75,
    effects: [
      { kind: 'remove_status', targetPattern: 'self', statusKey: 'status.poisoned' },
      { kind: 'add_barrier', targetPattern: 'self', amount: 250 },
      { kind: 'heal', targetPattern: 'self', amount: 120 },
    ],
  }),
]);

export const underbloomSpatialAssignments: Readonly<Record<string, string>> = Object.freeze({
  'technique.mosscap.dew_mantle': 'spatial.party_aura',
  'technique.rootkin.mutual_draw': 'spatial.single_ally',
  'technique.puffskip.burstbound': 'spatial.party_aura',
  'technique.plasmire.unwalked_way': 'spatial.circle_control',
  'technique.bracketusk.shelfguard_ram': 'spatial.lunge',
  'technique.lichenback.pioneer_crust': 'spatial.party_aura',
  'technique.rhizohart.root_exchange': 'spatial.party_aura',
  'technique.orchidwisp.threefold_bloom': 'spatial.party_aura',
  'technique.sporehorn.bellowsprint': 'spatial.party_aura',
  'technique.stinkmaw.carrion_beacon': 'spatial.circle_control',
  'technique.mazeplasmod.memory_trail': 'spatial.circle_control',
  'technique.rotward.salvage_mantle': 'spatial.self_guard',
  'technique.canopyweaver.commons_canopy': 'spatial.party_aura',
  'technique.lichen_citadel.pioneer_rampart': 'spatial.party_aura',
  'technique.orchid_pact.reciprocal_bloom': 'spatial.party_aura',
  'technique.spore_tempest.succession_front': 'spatial.global_control',
  'technique.labyrinth_sage.the_way_already_tried': 'spatial.global_control',
  'technique.molder_regent.measured_rot': 'spatial.circle_control',
  'technique.mycoforger.living_laminate': 'spatial.party_aura',
  'technique.hollow_nursery.cradle_chamber': 'spatial.single_ally',
  'technique.worldroot_concord.common_ground': 'spatial.party_aura',
  'technique.walking_biome.migration_of_worlds': 'spatial.party_aura',
  'technique.thousandpath_oracle.before_the_first_step': 'spatial.global_control',
  'technique.pale_renewal.white_succession': 'spatial.party_aura',
  'technique.storm_of_seeds.continental_sowing': 'spatial.global_control',
  'technique.crown_beneath_soil.foundation_dominion': 'spatial.party_aura',
  'technique.underbloom.inheritance.shelter': 'spatial.party_aura',
  'technique.underbloom.inheritance.exchange': 'spatial.single_ally',
  'technique.underbloom.inheritance.dispersal': 'spatial.party_aura',
  'technique.underbloom.inheritance.mapping': 'spatial.global_control',
  'technique.underbloom.inheritance.recovery': 'spatial.self_guard',
});

export const underbloomSignatureKeyBySpecies: Readonly<Record<string, string>> = Object.freeze({
  'species.mosscap': 'technique.mosscap.dew_mantle',
  'species.rootkin': 'technique.rootkin.mutual_draw',
  'species.puffskip': 'technique.puffskip.burstbound',
  'species.plasmire': 'technique.plasmire.unwalked_way',
  'species.bracketusk': 'technique.bracketusk.shelfguard_ram',
  'species.lichenback': 'technique.lichenback.pioneer_crust',
  'species.rhizohart': 'technique.rhizohart.root_exchange',
  'species.orchidwisp': 'technique.orchidwisp.threefold_bloom',
  'species.sporehorn': 'technique.sporehorn.bellowsprint',
  'species.stinkmaw': 'technique.stinkmaw.carrion_beacon',
  'species.mazeplasmod': 'technique.mazeplasmod.memory_trail',
  'species.rotward': 'technique.rotward.salvage_mantle',
  'species.canopyweaver': 'technique.canopyweaver.commons_canopy',
  'species.lichen_citadel': 'technique.lichen_citadel.pioneer_rampart',
  'species.orchid_pact': 'technique.orchid_pact.reciprocal_bloom',
  'species.spore_tempest': 'technique.spore_tempest.succession_front',
  'species.labyrinth_sage': 'technique.labyrinth_sage.the_way_already_tried',
  'species.molder_regent': 'technique.molder_regent.measured_rot',
  'species.mycoforger': 'technique.mycoforger.living_laminate',
  'species.hollow_nursery': 'technique.hollow_nursery.cradle_chamber',
  'species.worldroot_concord': 'technique.worldroot_concord.common_ground',
  'species.walking_biome': 'technique.walking_biome.migration_of_worlds',
  'species.thousandpath_oracle': 'technique.thousandpath_oracle.before_the_first_step',
  'species.pale_renewal': 'technique.pale_renewal.white_succession',
  'species.storm_of_seeds': 'technique.storm_of_seeds.continental_sowing',
  'species.crown_beneath_soil': 'technique.crown_beneath_soil.foundation_dominion',
});

function combatStats(
  maximumHealth: number,
  attack: number,
  defence: number,
  speed: number,
): UnderbloomCombatStats {
  return Object.freeze({ maximumHealth, attack, defence, speed });
}

export const underbloomCombatStats: Readonly<Record<string, UnderbloomCombatStats>> = Object.freeze(
  {
    'species.mosscap': combatStats(2100, 820, 340, 230),
    'species.rootkin': combatStats(1950, 850, 290, 300),
    'species.puffskip': combatStats(1750, 1020, 220, 420),
    'species.plasmire': combatStats(1900, 900, 270, 350),
    'species.bracketusk': combatStats(2600, 1030, 430, 180),
    'species.lichenback': combatStats(2500, 840, 400, 190),
    'species.rhizohart': combatStats(2350, 860, 340, 260),
    'species.orchidwisp': combatStats(2150, 820, 280, 390),
    'species.sporehorn': combatStats(2050, 1080, 250, 430),
    'species.stinkmaw': combatStats(2250, 980, 310, 280),
    'species.mazeplasmod': combatStats(2200, 900, 300, 340),
    'species.rotward': combatStats(2550, 880, 410, 190),
    'species.canopyweaver': combatStats(2900, 900, 390, 280),
    'species.lichen_citadel': combatStats(3300, 980, 500, 160),
    'species.orchid_pact': combatStats(2800, 880, 370, 320),
    'species.spore_tempest': combatStats(2600, 1150, 300, 370),
    'species.labyrinth_sage': combatStats(2750, 950, 360, 330),
    'species.molder_regent': combatStats(3150, 980, 440, 190),
    'species.mycoforger': combatStats(3000, 1180, 420, 240),
    'species.hollow_nursery': combatStats(3250, 820, 470, 170),
    'species.worldroot_concord': combatStats(3600, 1050, 520, 260),
    'species.walking_biome': combatStats(3900, 1120, 600, 160),
    'species.thousandpath_oracle': combatStats(3350, 1180, 440, 410),
    'species.pale_renewal': combatStats(3500, 980, 500, 300),
    'species.storm_of_seeds': combatStats(3200, 1380, 350, 430),
    'species.crown_beneath_soil': combatStats(4000, 1200, 650, 140),
  },
);

export const underbloomAiPreferenceBySpecies: Readonly<Record<string, UnderbloomActionPreference>> =
  Object.freeze({
    'species.mosscap': 'support',
    'species.rootkin': 'support',
    'species.puffskip': 'offense',
    'species.plasmire': 'control',
    'species.bracketusk': 'terrain',
    'species.lichenback': 'terrain',
    'species.rhizohart': 'support',
    'species.orchidwisp': 'support',
    'species.sporehorn': 'offense',
    'species.stinkmaw': 'control',
    'species.mazeplasmod': 'control',
    'species.rotward': 'support',
    'species.canopyweaver': 'support',
    'species.lichen_citadel': 'terrain',
    'species.orchid_pact': 'support',
    'species.spore_tempest': 'control',
    'species.labyrinth_sage': 'control',
    'species.molder_regent': 'terrain',
    'species.mycoforger': 'offense',
    'species.hollow_nursery': 'support',
    'species.worldroot_concord': 'support',
    'species.walking_biome': 'terrain',
    'species.thousandpath_oracle': 'control',
    'species.pale_renewal': 'support',
    'species.storm_of_seeds': 'offense',
    'species.crown_beneath_soil': 'terrain',
  });

export const underbloomBehaviorProfiles: readonly TeamBehaviorProfileKey[] = Object.freeze([
  'support',
  'guardian',
  'controller',
  'skirmisher',
  'terrain_specialist',
  'artillery',
  'setup_striker',
]);

const inheritanceTechniqueKeys = Object.freeze({
  shelter: 'technique.underbloom.inheritance.shelter',
  exchange: 'technique.underbloom.inheritance.exchange',
  dispersal: 'technique.underbloom.inheritance.dispersal',
  mapping: 'technique.underbloom.inheritance.mapping',
  recovery: 'technique.underbloom.inheritance.recovery',
});

export function underbloomRouteModifierKey(route: UnderbloomManifestRoute): string {
  const text = `${route.method} ${route.inherits.join(' ')}`.toLowerCase();
  if (/recover|rot|mold|decay|salvage|renew|nursery|decompos|waste|scar/.test(text)) {
    return inheritanceTechniqueKeys.recovery;
  }
  if (/shelter|guard|armor|armour|brace|refuge|citadel|rampart|shield|fortif/.test(text)) {
    return inheritanceTechniqueKeys.shelter;
  }
  if (/exchange|root|nutrient|symbio|host|pact|commons|water storage|distribution/.test(text)) {
    return inheritanceTechniqueKeys.exchange;
  }
  if (/spore|travel|wind|dispers|flight|seed|spring|gait|storm/.test(text)) {
    return inheritanceTechniqueKeys.dispersal;
  }
  if (/trail|map|path|maze|explor|memory|route|branching|oracle/.test(text)) {
    return inheritanceTechniqueKeys.mapping;
  }
  if (route.method === 'care') return inheritanceTechniqueKeys.exchange;
  if (route.method === 'personality') return inheritanceTechniqueKeys.dispersal;
  if (route.method === 'recovery') return inheritanceTechniqueKeys.recovery;
  if (route.method === 'combat') return inheritanceTechniqueKeys.shelter;
  return inheritanceTechniqueKeys.mapping;
}

export function underbloomRouteModifiersBySpecies(
  routes: readonly UnderbloomManifestRoute[],
): Readonly<Record<string, readonly string[]>> {
  const result: Record<string, string[]> = {};
  for (const route of routes) {
    if (!underbloomSignatureKeyBySpecies[route.to]) continue;
    const modifiers = (result[route.to] ??= []);
    const key = underbloomRouteModifierKey(route);
    if (!modifiers.includes(key)) modifiers.push(key);
  }
  return Object.freeze(
    Object.fromEntries(
      Object.entries(result).map(([speciesKey, keys]) => [speciesKey, Object.freeze(keys.sort())]),
    ),
  );
}
