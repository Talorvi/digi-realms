import { describe, expect, it } from 'vitest';

import {
  TEAM_BATTLEFIELD_PROFILES,
  defaultTeamDeploymentSlot,
  resolveDeterministicTeamBattle,
  resolveTeamTargets,
  teamBattlefieldForRoster,
  teamDeploymentPosition,
  teamTargetPreferenceForTactic,
  type TeamBattlefieldObstacle,
  type TeamBattlefieldPosition,
  type TeamCombatRules,
  type TeamCombatantInput,
  type TeamDeploymentSlotKey,
  type TeamStatusDefinition,
  type TeamTechniqueDefinition,
} from './team-combat.js';

const rules: TeamCombatRules = {
  statScale: 1000,
  accuracyScale: 10000,
  maximumEnergy: 1000,
  maximumBarrier: 1000,
  maximumRounds: 4,
  energyPerRound: 100,
  maximumPlayerCombatantsPerTeam: 4,
  maximumComputerCombatantsPerTeam: 16,
  maximumTotalCombatants: 20,
};

const balance = {
  model: 'global_balance_v2',
  defenceConstant: 1000,
  minimumDamagePermille: 100,
  pressureStartRound: 10,
  pressureDamageStepPermille: 50,
  pressureDamageMaximumPermille: 1500,
  pressureRecoveryStepPermille: 100,
  pressureRecoveryMinimumPermille: 500,
  barrierCapBasisPoints: 3000,
  barrierDecayPermille: 500,
} as const;

const pveTeams = [
  { side: 'alpha', controller: 'player', ownerId: 'player:alpha' },
  { side: 'beta', controller: 'computer', ownerId: 'encounter:training' },
] as const;

const pvpTeams = [
  { side: 'alpha', controller: 'player', ownerId: 'player:alpha' },
  { side: 'beta', controller: 'player', ownerId: 'player:beta' },
] as const;

describe('team battlefield deployment', () => {
  it('mirrors every explicit deployment slot across the battlefield centre', () => {
    for (const battlefield of Object.values(TEAM_BATTLEFIELD_PROFILES)) {
      for (const rank of ['front', 'back'] as const) {
        for (let lane = 1; lane <= 4; lane += 1) {
          const slot = `${rank}_${lane}` as TeamDeploymentSlotKey;
          const alpha = teamDeploymentPosition('alpha', slot, lane - 1, 4, battlefield);
          const beta = teamDeploymentPosition('beta', slot, lane - 1, 4, battlefield);

          expect(alpha.xMilliTiles + beta.xMilliTiles, `${battlefield.profileKey}:${slot}`).toBe(
            battlefield.widthMilliTiles,
          );
          expect(alpha.yMilliTiles, `${battlefield.profileKey}:${slot}`).toBe(beta.yMilliTiles);
        }
      }
    }
  });
});

const centralRock: TeamBattlefieldObstacle = {
  obstacleId: 'obstacle.test.central_rock',
  center: { xMilliTiles: 5_000, yMilliTiles: 3_350 },
  radiusMilliTiles: 900,
  blocksMovement: true,
  blocksLineOfSight: true,
  blocksProjectiles: true,
};

const impactWall: TeamBattlefieldObstacle = {
  obstacleId: 'obstacle.test.impact_wall',
  center: { xMilliTiles: 10_800, yMilliTiles: 3_350 },
  radiusMilliTiles: 400,
  blocksMovement: true,
  blocksLineOfSight: true,
  blocksProjectiles: true,
  materialClass: 'constructed',
  armourClass: 'fortified',
  massMilliUnits: 4000,
  resistanceTags: ['structural.impact'],
};

const slowingField: TeamBattlefieldObstacle = {
  obstacleId: 'obstacle.test.slowing_field',
  center: { xMilliTiles: 3_000, yMilliTiles: 3_350 },
  radiusMilliTiles: 300,
  blocksMovement: false,
  blocksLineOfSight: false,
  blocksProjectiles: true,
  sourceSide: 'beta',
  effectRadiusMilliTiles: 2_000,
  fieldEffectTarget: 'enemies',
  periodicDamage: 0,
  periodicHealing: 0,
  movementSpeedBasisPoints: 5000,
};

const affinitySlowingField: TeamBattlefieldObstacle = {
  ...slowingField,
  obstacleId: 'obstacle.test.affinity_slowing_field',
  movementAffinityCapabilities: ['affinity.stone'],
  movementAffinitySpeedBasisPoints: 11500,
};

const statuses: readonly TeamStatusDefinition[] = [
  {
    key: 'status.test.staggered',
    displayName: 'Staggered',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: -120,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 0,
    interruptsCasting: true,
    interruptsMovement: true,
  },
  {
    key: 'status.test.rally',
    displayName: 'Rally',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 100,
    defenceDelta: 0,
    speedDelta: 0,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 0,
  },
  {
    key: 'status.test.burning',
    displayName: 'Burning',
    durationRounds: 2,
    maximumStacks: 2,
    stackingMode: 'stack',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: 0,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 60,
    periodicHealing: 0,
  },
  {
    key: 'status.test.accuracy_down',
    displayName: 'Accuracy Down',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: 0,
    accuracyDeltaBasisPoints: -9000,
    periodicDamage: 0,
    periodicHealing: 0,
  },
  {
    key: 'status.test.field_guard',
    displayName: 'Field Guard',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: 0,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 0,
    fieldDamageResistanceBasisPoints: 5000,
    fieldMovementResistanceBasisPoints: 5000,
  },
];

const tailSweep: TeamTechniqueDefinition = {
  key: 'technique.test.tail_sweep',
  displayName: 'Tail Sweep',
  energyCost: 200,
  accuracyBasisPoints: 10000,
  cooldownRounds: 1,
  priority: 30,
  targetPattern: 'all_enemies',
  effects: [
    { kind: 'deal_damage', targetPattern: 'all_enemies', power: 300 },
    {
      kind: 'apply_status',
      targetPattern: 'all_enemies',
      statusKey: 'status.test.staggered',
      chanceBasisPoints: 10000,
    },
  ],
};

const rally: TeamTechniqueDefinition = {
  key: 'technique.test.rally',
  displayName: 'Rally',
  energyCost: 150,
  accuracyBasisPoints: 10000,
  cooldownRounds: 1,
  priority: 70,
  targetPattern: 'all_allies',
  effects: [
    {
      kind: 'apply_status',
      targetPattern: 'all_allies',
      statusKey: 'status.test.rally',
      chanceBasisPoints: 10000,
    },
  ],
};

const expensiveWait: TeamTechniqueDefinition = {
  key: 'technique.test.expensive_wait',
  displayName: 'Expensive Wait',
  energyCost: 1000,
  accuracyBasisPoints: 10000,
  cooldownRounds: 0,
  priority: 0,
  targetPattern: 'single_enemy',
  effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 1 }],
};

const partyBarrier: TeamTechniqueDefinition = {
  key: 'technique.test.party_barrier',
  displayName: 'Party Barrier',
  energyCost: 0,
  accuracyBasisPoints: 1000,
  cooldownRounds: 2,
  priority: 70,
  targetPattern: 'all_party_allies',
  effects: [{ kind: 'add_barrier', targetPattern: 'all_party_allies', amount: 200 }],
};

const partyHeal: TeamTechniqueDefinition = {
  key: 'technique.test.party_heal',
  displayName: 'Party Heal',
  energyCost: 0,
  accuracyBasisPoints: 1000,
  cooldownRounds: 0,
  priority: 80,
  targetPattern: 'all_party_allies',
  effects: [{ kind: 'heal', targetPattern: 'all_party_allies', amount: 300 }],
};

const spatialContactStrike: TeamTechniqueDefinition = {
  key: 'technique.test.spatial_contact',
  displayName: 'Spatial Contact',
  energyCost: 0,
  accuracyBasisPoints: 10000,
  cooldownRounds: 0,
  priority: 90,
  targetPattern: 'single_enemy',
  spatialProfileKey: 'spatial.test_contact',
  spatial: {
    targeting: 'unit',
    shape: 'single',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 1150,
    radiusMilliTiles: 650,
    widthMilliTiles: 1300,
    maximumTargets: 1,
    movement: 'engage',
    castTicks: 2,
    recoveryTicks: 7,
    requiresLineOfSight: false,
    friendlyFire: false,
  },
  effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 100 }],
};

const projectileBolt: TeamTechniqueDefinition = {
  key: 'technique.test.projectile_bolt',
  displayName: 'Projectile Bolt',
  energyCost: 100,
  accuracyBasisPoints: 10000,
  cooldownRounds: 0,
  priority: 80,
  targetPattern: 'single_enemy',
  spatialProfileKey: 'spatial.test_projectile',
  spatial: {
    targeting: 'unit',
    shape: 'single',
    minimumRangeMilliTiles: 1000,
    maximumRangeMilliTiles: 5500,
    radiusMilliTiles: 650,
    widthMilliTiles: 1300,
    maximumTargets: 1,
    movement: 'kite',
    castTicks: 2,
    recoveryTicks: 4,
    requiresLineOfSight: true,
    friendlyFire: false,
    projectileSpeedMilliTilesPerTick: 1000,
    projectileRadiusMilliTiles: 250,
    projectileCollision: 'first_enemy',
  },
  effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 250 }],
};

const castFinisher: TeamTechniqueDefinition = {
  key: 'technique.test.cast_finisher',
  displayName: 'Cast Finisher',
  energyCost: 0,
  accuracyBasisPoints: 10000,
  cooldownRounds: 0,
  priority: 70,
  targetPattern: 'single_enemy',
  spatialProfileKey: 'spatial.test_cast_finisher',
  spatial: {
    targeting: 'unit',
    shape: 'single',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 12000,
    radiusMilliTiles: 650,
    widthMilliTiles: 1300,
    maximumTargets: 1,
    movement: 'hold',
    castTicks: 3,
    recoveryTicks: 2,
    requiresLineOfSight: false,
    friendlyFire: false,
  },
  effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 5000 }],
};

const delayedRunnerStrike: TeamTechniqueDefinition = {
  ...spatialContactStrike,
  key: 'technique.test.delayed_runner_strike',
  displayName: 'Delayed Runner Strike',
  energyCost: 200,
};

const wideProjectileBolt: TeamTechniqueDefinition = {
  ...projectileBolt,
  key: 'technique.test.wide_projectile_bolt',
  displayName: 'Wide Projectile Bolt',
  spatialProfileKey: 'spatial.test_wide_projectile',
  spatial: {
    ...projectileBolt.spatial!,
    projectileRadiusMilliTiles: 350,
  },
};

const forcedPush: TeamTechniqueDefinition = {
  ...projectileBolt,
  key: 'technique.test.forced_push',
  displayName: 'Forced Push',
  spatialProfileKey: 'spatial.test.forced_push',
  spatial: {
    targeting: 'unit',
    shape: 'single',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 12000,
    radiusMilliTiles: 650,
    widthMilliTiles: 1300,
    maximumTargets: 1,
    movement: 'hold',
    castTicks: 0,
    recoveryTicks: 1,
    requiresLineOfSight: false,
    friendlyFire: false,
  },
  effects: [
    { kind: 'deal_damage', targetPattern: 'single_enemy', power: 1 },
    {
      kind: 'force_movement',
      targetPattern: 'single_enemy',
      mode: 'push',
      distanceMilliTiles: 1000,
    },
  ],
};

const forcedPull: TeamTechniqueDefinition = {
  ...forcedPush,
  key: 'technique.test.forced_pull',
  displayName: 'Forced Pull',
  spatialProfileKey: 'spatial.test.forced_pull',
  effects: [
    { kind: 'deal_damage', targetPattern: 'single_enemy', power: 1 },
    {
      kind: 'force_movement',
      targetPattern: 'single_enemy',
      mode: 'pull',
      distanceMilliTiles: 1000,
    },
  ],
};

const forcedDash: TeamTechniqueDefinition = {
  ...forcedPush,
  key: 'technique.test.forced_dash',
  displayName: 'Forced Dash',
  spatialProfileKey: 'spatial.test.forced_dash',
  effects: [
    { kind: 'deal_damage', targetPattern: 'single_enemy', power: 1 },
    {
      kind: 'force_movement',
      targetPattern: 'self',
      mode: 'dash',
      distanceMilliTiles: 1000,
    },
  ],
};

const wallSlamPush: TeamTechniqueDefinition = {
  ...forcedPush,
  key: 'technique.test.wall_slam_push',
  displayName: 'Wall Slam Push',
  spatialProfileKey: 'spatial.test.wall_slam_push',
  effects: [
    {
      kind: 'force_movement',
      targetPattern: 'single_enemy',
      mode: 'push',
      distanceMilliTiles: 3000,
    },
  ],
};

const forcedProjectile: TeamTechniqueDefinition = {
  ...wideProjectileBolt,
  key: 'technique.test.forced_projectile',
  displayName: 'Forced Projectile',
  effects: [
    { kind: 'deal_damage', targetPattern: 'single_enemy', power: 1 },
    {
      kind: 'force_movement',
      targetPattern: 'single_enemy',
      mode: 'push',
      distanceMilliTiles: 800,
    },
  ],
};

const lethalWideProjectileBolt: TeamTechniqueDefinition = {
  ...wideProjectileBolt,
  key: 'technique.test.lethal_wide_projectile_bolt',
  displayName: 'Lethal Wide Projectile Bolt',
  effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 2000 }],
};

const movementInterruptingBolt: TeamTechniqueDefinition = {
  ...wideProjectileBolt,
  key: 'technique.test.movement_interrupting_bolt',
  displayName: 'Movement Interrupting Bolt',
  effects: [
    {
      kind: 'apply_status',
      targetPattern: 'single_enemy',
      statusKey: 'status.test.staggered',
      chanceBasisPoints: 10000,
    },
  ],
};

const createTerrainField: TeamTechniqueDefinition = {
  key: 'technique.test.create_terrain',
  displayName: 'Create Terrain',
  energyCost: 0,
  accuracyBasisPoints: 10000,
  cooldownRounds: 0,
  priority: 120,
  targetPattern: 'battlefield',
  spatialProfileKey: 'spatial.test.create_terrain',
  spatial: {
    targeting: 'battlefield',
    shape: 'battlefield',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 12000,
    radiusMilliTiles: 0,
    widthMilliTiles: 9000,
    maximumTargets: 0,
    movement: 'hold',
    castTicks: 0,
    recoveryTicks: 1,
    requiresLineOfSight: false,
    friendlyFire: false,
  },
  effects: [
    {
      kind: 'create_obstacle',
      targetPattern: 'battlefield',
      fieldKey: 'field.test_stonewall',
      radiusMilliTiles: 700,
      durationRounds: 2,
      blocksMovement: true,
      blocksLineOfSight: true,
      blocksProjectiles: true,
      maximumDurability: 1200,
      effectRadiusMilliTiles: 700,
      fieldEffectTarget: 'all',
      periodicDamage: 0,
      periodicHealing: 0,
      movementSpeedBasisPoints: 10000,
    },
  ],
};

const createDamagingTerrainField: TeamTechniqueDefinition = {
  ...createTerrainField,
  key: 'technique.test.create_damaging_terrain',
  displayName: 'Create Damaging Terrain',
  effects: [
    {
      kind: 'create_obstacle',
      targetPattern: 'battlefield',
      fieldKey: 'field.test_damaging_ground',
      radiusMilliTiles: 700,
      durationRounds: 2,
      blocksMovement: true,
      blocksLineOfSight: true,
      blocksProjectiles: true,
      maximumDurability: 1200,
      effectRadiusMilliTiles: 4_000,
      fieldEffectTarget: 'enemies',
      periodicDamage: 120,
      periodicHealing: 0,
      movementSpeedBasisPoints: 10000,
      damageImmunityCapabilities: ['heat_resistance'],
    },
  ],
};

const createHealingTerrainField: TeamTechniqueDefinition = {
  ...createTerrainField,
  key: 'technique.test.create_healing_terrain',
  displayName: 'Create Healing Terrain',
  effects: [
    {
      kind: 'create_obstacle',
      targetPattern: 'battlefield',
      fieldKey: 'field.test_healing_ground',
      radiusMilliTiles: 700,
      durationRounds: 2,
      blocksMovement: true,
      blocksLineOfSight: true,
      blocksProjectiles: true,
      maximumDurability: 1200,
      effectRadiusMilliTiles: 12_000,
      fieldEffectTarget: 'allies',
      periodicDamage: 0,
      periodicHealing: 150,
      movementSpeedBasisPoints: 10000,
    },
  ],
};

const createLethalExpiringTerrainField: TeamTechniqueDefinition = {
  ...createDamagingTerrainField,
  key: 'technique.test.create_lethal_expiring_terrain',
  displayName: 'Create Lethal Expiring Terrain',
  effects: [
    {
      kind: 'create_obstacle',
      targetPattern: 'battlefield',
      fieldKey: 'field.test.lethal_ground',
      radiusMilliTiles: 700,
      durationRounds: 1,
      blocksMovement: true,
      blocksLineOfSight: true,
      blocksProjectiles: true,
      maximumDurability: 1200,
      effectRadiusMilliTiles: 4_000,
      fieldEffectTarget: 'enemies',
      periodicDamage: 1_200,
      periodicHealing: 0,
      movementSpeedBasisPoints: 10000,
    },
  ],
};

const createExpiringTerrainField: TeamTechniqueDefinition = {
  ...createTerrainField,
  key: 'technique.test.create_expiring_terrain',
  displayName: 'Create Expiring Terrain',
  effects: [
    {
      kind: 'create_obstacle',
      targetPattern: 'battlefield',
      fieldKey: 'field.test_stonewall',
      radiusMilliTiles: 700,
      durationRounds: 1,
      blocksMovement: true,
      blocksLineOfSight: true,
      blocksProjectiles: true,
      maximumDurability: 1200,
      effectRadiusMilliTiles: 700,
      fieldEffectTarget: 'all',
      periodicDamage: 0,
      periodicHealing: 0,
      movementSpeedBasisPoints: 10000,
    },
  ],
};

const clearTerrainField: TeamTechniqueDefinition = {
  ...createTerrainField,
  key: 'technique.test.clear_terrain',
  displayName: 'Clear Terrain',
  priority: 80,
  effects: [
    {
      kind: 'destroy_obstacle',
      targetPattern: 'battlefield',
      fieldKey: 'field.test_stonewall',
      maximumTargets: 1,
    },
  ],
};

const damageTerrainField: TeamTechniqueDefinition = {
  ...createTerrainField,
  key: 'technique.test.damage_terrain',
  displayName: 'Damage Terrain',
  priority: 80,
  effects: [
    {
      kind: 'damage_obstacle',
      targetPattern: 'battlefield',
      power: 1000,
      maximumTargets: 1,
    },
  ],
};

const repairTerrainField: TeamTechniqueDefinition = {
  ...createTerrainField,
  key: 'technique.test.repair_terrain',
  displayName: 'Repair Terrain',
  priority: 60,
  effects: [
    {
      kind: 'repair_obstacle',
      targetPattern: 'battlefield',
      amount: 300,
      maximumTargets: 1,
      fieldKey: 'field.test_stonewall',
    },
  ],
};

const reinforceTerrainField: TeamTechniqueDefinition = {
  ...createTerrainField,
  key: 'technique.test.reinforce_terrain',
  displayName: 'Reinforce Terrain',
  priority: 70,
  effects: [
    {
      kind: 'reinforce_obstacle',
      targetPattern: 'battlefield',
      amount: 400,
      maximumTargets: 1,
      fieldKey: 'field.test_stonewall',
      armourSteps: 1,
    },
  ],
};

const shatterTerrainField: TeamTechniqueDefinition = {
  ...damageTerrainField,
  key: 'technique.test.shatter_terrain',
  displayName: 'Shatter Terrain',
  effects: [
    {
      kind: 'damage_obstacle',
      targetPattern: 'battlefield',
      power: 3000,
      maximumTargets: 1,
    },
  ],
};

const createArmouredTerrainField: TeamTechniqueDefinition = {
  ...createTerrainField,
  key: 'technique.test.create_armoured_terrain',
  displayName: 'Create Armoured Terrain',
  effects: [
    {
      kind: 'create_obstacle',
      targetPattern: 'battlefield',
      fieldKey: 'field.test_stonewall',
      radiusMilliTiles: 700,
      durationRounds: 2,
      blocksMovement: true,
      blocksLineOfSight: true,
      blocksProjectiles: true,
      maximumDurability: 1200,
      effectRadiusMilliTiles: 700,
      fieldEffectTarget: 'all',
      periodicDamage: 0,
      periodicHealing: 0,
      movementSpeedBasisPoints: 10000,
      materialClass: 'constructed',
      armourClass: 'reinforced',
      massMilliUnits: 2500,
      resistanceTags: ['structural.seismic', 'structural.piercing'],
    },
  ],
};

const createEnergyTerrainField: TeamTechniqueDefinition = {
  ...createTerrainField,
  key: 'technique.test.create_energy_terrain',
  displayName: 'Create Energy Terrain',
  effects: [
    {
      kind: 'create_obstacle',
      targetPattern: 'battlefield',
      fieldKey: 'field.test_stonewall',
      radiusMilliTiles: 700,
      durationRounds: 2,
      blocksMovement: true,
      blocksLineOfSight: true,
      blocksProjectiles: true,
      maximumDurability: 4900,
      effectRadiusMilliTiles: 700,
      fieldEffectTarget: 'all',
      periodicDamage: 0,
      periodicHealing: 0,
      movementSpeedBasisPoints: 10000,
      materialClass: 'energy',
      armourClass: 'standard',
      massMilliUnits: 900,
      resistanceTags: ['structural.disruption'],
    },
  ],
};

const reinforceEnergyTerrainField: TeamTechniqueDefinition = {
  ...reinforceTerrainField,
  key: 'technique.test.reinforce_energy_terrain',
  displayName: 'Reinforce Energy Terrain',
  effects: [
    {
      kind: 'reinforce_obstacle',
      targetPattern: 'battlefield',
      amount: 1000,
      maximumTargets: 1,
      fieldKey: 'field.test_stonewall',
      armourSteps: 3,
    },
  ],
};

const seismicTerrainDamage: TeamTechniqueDefinition = {
  ...damageTerrainField,
  key: 'technique.test.seismic_terrain_damage',
  displayName: 'Seismic Terrain Damage',
  effects: [
    {
      kind: 'damage_obstacle',
      targetPattern: 'battlefield',
      power: 1000,
      maximumTargets: 1,
      armourPenetration: 100,
      structuralTags: ['structural.seismic'],
    },
  ],
};

const terrainCreatingProjectile: TeamTechniqueDefinition = {
  ...wideProjectileBolt,
  key: 'technique.test.terrain_projectile',
  displayName: 'Terrain Projectile',
  effects: [
    { kind: 'deal_damage', targetPattern: 'single_enemy', power: 1 },
    {
      kind: 'create_obstacle',
      targetPattern: 'battlefield',
      fieldKey: 'field.test_projectile_cover',
      radiusMilliTiles: 900,
      durationRounds: 2,
      blocksMovement: true,
      blocksLineOfSight: true,
      blocksProjectiles: true,
      maximumDurability: 1200,
      effectRadiusMilliTiles: 900,
      fieldEffectTarget: 'all',
      periodicDamage: 0,
      periodicHealing: 0,
      movementSpeedBasisPoints: 10000,
    },
  ],
};

const terrainBreakerProjectile: TeamTechniqueDefinition = {
  ...wideProjectileBolt,
  key: 'technique.test.terrain_breaker_projectile',
  displayName: 'Terrain Breaker Projectile',
  energyCost: 200,
  spatial: {
    ...wideProjectileBolt.spatial!,
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 12000,
    requiresLineOfSight: false,
  },
  effects: [
    {
      kind: 'damage_obstacle',
      targetPattern: 'battlefield',
      power: 3000,
      maximumTargets: 1,
    },
  ],
};

const longCastStrike: TeamTechniqueDefinition = {
  key: 'technique.test.long_cast',
  displayName: 'Long Cast',
  energyCost: 200,
  accuracyBasisPoints: 10000,
  cooldownRounds: 2,
  priority: 100,
  targetPattern: 'single_enemy',
  spatialProfileKey: 'spatial.test.long_cast',
  spatial: {
    targeting: 'unit',
    shape: 'single',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 12000,
    radiusMilliTiles: 650,
    widthMilliTiles: 1300,
    maximumTargets: 1,
    movement: 'hold',
    castTicks: 20,
    recoveryTicks: 8,
    requiresLineOfSight: false,
    friendlyFire: false,
  },
  effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 900 }],
};

const interruptingStrike: TeamTechniqueDefinition = {
  key: 'technique.test.interrupting_strike',
  displayName: 'Interrupting Strike',
  energyCost: 100,
  accuracyBasisPoints: 10000,
  cooldownRounds: 1,
  priority: 80,
  targetPattern: 'single_enemy',
  spatialProfileKey: 'spatial.test.interrupting_strike',
  spatial: {
    targeting: 'unit',
    shape: 'single',
    minimumRangeMilliTiles: 0,
    maximumRangeMilliTiles: 12000,
    radiusMilliTiles: 650,
    widthMilliTiles: 1300,
    maximumTargets: 1,
    movement: 'hold',
    castTicks: 2,
    recoveryTicks: 4,
    requiresLineOfSight: false,
    friendlyFire: false,
  },
  effects: [
    {
      kind: 'apply_status',
      targetPattern: 'single_enemy',
      statusKey: 'status.test.staggered',
      chanceBasisPoints: 10000,
    },
  ],
};

function spatialAreaTechnique(
  key: string,
  shape: 'circle' | 'cone' | 'line' | 'ring',
  overrides: Partial<NonNullable<TeamTechniqueDefinition['spatial']>> = {},
): TeamTechniqueDefinition {
  return {
    key,
    displayName: key,
    energyCost: 0,
    accuracyBasisPoints: 10000,
    cooldownRounds: 0,
    priority: 90,
    targetPattern: 'all_enemies',
    spatialProfileKey: `spatial.test.${shape}`,
    spatial: {
      targeting: shape === 'ring' ? 'self' : shape === 'circle' ? 'ground' : 'direction',
      shape,
      minimumRangeMilliTiles: 0,
      maximumRangeMilliTiles: 6000,
      radiusMilliTiles: shape === 'circle' ? 2200 : shape === 'ring' ? 5000 : 0,
      widthMilliTiles: shape === 'cone' ? 6000 : shape === 'line' ? 1200 : 1200,
      maximumTargets: 5,
      movement: 'hold',
      castTicks: 3,
      recoveryTicks: 5,
      requiresLineOfSight: false,
      friendlyFire: false,
      ...overrides,
    },
    effects: [{ kind: 'deal_damage', targetPattern: 'all_enemies', power: 100 }],
  };
}

function combatant(
  combatantId: string,
  side: 'alpha' | 'beta',
  technique: TeamTechniqueDefinition,
  overrides: Partial<TeamCombatantInput> = {},
): TeamCombatantInput {
  return {
    combatantId,
    side,
    displayName: combatantId,
    maximumHealth: 1000,
    health: 1000,
    energy: 500,
    barrier: 0,
    attack: 500,
    defence: 100,
    speed: 200,
    statuses: [],
    techniqueKeys: [technique.key],
    strategy: [{ techniqueKey: technique.key, targetPreference: 'lowest_health' }],
    ...overrides,
  };
}

describe('generic deterministic team combat', () => {
  it('mirrors collision-avoidance movement choices for opposing sides', () => {
    const movementTechnique: TeamTechniqueDefinition = {
      key: 'technique.test.mirrored_movement',
      displayName: 'Mirrored movement',
      energyCost: 0,
      cooldownRounds: 0,
      priority: 0,
      accuracyBasisPoints: 10_000,
      targetPattern: 'single_enemy',
      effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 1 }],
      spatialProfileKey: 'spatial.test.mirrored_movement',
      spatial: {
        targeting: 'unit',
        shape: 'single',
        minimumRangeMilliTiles: 0,
        maximumRangeMilliTiles: 900,
        radiusMilliTiles: 450,
        widthMilliTiles: 900,
        maximumTargets: 1,
        movement: 'engage',
        castTicks: 0,
        recoveryTicks: 1,
        requiresLineOfSight: false,
        friendlyFire: false,
      },
    };
    const run = (movingSide: 'alpha' | 'beta') =>
      resolveDeterministicTeamBattle({
        battleId: `battle.team.test:mirrored-collision-avoidance:${movingSide}`,
        seed: 812,
        rulesetVersion: 'test',
        mode: 'pvp',
        teams: pvpTeams,
        rules: { ...rules, maximumRounds: 1 },
        techniques: [movementTechnique, expensiveWait],
        statuses: [],
        battlefield: TEAM_BATTLEFIELD_PROFILES['battlefield.standard'],
        combatants: [
          combatant(
            'alpha:unit',
            'alpha',
            movingSide === 'alpha' ? movementTechnique : expensiveWait,
            {
              deploymentSlot: 'front_2',
              speed: movingSide === 'alpha' ? 400 : 100,
              energy: movingSide === 'alpha' ? 500 : 0,
            },
          ),
          combatant(
            'beta:unit',
            'beta',
            movingSide === 'beta' ? movementTechnique : expensiveWait,
            {
              deploymentSlot: 'front_2',
              speed: movingSide === 'beta' ? 400 : 100,
              energy: movingSide === 'beta' ? 500 : 0,
            },
          ),
        ],
      });
    const alpha = run('alpha').events.find(
      (event) => event.kind === 'combatant_moved' && event.combatantId === 'alpha:unit',
    );
    const beta = run('beta').events.find(
      (event) => event.kind === 'combatant_moved' && event.combatantId === 'beta:unit',
    );

    expect(alpha?.kind).toBe('combatant_moved');
    expect(beta?.kind).toBe('combatant_moved');
    if (alpha?.kind === 'combatant_moved' && beta?.kind === 'combatant_moved') {
      expect(alpha.to.xMilliTiles + beta.to.xMilliTiles).toBe(
        TEAM_BATTLEFIELD_PROFILES['battlefield.standard'].widthMilliTiles,
      );
      expect(alpha.to.yMilliTiles).toBe(beta.to.yMilliTiles);
    }
  });

  it.each([
    ['push', forcedPush],
    ['pull', forcedPull],
    ['dash', forcedDash],
  ] as const)(
    'applies authoritative %s displacement with bounded collision-safe distance',
    (mode, technique) => {
      const result = resolveDeterministicTeamBattle({
        battleId: `battle.team.forced-movement:${mode}`,
        seed: 211,
        rulesetVersion: 'combat-team-forced-movement-1',
        mode: 'pvp',
        teams: pvpTeams,
        rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
        techniques: [technique, expensiveWait],
        statuses,
        combatants: [
          combatant('alpha:actor', 'alpha', technique, {
            deploymentSlot: 'back_2',
            speed: 700,
          }),
          combatant('beta:target', 'beta', expensiveWait, {
            deploymentSlot: 'back_2',
            energy: 0,
          }),
        ],
      });

      const displacement = result.events.find((event) => event.kind === 'forced_movement_applied');
      expect(displacement).toMatchObject({
        kind: 'forced_movement_applied',
        mode,
        requestedDistanceMilliTiles: 1000,
        massAdjustedDistanceMilliTiles: 1000,
        combatantMassMilliUnits: 1000,
        blocked: false,
        combatantId: mode === 'dash' ? 'alpha:actor' : 'beta:target',
      });
      if (displacement?.kind !== 'forced_movement_applied') return;
      expect(displacement.actualDistanceMilliTiles).toBe(1000);
      const actor = result.combatants.find((entry) => entry.combatantId === 'alpha:actor')!;
      const target = result.combatants.find((entry) => entry.combatantId === 'beta:target')!;
      const reference = mode === 'dash' ? target.position : actor.position;
      const before = Math.hypot(
        displacement.from.xMilliTiles - reference.xMilliTiles,
        displacement.from.yMilliTiles - reference.yMilliTiles,
      );
      const after = Math.hypot(
        displacement.to.xMilliTiles - reference.xMilliTiles,
        displacement.to.yMilliTiles - reference.yMilliTiles,
      );
      if (mode === 'push') expect(after).toBeGreaterThan(before);
      else expect(after).toBeLessThan(before);
    },
  );

  it('scales push and pull distance by canonical combatant mass without slowing self-propelled dash', () => {
    const resolve = (
      battleId: string,
      technique: TeamTechniqueDefinition,
      targetMassMilliUnits: number,
    ) =>
      resolveDeterministicTeamBattle({
        battleId,
        seed: 712,
        rulesetVersion: 'combat-team-mass-forced-movement-1',
        mode: 'pvp',
        teams: pvpTeams,
        rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
        techniques: [technique, expensiveWait],
        statuses,
        combatants: [
          combatant('alpha:actor', 'alpha', technique, {
            deploymentSlot: 'back_2',
            speed: 700,
            massMilliUnits: technique === forcedDash ? targetMassMilliUnits : 1000,
          }),
          combatant('beta:target', 'beta', expensiveWait, {
            deploymentSlot: 'front_2',
            energy: 0,
            massMilliUnits: targetMassMilliUnits,
          }),
        ],
      });

    const lightPush = resolve('battle.team.mass.light-push', forcedPush, 800).events.find(
      (event) => event.kind === 'forced_movement_applied',
    );
    const heavyPush = resolve('battle.team.mass.heavy-push', forcedPush, 2000).events.find(
      (event) => event.kind === 'forced_movement_applied',
    );
    const heavyDash = resolve('battle.team.mass.heavy-dash', forcedDash, 2000).events.find(
      (event) => event.kind === 'forced_movement_applied',
    );

    expect(lightPush).toMatchObject({
      kind: 'forced_movement_applied',
      requestedDistanceMilliTiles: 1000,
      massAdjustedDistanceMilliTiles: 1250,
      combatantMassMilliUnits: 800,
      actualDistanceMilliTiles: 1250,
    });
    expect(heavyPush).toMatchObject({
      kind: 'forced_movement_applied',
      requestedDistanceMilliTiles: 1000,
      massAdjustedDistanceMilliTiles: 500,
      combatantMassMilliUnits: 2000,
      actualDistanceMilliTiles: 500,
    });
    expect(heavyDash).toMatchObject({
      kind: 'forced_movement_applied',
      mode: 'dash',
      requestedDistanceMilliTiles: 1000,
      massAdjustedDistanceMilliTiles: 1000,
      combatantMassMilliUnits: 2000,
      actualDistanceMilliTiles: 1000,
    });
  });

  it('applies mass-scaled collision damage when forced movement hits an obstacle', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.forced-movement:obstacle-impact',
      seed: 713,
      rulesetVersion: 'combat-team-collision-damage-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [wallSlamPush, expensiveWait],
      statuses,
      obstacles: [impactWall],
      combatants: [
        combatant('alpha:actor', 'alpha', wallSlamPush, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'front_2',
          energy: 0,
          barrier: 100,
        }),
      ],
    });

    const displacement = result.events.find((event) => event.kind === 'forced_movement_applied');
    const collision = result.events.find((event) => event.kind === 'collision_damage_applied');
    expect(displacement).toMatchObject({
      kind: 'forced_movement_applied',
      combatantId: 'beta:target',
      requestedDistanceMilliTiles: 3000,
      massAdjustedDistanceMilliTiles: 3000,
      combatantMassMilliUnits: 1000,
      actualDistanceMilliTiles: 1550,
      blocked: true,
      to: { xMilliTiles: 10050, yMilliTiles: 3350 },
    });
    expect(collision).toMatchObject({
      kind: 'collision_damage_applied',
      collisionKind: 'obstacle',
      obstacleId: impactWall.obstacleId,
      obstacleMaterialClass: 'constructed',
      obstacleMassMilliUnits: 4000,
      combatantMassMilliUnits: 1000,
      requestedDistanceMilliTiles: 3000,
      massAdjustedDistanceMilliTiles: 3000,
      actualDistanceMilliTiles: 1550,
      impactDistanceMilliTiles: 1450,
      rawDamage: 580,
      mitigatedDamage: 480,
      barrierAbsorbed: 100,
      healthBefore: 1000,
      healthAfter: 620,
      impactPosition: { xMilliTiles: 10050, yMilliTiles: 3350 },
    });
    if (
      displacement?.kind === 'forced_movement_applied' &&
      collision?.kind === 'collision_damage_applied'
    ) {
      expect(displacement.sequence).toBeLessThan(collision.sequence);
    }
  });

  it('uses bounded battlefield-edge mass and records defeat after a lethal wall impact', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.forced-movement:battlefield-edge-impact',
      seed: 714,
      rulesetVersion: 'combat-team-collision-damage-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [wallSlamPush, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:actor', 'alpha', wallSlamPush, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
          health: 150,
        }),
      ],
    });

    const collision = result.events.find((event) => event.kind === 'collision_damage_applied');
    const defeated = result.events.find(
      (event) => event.kind === 'combatant_defeated' && event.combatantId === 'beta:target',
    );
    expect(collision).toMatchObject({
      kind: 'collision_damage_applied',
      collisionKind: 'battlefield_edge',
      obstacleId: null,
      obstacleMaterialClass: null,
      obstacleMassMilliUnits: 3000,
      combatantMassMilliUnits: 1000,
      requestedDistanceMilliTiles: 3000,
      massAdjustedDistanceMilliTiles: 3000,
      actualDistanceMilliTiles: 1500,
      impactDistanceMilliTiles: 1500,
      rawDamage: 450,
      mitigatedDamage: 350,
      healthBefore: 150,
      healthAfter: 0,
    });
    expect(defeated).toMatchObject({
      kind: 'combatant_defeated',
      combatantId: 'beta:target',
      side: 'beta',
    });
    if (collision?.kind === 'collision_damage_applied' && defeated?.kind === 'combatant_defeated') {
      expect(collision.sequence).toBeLessThan(defeated.sequence);
    }
  });

  it('applies reciprocal structural damage when forced movement hits destructible dynamic terrain', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.forced-movement:reciprocal-terrain-impact',
      seed: 715,
      rulesetVersion: 'combat-team-reciprocal-terrain-impact-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createTerrainField, wallSlamPush, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:creator', 'alpha', createTerrainField, {
          deploymentSlot: 'back_1',
          speed: 900,
        }),
        combatant('alpha:pusher', 'alpha', wallSlamPush, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'front_2',
          energy: 0,
          massMilliUnits: 1000,
        }),
      ],
    });

    const collision = result.events.find((event) => event.kind === 'collision_damage_applied');
    const terrainDamage = result.events.find(
      (event) => event.kind === 'terrain_damaged' && event.source === 'collision',
    );
    expect(collision).toMatchObject({
      kind: 'collision_damage_applied',
      collisionKind: 'obstacle',
      obstacleMaterialClass: 'mineral',
      combatantMassMilliUnits: 1000,
    });
    expect(terrainDamage).toMatchObject({
      kind: 'terrain_damaged',
      source: 'collision',
      collisionCombatantId: 'beta:target',
      materialClass: 'mineral',
      matchedResistanceTags: [],
      armourAbsorbed: 0,
      destroyed: false,
    });
    if (
      collision?.kind === 'collision_damage_applied' &&
      terrainDamage?.kind === 'terrain_damaged'
    ) {
      expect(collision.sequence).toBeLessThan(terrainDamage.sequence);
      expect(collision.obstacleId).toBe(terrainDamage.obstacleId);
      expect(terrainDamage.rawDamage).toBe(collision.impactDistanceMilliTiles / 10);
      expect(terrainDamage.durabilityAfter).toBeLessThan(terrainDamage.durabilityBefore);
    }
  });

  it('creates authoritative dynamic terrain without rolling against combatant targets', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-terrain-create',
      seed: 219,
      rulesetVersion: 'combat-team-dynamic-terrain-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:geomancer', 'alpha', createTerrainField, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
        }),
      ],
    });

    const created = result.events.find((event) => event.kind === 'terrain_created');
    const used = result.events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:geomancer',
    );
    expect(created).toMatchObject({
      kind: 'terrain_created',
      actorId: 'alpha:geomancer',
      fieldKey: 'field.test_stonewall',
      expiresAfterRound: 2,
      change: 'created',
      obstacle: {
        radiusMilliTiles: 700,
        blocksMovement: true,
        blocksLineOfSight: true,
        blocksProjectiles: true,
      },
    });
    expect(used).toMatchObject({
      kind: 'technique_used',
      targetIds: [],
      primaryTargetId: null,
    });
    expect(
      result.events.some(
        (event) => event.kind === 'target_roll' && event.actorId === 'alpha:geomancer',
      ),
    ).toBe(false);
    expect(result.obstacles.some((obstacle) => obstacle.obstacleId.includes(':terrain:00'))).toBe(
      true,
    );
  });

  it('applies enemy-only periodic field damage with barrier absorption', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-field-damage',
      seed: 226,
      rulesetVersion: 'combat-team-active-fields-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createDamagingTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:geomancer', 'alpha', createDamagingTerrainField, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
          barrier: 40,
        }),
      ],
    });

    expect(result.events.find((event) => event.kind === 'field_effect_applied')).toMatchObject({
      kind: 'field_effect_applied',
      fieldKey: 'field.test_damaging_ground',
      sourceActorId: 'alpha:geomancer',
      targetCombatantId: 'beta:target',
      effect: 'damage',
      rawAmount: 120,
      resolvedAmount: 120,
      barrierAbsorbed: 40,
      healthBefore: 1000,
      healthAfter: 920,
    });
    expect(
      result.events.some(
        (event) =>
          event.kind === 'field_effect_applied' && event.targetCombatantId === 'alpha:geomancer',
      ),
    ).toBe(false);
  });

  it('reduces periodic field damage through an active field-resistance status', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-field-resistance',
      seed: 230,
      rulesetVersion: 'combat-team-active-fields-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createDamagingTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:geomancer', 'alpha', createDamagingTerrainField, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
          barrier: 40,
          statuses: [{ statusKey: 'status.test.field_guard', remainingRounds: 2, stacks: 1 }],
        }),
      ],
    });

    expect(result.events.find((event) => event.kind === 'field_effect_applied')).toMatchObject({
      kind: 'field_effect_applied',
      targetCombatantId: 'beta:target',
      rawAmount: 120,
      fieldResistanceBasisPoints: 5000,
      resistedAmount: 60,
      resolvedAmount: 60,
      barrierAbsorbed: 40,
      healthBefore: 1000,
      healthAfter: 980,
    });
  });

  it('grants complete field-damage immunity through a matching combatant capability', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-field-capability-immunity',
      seed: 231,
      rulesetVersion: 'combat-team-field-capabilities-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createDamagingTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:geomancer', 'alpha', createDamagingTerrainField, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:adapted', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
          capabilities: ['heat_resistance'],
        }),
      ],
    });

    expect(result.events.find((event) => event.kind === 'field_effect_applied')).toMatchObject({
      kind: 'field_effect_applied',
      targetCombatantId: 'beta:adapted',
      rawAmount: 120,
      fieldResistanceBasisPoints: 10000,
      capabilityImmunityApplied: true,
      matchedImmunityCapability: 'heat_resistance',
      resistedAmount: 120,
      resolvedAmount: 0,
      healthBefore: 1000,
      healthAfter: 1000,
    });
  });

  it('applies ally-only periodic field healing in stable combatant order', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-field-healing',
      seed: 227,
      rulesetVersion: 'combat-team-active-fields-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createHealingTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:creator', 'alpha', createHealingTerrainField, {
          deploymentSlot: 'back_2',
          speed: 700,
          health: 700,
        }),
        combatant('alpha:ally', 'alpha', expensiveWait, {
          deploymentSlot: 'front_1',
          energy: 0,
          health: 600,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
          health: 600,
        }),
      ],
    });

    const effects = result.events.filter((event) => event.kind === 'field_effect_applied');
    expect(effects.map((event) => event.targetCombatantId)).toEqual([
      'alpha:ally',
      'alpha:creator',
    ]);
    expect(effects).toEqual([
      expect.objectContaining({
        effect: 'healing',
        rawAmount: 150,
        healthBefore: 600,
        healthAfter: 750,
      }),
      expect.objectContaining({
        effect: 'healing',
        rawAmount: 150,
        healthBefore: 700,
        healthAfter: 850,
      }),
    ]);
  });

  it('applies the final field tick before expiry and interrupts a defeated caster', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-field-lethal-expiry',
      seed: 229,
      rulesetVersion: 'combat-team-active-fields-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createLethalExpiringTerrainField, longCastStrike],
      statuses,
      combatants: [
        combatant('alpha:geomancer', 'alpha', createLethalExpiringTerrainField, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:caster', 'beta', longCastStrike, {
          deploymentSlot: 'back_2',
          health: 900,
          speed: 500,
        }),
      ],
    });

    const fieldEffectIndex = result.events.findIndex(
      (event) => event.kind === 'field_effect_applied',
    );
    const interruptionIndex = result.events.findIndex(
      (event) => event.kind === 'cast_interrupted' && event.actorId === 'beta:caster',
    );
    const defeatIndex = result.events.findIndex(
      (event) => event.kind === 'combatant_defeated' && event.combatantId === 'beta:caster',
    );
    const expiryIndex = result.events.findIndex(
      (event) => event.kind === 'terrain_removed' && event.reason === 'expired',
    );
    expect(result.events[fieldEffectIndex]).toMatchObject({
      kind: 'field_effect_applied',
      sourceActorId: 'alpha:geomancer',
      targetCombatantId: 'beta:caster',
      effect: 'damage',
      healthBefore: 900,
      healthAfter: 0,
    });
    expect(result.events[interruptionIndex]).toMatchObject({
      kind: 'cast_interrupted',
      actorId: 'beta:caster',
      reason: 'defeated',
      sourceCombatantId: 'alpha:geomancer',
    });
    expect(fieldEffectIndex).toBeGreaterThanOrEqual(0);
    expect(interruptionIndex).toBeGreaterThan(fieldEffectIndex);
    expect(defeatIndex).toBeGreaterThan(interruptionIndex);
    expect(expiryIndex).toBeGreaterThan(defeatIndex);
  });

  it('reduces movement step distance while an enemy crosses an active field aura', () => {
    const baseInput = {
      battleId: 'battle.team.active-field-movement',
      seed: 228,
      rulesetVersion: 'combat-team-active-fields-1',
      mode: 'pvp' as const,
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [spatialContactStrike, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:mover', 'alpha', spatialContactStrike, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'front_2',
          energy: 0,
        }),
      ],
    };
    const normal = resolveDeterministicTeamBattle(baseInput);
    const slowed = resolveDeterministicTeamBattle({ ...baseInput, obstacles: [slowingField] });
    const resistant = resolveDeterministicTeamBattle({
      ...baseInput,
      obstacles: [slowingField],
      combatants: [
        combatant('alpha:mover', 'alpha', spatialContactStrike, {
          deploymentSlot: 'back_2',
          speed: 700,
          statuses: [{ statusKey: 'status.test.field_guard', remainingRounds: 2, stacks: 1 }],
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'front_2',
          energy: 0,
        }),
      ],
    });
    const affinity = resolveDeterministicTeamBattle({
      ...baseInput,
      obstacles: [affinitySlowingField],
      combatants: [
        combatant('alpha:mover', 'alpha', spatialContactStrike, {
          deploymentSlot: 'back_2',
          speed: 700,
          capabilities: ['affinity.stone'],
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'front_2',
          energy: 0,
        }),
      ],
    });
    const normalMovement = normal.events.find(
      (event) => event.kind === 'combatant_moved' && event.combatantId === 'alpha:mover',
    );
    const slowedMovement = slowed.events.find(
      (event) => event.kind === 'combatant_moved' && event.combatantId === 'alpha:mover',
    );
    const resistantMovement = resistant.events.find(
      (event) => event.kind === 'combatant_moved' && event.combatantId === 'alpha:mover',
    );
    const affinityMovement = affinity.events.find(
      (event) => event.kind === 'combatant_moved' && event.combatantId === 'alpha:mover',
    );
    expect(normalMovement?.kind).toBe('combatant_moved');
    expect(slowedMovement?.kind).toBe('combatant_moved');
    if (
      normalMovement?.kind !== 'combatant_moved' ||
      slowedMovement?.kind !== 'combatant_moved' ||
      resistantMovement?.kind !== 'combatant_moved' ||
      affinityMovement?.kind !== 'combatant_moved'
    ) {
      return;
    }
    expect(slowedMovement.completedAtTick).toBeGreaterThan(normalMovement.completedAtTick);
    const firstStepDistance = (movement: typeof slowedMovement): number =>
      Math.round(
        Math.hypot(
          movement.path[0]!.position.xMilliTiles - movement.from.xMilliTiles,
          movement.path[0]!.position.yMilliTiles - movement.from.yMilliTiles,
        ),
      );
    expect(firstStepDistance(slowedMovement)).toBeLessThan(firstStepDistance(normalMovement));
    expect(firstStepDistance(resistantMovement)).toBeGreaterThan(firstStepDistance(slowedMovement));
    expect(firstStepDistance(resistantMovement)).toBeLessThan(firstStepDistance(normalMovement));
    expect(firstStepDistance(affinityMovement)).toBeGreaterThan(firstStepDistance(normalMovement));
  });

  it('refreshes same-actor dynamic terrain without creating a second obstacle', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-terrain-refresh',
      seed: 220,
      rulesetVersion: 'combat-team-dynamic-terrain-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 2, energyPerRound: 0 },
      techniques: [createTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:geomancer', 'alpha', createTerrainField, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
        }),
      ],
    });

    const terrainEvents = result.events.filter((event) => event.kind === 'terrain_created');
    expect(terrainEvents).toHaveLength(2);
    expect(terrainEvents[0]).toMatchObject({
      kind: 'terrain_created',
      round: 1,
      expiresAfterRound: 2,
      change: 'created',
    });
    expect(terrainEvents[1]).toMatchObject({
      kind: 'terrain_created',
      round: 2,
      expiresAfterRound: 3,
      change: 'refreshed',
    });
    if (
      terrainEvents[0]?.kind === 'terrain_created' &&
      terrainEvents[1]?.kind === 'terrain_created'
    ) {
      expect(terrainEvents[1].obstacle).toEqual(terrainEvents[0].obstacle);
    }
    expect(result.obstacles).toHaveLength(1);
    expect(result.events.some((event) => event.kind === 'terrain_removed')).toBe(false);
  });

  it('destroys the nearest matching dynamic terrain through an immutable removal event', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-terrain-destroy',
      seed: 221,
      rulesetVersion: 'combat-team-dynamic-terrain-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createTerrainField, clearTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:creator', 'alpha', createTerrainField, {
          deploymentSlot: 'back_1',
          speed: 800,
        }),
        combatant('alpha:breaker', 'alpha', clearTerrainField, {
          deploymentSlot: 'back_4',
          speed: 500,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
        }),
      ],
    });

    const created = result.events.find((event) => event.kind === 'terrain_created');
    const removed = result.events.find(
      (event) => event.kind === 'terrain_removed' && event.reason === 'destroyed',
    );
    expect(created?.kind).toBe('terrain_created');
    expect(removed).toMatchObject({
      kind: 'terrain_removed',
      actorId: 'alpha:breaker',
      fieldKey: 'field.test_stonewall',
      reason: 'destroyed',
    });
    if (created?.kind === 'terrain_created' && removed?.kind === 'terrain_removed') {
      expect(removed.obstacleId).toBe(created.obstacle.obstacleId);
    }
    expect(result.obstacles).toHaveLength(0);
  });

  it('damages destructible terrain without removing it above zero durability', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-terrain-damage',
      seed: 223,
      rulesetVersion: 'combat-team-terrain-durability-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createTerrainField, damageTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:creator', 'alpha', createTerrainField, {
          deploymentSlot: 'back_1',
          speed: 900,
        }),
        combatant('alpha:breaker', 'alpha', damageTerrainField, {
          deploymentSlot: 'back_4',
          speed: 500,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
        }),
      ],
    });

    expect(result.events.find((event) => event.kind === 'terrain_damaged')).toMatchObject({
      kind: 'terrain_damaged',
      actorId: 'alpha:breaker',
      damage: 500,
      durabilityBefore: 1200,
      durabilityAfter: 700,
      destroyed: false,
    });
    expect(result.events.some((event) => event.kind === 'terrain_removed')).toBe(false);
    expect(result.obstacles).toEqual([
      expect.objectContaining({ maximumDurability: 1200, durability: 700 }),
    ]);
  });

  it('applies armour penetration and matching structural resistance tags deterministically', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-terrain-armour',
      seed: 227,
      rulesetVersion: 'combat-team-terrain-materials-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createArmouredTerrainField, seismicTerrainDamage, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:creator', 'alpha', createArmouredTerrainField, {
          deploymentSlot: 'back_1',
          speed: 900,
        }),
        combatant('alpha:breaker', 'alpha', seismicTerrainDamage, {
          deploymentSlot: 'back_4',
          speed: 500,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
        }),
      ],
    });

    expect(result.events.find((event) => event.kind === 'terrain_damaged')).toMatchObject({
      kind: 'terrain_damaged',
      rawDamage: 500,
      armourAbsorbed: 75,
      resistanceBasisPoints: 8000,
      matchedResistanceTags: ['structural.seismic'],
      resolvedDamage: 340,
      damage: 340,
      durabilityBefore: 1200,
      durabilityAfter: 860,
      destroyed: false,
    });
    expect(result.obstacles).toEqual([
      expect.objectContaining({
        materialClass: 'constructed',
        armourClass: 'reinforced',
        massMilliUnits: 2500,
        resistanceTags: ['structural.piercing', 'structural.seismic'],
        durability: 860,
      }),
    ]);
  });

  it('repairs damaged allied dynamic terrain without exceeding its durability cap', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-terrain-repair',
      seed: 228,
      rulesetVersion: 'combat-team-terrain-support-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createTerrainField, damageTerrainField, repairTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:creator', 'alpha', createTerrainField, {
          deploymentSlot: 'back_1',
          speed: 900,
        }),
        combatant('alpha:breaker', 'alpha', damageTerrainField, {
          deploymentSlot: 'back_4',
          speed: 700,
        }),
        combatant('alpha:repairer', 'alpha', repairTerrainField, {
          deploymentSlot: 'front_1',
          speed: 500,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
        }),
      ],
    });

    const damaged = result.events.find((event) => event.kind === 'terrain_damaged');
    const repaired = result.events.find((event) => event.kind === 'terrain_repaired');
    expect(repaired).toMatchObject({
      kind: 'terrain_repaired',
      actorId: 'alpha:repairer',
      fieldKey: 'field.test_stonewall',
      requestedAmount: 300,
      materialClass: 'mineral',
      materialEfficiencyBasisPoints: 8000,
      materialAmountLimit: 300,
      effectiveAmount: 240,
      repairedAmount: 240,
      durabilityBefore: 700,
      durabilityAfter: 940,
      maximumDurability: 1200,
    });
    if (damaged?.kind === 'terrain_damaged' && repaired?.kind === 'terrain_repaired') {
      expect(damaged.sequence).toBeLessThan(repaired.sequence);
      expect(damaged.obstacleId).toBe(repaired.obstacleId);
    }
    expect(result.obstacles).toEqual([
      expect.objectContaining({ maximumDurability: 1200, durability: 940 }),
    ]);
  });

  it('reinforces allied terrain by increasing its durability cap and armour class', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-terrain-reinforce',
      seed: 229,
      rulesetVersion: 'combat-team-terrain-support-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createTerrainField, reinforceTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:creator', 'alpha', createTerrainField, {
          deploymentSlot: 'back_1',
          speed: 900,
        }),
        combatant('alpha:reinforcer', 'alpha', reinforceTerrainField, {
          deploymentSlot: 'front_1',
          speed: 500,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
        }),
      ],
    });

    expect(result.events.find((event) => event.kind === 'terrain_reinforced')).toMatchObject({
      kind: 'terrain_reinforced',
      actorId: 'alpha:reinforcer',
      fieldKey: 'field.test_stonewall',
      requestedAmount: 400,
      materialClass: 'mineral',
      materialEfficiencyBasisPoints: 8000,
      materialAmountLimit: 300,
      effectiveAmount: 300,
      maximumDurabilityLimit: 10000,
      armourClassLimit: 'fortified',
      addedDurability: 300,
      durabilityBefore: 1200,
      durabilityAfter: 1500,
      maximumDurabilityBefore: 1200,
      maximumDurabilityAfter: 1500,
      armourClassBefore: 'fragile',
      armourClassAfter: 'standard',
      armourStepsApplied: 1,
    });
    expect(result.obstacles).toEqual([
      expect.objectContaining({
        maximumDurability: 1500,
        durability: 1500,
        armourClass: 'standard',
      }),
    ]);
  });

  it('caps energy terrain reinforcement at its material durability and armour limits', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.energy-terrain-support-limits',
      seed: 232,
      rulesetVersion: 'combat-team-material-support-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createEnergyTerrainField, reinforceEnergyTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:creator', 'alpha', createEnergyTerrainField, {
          deploymentSlot: 'back_1',
          speed: 900,
        }),
        combatant('alpha:reinforcer', 'alpha', reinforceEnergyTerrainField, {
          deploymentSlot: 'front_1',
          speed: 500,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
        }),
      ],
    });

    expect(result.events.find((event) => event.kind === 'terrain_reinforced')).toMatchObject({
      kind: 'terrain_reinforced',
      materialClass: 'energy',
      requestedAmount: 1000,
      materialEfficiencyBasisPoints: 6000,
      materialAmountLimit: 200,
      effectiveAmount: 200,
      maximumDurabilityLimit: 5000,
      armourClassLimit: 'standard',
      addedDurability: 100,
      maximumDurabilityBefore: 4900,
      maximumDurabilityAfter: 5000,
      armourClassBefore: 'standard',
      armourClassAfter: 'standard',
      armourStepsApplied: 0,
    });
    expect(result.obstacles).toEqual([
      expect.objectContaining({
        materialClass: 'energy',
        maximumDurability: 5000,
        durability: 5000,
        armourClass: 'standard',
      }),
    ]);
  });

  it('emits damage before removing terrain destroyed by structural damage', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-terrain-shatter',
      seed: 224,
      rulesetVersion: 'combat-team-terrain-durability-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createTerrainField, shatterTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:creator', 'alpha', createTerrainField, {
          deploymentSlot: 'back_1',
          speed: 900,
        }),
        combatant('alpha:breaker', 'alpha', shatterTerrainField, {
          deploymentSlot: 'back_4',
          speed: 500,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
        }),
      ],
    });

    const damaged = result.events.find((event) => event.kind === 'terrain_damaged');
    const removed = result.events.find(
      (event) => event.kind === 'terrain_removed' && event.reason === 'destroyed_by_damage',
    );
    expect(damaged).toMatchObject({
      kind: 'terrain_damaged',
      durabilityBefore: 1200,
      durabilityAfter: 0,
      destroyed: true,
    });
    expect(removed).toMatchObject({
      kind: 'terrain_removed',
      actorId: 'alpha:breaker',
      reason: 'destroyed_by_damage',
    });
    if (damaged?.kind === 'terrain_damaged' && removed?.kind === 'terrain_removed') {
      expect(damaged.sequence).toBeLessThan(removed.sequence);
      expect(damaged.obstacleId).toBe(removed.obstacleId);
    }
    expect(result.obstacles).toHaveLength(0);
  });

  it('lets a projectile impact damage and destroy dynamic terrain before reaching its target', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.projectile-terrain-durability',
      seed: 226,
      rulesetVersion: 'combat-team-terrain-durability-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 2, energyPerRound: 200 },
      techniques: [createTerrainField, terrainBreakerProjectile],
      statuses,
      combatants: [
        combatant('alpha:shooter', 'alpha', terrainBreakerProjectile, {
          deploymentSlot: 'back_2',
          speed: 500,
          energy: 0,
        }),
        combatant('beta:creator', 'beta', createTerrainField, {
          deploymentSlot: 'back_2',
          speed: 900,
          energy: 500,
        }),
      ],
    });

    const collision = result.events.find(
      (event) =>
        event.kind === 'projectile_collided' &&
        event.actorId === 'alpha:shooter' &&
        event.round === 2,
    );
    const impact = result.events.find(
      (event) =>
        event.kind === 'projectile_impacted' &&
        event.actorId === 'alpha:shooter' &&
        event.round === 2,
    );
    const damaged = result.events.find(
      (event) => event.kind === 'terrain_damaged' && event.actorId === 'alpha:shooter',
    );
    const removed = result.events.find(
      (event) => event.kind === 'terrain_removed' && event.reason === 'destroyed_by_damage',
    );
    expect(collision).toMatchObject({
      kind: 'projectile_collided',
      targetCombatantId: null,
      intercepted: false,
    });
    expect(impact).toMatchObject({
      kind: 'projectile_impacted',
      targetCombatantId: null,
    });
    expect(damaged).toMatchObject({
      kind: 'terrain_damaged',
      durabilityBefore: 1200,
      durabilityAfter: 0,
      destroyed: true,
    });
    expect(removed).toMatchObject({
      kind: 'terrain_removed',
      reason: 'destroyed_by_damage',
    });
    if (
      impact?.kind === 'projectile_impacted' &&
      damaged?.kind === 'terrain_damaged' &&
      removed?.kind === 'terrain_removed'
    ) {
      expect(impact.obstacleId).toBe(damaged.obstacleId);
      expect(impact.sequence).toBeLessThan(damaged.sequence);
      expect(damaged.sequence).toBeLessThan(removed.sequence);
    }
    expect(result.obstacles).toHaveLength(0);
  });

  it('expires dynamic terrain after its authored round duration', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-terrain-expiry',
      seed: 225,
      rulesetVersion: 'combat-team-dynamic-terrain-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [createExpiringTerrainField, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:geomancer', 'alpha', createExpiringTerrainField, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
        }),
      ],
    });

    const created = result.events.find((event) => event.kind === 'terrain_created');
    const expired = result.events.find(
      (event) => event.kind === 'terrain_removed' && event.reason === 'expired',
    );
    expect(created).toMatchObject({ kind: 'terrain_created', expiresAfterRound: 1 });
    expect(expired).toMatchObject({
      kind: 'terrain_removed',
      fieldKey: 'field.test_stonewall',
      reason: 'expired',
      actionId: null,
      actorId: null,
    });
    expect(result.obstacles).toHaveLength(0);
  });

  it('routes movement around a static movement-blocking obstacle', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.terrain-pathing',
      seed: 223,
      rulesetVersion: 'combat-team-terrain-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [spatialContactStrike, expensiveWait],
      statuses,
      obstacles: [centralRock],
      combatants: [
        combatant('alpha:mover', 'alpha', spatialContactStrike, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'front_2',
          energy: 0,
        }),
      ],
    });
    const movement = result.events.find(
      (event) => event.kind === 'combatant_moved' && event.combatantId === 'alpha:mover',
    );
    expect(movement?.kind).toBe('combatant_moved');
    if (movement?.kind === 'combatant_moved') {
      expect(
        movement.path.every(
          (step) =>
            Math.hypot(
              step.position.xMilliTiles - centralRock.center.xMilliTiles,
              step.position.yMilliTiles - centralRock.center.yMilliTiles,
            ) >=
            centralRock.radiusMilliTiles + 350,
        ),
      ).toBe(true);
      expect(movement.path.some((step) => step.position.yMilliTiles !== 3350)).toBe(true);
      const points = [movement.from, ...movement.path.map((step) => step.position)];
      for (let index = 1; index < points.length; index += 1) {
        const from = points[index - 1]!;
        const to = points[index]!;
        for (let sample = 0; sample <= 10; sample += 1) {
          const progress = sample / 10;
          const x = from.xMilliTiles + (to.xMilliTiles - from.xMilliTiles) * progress;
          const y = from.yMilliTiles + (to.yMilliTiles - from.yMilliTiles) * progress;
          expect(
            Math.hypot(x - centralRock.center.xMilliTiles, y - centralRock.center.yMilliTiles),
          ).toBeGreaterThanOrEqual(centralRock.radiusMilliTiles + 350);
        }
      }
    }
    expect(result.obstacles).toEqual([centralRock]);
    expect(result.events[0]).toMatchObject({
      kind: 'battle_started',
      obstacles: [centralRock],
    });
  });

  it('selects a visible target when the preferred enemy is behind line-of-sight terrain', () => {
    const sightStrike: TeamTechniqueDefinition = {
      ...projectileBolt,
      key: 'technique.test.sight_strike',
      displayName: 'Sight Strike',
      spatialProfileKey: 'spatial.test.sight_strike',
      spatial: {
        targeting: 'unit',
        shape: 'single',
        minimumRangeMilliTiles: 0,
        maximumRangeMilliTiles: 12_000,
        radiusMilliTiles: 650,
        widthMilliTiles: 1300,
        maximumTargets: 1,
        movement: 'hold',
        castTicks: 0,
        recoveryTicks: 1,
        requiresLineOfSight: true,
        friendlyFire: false,
      },
      effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 100 }],
    };
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.line-of-sight-selection',
      seed: 227,
      rulesetVersion: 'combat-team-terrain-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [sightStrike, expensiveWait],
      statuses,
      obstacles: [centralRock],
      combatants: [
        combatant('alpha:observer', 'alpha', sightStrike, {
          deploymentSlot: 'back_2',
        }),
        combatant('beta:blocked', 'beta', expensiveWait, {
          deploymentSlot: 'front_2',
          energy: 0,
          health: 400,
        }),
        combatant('beta:visible', 'beta', expensiveWait, {
          deploymentSlot: 'front_1',
          energy: 0,
          health: 700,
        }),
      ],
    });
    expect(
      result.events.find(
        (event) => event.kind === 'technique_used' && event.actorId === 'alpha:observer',
      ),
    ).toMatchObject({
      kind: 'technique_used',
      primaryTargetId: 'beta:visible',
      targetIds: ['beta:visible'],
    });
  });

  it('ends a projectile on the first projectile-blocking obstacle without damaging the target', () => {
    const longProjectile: TeamTechniqueDefinition = {
      ...projectileBolt,
      key: 'technique.test.terrain_projectile',
      displayName: 'Terrain Projectile',
      spatialProfileKey: 'spatial.test.terrain_projectile',
      spatial: {
        ...projectileBolt.spatial!,
        minimumRangeMilliTiles: 0,
        maximumRangeMilliTiles: 12_000,
        movement: 'hold',
      },
    };
    const projectileRock: TeamBattlefieldObstacle = {
      ...centralRock,
      obstacleId: 'obstacle.test.projectile_rock',
      radiusMilliTiles: 700,
      blocksMovement: false,
      blocksLineOfSight: false,
      blocksProjectiles: true,
    };
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.projectile-terrain-collision',
      seed: 229,
      rulesetVersion: 'combat-team-terrain-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1, energyPerRound: 0 },
      techniques: [longProjectile, expensiveWait],
      statuses,
      obstacles: [projectileRock],
      combatants: [
        combatant('alpha:shooter', 'alpha', longProjectile, {
          deploymentSlot: 'back_2',
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'front_2',
          energy: 0,
        }),
      ],
    });
    expect(result.events.find((event) => event.kind === 'projectile_collided')).toMatchObject({
      kind: 'projectile_collided',
      targetCombatantId: null,
      obstacleId: projectileRock.obstacleId,
      intercepted: false,
    });
    expect(result.events.find((event) => event.kind === 'projectile_impacted')).toMatchObject({
      kind: 'projectile_impacted',
      targetCombatantId: null,
      obstacleId: projectileRock.obstacleId,
    });
    const travelled = result.events.find((event) => event.kind === 'projectile_travelled');
    const collided = result.events.find((event) => event.kind === 'projectile_collided');
    if (travelled?.kind === 'projectile_travelled' && collided?.kind === 'projectile_collided') {
      expect(travelled.path.at(-1)?.position).toEqual(collided.position);
    }
    expect(
      result.events.some(
        (event) => event.kind === 'damage_applied' && event.targetCombatantId === 'beta:target',
      ),
    ).toBe(false);
    expect(
      result.combatants.find((combatant) => combatant.combatantId === 'beta:target')?.health,
    ).toBe(1000);
  });

  it('launches a projectile after casting and lets the first enemy intercept its impact', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.projectile-interception',
      seed: 131,
      rulesetVersion: 'combat-team-projectile-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [projectileBolt, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:shooter', 'alpha', projectileBolt, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('beta:interceptor', 'beta', expensiveWait, {
          deploymentSlot: 'front_2',
          energy: 0,
          health: 1000,
        }),
        combatant('beta:intended', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
          health: 500,
        }),
      ],
    });

    const cast = result.events.find(
      (event) => event.kind === 'cast_started' && event.actorId === 'alpha:shooter',
    );
    const launched = result.events.find((event) => event.kind === 'projectile_launched');
    const travelled = result.events.find((event) => event.kind === 'projectile_travelled');
    const collided = result.events.find((event) => event.kind === 'projectile_collided');
    const impacted = result.events.find((event) => event.kind === 'projectile_impacted');
    const used = result.events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:shooter',
    );

    expect(cast).toMatchObject({
      kind: 'cast_started',
      primaryTargetId: 'beta:intended',
      launchTick: expect.any(Number),
      impactTick: expect.any(Number),
    });
    if (cast?.kind === 'cast_started') expect(cast.impactTick).toBeGreaterThan(cast.launchTick);
    expect(launched).toMatchObject({
      kind: 'projectile_launched',
      intendedTargetId: 'beta:intended',
      collisionMode: 'first_enemy',
    });
    expect(travelled).toMatchObject({
      kind: 'projectile_travelled',
      path: expect.any(Array),
    });
    expect(collided).toMatchObject({
      kind: 'projectile_collided',
      intendedTargetId: 'beta:intended',
      targetCombatantId: 'beta:interceptor',
      intercepted: true,
    });
    expect(impacted).toMatchObject({
      kind: 'projectile_impacted',
      targetCombatantId: 'beta:interceptor',
    });
    expect(used).toMatchObject({
      kind: 'technique_used',
      primaryTargetId: 'beta:interceptor',
      targetIds: ['beta:interceptor'],
    });
    expect(
      [launched, travelled, collided, impacted, used].map((event) => event?.sequence ?? -1),
    ).toEqual(
      [
        ...[launched, travelled, collided, impacted, used].map((event) => event?.sequence ?? -1),
      ].sort((left, right) => left - right),
    );
  });

  it('keeps an already launched projectile alive after its caster is defeated', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.projectile-after-caster-defeat',
      seed: 191,
      rulesetVersion: 'combat-team-projectile-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [projectileBolt, castFinisher],
      statuses,
      combatants: [
        combatant('alpha:shooter', 'alpha', projectileBolt, {
          deploymentSlot: 'back_2',
          speed: 700,
          health: 500,
        }),
        combatant('beta:finisher', 'beta', castFinisher, {
          deploymentSlot: 'back_2',
          speed: 300,
        }),
      ],
    });

    const launch = result.events.find(
      (event) => event.kind === 'projectile_launched' && event.actorId === 'alpha:shooter',
    );
    const defeat = result.events.find(
      (event) => event.kind === 'combatant_defeated' && event.combatantId === 'alpha:shooter',
    );
    const impact = result.events.find(
      (event) => event.kind === 'projectile_impacted' && event.actorId === 'alpha:shooter',
    );
    const use = result.events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:shooter',
    );
    const interruption = result.events.find(
      (event) => event.kind === 'cast_interrupted' && event.actorId === 'alpha:shooter',
    );

    expect(launch).toBeDefined();
    expect(defeat).toBeDefined();
    expect(impact).toBeDefined();
    expect(use).toMatchObject({
      kind: 'technique_used',
      targetIds: ['beta:finisher'],
    });
    expect(interruption).toBeUndefined();
    expect(launch && defeat ? launch.sequence : Number.MAX_SAFE_INTEGER).toBeLessThan(
      defeat?.sequence ?? -1,
    );
    expect(defeat && impact ? defeat.sequence : Number.MAX_SAFE_INTEGER).toBeLessThan(
      impact?.sequence ?? -1,
    );
  });

  it('samples a later movement window and lets a moving enemy cross into the projectile path', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.projectile-moving-interceptor',
      seed: 193,
      rulesetVersion: 'combat-team-projectile-2',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 2, energyPerRound: 200 },
      techniques: [lethalWideProjectileBolt, delayedRunnerStrike, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:shooter', 'alpha', lethalWideProjectileBolt, {
          deploymentSlot: 'back_2',
          speed: 700,
          energy: 100,
        }),
        combatant('alpha:anchor', 'alpha', expensiveWait, {
          deploymentSlot: 'front_3',
          energy: 0,
        }),
        combatant('beta:runner', 'beta', delayedRunnerStrike, {
          deploymentSlot: 'back_1',
          speed: 1000,
          energy: 0,
          health: 500,
        }),
        combatant('beta:intended', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
          health: 400,
        }),
      ],
    });

    const runnerMovement = result.events.find(
      (event) =>
        event.kind === 'combatant_moved' &&
        event.round === 2 &&
        event.combatantId === 'beta:runner',
    );
    const collision = result.events.find(
      (event) => event.kind === 'projectile_collided' && event.actorId === 'alpha:shooter',
    );
    const impact = result.events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:shooter',
    );
    const recoveringWait = result.events.find(
      (event) =>
        event.kind === 'combatant_waited' &&
        event.round === 2 &&
        event.combatantId === 'alpha:shooter',
    );
    const movementInterruption = result.events.find(
      (event) => event.kind === 'movement_interrupted' && event.combatantId === 'beta:runner',
    );

    expect(runnerMovement).toMatchObject({
      kind: 'combatant_moved',
      round: 2,
    });
    expect(collision).toMatchObject({
      kind: 'projectile_collided',
      targetCombatantId: 'beta:runner',
      intercepted: true,
    });
    expect(impact).toMatchObject({
      kind: 'technique_used',
      targetIds: ['beta:runner'],
    });
    expect(recoveringWait).toMatchObject({
      kind: 'combatant_waited',
      reason: 'recovering',
    });
    expect(movementInterruption).toMatchObject({
      kind: 'movement_interrupted',
      reason: 'defeated',
      sourceCombatantId: 'alpha:shooter',
      statusKey: null,
    });
    if (runnerMovement?.kind === 'combatant_moved' && collision?.kind === 'projectile_collided') {
      expect(collision.tick).toBeGreaterThan(runnerMovement.startedAtTick);
      expect(collision.tick).toBeLessThanOrEqual(runnerMovement.completedAtTick);
    }
    if (movementInterruption?.kind === 'movement_interrupted') {
      expect(movementInterruption.path.at(-1)?.tick).toBe(movementInterruption.interruptedAtTick);
      expect(movementInterruption.position).toEqual(movementInterruption.path.at(-1)?.position);
      expect(movementInterruption.actualDistanceMilliTiles).toBeLessThan(
        runnerMovement?.kind === 'combatant_moved'
          ? runnerMovement.distanceMilliTiles
          : Number.MAX_SAFE_INTEGER,
      );
      expect(
        result.combatants.find((combatant) => combatant.combatantId === 'beta:runner')?.position,
      ).toEqual(movementInterruption.position);
    }
  });

  it('replans active movement when a projectile creates terrain inside a later movement window', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.dynamic-terrain-mid-window',
      seed: 193,
      rulesetVersion: 'combat-team-dynamic-terrain-2',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 2, energyPerRound: 200 },
      techniques: [terrainCreatingProjectile, delayedRunnerStrike, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:shooter', 'alpha', terrainCreatingProjectile, {
          deploymentSlot: 'back_2',
          speed: 700,
          energy: 100,
        }),
        combatant('alpha:anchor', 'alpha', expensiveWait, {
          deploymentSlot: 'front_4',
          energy: 0,
        }),
        combatant('beta:runner', 'beta', delayedRunnerStrike, {
          deploymentSlot: 'back_4',
          speed: 250,
          energy: 0,
          health: 400,
        }),
        combatant('beta:follower', 'beta', delayedRunnerStrike, {
          deploymentSlot: 'back_3',
          speed: 425,
          energy: 0,
        }),
      ],
    });

    const created = result.events.find(
      (event) =>
        event.kind === 'terrain_created' && event.fieldKey === 'field.test_projectile_cover',
    );
    const replans = result.events.filter(
      (event) => event.kind === 'movement_replanned' && event.sourceReason === 'terrain_created',
    );

    expect(created).toMatchObject({
      kind: 'terrain_created',
      round: 1,
      actorId: 'alpha:shooter',
      change: 'created',
    });
    expect(replans.length).toBeGreaterThan(0);
    for (const replan of replans) {
      if (replan.kind !== 'movement_replanned' || created?.kind !== 'terrain_created') continue;
      expect(replan.round).toBe(2);
      expect(replan.replannedAtTick).toBe(created.tick);
      expect(replan.sourceCombatantId).toBe('alpha:shooter');
      expect(replan.sourceObstacleId).toBe(created.obstacle.obstacleId);
      const original = result.events.find(
        (event) => event.kind === 'combatant_moved' && event.combatantId === replan.combatantId,
      );
      if (original?.kind === 'combatant_moved') {
        expect(replan.path.filter((step) => step.tick <= replan.replannedAtTick)).toEqual(
          original.path.filter((step) => step.tick <= replan.replannedAtTick),
        );
      }
    }
  });

  it('lets an interrupting status stop a moving combatant without defeating it', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.status-movement-interruption',
      seed: 197,
      rulesetVersion: 'combat-team-movement-interruption-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 2, energyPerRound: 200 },
      techniques: [movementInterruptingBolt, delayedRunnerStrike, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:shooter', 'alpha', movementInterruptingBolt, {
          deploymentSlot: 'back_2',
          speed: 700,
          energy: 100,
        }),
        combatant('alpha:anchor', 'alpha', expensiveWait, {
          deploymentSlot: 'front_3',
          energy: 0,
        }),
        combatant('beta:runner', 'beta', delayedRunnerStrike, {
          deploymentSlot: 'back_1',
          speed: 1000,
          energy: 0,
        }),
        combatant('beta:intended', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
          health: 400,
        }),
      ],
    });

    const interruption = result.events.find(
      (event) => event.kind === 'movement_interrupted' && event.combatantId === 'beta:runner',
    );
    const defeated = result.events.find(
      (event) => event.kind === 'combatant_defeated' && event.combatantId === 'beta:runner',
    );

    expect(interruption).toMatchObject({
      kind: 'movement_interrupted',
      reason: 'status',
      sourceCombatantId: 'alpha:shooter',
      statusKey: 'status.test.staggered',
    });
    expect(defeated).toBeUndefined();
    expect(
      result.combatants.find((combatant) => combatant.combatantId === 'beta:runner'),
    ).toMatchObject({
      health: 1000,
      defeated: false,
      position:
        interruption?.kind === 'movement_interrupted' ? interruption.position : expect.anything(),
    });
  });

  it('replans another mover around a non-defeated combatant stopped by status', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.status-movement-replan',
      seed: 197,
      rulesetVersion: 'combat-team-status-replan-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 2, energyPerRound: 200 },
      techniques: [movementInterruptingBolt, delayedRunnerStrike, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:shooter', 'alpha', movementInterruptingBolt, {
          deploymentSlot: 'back_2',
          speed: 700,
          energy: 100,
        }),
        combatant('alpha:anchor', 'alpha', expensiveWait, {
          deploymentSlot: 'front_3',
          energy: 0,
        }),
        combatant('beta:runner', 'beta', delayedRunnerStrike, {
          deploymentSlot: 'back_1',
          speed: 1000,
          energy: 0,
        }),
        combatant('beta:follower', 'beta', delayedRunnerStrike, {
          deploymentSlot: 'back_3',
          speed: 850,
          energy: 0,
        }),
        combatant('beta:intended', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
          health: 400,
        }),
      ],
    });

    expect(
      result.events.find(
        (event) => event.kind === 'movement_replanned' && event.combatantId === 'beta:follower',
      ),
    ).toMatchObject({
      kind: 'movement_replanned',
      sourceCombatantId: 'beta:runner',
      sourceReason: 'status',
      sourceStatusKey: 'status.test.staggered',
    });
  });

  it('replans another active mover after a defeated combatant releases future reservations', () => {
    const lethalProjectile: TeamTechniqueDefinition = {
      ...wideProjectileBolt,
      key: 'technique.test.replan_lethal_projectile',
      effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 5000 }],
    };
    const combatantInputs = [
      combatant('alpha:shooter', 'alpha', lethalProjectile, {
        deploymentSlot: 'back_2',
        speed: 700,
        energy: 100,
      }),
      combatant('alpha:anchor', 'alpha', expensiveWait, {
        deploymentSlot: 'front_3',
        energy: 0,
      }),
      combatant('beta:blocker', 'beta', delayedRunnerStrike, {
        deploymentSlot: 'back_1',
        speed: 1000,
        energy: 0,
        health: 800,
      }),
      combatant('beta:follower', 'beta', delayedRunnerStrike, {
        deploymentSlot: 'back_3',
        speed: 850,
        energy: 0,
        health: 1000,
      }),
      combatant('beta:intended', 'beta', expensiveWait, {
        deploymentSlot: 'back_2',
        energy: 0,
        health: 400,
      }),
    ];
    const battleInput = {
      battleId: 'battle.team.movement-replan-after-defeat',
      seed: 197,
      rulesetVersion: 'combat-team-movement-replan-1',
      mode: 'pvp' as const,
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 2, energyPerRound: 200 },
      techniques: [lethalProjectile, delayedRunnerStrike, expensiveWait],
      statuses,
      combatants: combatantInputs,
    };
    const result = resolveDeterministicTeamBattle(battleInput);
    const reversed = resolveDeterministicTeamBattle({
      ...battleInput,
      combatants: [...combatantInputs].reverse(),
    });

    expect(reversed.events).toEqual(result.events);
    expect(reversed.combatants).toEqual(result.combatants);

    const replan = result.events.find(
      (event) => event.kind === 'movement_replanned' && event.combatantId === 'beta:follower',
    );
    const followerMovement = result.events.find(
      (event) => event.kind === 'combatant_moved' && event.combatantId === 'beta:follower',
    );
    const blockerInterruption = result.events.find(
      (event) => event.kind === 'movement_interrupted' && event.combatantId === 'beta:blocker',
    );
    expect(blockerInterruption).toMatchObject({
      kind: 'movement_interrupted',
      round: 2,
      reason: 'defeated',
      interruptedAtTick: 9,
    });
    expect(replan).toMatchObject({
      kind: 'movement_replanned',
      round: 2,
      reason: 'occupancy_changed',
      sourceCombatantId: 'beta:blocker',
      sourceReason: 'defeated',
      replannedAtTick: 9,
      newCompletedAtTick: 12,
    });
    if (
      followerMovement?.kind === 'combatant_moved' &&
      blockerInterruption?.kind === 'movement_interrupted' &&
      replan?.kind === 'movement_replanned'
    ) {
      expect(replan.sequence).toBeGreaterThan(blockerInterruption.sequence);
      expect(replan.previousCompletedAtTick).toBe(followerMovement.completedAtTick);
      expect(replan.newCompletedAtTick).toBeLessThan(replan.previousCompletedAtTick);
      expect(replan.distanceMilliTiles).toBeLessThan(followerMovement.distanceMilliTiles);
      expect(replan.path.filter((step) => step.tick <= replan.replannedAtTick)).toEqual(
        followerMovement.path.filter((step) => step.tick <= replan.replannedAtTick),
      );
      expect(replan.path.at(-1)?.position).toEqual(replan.newDestination);
      expect(
        result.combatants.find((combatant) => combatant.combatantId === 'beta:follower')?.position,
      ).toEqual(replan.newDestination);
    }
  });

  it('interrupts, displaces and replans an active movement window after projectile knockback', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.forced-projectile-replan',
      seed: 223,
      rulesetVersion: 'combat-team-forced-movement-2',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 2, energyPerRound: 200 },
      techniques: [forcedProjectile, delayedRunnerStrike, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:shooter', 'alpha', forcedProjectile, {
          deploymentSlot: 'back_2',
          speed: 700,
          energy: 100,
        }),
        combatant('alpha:anchor', 'alpha', expensiveWait, {
          deploymentSlot: 'front_3',
          energy: 0,
        }),
        combatant('beta:runner', 'beta', delayedRunnerStrike, {
          deploymentSlot: 'back_1',
          speed: 1000,
          energy: 0,
          health: 800,
        }),
        combatant('beta:follower', 'beta', delayedRunnerStrike, {
          deploymentSlot: 'back_3',
          speed: 850,
          energy: 0,
        }),
        combatant('beta:intended', 'beta', expensiveWait, {
          deploymentSlot: 'back_2',
          energy: 0,
          health: 400,
        }),
      ],
    });

    const interruption = result.events.find(
      (event) => event.kind === 'movement_interrupted' && event.combatantId === 'beta:runner',
    );
    const displacement = result.events.find(
      (event) => event.kind === 'forced_movement_applied' && event.combatantId === 'beta:runner',
    );
    const replan = result.events.find(
      (event) => event.kind === 'movement_replanned' && event.combatantId === 'beta:follower',
    );

    expect(interruption).toMatchObject({
      kind: 'movement_interrupted',
      reason: 'forced_displacement',
      round: 2,
    });
    expect(displacement).toMatchObject({
      kind: 'forced_movement_applied',
      mode: 'push',
      requestedDistanceMilliTiles: 800,
      movementWindowId: expect.any(String),
      round: 2,
    });
    expect(replan).toMatchObject({
      kind: 'movement_replanned',
      sourceCombatantId: 'beta:runner',
      sourceReason: 'forced_displacement',
      round: 2,
    });
    if (
      interruption?.kind === 'movement_interrupted' &&
      displacement?.kind === 'forced_movement_applied' &&
      replan?.kind === 'movement_replanned'
    ) {
      expect(interruption.sequence).toBeLessThan(displacement.sequence);
      expect(displacement.sequence).toBeLessThan(replan.sequence);
      expect(displacement.from).toEqual(interruption.position);
      expect(
        result.combatants.find((entry) => entry.combatantId === 'beta:runner')?.position,
      ).toEqual(displacement.to);
    }
  });

  it('overlaps cast windows and lets an interrupting status cancel a pending impact', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.cast-interruption',
      seed: 71,
      rulesetVersion: 'combat-team-cast-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 2, energyPerRound: 0 },
      techniques: [longCastStrike, interruptingStrike],
      statuses,
      combatants: [
        combatant('alpha:channeler', 'alpha', longCastStrike, {
          speed: 500,
          energy: 500,
        }),
        combatant('beta:interrupter', 'beta', interruptingStrike, {
          speed: 400,
          energy: 500,
        }),
      ],
    });

    const longStart = result.events.find(
      (event) => event.kind === 'cast_started' && event.actorId === 'alpha:channeler',
    );
    const interruptImpact = result.events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'beta:interrupter',
    );
    const interruption = result.events.find(
      (event) => event.kind === 'cast_interrupted' && event.actorId === 'alpha:channeler',
    );
    const longImpact = result.events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:channeler',
    );
    const longRecovery = result.events.find(
      (event) => event.kind === 'recovery_completed' && event.actorId === 'alpha:channeler',
    );

    expect(longStart).toMatchObject({
      kind: 'cast_started',
      energyBefore: 500,
      energyAfter: 300,
      startedAtTick: 0,
      impactTick: 20,
    });
    expect(interruptImpact).toMatchObject({
      kind: 'technique_used',
      impactTick: 2,
    });
    expect(interruption).toMatchObject({
      kind: 'cast_interrupted',
      reason: 'status',
      sourceCombatantId: 'beta:interrupter',
      statusKey: 'status.test.staggered',
      interruptedAtTick: 2,
    });
    expect(longImpact).toBeUndefined();
    expect(longRecovery).toMatchObject({
      kind: 'recovery_completed',
      tick: 28,
      interrupted: true,
    });
    expect(
      result.combatants.find((combatant) => combatant.combatantId === 'alpha:channeler')?.energy,
    ).toBe(300);
    expect(
      result.events.filter(
        (event) => event.kind === 'cast_started' && event.actorId === 'alpha:channeler',
      ),
    ).toHaveLength(1);
  });

  it('emits authoritative deployment coordinates and movement before a range-bound technique', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.spatial-movement',
      seed: 13,
      rulesetVersion: 'combat-team-spatial-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [spatialContactStrike, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:actor', 'alpha', spatialContactStrike, {
          deploymentSlot: 'back_1',
          speed: 500,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'front_1',
          energy: 0,
        }),
      ],
    });

    const started = result.events.find((event) => event.kind === 'battle_started');
    const moved = result.events.find((event) => event.kind === 'combatant_moved');
    const used = result.events.find((event) => event.kind === 'technique_used');
    expect(started).toMatchObject({
      kind: 'battle_started',
      deployments: expect.arrayContaining([
        expect.objectContaining({
          combatantId: 'alpha:actor',
          slotKey: 'back_1',
          position: { xMilliTiles: 1950, yMilliTiles: 1200 },
        }),
        expect.objectContaining({
          combatantId: 'beta:target',
          slotKey: 'front_1',
          position: { xMilliTiles: 8500, yMilliTiles: 1200 },
        }),
      ]),
    });
    expect(moved).toMatchObject({
      kind: 'combatant_moved',
      combatantId: 'alpha:actor',
      techniqueKey: spatialContactStrike.key,
      from: { xMilliTiles: 1950, yMilliTiles: 1200 },
      distanceMilliTiles: expect.any(Number),
      durationTicks: expect.any(Number),
    });
    expect(moved && used ? moved.sequence : Number.MAX_SAFE_INTEGER).toBeLessThan(
      used?.sequence ?? -1,
    );
    expect(
      result.combatants.find((entry) => entry.combatantId === 'alpha:actor')?.position,
    ).toEqual(moved?.kind === 'combatant_moved' ? moved.to : null);
    if (moved?.kind === 'combatant_moved') {
      expect(moved.path).toHaveLength(moved.durationTicks);
      expect(moved.path[0]?.tick).toBe(moved.startedAtTick + 1);
      expect(moved.path.at(-1)).toEqual({
        tick: moved.completedAtTick,
        position: moved.to,
      });
    }
    if (used?.kind === 'technique_used') {
      expect(used.castStartedAtTick).toBe(
        moved?.kind === 'combatant_moved' ? moved.completedAtTick : 0,
      );
      expect(used.impactTick).toBe(used.castStartedAtTick + 2);
      expect(used.recoveryCompletedAtTick).toBe(used.impactTick + 7);
      expect(result.ticksCompleted).toBeGreaterThanOrEqual(used.recoveryCompletedAtTick);
    }
  });

  it('plans opposing movement concurrently and keeps every shared tick collision-free', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.concurrent-movement',
      seed: 31,
      rulesetVersion: 'combat-team-concurrent-movement-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [spatialContactStrike],
      statuses,
      combatants: [
        combatant('alpha:mover', 'alpha', spatialContactStrike, {
          deploymentSlot: 'front_2',
          speed: 650,
        }),
        combatant('beta:mover', 'beta', spatialContactStrike, {
          deploymentSlot: 'front_2',
          speed: 500,
        }),
      ],
    });

    const movements = result.events.filter((event) => event.kind === 'combatant_moved');
    expect(movements).toHaveLength(2);
    expect(new Set(movements.map((event) => event.startedAtTick))).toEqual(new Set([0]));
    expect(new Set(movements.map((event) => event.movementWindowId)).size).toBe(1);
    expect(movements.map((event) => event.reservationPriority).sort((a, b) => a - b)).toEqual([
      0, 1,
    ]);

    const positionAtTick = (
      movement: (typeof movements)[number],
      tick: number,
    ): TeamBattlefieldPosition => {
      const step = [...movement.path].reverse().find((candidate) => candidate.tick <= tick);
      return step?.position ?? movement.from;
    };
    const finalTick = Math.max(...movements.map((movement) => movement.completedAtTick));
    for (let tick = 0; tick <= finalTick; tick += 1) {
      const alpha = positionAtTick(movements[0]!, tick);
      const beta = positionAtTick(movements[1]!, tick);
      expect(
        Math.hypot(alpha.xMilliTiles - beta.xMilliTiles, alpha.yMilliTiles - beta.yMilliTiles),
      ).toBeGreaterThanOrEqual(700);
    }

    const castStarts = result.events.filter((event) => event.kind === 'cast_started');
    expect(castStarts).toHaveLength(2);
    expect(new Set(castStarts.map((event) => event.startedAtTick))).toEqual(new Set([finalTick]));
  });

  it('collects line, cone, circle and ring targets from authoritative coordinates', () => {
    const expectedByShape = {
      line: ['beta:a-center'],
      cone: ['beta:a-center', 'beta:b-upper', 'beta:c-lower'],
      circle: ['beta:a-center', 'beta:b-upper'],
      ring: ['beta:a-center', 'beta:b-upper', 'beta:c-lower'],
    } as const;

    for (const shape of ['line', 'cone', 'circle', 'ring'] as const) {
      const active = spatialAreaTechnique(`technique.test.${shape}`, shape);
      const result = resolveDeterministicTeamBattle({
        battleId: `battle.team.geometry:${shape}`,
        seed: 71,
        rulesetVersion: 'combat-team-geometry-1',
        mode: 'pve',
        teams: pveTeams,
        rules: { ...rules, maximumRounds: 1 },
        techniques: [active, expensiveWait],
        statuses,
        combatants: [
          combatant('alpha:actor', 'alpha', active, {
            deploymentSlot: 'front_2',
            speed: 500,
          }),
          combatant('beta:a-center', 'beta', expensiveWait, {
            deploymentSlot: 'front_2',
            energy: 0,
          }),
          combatant('beta:b-upper', 'beta', expensiveWait, {
            deploymentSlot: 'front_1',
            energy: 0,
          }),
          combatant('beta:c-lower', 'beta', expensiveWait, {
            deploymentSlot: 'front_3',
            energy: 0,
          }),
        ],
      });
      const use = result.events.find(
        (event) => event.kind === 'technique_used' && event.actorId === 'alpha:actor',
      );
      expect(use).toMatchObject({
        kind: 'technique_used',
        primaryTargetId: 'beta:a-center',
        targetIds: expectedByShape[shape],
      });
    }
  });

  it('routes movement ticks around an occupied position without overlapping the blocker', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.path-reservation',
      seed: 73,
      rulesetVersion: 'combat-team-path-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [spatialContactStrike, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:actor', 'alpha', spatialContactStrike, {
          deploymentSlot: 'back_2',
          speed: 700,
        }),
        combatant('alpha:blocker', 'alpha', expensiveWait, {
          deploymentSlot: 'front_2',
          energy: 0,
        }),
        combatant('beta:target', 'beta', expensiveWait, {
          deploymentSlot: 'front_2',
          energy: 0,
        }),
      ],
    });
    const moved = result.events.find(
      (event) => event.kind === 'combatant_moved' && event.combatantId === 'alpha:actor',
    );
    expect(moved?.kind).toBe('combatant_moved');
    if (moved?.kind === 'combatant_moved') {
      const blocker = { xMilliTiles: 3500, yMilliTiles: 3350 };
      expect(
        moved.path.every(
          (step) =>
            Math.hypot(
              step.position.xMilliTiles - blocker.xMilliTiles,
              step.position.yMilliTiles - blocker.yMilliTiles,
            ) >= 700,
        ),
      ).toBe(true);
      expect(moved.path.map((step) => step.tick)).toEqual(
        Array.from({ length: moved.durationTicks }, (_, index) => moved.startedAtTick + index + 1),
      );
    }
  });

  it('derives target preferences and default deployment slots from stable team presets', () => {
    expect(
      Array.from({ length: 4 }, (_, ordinal) => teamTargetPreferenceForTactic('balanced', ordinal)),
    ).toEqual(['lowest_health', 'lowest_id', 'highest_health', 'lowest_health']);
    expect(teamTargetPreferenceForTactic('focus_fire', 3)).toBe('lowest_health');
    expect(teamTargetPreferenceForTactic('break_frontline', 2)).toBe('highest_health');
    expect(teamTargetPreferenceForTactic('controlled_advance', 1)).toBe('lowest_id');
    expect(Array.from({ length: 4 }, (_, ordinal) => defaultTeamDeploymentSlot(ordinal))).toEqual([
      'front_1',
      'front_2',
      'front_3',
      'front_4',
    ]);
  });

  it('selects single targets by stable IDs and health rather than client array order', () => {
    const roster = [
      combatant('alpha:actor', 'alpha', tailSweep),
      combatant('alpha:ally', 'alpha', rally, { health: 400 }),
      combatant('beta:zeta', 'beta', expensiveWait, { health: 900 }),
      combatant('beta:alpha', 'beta', expensiveWait, { health: 900 }),
    ];

    expect(resolveTeamTargets('alpha:actor', 'single_enemy', 'lowest_id', roster)).toEqual([
      'beta:alpha',
    ]);
    expect(
      resolveTeamTargets('alpha:actor', 'single_enemy', 'lowest_id', [...roster].reverse()),
    ).toEqual(['beta:alpha']);
    expect(resolveTeamTargets('alpha:actor', 'single_ally', 'lowest_health', roster)).toEqual([
      'alpha:ally',
    ]);
  });

  it('keeps party-wide support inside the actor party even when another party shares the side', () => {
    const roster = [
      combatant('alpha:party-a:leader', 'alpha', partyBarrier, { partyId: 'party:a' }),
      combatant('alpha:party-a:ally', 'alpha', expensiveWait, { partyId: 'party:a' }),
      combatant('alpha:party-b:ally', 'alpha', expensiveWait, { partyId: 'party:b' }),
      combatant('beta:enemy', 'beta', expensiveWait),
    ];

    expect(
      resolveTeamTargets('alpha:party-a:leader', 'all_party_allies', 'lowest_id', roster),
    ).toEqual(['alpha:party-a:ally', 'alpha:party-a:leader']);
    expect(resolveTeamTargets('alpha:party-a:leader', 'all_allies', 'lowest_id', roster)).toEqual([
      'alpha:party-a:ally',
      'alpha:party-a:leader',
      'alpha:party-b:ally',
    ]);
  });

  it('makes friendly support accuracy immune to offensive accuracy penalties', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.friendly-accuracy',
      seed: 17,
      rulesetVersion: 'combat-team-2',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [partyBarrier, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:support', 'alpha', partyBarrier, {
          partyId: 'party:alpha',
          statuses: [{ statusKey: 'status.test.accuracy_down', remainingRounds: 2, stacks: 1 }],
        }),
        combatant('alpha:ally', 'alpha', expensiveWait, {
          partyId: 'party:alpha',
          energy: 0,
        }),
        combatant('beta:enemy', 'beta', expensiveWait, { energy: 0 }),
      ],
    });

    const rolls = result.events.filter(
      (event) => event.kind === 'target_roll' && event.actorId === 'alpha:support',
    );
    expect(rolls).toHaveLength(2);
    expect(
      rolls.every(
        (event) => event.kind === 'target_roll' && event.accuracyBasisPoints === 10000 && event.hit,
      ),
    ).toBe(true);
    expect(
      result.combatants
        .filter((entry) => entry.side === 'alpha')
        .every((entry) => entry.barrier === 200),
    ).toBe(true);
  });

  it('protects newly created barrier from decay during its creation round', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.delayed-barrier-decay',
      seed: 21,
      rulesetVersion: 'combat-team-2',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 2, energyPerRound: 0 },
      techniques: [partyBarrier, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:support', 'alpha', partyBarrier, { partyId: 'party:alpha' }),
        combatant('beta:enemy', 'beta', expensiveWait, { energy: 0 }),
      ],
      balance,
    });

    expect(
      result.events.some(
        (event) =>
          event.kind === 'barrier_changed' &&
          event.techniqueKey === 'system.barrier_decay' &&
          event.round === 1,
      ),
    ).toBe(false);
    expect(
      result.events.find(
        (event) =>
          event.kind === 'barrier_changed' &&
          event.techniqueKey === 'system.barrier_decay' &&
          event.round === 2,
      ),
    ).toMatchObject({ before: 200, after: 100 });
    expect(result.combatants.find((entry) => entry.combatantId === 'alpha:support')?.barrier).toBe(
      100,
    );
  });

  it('uses healing conditionally and falls through to an attack when support is unnecessary', () => {
    const build = (
      health: number,
      behaviorProfileKey: NonNullable<TeamCombatantInput['behaviorProfileKey']>,
    ) =>
      resolveDeterministicTeamBattle({
        battleId: `battle.team.conditional-support:${health}:${behaviorProfileKey}`,
        seed: 23,
        rulesetVersion: 'combat-team-2',
        mode: 'pve' as const,
        teams: pveTeams,
        rules: { ...rules, maximumRounds: 1 },
        techniques: [partyHeal, tailSweep, expensiveWait],
        statuses,
        combatants: [
          combatant('alpha:support', 'alpha', partyHeal, {
            partyId: 'party:alpha',
            behaviorProfileKey,
            health,
            techniqueKeys: [partyHeal.key, tailSweep.key],
            strategy: [
              { techniqueKey: tailSweep.key, targetPreference: 'lowest_health' },
              { techniqueKey: partyHeal.key, targetPreference: 'lowest_health' },
            ],
          }),
          combatant('beta:enemy', 'beta', expensiveWait, { energy: 0 }),
        ],
      });

    const healthyUse = build(1000, 'support').events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:support',
    );
    const injuredUse = build(600, 'support').events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:support',
    );
    const strikerUse = build(600, 'striker').events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:support',
    );
    expect(healthyUse).toMatchObject({ techniqueKey: tailSweep.key });
    expect(injuredUse).toMatchObject({
      techniqueKey: partyHeal.key,
      behaviorProfileKey: 'support',
      utilityScore: expect.any(Number),
    });
    expect(strikerUse).toMatchObject({
      techniqueKey: tailSweep.key,
      behaviorProfileKey: 'striker',
      utilityScore: expect.any(Number),
    });
  });

  it('rechecks support usefulness at action time to avoid redundant party barriers', () => {
    const supportBuild = (combatantId: string): TeamCombatantInput =>
      combatant(combatantId, 'alpha', partyBarrier, {
        partyId: 'party:alpha',
        techniqueKeys: [partyBarrier.key, tailSweep.key],
        strategy: [
          { techniqueKey: partyBarrier.key, targetPreference: 'lowest_health' },
          { techniqueKey: tailSweep.key, targetPreference: 'lowest_health' },
        ],
      });
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.no-redundant-barrier',
      seed: 29,
      rulesetVersion: 'combat-team-2',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [partyBarrier, tailSweep, expensiveWait],
      statuses,
      combatants: [
        supportBuild('alpha:a'),
        supportBuild('alpha:b'),
        combatant('beta:enemy', 'beta', expensiveWait, { energy: 0 }),
      ],
    });

    expect(
      result.events.filter(
        (event) => event.kind === 'technique_used' && event.techniqueKey === partyBarrier.key,
      ),
    ).toHaveLength(1);
    expect(
      result.events.filter(
        (event) => event.kind === 'technique_used' && event.techniqueKey === tailSweep.key,
      ),
    ).toHaveLength(1);
    expect(
      result.events.filter(
        (event) => event.kind === 'cast_interrupted' && event.reason === 'no_longer_useful',
      ),
    ).toHaveLength(0);
  });

  it('classifies resource waits separately from intentional utility idling', () => {
    const resourceBlocked = resolveDeterministicTeamBattle({
      battleId: 'battle.team.wait-diagnostics:energy',
      seed: 31,
      rulesetVersion: 'combat-team-3',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:energy-blocked', 'alpha', expensiveWait, { energy: 0 }),
        combatant('beta:energy-blocked', 'beta', expensiveWait, { energy: 0 }),
      ],
    });
    const intentionalIdle = resolveDeterministicTeamBattle({
      battleId: 'battle.team.wait-diagnostics:not-useful',
      seed: 32,
      rulesetVersion: 'combat-team-3',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [partyHeal, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:healthy-support', 'alpha', partyHeal, {
          behaviorProfileKey: 'support',
          techniqueKeys: [partyHeal.key],
          strategy: [{ techniqueKey: partyHeal.key, targetPreference: 'lowest_health' }],
        }),
        combatant('beta:energy-blocked', 'beta', expensiveWait, { energy: 0 }),
      ],
    });

    expect(
      resourceBlocked.events.find(
        (event) =>
          event.kind === 'combatant_waited' && event.combatantId === 'alpha:energy-blocked',
      ),
    ).toMatchObject({
      reason: 'no_legal_technique',
      cooldownBlockedTechniqueCount: 0,
      energyBlockedTechniqueCount: 1,
      notUsefulTechniqueCount: 0,
      legalTechniqueCount: 0,
    });
    expect(
      intentionalIdle.events.find(
        (event) =>
          event.kind === 'combatant_waited' && event.combatantId === 'alpha:healthy-support',
      ),
    ).toMatchObject({
      reason: 'no_legal_technique',
      cooldownBlockedTechniqueCount: 0,
      energyBlockedTechniqueCount: 0,
      notUsefulTechniqueCount: 1,
      legalTechniqueCount: 0,
    });
  });

  it('keeps exact initiative mirrors neutral across deterministic seeds', () => {
    let alphaWins = 0;
    let betaWins = 0;
    for (let seed = 1; seed <= 60; seed += 1) {
      const result = resolveDeterministicTeamBattle({
        battleId: `battle.team.initiative-mirror:${seed}`,
        seed,
        rulesetVersion: 'combat-team-3',
        mode: 'pvp',
        teams: pvpTeams,
        rules: { ...rules, maximumRounds: 6 },
        techniques: [tailSweep],
        statuses,
        balance,
        combatants: [
          combatant('alpha:mirror', 'alpha', tailSweep),
          combatant('beta:mirror', 'beta', tailSweep),
        ],
      });
      if (result.winnerSide === 'alpha') alphaWins += 1;
      if (result.winnerSide === 'beta') betaWins += 1;
    }

    expect(alphaWins + betaWins).toBe(60);
    expect(alphaWins).toBeGreaterThanOrEqual(20);
    expect(alphaWins).toBeLessThanOrEqual(40);
  });

  it('emits one deterministic target and status outcome per living enemy for an area attack', () => {
    const input = {
      battleId: 'battle.team.area',
      seed: 20260726,
      rulesetVersion: 'combat-team-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [tailSweep, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:sweeper', 'alpha', tailSweep, { speed: 500 }),
        combatant('alpha:idle', 'alpha', expensiveWait, { energy: 0 }),
        combatant('beta:first', 'beta', expensiveWait, { energy: 0 }),
        combatant('beta:second', 'beta', expensiveWait, { energy: 0 }),
      ],
    } as const;

    const first = resolveDeterministicTeamBattle(input);
    const replay = resolveDeterministicTeamBattle(input);

    expect(first).toEqual(replay);
    expect(
      first.events.filter(
        (event) => event.kind === 'target_roll' && event.actorId === 'alpha:sweeper',
      ),
    ).toHaveLength(2);
    expect(
      first.events.filter(
        (event) => event.kind === 'damage_applied' && event.techniqueKey === tailSweep.key,
      ),
    ).toHaveLength(2);
    expect(
      first.events.filter(
        (event) => event.kind === 'status_roll' && event.statusKey === 'status.test.staggered',
      ),
    ).toHaveLength(2);
    expect(
      first.combatants
        .filter((entry) => entry.side === 'beta')
        .every((entry) =>
          entry.statuses.some((status) => status.statusKey === 'status.test.staggered'),
        ),
    ).toBe(true);
  });

  it('applies an all-allies support effect once to every living ally in stable order', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.rally',
      seed: 42,
      rulesetVersion: 'combat-team-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [rally, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:leader', 'alpha', rally, { speed: 500 }),
        combatant('alpha:wing', 'alpha', expensiveWait, { energy: 0 }),
        combatant('beta:first', 'beta', expensiveWait, { energy: 0 }),
        combatant('beta:second', 'beta', expensiveWait, { energy: 0 }),
      ],
    });

    const use = result.events.find(
      (event) => event.kind === 'technique_used' && event.actorId === 'alpha:leader',
    );
    expect(use).toMatchObject({
      kind: 'technique_used',
      targetIds: ['alpha:leader', 'alpha:wing'],
    });
    expect(
      result.events.filter(
        (event) => event.kind === 'status_changed' && event.statusKey === 'status.test.rally',
      ),
    ).toHaveLength(2);
  });

  it('lets surviving combatants act after an ally is defeated and wins only after the whole team falls', () => {
    const finisher: TeamTechniqueDefinition = {
      key: 'technique.test.finisher',
      displayName: 'Finisher',
      energyCost: 0,
      accuracyBasisPoints: 10000,
      cooldownRounds: 0,
      priority: 100,
      targetPattern: 'single_enemy',
      effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 1000 }],
    };
    const counter: TeamTechniqueDefinition = {
      key: 'technique.test.counter',
      displayName: 'Counter',
      energyCost: 0,
      accuracyBasisPoints: 10000,
      cooldownRounds: 0,
      priority: 10,
      targetPattern: 'single_enemy',
      effects: [{ kind: 'deal_damage', targetPattern: 'single_enemy', power: 200 }],
    };
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.full-defeat',
      seed: 9,
      rulesetVersion: 'combat-team-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 3, energyPerRound: 0 },
      techniques: [finisher, counter, expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:finisher', 'alpha', finisher, { attack: 1000, speed: 500 }),
        combatant('alpha:idle', 'alpha', expensiveWait, { energy: 0 }),
        combatant('beta:first', 'beta', counter, {
          maximumHealth: 300,
          health: 300,
          speed: 100,
        }),
        combatant('beta:second', 'beta', counter, {
          maximumHealth: 1500,
          health: 1500,
          speed: 200,
        }),
      ],
    });

    const firstDefeatSequence = result.events.findIndex(
      (event) => event.kind === 'combatant_defeated' && event.combatantId === 'beta:first',
    );
    const survivorActionSequence = result.events.findIndex(
      (event) => event.kind === 'technique_used' && event.actorId === 'beta:second',
    );
    expect(firstDefeatSequence).toBeGreaterThan(-1);
    expect(survivorActionSequence).toBeGreaterThan(firstDefeatSequence);
    expect(result.winnerSide).toBe('alpha');
    expect(result.reason).toBe('team_defeated');
    expect(
      result.combatants
        .filter((combatant) => combatant.side === 'beta')
        .every((entry) => entry.defeated),
    ).toBe(true);
  });

  it('supports a deterministic four-versus-four player battle with four stable area targets', () => {
    const alpha = [
      combatant('alpha:01', 'alpha', tailSweep, { speed: 500 }),
      combatant('alpha:02', 'alpha', expensiveWait, { energy: 0 }),
      combatant('alpha:03', 'alpha', expensiveWait, { energy: 0 }),
      combatant('alpha:04', 'alpha', expensiveWait, { energy: 0 }),
    ];
    const beta = Array.from({ length: 4 }, (_, index) =>
      combatant(`beta:${String(index + 1).padStart(2, '0')}`, 'beta', expensiveWait, {
        energy: 0,
      }),
    );
    const input = {
      battleId: 'battle.team.pvp-four-versus-four',
      seed: 44,
      rulesetVersion: 'combat-team-1',
      mode: 'pvp',
      teams: pvpTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [tailSweep, expensiveWait],
      statuses,
      combatants: [...alpha, ...beta],
    } as const;

    const first = resolveDeterministicTeamBattle(input);
    const replay = resolveDeterministicTeamBattle({
      ...input,
      combatants: [...input.combatants].reverse(),
    });
    const started = first.events[0];

    expect(first.events).toEqual(replay.events);
    expect(started).toMatchObject({
      kind: 'battle_started',
      mode: 'pvp',
      alphaController: 'player',
      alphaOwnerId: 'player:alpha',
      betaController: 'player',
      betaOwnerId: 'player:beta',
    });
    expect(
      first.events.filter((event) => event.kind === 'target_roll' && event.actorId === 'alpha:01'),
    ).toHaveLength(4);
  });

  it('persists predefined tactics and explicit 4x2 deployment slots in the opening event', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.authoritative-deployment',
      seed: 51,
      rulesetVersion: 'combat-team-3',
      mode: 'pvp',
      teams: [
        { ...pvpTeams[0], tacticKey: 'focus_fire' },
        { ...pvpTeams[1], tacticKey: 'controlled_advance' },
      ],
      rules: { ...rules, maximumRounds: 1 },
      techniques: [expensiveWait],
      statuses,
      combatants: [
        combatant('alpha:01', 'alpha', expensiveWait, {
          energy: 0,
          deploymentSlot: 'front_2',
        }),
        combatant('alpha:02', 'alpha', expensiveWait, {
          energy: 0,
          deploymentSlot: 'back_3',
        }),
        combatant('beta:01', 'beta', expensiveWait, {
          energy: 0,
          deploymentSlot: 'front_1',
        }),
      ],
    });

    expect(result.events[0]).toMatchObject({
      kind: 'battle_started',
      alphaTacticKey: 'focus_fire',
      betaTacticKey: 'controlled_advance',
      deployments: [
        { combatantId: 'alpha:01', side: 'alpha', slotKey: 'front_2' },
        { combatantId: 'alpha:02', side: 'alpha', slotKey: 'back_3' },
        { combatantId: 'beta:01', side: 'beta', slotKey: 'front_1' },
      ],
    });
  });

  it('rejects duplicate player deployment slots before combat resolution', () => {
    expect(() =>
      resolveDeterministicTeamBattle({
        battleId: 'battle.team.duplicate-deployment',
        seed: 52,
        rulesetVersion: 'combat-team-3',
        mode: 'pvp',
        teams: pvpTeams,
        rules,
        techniques: [expensiveWait],
        statuses,
        combatants: [
          combatant('alpha:01', 'alpha', expensiveWait, { deploymentSlot: 'front_1' }),
          combatant('alpha:02', 'alpha', expensiveWait, { deploymentSlot: 'front_1' }),
          combatant('beta:01', 'beta', expensiveWait, { deploymentSlot: 'front_1' }),
        ],
      }),
    ).toThrowError(/same deployment slot/);
  });

  it('supports a bounded four-versus-twelve PvE encounter with one outcome per computer enemy', () => {
    const playerCombatants = [
      combatant('alpha:01', 'alpha', tailSweep, { speed: 500 }),
      combatant('alpha:02', 'alpha', expensiveWait, { energy: 0 }),
      combatant('alpha:03', 'alpha', expensiveWait, { energy: 0 }),
      combatant('alpha:04', 'alpha', expensiveWait, { energy: 0 }),
    ];
    const computerCombatants = Array.from({ length: 12 }, (_, index) =>
      combatant(`beta:${String(index + 1).padStart(2, '0')}`, 'beta', expensiveWait, {
        energy: 0,
      }),
    );
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.pve-four-versus-twelve',
      seed: 412,
      rulesetVersion: 'combat-team-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [tailSweep, expensiveWait],
      statuses,
      combatants: [...playerCombatants, ...computerCombatants],
    });

    expect(result.mode).toBe('pve');
    expect(result.combatants).toHaveLength(16);
    expect(
      result.events.filter((event) => event.kind === 'target_roll' && event.actorId === 'alpha:01'),
    ).toHaveLength(12);
    expect(
      result.events.filter(
        (event) => event.kind === 'damage_applied' && event.techniqueKey === tailSweep.key,
      ),
    ).toHaveLength(12);
  });

  it('selects canonical battlefield profiles from bounded roster sizes', () => {
    const roster = (alpha: number, beta: number) => [
      ...Array.from({ length: alpha }, () => ({ side: 'alpha' as const })),
      ...Array.from({ length: beta }, () => ({ side: 'beta' as const })),
    ];

    expect(teamBattlefieldForRoster(roster(1, 1))).toMatchObject({
      profileKey: 'battlefield.compact',
      widthMilliTiles: 9000,
      heightMilliTiles: 7000,
    });
    expect(teamBattlefieldForRoster(roster(4, 4))).toMatchObject({
      profileKey: 'battlefield.standard',
      widthMilliTiles: 12000,
      heightMilliTiles: 9000,
    });
    expect(teamBattlefieldForRoster(roster(4, 8))).toMatchObject({
      profileKey: 'battlefield.large',
      widthMilliTiles: 14000,
      heightMilliTiles: 11000,
    });
    expect(teamBattlefieldForRoster(roster(4, 16))).toMatchObject({
      profileKey: 'battlefield.horde',
      widthMilliTiles: 16000,
      heightMilliTiles: 13000,
    });
  });

  it('snapshots an explicitly selected horde battlefield without scaling technique ranges', () => {
    const combatants = [
      ...Array.from({ length: 4 }, (_, index) =>
        combatant(`alpha:${index}`, 'alpha', expensiveWait, { energy: 0 }),
      ),
      ...Array.from({ length: 16 }, (_, index) =>
        combatant(`beta:${index}`, 'beta', expensiveWait, { energy: 0 }),
      ),
    ];
    const battlefield = teamBattlefieldForRoster(combatants);
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.horde-profile',
      seed: 416,
      rulesetVersion: 'combat-team-behavior-1',
      mode: 'pve',
      teams: pveTeams,
      rules: { ...rules, maximumRounds: 1 },
      techniques: [expensiveWait],
      statuses,
      combatants,
      battlefield,
    });

    expect(result.battlefield).toEqual(battlefield);
    expect(result.events[0]).toMatchObject({ kind: 'battle_started', battlefield });
    expect(
      result.events[0]?.kind === 'battle_started'
        ? result.events[0].deployments.every(
            (deployment) =>
              deployment.position.xMilliTiles >= 450 &&
              deployment.position.xMilliTiles <= battlefield.widthMilliTiles - 450 &&
              deployment.position.yMilliTiles >= 450 &&
              deployment.position.yMilliTiles <= battlefield.heightMilliTiles - 450,
          )
        : false,
    ).toBe(true);
  });

  it('continues beyond the legacy round cap and applies overtime on the tick clock', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.continuous-timeline',
      seed: 417,
      rulesetVersion: 'combat-team-continuous-1',
      mode: 'pve',
      teams: pveTeams,
      rules: {
        ...rules,
        maximumRounds: 1,
        timelineMode: 'continuous',
        upkeepIntervalTicks: 10,
        maximumSimulationTicks: 200,
      },
      techniques: [tailSweep, expensiveWait],
      statuses,
      balance,
      combatants: [
        combatant('alpha:continuous', 'alpha', tailSweep, { speed: 700 }),
        combatant('beta:continuous', 'beta', expensiveWait, {
          energy: 0,
          barrier: 300,
        }),
      ],
    });

    expect(result.reason).toBe('team_defeated');
    expect(result.winnerSide).toBe('alpha');
    expect(result.roundsCompleted).toBeGreaterThan(1);
    expect(result.ticksCompleted).toBeLessThanOrEqual(200);
    expect(result.events[0]).toMatchObject({
      kind: 'battle_started',
      timelineMode: 'continuous',
    });
    expect(
      result.events.some(
        (event) =>
          event.kind === 'barrier_changed' && event.techniqueKey === 'system.barrier_decay',
      ),
    ).toBe(true);
  });

  it('catches up every elapsed upkeep interval after long actions', () => {
    const result = resolveDeterministicTeamBattle({
      battleId: 'battle.team.continuous-upkeep-catch-up',
      seed: 419,
      rulesetVersion: 'combat-team-continuous-1',
      mode: 'pve',
      teams: pveTeams,
      rules: {
        ...rules,
        maximumRounds: 1,
        energyPerRound: 0,
        timelineMode: 'continuous',
        upkeepIntervalTicks: 5,
        maximumSimulationTicks: 45,
      },
      techniques: [spatialContactStrike, expensiveWait],
      statuses,
      balance,
      combatants: [
        combatant('alpha:continuous', 'alpha', spatialContactStrike, {
          maximumHealth: 10000,
          health: 10000,
          attack: 50,
          deploymentSlot: 'back_2',
        }),
        combatant('beta:continuous', 'beta', expensiveWait, {
          maximumHealth: 10000,
          health: 10000,
          energy: 0,
          barrier: 1000,
          deploymentSlot: 'back_2',
        }),
      ],
    });

    expect(result.reason).toBe('decision');
    expect(
      result.events.filter(
        (event) =>
          event.kind === 'barrier_changed' && event.techniqueKey === 'system.barrier_decay',
      ).length,
    ).toBeGreaterThanOrEqual(3);
  });

  it('rejects a fifth PvP combatant and a computer roster above the configured PvE cap', () => {
    const fivePlayerCombatants = Array.from({ length: 5 }, (_, index) =>
      combatant(`alpha:${index}`, 'alpha', expensiveWait, { energy: 0 }),
    );
    expect(() =>
      resolveDeterministicTeamBattle({
        battleId: 'battle.team.invalid-pvp-five',
        seed: 5,
        rulesetVersion: 'combat-team-1',
        mode: 'pvp',
        teams: pvpTeams,
        rules,
        techniques: [expensiveWait],
        statuses,
        combatants: [
          ...fivePlayerCombatants,
          combatant('beta:01', 'beta', expensiveWait, { energy: 0 }),
        ],
      }),
    ).toThrowError(/between 1 and 4 combatants/);

    const seventeenComputerCombatants = Array.from({ length: 17 }, (_, index) =>
      combatant(`beta:${index}`, 'beta', expensiveWait, { energy: 0 }),
    );
    expect(() =>
      resolveDeterministicTeamBattle({
        battleId: 'battle.team.invalid-pve-seventeen',
        seed: 17,
        rulesetVersion: 'combat-team-1',
        mode: 'pve',
        teams: pveTeams,
        rules,
        techniques: [expensiveWait],
        statuses,
        combatants: [
          combatant('alpha:01', 'alpha', expensiveWait, { energy: 0 }),
          ...seventeenComputerCombatants,
        ],
      }),
    ).toThrowError(/between 1 and 16 combatants/);
  });
});
