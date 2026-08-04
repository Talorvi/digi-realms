import { DomainInvariantError } from '../common/errors.js';
import { createSeededRandomSource } from '../common/random.js';
import {
  combatBarrierCapV2,
  decayCombatBarrierV2,
  mitigateCombatDamageV2,
  scaleCombatRecoveryV2,
  validateCombatBalanceV2Rules,
  type CombatBalanceV2Rules,
} from './balance-v2.js';

export type TeamSide = 'alpha' | 'beta';
export type TeamBattleMode = 'pvp' | 'pve';
export type TeamController = 'player' | 'computer';
export const TEAM_TACTIC_KEYS = [
  'balanced',
  'focus_fire',
  'break_frontline',
  'controlled_advance',
] as const;
export type TeamTacticKey = (typeof TEAM_TACTIC_KEYS)[number];
export const TEAM_BEHAVIOR_PROFILE_KEYS = [
  'balanced',
  'support',
  'guardian',
  'striker',
  'controller',
  'artillery',
  'skirmisher',
  'terrain_specialist',
  'bruiser',
  'setup_striker',
] as const;
export type TeamBehaviorProfileKey = (typeof TEAM_BEHAVIOR_PROFILE_KEYS)[number];
export const TEAM_DEPLOYMENT_SLOT_KEYS = [
  'front_1',
  'front_2',
  'front_3',
  'front_4',
  'back_1',
  'back_2',
  'back_3',
  'back_4',
] as const;
export type TeamDeploymentSlotKey = (typeof TEAM_DEPLOYMENT_SLOT_KEYS)[number];
export type TeamTargetPattern =
  | 'self'
  | 'single_enemy'
  | 'single_ally'
  | 'all_enemies'
  | 'all_party_allies'
  | 'all_allies'
  | 'battlefield';
export type TeamTargetPreference = 'lowest_health' | 'highest_health' | 'lowest_id';
export type TeamTechniqueSpatialTargeting =
  'self' | 'unit' | 'ground' | 'direction' | 'battlefield';
export type TeamTechniqueSpatialShape =
  'single' | 'circle' | 'cone' | 'line' | 'ring' | 'battlefield';
export type TeamTechniqueMovementProfile = 'engage' | 'hold' | 'kite';
export type TeamTechniqueProjectileCollision = 'target_only' | 'first_enemy';
export type TeamFieldEffectTarget = 'all' | 'allies' | 'enemies';
export type TeamTerrainMaterialClass = 'organic' | 'mineral' | 'constructed' | 'energy';
export type TeamTerrainArmourClass = 'fragile' | 'standard' | 'reinforced' | 'fortified';

interface TeamTerrainSupportRule {
  readonly efficiencyBasisPoints: number;
  readonly maximumAmountPerEffect: number;
  readonly maximumDurability: number;
  readonly maximumArmourClass: TeamTerrainArmourClass;
}

const TEAM_TERRAIN_ARMOUR_VALUE: Readonly<Record<TeamTerrainArmourClass, number>> = Object.freeze({
  fragile: 0,
  standard: 75,
  reinforced: 175,
  fortified: 300,
});
const TEAM_TERRAIN_ARMOUR_ORDER: readonly TeamTerrainArmourClass[] = Object.freeze([
  'fragile',
  'standard',
  'reinforced',
  'fortified',
]);
const TEAM_MAXIMUM_TERRAIN_DURABILITY = 10000;
const TEAM_TERRAIN_SUPPORT_RULES: Readonly<
  Record<TeamTerrainMaterialClass, TeamTerrainSupportRule>
> = Object.freeze({
  organic: Object.freeze({
    efficiencyBasisPoints: 10000,
    maximumAmountPerEffect: 400,
    maximumDurability: 6000,
    maximumArmourClass: 'reinforced',
  }),
  mineral: Object.freeze({
    efficiencyBasisPoints: 8000,
    maximumAmountPerEffect: 300,
    maximumDurability: 10000,
    maximumArmourClass: 'fortified',
  }),
  constructed: Object.freeze({
    efficiencyBasisPoints: 11000,
    maximumAmountPerEffect: 500,
    maximumDurability: 8000,
    maximumArmourClass: 'fortified',
  }),
  energy: Object.freeze({
    efficiencyBasisPoints: 6000,
    maximumAmountPerEffect: 200,
    maximumDurability: 5000,
    maximumArmourClass: 'standard',
  }),
});
const TEAM_TERRAIN_RESISTANCE_PER_TAG_BASIS_POINTS = 2000;
const TEAM_TERRAIN_MAXIMUM_RESISTANCE_BASIS_POINTS = 6000;
const TEAM_BATTLEFIELD_EDGE_MASS_MILLI_UNITS = 3000;
const TEAM_REFERENCE_COMBATANT_MASS_MILLI_UNITS = 1000;
const TEAM_MINIMUM_FORCED_MOVEMENT_MASS_FACTOR_BASIS_POINTS = 5000;
const TEAM_MAXIMUM_FORCED_MOVEMENT_MASS_FACTOR_BASIS_POINTS = 15000;
const TEAM_COLLISION_DAMAGE_DIVISOR = 10000;
const TEAM_MAXIMUM_COLLISION_RAW_DAMAGE = 2000;

export interface TeamBattlefieldPosition {
  readonly xMilliTiles: number;
  readonly yMilliTiles: number;
}

export interface TeamBattlefieldObstacle {
  readonly obstacleId: string;
  readonly center: TeamBattlefieldPosition;
  readonly radiusMilliTiles: number;
  readonly blocksMovement: boolean;
  readonly blocksLineOfSight: boolean;
  readonly blocksProjectiles: boolean;
  readonly maximumDurability?: number;
  readonly durability?: number;
  readonly sourceSide?: TeamSide;
  readonly effectRadiusMilliTiles?: number;
  readonly fieldEffectTarget?: TeamFieldEffectTarget;
  readonly periodicDamage?: number;
  readonly periodicHealing?: number;
  readonly movementSpeedBasisPoints?: number;
  readonly materialClass?: TeamTerrainMaterialClass;
  readonly armourClass?: TeamTerrainArmourClass;
  readonly massMilliUnits?: number;
  readonly resistanceTags?: readonly string[];
  readonly damageImmunityCapabilities?: readonly string[];
  readonly movementAffinityCapabilities?: readonly string[];
  readonly movementAffinitySpeedBasisPoints?: number;
}

export interface TeamBattlefieldMovementStep {
  readonly tick: number;
  readonly position: TeamBattlefieldPosition;
}

export interface TeamProjectileTravelStep {
  readonly tick: number;
  readonly position: TeamBattlefieldPosition;
}

export type TeamBattlefieldProfileKey =
  'battlefield.compact' | 'battlefield.standard' | 'battlefield.large' | 'battlefield.horde';

export interface TeamBattlefieldDefinition {
  readonly profileKey: TeamBattlefieldProfileKey;
  readonly widthMilliTiles: number;
  readonly heightMilliTiles: number;
}

export const TEAM_BATTLEFIELD_PROFILES: Readonly<
  Record<TeamBattlefieldProfileKey, TeamBattlefieldDefinition>
> = Object.freeze({
  'battlefield.compact': Object.freeze({
    profileKey: 'battlefield.compact',
    widthMilliTiles: 9_000,
    heightMilliTiles: 7_000,
  }),
  'battlefield.standard': Object.freeze({
    profileKey: 'battlefield.standard',
    widthMilliTiles: 12_000,
    heightMilliTiles: 9_000,
  }),
  'battlefield.large': Object.freeze({
    profileKey: 'battlefield.large',
    widthMilliTiles: 14_000,
    heightMilliTiles: 11_000,
  }),
  'battlefield.horde': Object.freeze({
    profileKey: 'battlefield.horde',
    widthMilliTiles: 16_000,
    heightMilliTiles: 13_000,
  }),
});

export const TEAM_BATTLEFIELD_SIZE = TEAM_BATTLEFIELD_PROFILES['battlefield.standard'];

export function teamBattlefieldForRoster(
  combatants: readonly Pick<TeamCombatantInput, 'side'>[],
): TeamBattlefieldDefinition {
  const total = combatants.length;
  const alpha = combatants.filter((combatant) => combatant.side === 'alpha').length;
  const beta = total - alpha;
  const largestSide = Math.max(alpha, beta);
  if (total <= 4 && largestSide <= 2) return TEAM_BATTLEFIELD_PROFILES['battlefield.compact'];
  if (total <= 8 && largestSide <= 4) return TEAM_BATTLEFIELD_PROFILES['battlefield.standard'];
  if (total <= 14 && largestSide <= 8) return TEAM_BATTLEFIELD_PROFILES['battlefield.large'];
  return TEAM_BATTLEFIELD_PROFILES['battlefield.horde'];
}

const TEAM_BATTLEFIELD_DEPLOYMENT_LAYOUTS = Object.freeze({
  'battlefield.compact': Object.freeze({
    alphaBackX: 900,
    alphaFrontX: 2_000,
    betaFrontX: 7_000,
    betaBackX: 8_100,
    laneYMilliTiles: Object.freeze([900, 2_550, 4_450, 6_100]),
  }),
  'battlefield.standard': Object.freeze({
    alphaBackX: 1_950,
    alphaFrontX: 3_500,
    betaFrontX: 8_500,
    betaBackX: 10_050,
    laneYMilliTiles: Object.freeze([1_200, 3_350, 5_650, 7_800]),
  }),
  'battlefield.large': Object.freeze({
    alphaBackX: 2_950,
    alphaFrontX: 4_500,
    betaFrontX: 9_500,
    betaBackX: 11_050,
    laneYMilliTiles: Object.freeze([1_400, 4_100, 6_900, 9_600]),
  }),
  'battlefield.horde': Object.freeze({
    alphaBackX: 3_950,
    alphaFrontX: 5_500,
    betaFrontX: 10_500,
    betaBackX: 12_050,
    laneYMilliTiles: Object.freeze([1_500, 4_800, 8_200, 11_500]),
  }),
});

export interface TeamTechniqueSpatialProfile {
  readonly targeting: TeamTechniqueSpatialTargeting;
  readonly shape: TeamTechniqueSpatialShape;
  readonly minimumRangeMilliTiles: number;
  readonly maximumRangeMilliTiles: number;
  readonly radiusMilliTiles: number;
  readonly widthMilliTiles: number;
  readonly maximumTargets: number;
  readonly movement: TeamTechniqueMovementProfile;
  readonly castTicks: number;
  readonly recoveryTicks: number;
  readonly requiresLineOfSight: boolean;
  readonly friendlyFire: boolean;
  readonly projectileSpeedMilliTilesPerTick?: number;
  readonly projectileRadiusMilliTiles?: number;
  readonly projectileCollision?: TeamTechniqueProjectileCollision;
}

export const TEAM_BATTLE_HARD_LIMITS = Object.freeze({
  maximumPlayerCombatantsPerTeam: 4,
  maximumComputerCombatantsPerTeam: 16,
  maximumTotalCombatants: 20,
});

export interface TeamCombatRules {
  readonly statScale: 1000;
  readonly accuracyScale: 10000;
  readonly maximumEnergy: number;
  readonly maximumBarrier: number;
  readonly maximumRounds: number;
  readonly energyPerRound: number;
  readonly timelineMode?: 'rounds' | 'continuous';
  readonly upkeepIntervalTicks?: number;
  readonly maximumSimulationTicks?: number;
  readonly maximumPlayerCombatantsPerTeam: number;
  readonly maximumComputerCombatantsPerTeam: number;
  readonly maximumTotalCombatants: number;
}

export interface TeamDescriptorInput {
  readonly side: TeamSide;
  readonly controller: TeamController;
  readonly ownerId: string;
  readonly tacticKey?: TeamTacticKey;
}

export type TeamTechniqueEffect =
  | {
      readonly kind: 'deal_damage';
      readonly targetPattern: TeamTargetPattern;
      readonly power: number;
    }
  | {
      readonly kind: 'heal';
      readonly targetPattern: TeamTargetPattern;
      readonly amount: number;
    }
  | {
      readonly kind: 'add_barrier';
      readonly targetPattern: TeamTargetPattern;
      readonly amount: number;
    }
  | {
      readonly kind: 'apply_status';
      readonly targetPattern: TeamTargetPattern;
      readonly statusKey: string;
      readonly chanceBasisPoints: number;
    }
  | {
      readonly kind: 'remove_status';
      readonly targetPattern: TeamTargetPattern;
      readonly statusKey: string;
    }
  | {
      readonly kind: 'force_movement';
      readonly targetPattern: TeamTargetPattern;
      readonly mode: 'push' | 'pull' | 'dash';
      readonly distanceMilliTiles: number;
    }
  | {
      readonly kind: 'create_obstacle';
      readonly targetPattern: 'battlefield';
      readonly fieldKey: string;
      readonly radiusMilliTiles: number;
      readonly durationRounds: number;
      readonly blocksMovement: boolean;
      readonly blocksLineOfSight: boolean;
      readonly blocksProjectiles: boolean;
      readonly maximumDurability: number;
      readonly effectRadiusMilliTiles: number;
      readonly fieldEffectTarget: TeamFieldEffectTarget;
      readonly periodicDamage: number;
      readonly periodicHealing: number;
      readonly movementSpeedBasisPoints: number;
      readonly materialClass?: TeamTerrainMaterialClass;
      readonly armourClass?: TeamTerrainArmourClass;
      readonly massMilliUnits?: number;
      readonly resistanceTags?: readonly string[];
      readonly damageImmunityCapabilities?: readonly string[];
      readonly movementAffinityCapabilities?: readonly string[];
      readonly movementAffinitySpeedBasisPoints?: number;
    }
  | {
      readonly kind: 'destroy_obstacle';
      readonly targetPattern: 'battlefield';
      readonly fieldKey: string | null;
      readonly maximumTargets: number;
    }
  | {
      readonly kind: 'damage_obstacle';
      readonly targetPattern: 'battlefield';
      readonly power: number;
      readonly maximumTargets: number;
      readonly armourPenetration?: number;
      readonly structuralTags?: readonly string[];
    }
  | {
      readonly kind: 'repair_obstacle';
      readonly targetPattern: 'battlefield';
      readonly amount: number;
      readonly maximumTargets: number;
      readonly fieldKey: string | null;
    }
  | {
      readonly kind: 'reinforce_obstacle';
      readonly targetPattern: 'battlefield';
      readonly amount: number;
      readonly maximumTargets: number;
      readonly fieldKey: string | null;
      readonly armourSteps: number;
    };

export interface TeamTechniqueDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly energyCost: number;
  readonly accuracyBasisPoints: number;
  readonly cooldownRounds: number;
  readonly priority: number;
  readonly targetPattern: TeamTargetPattern;
  readonly spatialProfileKey?: string;
  readonly spatial?: TeamTechniqueSpatialProfile;
  readonly effects: readonly TeamTechniqueEffect[];
}

export interface TeamStatusDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly durationRounds: number;
  readonly maximumStacks: number;
  readonly stackingMode: 'refresh' | 'stack';
  readonly attackDelta: number;
  readonly defenceDelta: number;
  readonly speedDelta: number;
  readonly accuracyDeltaBasisPoints: number;
  readonly periodicDamage: number;
  readonly periodicHealing: number;
  readonly fieldDamageResistanceBasisPoints?: number;
  readonly fieldMovementResistanceBasisPoints?: number;
  readonly interruptsCasting?: boolean;
  readonly interruptsMovement?: boolean;
}

export interface TeamActiveStatus {
  readonly statusKey: string;
  readonly remainingRounds: number;
  readonly stacks: number;
}

export interface TeamStrategyEntry {
  readonly techniqueKey: string;
  readonly targetPreference: TeamTargetPreference;
}

export interface TeamCombatantInput {
  readonly combatantId: string;
  readonly side: TeamSide;
  readonly partyId?: string;
  readonly tacticKey?: TeamTacticKey;
  readonly behaviorProfileKey?: TeamBehaviorProfileKey;
  readonly deploymentSlot?: TeamDeploymentSlotKey;
  readonly displayName: string;
  readonly maximumHealth: number;
  readonly health: number;
  readonly energy: number;
  readonly barrier: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
  readonly massMilliUnits?: number;
  readonly accuracyBonusBasisPoints?: number;
  readonly statusChanceBonusBasisPoints?: number;
  readonly statusResistanceBasisPoints?: number;
  readonly capabilities?: readonly string[];
  readonly statuses: readonly TeamActiveStatus[];
  readonly techniqueKeys: readonly string[];
  readonly strategy: readonly TeamStrategyEntry[];
}

export type TeamBattleEvent =
  | {
      readonly sequence: number;
      readonly kind: 'battle_started';
      readonly battleId: string;
      readonly seed: number;
      readonly rulesetVersion: string;
      readonly mode: TeamBattleMode;
      readonly alphaController: TeamController;
      readonly alphaOwnerId: string;
      readonly betaController: TeamController;
      readonly betaOwnerId: string;
      readonly alphaTacticKey: TeamTacticKey;
      readonly betaTacticKey: TeamTacticKey;
      readonly alphaCombatantIds: readonly string[];
      readonly betaCombatantIds: readonly string[];
      readonly battlefield: TeamBattlefieldDefinition;
      readonly deployments: readonly {
        readonly combatantId: string;
        readonly side: TeamSide;
        readonly slotKey: TeamDeploymentSlotKey | null;
        readonly behaviorProfileKey: TeamBehaviorProfileKey;
        readonly position: TeamBattlefieldPosition;
      }[];
      readonly obstacles: readonly TeamBattlefieldObstacle[];
      readonly tickRatePerSecond: 10;
      readonly timelineMode?: 'rounds' | 'continuous';
    }
  | {
      readonly sequence: number;
      readonly kind: 'cast_started';
      readonly round: number;
      readonly actionId: string;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly behaviorProfileKey: TeamBehaviorProfileKey;
      readonly utilityScore: number;
      readonly targetIds: readonly string[];
      readonly primaryTargetId: string | null;
      readonly aimPosition: TeamBattlefieldPosition;
      readonly energyBefore: number;
      readonly energyAfter: number;
      readonly spatialProfileKey: string;
      readonly spatial: TeamTechniqueSpatialProfile;
      readonly startedAtTick: number;
      readonly launchTick: number;
      readonly impactTick: number;
      readonly recoveryCompletedAtTick: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'cast_interrupted';
      readonly round: number;
      readonly actionId: string;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly interruptedAtTick: number;
      readonly reason:
        'defeated' | 'status' | 'target_lost' | 'no_longer_useful' | 'forced_displacement';
      readonly sourceCombatantId: string | null;
      readonly statusKey: string | null;
    }
  | {
      readonly sequence: number;
      readonly kind: 'projectile_launched';
      readonly round: number;
      readonly projectileId: string;
      readonly actionId: string;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly intendedTargetId: string;
      readonly origin: TeamBattlefieldPosition;
      readonly destination: TeamBattlefieldPosition;
      readonly launchedAtTick: number;
      readonly expectedImpactTick: number;
      readonly speedMilliTilesPerTick: number;
      readonly radiusMilliTiles: number;
      readonly collisionMode: TeamTechniqueProjectileCollision;
    }
  | {
      readonly sequence: number;
      readonly kind: 'projectile_travelled';
      readonly round: number;
      readonly projectileId: string;
      readonly actionId: string;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly startedAtTick: number;
      readonly completedAtTick: number;
      readonly path: readonly TeamProjectileTravelStep[];
    }
  | {
      readonly sequence: number;
      readonly kind: 'projectile_collided';
      readonly round: number;
      readonly projectileId: string;
      readonly actionId: string;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly tick: number;
      readonly position: TeamBattlefieldPosition;
      readonly intendedTargetId: string;
      readonly targetCombatantId: string | null;
      readonly obstacleId: string | null;
      readonly intercepted: boolean;
    }
  | {
      readonly sequence: number;
      readonly kind: 'projectile_impacted';
      readonly round: number;
      readonly projectileId: string;
      readonly actionId: string;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly tick: number;
      readonly position: TeamBattlefieldPosition;
      readonly targetCombatantId: string | null;
      readonly obstacleId: string | null;
    }
  | {
      readonly sequence: number;
      readonly kind: 'combatant_moved';
      readonly round: number;
      readonly combatantId: string;
      readonly techniqueKey: string;
      readonly reason: 'technique_range';
      readonly from: TeamBattlefieldPosition;
      readonly to: TeamBattlefieldPosition;
      readonly distanceMilliTiles: number;
      readonly durationTicks: number;
      readonly startedAtTick: number;
      readonly completedAtTick: number;
      readonly movementWindowId: string;
      readonly reservationPriority: number;
      readonly movementAffinityApplied: boolean;
      readonly movementAffinityCapability: string | null;
      readonly movementAffinityObstacleId: string | null;
      readonly movementAffinitySpeedBasisPoints: number | null;
      readonly path: readonly TeamBattlefieldMovementStep[];
    }
  | {
      readonly sequence: number;
      readonly kind: 'movement_interrupted';
      readonly round: number;
      readonly combatantId: string;
      readonly techniqueKey: string;
      readonly movementWindowId: string;
      readonly interruptedAtTick: number;
      readonly reason: 'defeated' | 'status' | 'forced_displacement';
      readonly sourceCombatantId: string | null;
      readonly statusKey: string | null;
      readonly position: TeamBattlefieldPosition;
      readonly plannedDestination: TeamBattlefieldPosition;
      readonly plannedCompletedAtTick: number;
      readonly actualDistanceMilliTiles: number;
      readonly path: readonly TeamBattlefieldMovementStep[];
    }
  | {
      readonly sequence: number;
      readonly kind: 'movement_replanned';
      readonly round: number;
      readonly combatantId: string;
      readonly techniqueKey: string;
      readonly movementWindowId: string;
      readonly replannedAtTick: number;
      readonly reason: 'occupancy_changed';
      readonly sourceCombatantId: string;
      readonly sourceReason:
        'defeated' | 'status' | 'forced_displacement' | 'terrain_created' | 'terrain_removed';
      readonly sourceStatusKey: string | null;
      readonly sourceObstacleId: string | null;
      readonly previousDestination: TeamBattlefieldPosition;
      readonly previousCompletedAtTick: number;
      readonly newDestination: TeamBattlefieldPosition;
      readonly newCompletedAtTick: number;
      readonly distanceMilliTiles: number;
      readonly durationTicks: number;
      readonly path: readonly TeamBattlefieldMovementStep[];
    }
  | {
      readonly sequence: number;
      readonly kind: 'forced_movement_applied';
      readonly round: number;
      readonly actionId: string;
      readonly actorId: string;
      readonly combatantId: string;
      readonly techniqueKey: string;
      readonly tick: number;
      readonly mode: 'push' | 'pull' | 'dash';
      readonly requestedDistanceMilliTiles: number;
      readonly massAdjustedDistanceMilliTiles: number;
      readonly combatantMassMilliUnits: number;
      readonly actualDistanceMilliTiles: number;
      readonly from: TeamBattlefieldPosition;
      readonly to: TeamBattlefieldPosition;
      readonly blocked: boolean;
      readonly movementWindowId: string | null;
    }
  | {
      readonly sequence: number;
      readonly kind: 'collision_damage_applied';
      readonly round: number;
      readonly tick: number;
      readonly actionId: string;
      readonly actorId: string;
      readonly combatantId: string;
      readonly techniqueKey: string;
      readonly collisionKind: 'obstacle' | 'battlefield_edge';
      readonly obstacleId: string | null;
      readonly obstacleMaterialClass: TeamTerrainMaterialClass | null;
      readonly obstacleMassMilliUnits: number;
      readonly combatantMassMilliUnits: number;
      readonly requestedDistanceMilliTiles: number;
      readonly massAdjustedDistanceMilliTiles: number;
      readonly actualDistanceMilliTiles: number;
      readonly impactDistanceMilliTiles: number;
      readonly impactPosition: TeamBattlefieldPosition;
      readonly rawDamage: number;
      readonly mitigatedDamage: number;
      readonly barrierAbsorbed: number;
      readonly healthBefore: number;
      readonly healthAfter: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'terrain_created';
      readonly round: number;
      readonly tick: number;
      readonly actionId: string;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly fieldKey: string;
      readonly obstacle: TeamBattlefieldObstacle;
      readonly expiresAfterRound: number;
      readonly change: 'created' | 'refreshed';
    }
  | {
      readonly sequence: number;
      readonly kind: 'terrain_removed';
      readonly round: number;
      readonly tick: number;
      readonly actionId: string | null;
      readonly actorId: string | null;
      readonly techniqueKey: string | null;
      readonly fieldKey: string;
      readonly obstacleId: string;
      readonly reason: 'destroyed' | 'destroyed_by_damage' | 'expired' | 'replaced';
    }
  | {
      readonly sequence: number;
      readonly kind: 'terrain_damaged';
      readonly round: number;
      readonly tick: number;
      readonly actionId: string;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly obstacleId: string;
      readonly source: 'technique' | 'collision';
      readonly collisionCombatantId: string | null;
      readonly materialClass: TeamTerrainMaterialClass;
      readonly rawDamage: number;
      readonly armourAbsorbed: number;
      readonly resistanceBasisPoints: number;
      readonly matchedResistanceTags: readonly string[];
      readonly resolvedDamage: number;
      readonly damage: number;
      readonly durabilityBefore: number;
      readonly durabilityAfter: number;
      readonly destroyed: boolean;
    }
  | {
      readonly sequence: number;
      readonly kind: 'terrain_repaired';
      readonly round: number;
      readonly tick: number;
      readonly actionId: string;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly obstacleId: string;
      readonly fieldKey: string;
      readonly requestedAmount: number;
      readonly materialClass: TeamTerrainMaterialClass;
      readonly materialEfficiencyBasisPoints: number;
      readonly materialAmountLimit: number;
      readonly effectiveAmount: number;
      readonly repairedAmount: number;
      readonly durabilityBefore: number;
      readonly durabilityAfter: number;
      readonly maximumDurability: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'terrain_reinforced';
      readonly round: number;
      readonly tick: number;
      readonly actionId: string;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly obstacleId: string;
      readonly fieldKey: string;
      readonly requestedAmount: number;
      readonly materialClass: TeamTerrainMaterialClass;
      readonly materialEfficiencyBasisPoints: number;
      readonly materialAmountLimit: number;
      readonly effectiveAmount: number;
      readonly maximumDurabilityLimit: number;
      readonly armourClassLimit: TeamTerrainArmourClass;
      readonly addedDurability: number;
      readonly durabilityBefore: number;
      readonly durabilityAfter: number;
      readonly maximumDurabilityBefore: number;
      readonly maximumDurabilityAfter: number;
      readonly armourClassBefore: TeamTerrainArmourClass;
      readonly armourClassAfter: TeamTerrainArmourClass;
      readonly armourStepsApplied: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'field_effect_applied';
      readonly round: number;
      readonly tick: number;
      readonly obstacleId: string;
      readonly fieldKey: string;
      readonly sourceActorId: string;
      readonly targetCombatantId: string;
      readonly effect: 'damage' | 'healing';
      readonly rawAmount: number;
      readonly fieldResistanceBasisPoints: number;
      readonly capabilityImmunityApplied: boolean;
      readonly matchedImmunityCapability: string | null;
      readonly resistedAmount: number;
      readonly resolvedAmount: number;
      readonly barrierAbsorbed: number;
      readonly healthBefore: number;
      readonly healthAfter: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'round_started';
      readonly round: number;
      readonly startingTick: number;
      readonly actionOrder: readonly string[];
    }
  | {
      readonly sequence: number;
      readonly kind: 'energy_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly before: number;
      readonly after: number;
      readonly source: 'round_regeneration';
    }
  | {
      readonly sequence: number;
      readonly kind: 'combatant_waited';
      readonly round: number;
      readonly tick: number;
      readonly combatantId: string;
      readonly reason: 'no_legal_technique' | 'no_spatial_target' | 'defeated' | 'recovering';
      readonly cooldownBlockedTechniqueCount: number;
      readonly energyBlockedTechniqueCount: number;
      readonly notUsefulTechniqueCount: number;
      readonly legalTechniqueCount: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'technique_used';
      readonly round: number;
      readonly actionId: string;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly behaviorProfileKey: TeamBehaviorProfileKey;
      readonly utilityScore: number;
      readonly targetIds: readonly string[];
      readonly energyBefore: number;
      readonly energyAfter: number;
      readonly spatialProfileKey: string;
      readonly spatial: TeamTechniqueSpatialProfile;
      readonly primaryTargetId: string | null;
      readonly aimPosition: TeamBattlefieldPosition;
      readonly castStartedAtTick: number;
      readonly launchTick: number;
      readonly impactTick: number;
      readonly recoveryCompletedAtTick: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'recovery_completed';
      readonly round: number;
      readonly actionId: string;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly tick: number;
      readonly interrupted: boolean;
    }
  | {
      readonly sequence: number;
      readonly kind: 'target_roll';
      readonly round: number;
      readonly actorId: string;
      readonly targetId: string;
      readonly techniqueKey: string;
      readonly accuracyBasisPoints: number;
      readonly roll: number;
      readonly hit: boolean;
    }
  | {
      readonly sequence: number;
      readonly kind: 'status_roll';
      readonly round: number;
      readonly actorId: string;
      readonly targetId: string;
      readonly techniqueKey: string;
      readonly statusKey: string;
      readonly chanceBasisPoints: number;
      readonly roll: number;
      readonly applied: boolean;
    }
  | {
      readonly sequence: number;
      readonly kind: 'damage_applied';
      readonly round: number;
      readonly sourceCombatantId: string;
      readonly targetCombatantId: string;
      readonly techniqueKey: string | null;
      readonly statusKey: string | null;
      readonly rawDamage: number;
      readonly mitigatedDamage: number;
      readonly barrierAbsorbed: number;
      readonly healthBefore: number;
      readonly healthAfter: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'health_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly techniqueKey: string | null;
      readonly statusKey: string | null;
      readonly before: number;
      readonly after: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'barrier_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly techniqueKey: string;
      readonly before: number;
      readonly after: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'status_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly techniqueKey: string | null;
      readonly statusKey: string;
      readonly change: 'applied' | 'refreshed' | 'stacked' | 'removed' | 'expired';
      readonly remainingRounds: number;
      readonly stacks: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'combatant_defeated';
      readonly round: number;
      readonly combatantId: string;
      readonly side: TeamSide;
    }
  | {
      readonly sequence: number;
      readonly kind: 'battle_finished';
      readonly round: number;
      readonly tick: number;
      readonly winnerSide: TeamSide | null;
      readonly reason: 'team_defeated' | 'decision' | 'maximum_rounds';
    };

export interface ResolveTeamBattleInput {
  readonly battleId: string;
  readonly seed: number;
  readonly rulesetVersion: string;
  readonly mode: TeamBattleMode;
  readonly teams: readonly TeamDescriptorInput[];
  readonly rules: TeamCombatRules;
  readonly techniques: readonly TeamTechniqueDefinition[];
  readonly statuses: readonly TeamStatusDefinition[];
  readonly combatants: readonly TeamCombatantInput[];
  readonly battlefield?: TeamBattlefieldDefinition;
  readonly obstacles?: readonly TeamBattlefieldObstacle[];
  readonly balance?: CombatBalanceV2Rules;
}

export interface TeamCombatantResult {
  readonly combatantId: string;
  readonly side: TeamSide;
  readonly displayName: string;
  readonly maximumHealth: number;
  readonly health: number;
  readonly energy: number;
  readonly barrier: number;
  readonly defeated: boolean;
  readonly position: TeamBattlefieldPosition;
  readonly statuses: readonly TeamActiveStatus[];
}

export interface TeamBattleResult {
  readonly battleId: string;
  readonly seed: number;
  readonly rulesetVersion: string;
  readonly mode: TeamBattleMode;
  readonly teams: readonly TeamDescriptorInput[];
  readonly winnerSide: TeamSide | null;
  readonly reason: 'team_defeated' | 'decision' | 'maximum_rounds';
  readonly roundsCompleted: number;
  readonly ticksCompleted: number;
  readonly randomRollsConsumed: number;
  readonly battlefield: TeamBattlefieldDefinition;
  readonly obstacles: readonly TeamBattlefieldObstacle[];
  readonly combatants: readonly TeamCombatantResult[];
  readonly events: readonly TeamBattleEvent[];
}

export interface TeamSharedTechniqueEffectSource {
  readonly kind: string;
  readonly targetPattern: string;
  readonly power?: number;
  readonly amount?: number;
  readonly statusKey?: string;
  readonly chanceBasisPoints?: number;
  readonly mode?: string;
  readonly distanceMilliTiles?: number;
  readonly fieldKey?: string;
  readonly durationRounds?: number;
  readonly maximumTargets?: number;
  readonly armourPenetration?: number;
  readonly structuralTags?: readonly string[];
  readonly armourSteps?: number;
}

export interface TeamFieldObstacleProfileSource {
  readonly radiusMilliTiles: number;
  readonly blocksMovement: boolean;
  readonly blocksLineOfSight: boolean;
  readonly blocksProjectiles: boolean;
  readonly maximumDurability: number;
  readonly effectRadiusMilliTiles: number;
  readonly fieldEffectTarget: TeamFieldEffectTarget;
  readonly periodicDamage: number;
  readonly periodicHealing: number;
  readonly movementSpeedBasisPoints: number;
  readonly materialClass: TeamTerrainMaterialClass;
  readonly armourClass: TeamTerrainArmourClass;
  readonly massMilliUnits: number;
  readonly resistanceTags: readonly string[];
  readonly damageImmunityCapabilities?: readonly string[];
  readonly movementAffinityCapabilities?: readonly string[];
  readonly movementAffinitySpeedBasisPoints?: number;
}

export interface TeamSharedTechniqueSource {
  readonly key: string;
  readonly displayName: string;
  readonly targetPattern: string;
  readonly energyCost: number;
  readonly accuracyBasisPoints: number;
  readonly cooldownRounds: number;
  readonly priority: number;
  readonly effects: readonly TeamSharedTechniqueEffectSource[];
}

export type TeamTechniqueSpatialSource = TeamTechniqueSpatialProfile;

export interface TeamStatusSource {
  readonly key: string;
  readonly displayName: string;
  readonly durationRounds: number;
  readonly maximumStacks: number;
  readonly stackingMode: 'refresh' | 'stack';
  readonly attackDelta: number;
  readonly defenceDelta: number;
  readonly speedDelta: number;
  readonly accuracyDeltaBasisPoints: number;
  readonly periodicDamage: number;
  readonly periodicHealing: number;
  readonly fieldDamageResistanceBasisPoints?: number;
  readonly fieldMovementResistanceBasisPoints?: number;
  readonly interruptsCasting?: boolean;
  readonly interruptsMovement?: boolean;
}

export interface CompileTeamTechniqueSliceInput {
  readonly rules: TeamCombatRules;
  readonly techniques: readonly TeamSharedTechniqueSource[];
  readonly spatialProfiles: Readonly<Record<string, TeamTechniqueSpatialSource>>;
  readonly spatialAssignments: Readonly<Record<string, string>>;
  readonly activatedTechniqueKeys: readonly string[];
  readonly statuses: readonly TeamStatusSource[];
  readonly fieldObstacleProfiles?: Readonly<Record<string, TeamFieldObstacleProfileSource>>;
}

const LEGACY_TEAM_TECHNIQUE_SPATIAL_PROFILE: TeamTechniqueSpatialProfile = Object.freeze({
  targeting: 'battlefield',
  shape: 'battlefield',
  minimumRangeMilliTiles: 0,
  maximumRangeMilliTiles: 12_000,
  radiusMilliTiles: 0,
  widthMilliTiles: 9_000,
  maximumTargets: TEAM_BATTLE_HARD_LIMITS.maximumTotalCombatants,
  movement: 'hold',
  castTicks: 0,
  recoveryTicks: 0,
  requiresLineOfSight: false,
  friendlyFire: false,
});

function resolvedTechniqueSpatialProfile(
  technique: TeamTechniqueDefinition,
): TeamTechniqueSpatialProfile {
  return technique.spatial ?? LEGACY_TEAM_TECHNIQUE_SPATIAL_PROFILE;
}

export interface CompiledTeamTechniqueSlice {
  readonly rules: TeamCombatRules;
  readonly techniques: readonly TeamTechniqueDefinition[];
  readonly statuses: readonly TeamStatusDefinition[];
}

interface MutableTeamCombatant {
  readonly combatantId: string;
  readonly side: TeamSide;
  readonly partyId: string;
  readonly displayName: string;
  readonly deploymentSlot: TeamDeploymentSlotKey | null;
  readonly behaviorProfileKey: TeamBehaviorProfileKey;
  position: TeamBattlefieldPosition;
  readonly maximumHealth: number;
  health: number;
  energy: number;
  barrier: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
  readonly massMilliUnits: number;
  readonly accuracyBonusBasisPoints: number;
  readonly statusChanceBonusBasisPoints: number;
  readonly statusResistanceBasisPoints: number;
  readonly capabilities: ReadonlySet<string>;
  readonly statuses: Map<string, TeamActiveStatus>;
  readonly techniqueKeys: readonly string[];
  readonly strategy: readonly TeamStrategyEntry[];
  readonly availableRoundByTechnique: Map<string, number>;
  readyAtTick: number;
  barrierProtectedFromDecay: number;
  defeatedEventRecorded: boolean;
}

interface TeamSpatialTargetPlan {
  readonly primaryTarget: MutableTeamCombatant | null;
  readonly aimPosition: TeamBattlefieldPosition;
  readonly targets: readonly MutableTeamCombatant[];
}

interface PendingTeamCast {
  readonly actionId: string;
  readonly round: number;
  readonly actor: MutableTeamCombatant;
  readonly technique: TeamTechniqueDefinition;
  readonly preference: TeamTargetPreference;
  readonly utilityScore: number;
  readonly planned: TeamSpatialTargetPlan;
  readonly projectile: TeamProjectilePlan | null;
  readonly startedAtTick: number;
  readonly launchTick: number;
  impactTick: number;
  readonly recoveryCompletedAtTick: number;
  readonly energyBefore: number;
  readonly energyAfter: number;
  interrupted: boolean;
  projectileLaunched: boolean;
  impactResolved: boolean;
  recoveryEmitted: boolean;
}

interface TeamProjectilePlan {
  readonly projectileId: string;
  readonly intendedTargetId: string;
  collisionTargetId: string | null;
  collisionObstacleId: string | null;
  readonly origin: TeamBattlefieldPosition;
  readonly destination: TeamBattlefieldPosition;
  collisionPosition: TeamBattlefieldPosition;
  readonly launchedAtTick: number;
  readonly maximumImpactTick: number;
  readonly speedMilliTilesPerTick: number;
  readonly radiusMilliTiles: number;
  readonly collisionMode: TeamTechniqueProjectileCollision;
  readonly path: readonly TeamProjectileTravelStep[];
  nextStepIndex: number;
}

interface ActiveDynamicTerrain {
  obstacle: TeamBattlefieldObstacle;
  readonly fieldKey: string;
  readonly sourceActionId: string;
  readonly sourceActorId: string;
  readonly sourceTechniqueKey: string;
  readonly createdRound: number;
  expiresAfterRound: number;
}

interface ForcedMovementCollision {
  readonly kind: 'obstacle' | 'battlefield_edge';
  readonly obstacle: TeamBattlefieldObstacle | null;
}

interface ForcedMovementDestinationResult {
  readonly position: TeamBattlefieldPosition;
  readonly collision: ForcedMovementCollision | null;
}

type TeamMovementReservationTable = Map<number, Map<string, TeamBattlefieldPosition>>;

type EventPayload = TeamBattleEvent extends infer Event
  ? Event extends { readonly sequence: number }
    ? Omit<Event, 'sequence'>
    : never
  : never;

function fail(code: string, message: string): never {
  throw new DomainInvariantError(code, message);
}

function assertPositiveInteger(value: number, code: string, label: string): void {
  if (!Number.isInteger(value) || value <= 0) fail(code, `${label} must be a positive integer`);
}

function assertNonNegativeInteger(value: number, code: string, label: string): void {
  if (!Number.isInteger(value) || value < 0) fail(code, `${label} must be a non-negative integer`);
}

function validateStructuralTags(tags: readonly string[], code: string, label: string): void {
  if (tags.length === 0 || tags.length > 8) {
    fail(code, `${label} must contain between one and eight tags`);
  }
  if (new Set(tags).size !== tags.length) {
    fail(code, `${label} must not contain duplicate tags`);
  }
  for (const tag of tags) {
    if (!/^structural\.[a-z0-9_.-]+$/.test(tag)) {
      fail(code, `${label} contains invalid tag ${tag}`);
    }
  }
}

function validateCapabilityKeys(keys: readonly string[], code: string, label: string): void {
  if (keys.length === 0 || keys.length > 32) {
    fail(code, `${label} must contain between one and thirty-two capabilities`);
  }
  if (new Set(keys).size !== keys.length) {
    fail(code, `${label} must not contain duplicate capabilities`);
  }
  for (const key of keys) {
    if (!/^[a-z0-9_.-]+$/.test(key)) {
      fail(code, `${label} contains invalid capability ${key}`);
    }
  }
}

function assertBasisPoints(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0 || value > 10_000) {
    fail('combat.team.invalid_basis_points', `${label} must be between 0 and 10000`);
  }
}

export function isTeamTacticKey(value: string): value is TeamTacticKey {
  return TEAM_TACTIC_KEYS.includes(value as TeamTacticKey);
}

export function isTeamBehaviorProfileKey(value: string): value is TeamBehaviorProfileKey {
  return TEAM_BEHAVIOR_PROFILE_KEYS.includes(value as TeamBehaviorProfileKey);
}

export function isTeamDeploymentSlotKey(value: string): value is TeamDeploymentSlotKey {
  return TEAM_DEPLOYMENT_SLOT_KEYS.includes(value as TeamDeploymentSlotKey);
}

export function defaultTeamDeploymentSlot(ordinal: number): TeamDeploymentSlotKey {
  const normalizedOrdinal = Math.max(0, Math.trunc(ordinal));
  return TEAM_DEPLOYMENT_SLOT_KEYS[normalizedOrdinal % TEAM_DEPLOYMENT_SLOT_KEYS.length]!;
}

function clampBattlefieldCoordinate(value: number, maximum: number): number {
  return Math.max(450, Math.min(maximum - 450, Math.round(value)));
}

export function teamDeploymentPosition(
  side: TeamSide,
  deploymentSlot: TeamDeploymentSlotKey | null,
  ordinal: number,
  rosterSize: number,
  battlefield: TeamBattlefieldDefinition = TEAM_BATTLEFIELD_SIZE,
): TeamBattlefieldPosition {
  const layout = TEAM_BATTLEFIELD_DEPLOYMENT_LAYOUTS[battlefield.profileKey];
  if (deploymentSlot) {
    const [rank, laneText] = deploymentSlot.split('_') as ['front' | 'back', string];
    const lane = Math.max(0, Math.min(3, Number(laneText) - 1));
    return Object.freeze({
      xMilliTiles:
        side === 'alpha'
          ? rank === 'front'
            ? layout.alphaFrontX
            : layout.alphaBackX
          : rank === 'front'
            ? layout.betaFrontX
            : layout.betaBackX,
      yMilliTiles: layout.laneYMilliTiles[lane]!,
    });
  }
  const safeOrdinal = Math.max(0, Math.trunc(ordinal));
  if (rosterSize <= TEAM_DEPLOYMENT_SLOT_KEYS.length) {
    return teamDeploymentPosition(
      side,
      defaultTeamDeploymentSlot(safeOrdinal),
      safeOrdinal,
      rosterSize,
      battlefield,
    );
  }
  const rank = Math.floor(safeOrdinal / layout.laneYMilliTiles.length);
  const lane = safeOrdinal % layout.laneYMilliTiles.length;
  return Object.freeze({
    xMilliTiles:
      side === 'alpha'
        ? clampBattlefieldCoordinate(layout.alphaFrontX - rank * 780, battlefield.widthMilliTiles)
        : clampBattlefieldCoordinate(layout.betaFrontX + rank * 780, battlefield.widthMilliTiles),
    yMilliTiles: layout.laneYMilliTiles[lane]!,
  });
}

function battlefieldDistance(
  left: TeamBattlefieldPosition,
  right: TeamBattlefieldPosition,
): number {
  return Math.round(
    Math.hypot(right.xMilliTiles - left.xMilliTiles, right.yMilliTiles - left.yMilliTiles),
  );
}

function segmentCircleFirstIntersection(
  start: TeamBattlefieldPosition,
  end: TeamBattlefieldPosition,
  center: TeamBattlefieldPosition,
  radiusMilliTiles: number,
): number | null {
  const dx = end.xMilliTiles - start.xMilliTiles;
  const dy = end.yMilliTiles - start.yMilliTiles;
  const fx = start.xMilliTiles - center.xMilliTiles;
  const fy = start.yMilliTiles - center.yMilliTiles;
  const a = dx * dx + dy * dy;
  if (a <= 0) {
    return fx * fx + fy * fy <= radiusMilliTiles * radiusMilliTiles ? 0 : null;
  }
  const c = fx * fx + fy * fy - radiusMilliTiles * radiusMilliTiles;
  if (c <= 0) return 0;
  const b = 2 * (fx * dx + fy * dy);
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return null;
  const root = Math.sqrt(discriminant);
  const first = (-b - root) / (2 * a);
  const second = (-b + root) / (2 * a);
  if (first >= 0 && first <= 1) return first;
  if (second >= 0 && second <= 1) return second;
  return null;
}

function segmentPointAt(
  start: TeamBattlefieldPosition,
  end: TeamBattlefieldPosition,
  progress: number,
): TeamBattlefieldPosition {
  return Object.freeze({
    xMilliTiles: Math.round(start.xMilliTiles + (end.xMilliTiles - start.xMilliTiles) * progress),
    yMilliTiles: Math.round(start.yMilliTiles + (end.yMilliTiles - start.yMilliTiles) * progress),
  });
}

function obstacleBlocksPosition(
  position: TeamBattlefieldPosition,
  obstacles: readonly TeamBattlefieldObstacle[],
): boolean {
  return obstacles.some(
    (obstacle) =>
      obstacle.blocksMovement &&
      battlefieldDistance(position, obstacle.center) < obstacle.radiusMilliTiles + 350,
  );
}

function obstacleBlocksMovementSegment(
  start: TeamBattlefieldPosition,
  end: TeamBattlefieldPosition,
  obstacles: readonly TeamBattlefieldObstacle[],
): boolean {
  const collision = firstMovementBlockingObstacle(start, end, obstacles);
  return collision !== null && collision.progress < 1;
}

function firstMovementBlockingObstacle(
  start: TeamBattlefieldPosition,
  end: TeamBattlefieldPosition,
  obstacles: readonly TeamBattlefieldObstacle[],
): { readonly obstacle: TeamBattlefieldObstacle; readonly progress: number } | null {
  return (
    obstacles
      .flatMap((obstacle) => {
        if (!obstacle.blocksMovement) return [];
        const progress = segmentCircleFirstIntersection(
          start,
          end,
          obstacle.center,
          obstacle.radiusMilliTiles + 350,
        );
        return progress !== null && progress > 0 && progress <= 1 ? [{ obstacle, progress }] : [];
      })
      .sort(
        (left, right) =>
          left.progress - right.progress ||
          left.obstacle.obstacleId.localeCompare(right.obstacle.obstacleId),
      )[0] ?? null
  );
}

function fieldAffectsCombatant(
  obstacle: TeamBattlefieldObstacle,
  combatant: Pick<MutableTeamCombatant, 'side'>,
): boolean {
  if (!obstacle.fieldEffectTarget || !obstacle.sourceSide) return false;
  if (obstacle.fieldEffectTarget === 'all') return true;
  if (obstacle.fieldEffectTarget === 'allies') return combatant.side === obstacle.sourceSide;
  return combatant.side !== obstacle.sourceSide;
}

function combatantInsideFieldEffect(
  obstacle: TeamBattlefieldObstacle,
  combatant: Pick<MutableTeamCombatant, 'side'>,
  position: TeamBattlefieldPosition,
): boolean {
  return (
    fieldAffectsCombatant(obstacle, combatant) &&
    obstacle.effectRadiusMilliTiles !== undefined &&
    battlefieldDistance(position, obstacle.center) <= obstacle.effectRadiusMilliTiles
  );
}

function activeFieldResistanceBasisPoints(
  combatant: Pick<MutableTeamCombatant, 'statuses'>,
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
  key: 'fieldDamageResistanceBasisPoints' | 'fieldMovementResistanceBasisPoints',
): number {
  return Math.min(
    10000,
    [...combatant.statuses.values()].reduce((total, active) => {
      const definition = statuses.get(active.statusKey);
      return total + (definition?.[key] ?? 0) * Math.max(1, active.stacks);
    }, 0),
  );
}

function matchingCombatantCapability(
  combatant: Pick<MutableTeamCombatant, 'capabilities'>,
  candidates: readonly string[] | undefined,
): string | null {
  if (!candidates || candidates.length === 0) return null;
  return (
    [...candidates].sort().find((capability) => combatant.capabilities.has(capability)) ?? null
  );
}

interface TeamMovementAffinityEvidence {
  readonly capability: string;
  readonly obstacleId: string;
  readonly speedBasisPoints: number;
}

function movementAffinityEvidenceForPath(
  combatant: Pick<MutableTeamCombatant, 'side' | 'capabilities'>,
  path: readonly TeamBattlefieldMovementStep[],
  obstacles: readonly TeamBattlefieldObstacle[],
): TeamMovementAffinityEvidence | null {
  const matches = path.flatMap((step) =>
    obstacles.flatMap((obstacle) => {
      if (
        (obstacle.movementSpeedBasisPoints ?? 10000) >= 10000 ||
        !combatantInsideFieldEffect(obstacle, combatant, step.position)
      ) {
        return [];
      }
      const capability = matchingCombatantCapability(
        combatant,
        obstacle.movementAffinityCapabilities,
      );
      if (!capability) return [];
      return [
        {
          tick: step.tick,
          capability,
          obstacleId: obstacle.obstacleId,
          speedBasisPoints: obstacle.movementAffinitySpeedBasisPoints ?? 10000,
        },
      ];
    }),
  );
  const match = matches.sort(
    (left, right) =>
      left.tick - right.tick ||
      left.obstacleId.localeCompare(right.obstacleId) ||
      left.capability.localeCompare(right.capability),
  )[0];
  return match
    ? Object.freeze({
        capability: match.capability,
        obstacleId: match.obstacleId,
        speedBasisPoints: match.speedBasisPoints,
      })
    : null;
}

function massAdjustedForcedMovementDistance(
  mode: 'push' | 'pull' | 'dash',
  requestedDistanceMilliTiles: number,
  combatantMassMilliUnits: number,
): number {
  if (mode === 'dash') return requestedDistanceMilliTiles;
  const factorBasisPoints = Math.max(
    TEAM_MINIMUM_FORCED_MOVEMENT_MASS_FACTOR_BASIS_POINTS,
    Math.min(
      TEAM_MAXIMUM_FORCED_MOVEMENT_MASS_FACTOR_BASIS_POINTS,
      Math.floor((TEAM_REFERENCE_COMBATANT_MASS_MILLI_UNITS * 10000) / combatantMassMilliUnits),
    ),
  );
  return Math.max(1, Math.floor((requestedDistanceMilliTiles * factorBasisPoints) / 10000));
}

function fieldMovementSpeedBasisPointsAtPosition(
  combatant: Pick<MutableTeamCombatant, 'side' | 'statuses' | 'capabilities'>,
  position: TeamBattlefieldPosition,
  obstacles: readonly TeamBattlefieldObstacle[],
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
): number {
  const resistanceBasisPoints = activeFieldResistanceBasisPoints(
    combatant,
    statuses,
    'fieldMovementResistanceBasisPoints',
  );
  const combined = obstacles.reduce((basisPoints, obstacle) => {
    if (!combatantInsideFieldEffect(obstacle, combatant, position)) return basisPoints;
    const modifier = (obstacle.movementSpeedBasisPoints ?? 10000) - 10000;
    const affinityCapability = matchingCombatantCapability(
      combatant,
      obstacle.movementAffinityCapabilities,
    );
    if (modifier < 0 && affinityCapability) {
      return (
        basisPoints + Math.max(0, (obstacle.movementAffinitySpeedBasisPoints ?? 10000) - 10000)
      );
    }
    const resistedModifier =
      modifier < 0 ? Math.ceil((modifier * (10000 - resistanceBasisPoints)) / 10000) : modifier;
    return basisPoints + resistedModifier;
  }, 10000);
  return Math.max(2500, Math.min(20000, combined));
}

function fieldAdjustedMovementStepDistance(
  baseSpeed: number,
  combatant: Pick<MutableTeamCombatant, 'side' | 'statuses' | 'capabilities'>,
  position: TeamBattlefieldPosition,
  obstacles: readonly TeamBattlefieldObstacle[],
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
): number {
  return Math.max(
    250,
    Math.floor(
      (baseSpeed *
        fieldMovementSpeedBasisPointsAtPosition(combatant, position, obstacles, statuses)) /
        10000,
    ),
  );
}

function lineOfSightBlocker(
  start: TeamBattlefieldPosition,
  end: TeamBattlefieldPosition,
  obstacles: readonly TeamBattlefieldObstacle[],
): TeamBattlefieldObstacle | null {
  return (
    obstacles
      .filter((obstacle) => obstacle.blocksLineOfSight)
      .map((obstacle) => ({
        obstacle,
        progress: segmentCircleFirstIntersection(
          start,
          end,
          obstacle.center,
          obstacle.radiusMilliTiles,
        ),
      }))
      .filter(
        (entry): entry is { obstacle: TeamBattlefieldObstacle; progress: number } =>
          entry.progress !== null && entry.progress > 0 && entry.progress < 1,
      )
      .sort(
        (left, right) =>
          left.progress - right.progress ||
          left.obstacle.obstacleId.localeCompare(right.obstacle.obstacleId),
      )[0]?.obstacle ?? null
  );
}

function battlefieldCentroid(
  positions: readonly TeamBattlefieldPosition[],
): TeamBattlefieldPosition {
  if (positions.length === 0) {
    return Object.freeze({ xMilliTiles: 6_000, yMilliTiles: 4_500 });
  }
  return Object.freeze({
    xMilliTiles: Math.round(
      positions.reduce((total, position) => total + position.xMilliTiles, 0) / positions.length,
    ),
    yMilliTiles: Math.round(
      positions.reduce((total, position) => total + position.yMilliTiles, 0) / positions.length,
    ),
  });
}

function projectileProfile(technique: TeamTechniqueDefinition): {
  readonly speedMilliTilesPerTick: number;
  readonly radiusMilliTiles: number;
  readonly collisionMode: TeamTechniqueProjectileCollision;
} | null {
  const spatial = resolvedTechniqueSpatialProfile(technique);
  if (
    spatial.projectileSpeedMilliTilesPerTick === undefined ||
    spatial.projectileRadiusMilliTiles === undefined ||
    spatial.projectileCollision === undefined
  ) {
    return null;
  }
  return Object.freeze({
    speedMilliTilesPerTick: spatial.projectileSpeedMilliTilesPerTick,
    radiusMilliTiles: spatial.projectileRadiusMilliTiles,
    collisionMode: spatial.projectileCollision,
  });
}

function planTeamProjectile(
  actionId: string,
  actor: MutableTeamCombatant,
  technique: TeamTechniqueDefinition,
  planned: TeamSpatialTargetPlan,
  launchedAtTick: number,
): TeamProjectilePlan | null {
  const profile = projectileProfile(technique);
  const intendedTarget = planned.primaryTarget;
  if (!profile || !intendedTarget) return null;
  const origin = Object.freeze({ ...actor.position });
  const destination = Object.freeze({ ...intendedTarget.position });
  const distance = battlefieldDistance(origin, destination);
  const maximumTravelTicks = Math.max(1, Math.ceil(distance / profile.speedMilliTilesPerTick));
  const path: TeamProjectileTravelStep[] = [];
  for (let step = 1; step <= maximumTravelTicks; step += 1) {
    const progress = step / maximumTravelTicks;
    const position = Object.freeze({
      xMilliTiles: Math.round(
        origin.xMilliTiles + (destination.xMilliTiles - origin.xMilliTiles) * progress,
      ),
      yMilliTiles: Math.round(
        origin.yMilliTiles + (destination.yMilliTiles - origin.yMilliTiles) * progress,
      ),
    });
    path.push(Object.freeze({ tick: launchedAtTick + step, position }));
  }
  const finalStep = path.at(-1);
  return {
    projectileId: `${actionId}:projectile`,
    intendedTargetId: intendedTarget.combatantId,
    collisionTargetId: null,
    collisionObstacleId: null,
    origin,
    destination,
    collisionPosition: finalStep?.position ?? destination,
    launchedAtTick,
    maximumImpactTick: finalStep?.tick ?? launchedAtTick + 1,
    speedMilliTilesPerTick: profile.speedMilliTilesPerTick,
    radiusMilliTiles: profile.radiusMilliTiles,
    collisionMode: profile.collisionMode,
    path: Object.freeze(path),
    nextStepIndex: 0,
  };
}

function reservedPositionsAtTick(
  reservations: TeamMovementReservationTable,
  tick: number,
): ReadonlyMap<string, TeamBattlefieldPosition> {
  return reservations.get(tick) ?? new Map<string, TeamBattlefieldPosition>();
}

function reserveBattlefieldPosition(
  reservations: TeamMovementReservationTable,
  tick: number,
  combatantId: string,
  position: TeamBattlefieldPosition,
): void {
  const tickReservations = reservations.get(tick) ?? new Map<string, TeamBattlefieldPosition>();
  tickReservations.set(combatantId, position);
  reservations.set(tick, tickReservations);
}

function battlefieldPositionAtTick(
  combatant: MutableTeamCombatant,
  reservations: TeamMovementReservationTable,
  tick: number,
): TeamBattlefieldPosition {
  for (let candidateTick = tick; candidateTick >= 0; candidateTick -= 1) {
    const position = reservations.get(candidateTick)?.get(combatant.combatantId);
    if (position) return position;
  }
  return combatant.position;
}

function positionIsAvailableAtTick(
  candidate: TeamBattlefieldPosition,
  movingCombatantId: string,
  combatants: readonly MutableTeamCombatant[],
  reservations: TeamMovementReservationTable,
  tick: number,
  obstacles: readonly TeamBattlefieldObstacle[] = [],
): boolean {
  if (obstacleBlocksPosition(candidate, obstacles)) return false;
  const reserved = reservedPositionsAtTick(reservations, tick);
  return combatants.every(
    (combatant) =>
      combatant.combatantId === movingCombatantId ||
      combatant.health <= 0 ||
      battlefieldDistance(candidate, reserved.get(combatant.combatantId) ?? combatant.position) >=
        700,
  );
}

function movementStepSwapsWithReservation(
  previous: TeamBattlefieldPosition,
  candidate: TeamBattlefieldPosition,
  movingCombatantId: string,
  combatants: readonly MutableTeamCombatant[],
  reservations: TeamMovementReservationTable,
  tick: number,
): boolean {
  const previousReservations = reservedPositionsAtTick(reservations, tick - 1);
  const currentReservations = reservedPositionsAtTick(reservations, tick);
  return combatants.some((combatant) => {
    if (combatant.combatantId === movingCombatantId || combatant.health <= 0) return false;
    const otherPrevious = previousReservations.get(combatant.combatantId) ?? combatant.position;
    const otherCurrent = currentReservations.get(combatant.combatantId) ?? combatant.position;
    return (
      battlefieldDistance(previous, otherCurrent) < 700 &&
      battlefieldDistance(candidate, otherPrevious) < 700
    );
  });
}

function movementCandidateOffsets(): readonly (readonly [number, number])[] {
  const offsets: [number, number][] = [[0, 0]];
  for (let radius = 1; radius <= 3; radius += 1) {
    for (let y = -radius; y <= radius; y += 1) {
      for (let x = -radius; x <= radius; x += 1) {
        if (Math.max(Math.abs(x), Math.abs(y)) !== radius) continue;
        offsets.push([x * 700, y * 700]);
      }
    }
  }
  return Object.freeze(offsets.map((offset) => Object.freeze(offset)));
}

const TEAM_MOVEMENT_CANDIDATE_OFFSETS = movementCandidateOffsets();
const TEAM_MAXIMUM_MOVEMENT_WINDOW_TICKS = 64;

function nearestAvailablePositionAtTick(
  desired: TeamBattlefieldPosition,
  previous: TeamBattlefieldPosition,
  maximumStepDistance: number,
  movingCombatantId: string,
  combatants: readonly MutableTeamCombatant[],
  reservations: TeamMovementReservationTable,
  tick: number,
  obstacles: readonly TeamBattlefieldObstacle[] = [],
  battlefield: TeamBattlefieldDefinition = TEAM_BATTLEFIELD_SIZE,
): TeamBattlefieldPosition {
  const movingSide = combatants.find(
    (combatant) => combatant.combatantId === movingCombatantId,
  )?.side;
  // Candidate offsets are authored from negative X, while escape directions start at positive X.
  // Orient each list separately so both sides try forward movement before retreating.
  const candidateHorizontalMirror = movingSide === 'alpha' ? -1 : 1;
  const escapeHorizontalMirror = movingSide === 'beta' ? -1 : 1;
  for (const [authoredOffsetX, offsetY] of TEAM_MOVEMENT_CANDIDATE_OFFSETS) {
    const offsetX = authoredOffsetX * candidateHorizontalMirror;
    const candidate = Object.freeze({
      xMilliTiles: clampBattlefieldCoordinate(
        desired.xMilliTiles + offsetX,
        battlefield.widthMilliTiles,
      ),
      yMilliTiles: clampBattlefieldCoordinate(
        desired.yMilliTiles + offsetY,
        battlefield.heightMilliTiles,
      ),
    });
    if (battlefieldDistance(previous, candidate) > maximumStepDistance) continue;
    if (
      positionIsAvailableAtTick(
        candidate,
        movingCombatantId,
        combatants,
        reservations,
        tick,
        obstacles,
      ) &&
      !obstacleBlocksMovementSegment(previous, candidate, obstacles) &&
      !movementStepSwapsWithReservation(
        previous,
        candidate,
        movingCombatantId,
        combatants,
        reservations,
        tick,
      )
    ) {
      return candidate;
    }
  }
  const escapeDistance = Math.max(250, maximumStepDistance - 50);
  const escapeDirections = [
    [1, 0],
    [0.707, 0.707],
    [0, 1],
    [-0.707, 0.707],
    [-1, 0],
    [-0.707, -0.707],
    [0, -1],
    [0.707, -0.707],
  ] as const;
  for (const scale of [1, 0.5] as const) {
    for (const [authoredDirectionX, directionY] of escapeDirections) {
      const directionX = authoredDirectionX * escapeHorizontalMirror;
      const candidate = Object.freeze({
        xMilliTiles: clampBattlefieldCoordinate(
          previous.xMilliTiles + directionX * escapeDistance * scale,
          battlefield.widthMilliTiles,
        ),
        yMilliTiles: clampBattlefieldCoordinate(
          previous.yMilliTiles + directionY * escapeDistance * scale,
          battlefield.heightMilliTiles,
        ),
      });
      if (
        positionIsAvailableAtTick(
          candidate,
          movingCombatantId,
          combatants,
          reservations,
          tick,
          obstacles,
        ) &&
        !obstacleBlocksMovementSegment(previous, candidate, obstacles) &&
        !movementStepSwapsWithReservation(
          previous,
          candidate,
          movingCombatantId,
          combatants,
          reservations,
          tick,
        )
      ) {
        return candidate;
      }
    }
  }
  if (
    positionIsAvailableAtTick(
      previous,
      movingCombatantId,
      combatants,
      reservations,
      tick,
      obstacles,
    ) &&
    !obstacleBlocksMovementSegment(previous, previous, obstacles) &&
    !movementStepSwapsWithReservation(
      previous,
      previous,
      movingCombatantId,
      combatants,
      reservations,
      tick,
    )
  ) {
    return previous;
  }
  return previous;
}

function idealMovementDestination(
  actor: MutableTeamCombatant,
  aimPosition: TeamBattlefieldPosition,
  technique: TeamTechniqueDefinition,
  battlefield: TeamBattlefieldDefinition = TEAM_BATTLEFIELD_SIZE,
): TeamBattlefieldPosition {
  const profile = resolvedTechniqueSpatialProfile(technique);
  if (profile.movement === 'hold' || profile.shape === 'battlefield') {
    return actor.position;
  }
  const currentDistance = battlefieldDistance(actor.position, aimPosition);
  if (
    currentDistance >= Math.max(200, profile.minimumRangeMilliTiles) &&
    currentDistance <= profile.maximumRangeMilliTiles
  ) {
    return actor.position;
  }
  if (currentDistance <= 0) return actor.position;
  const desiredDistance = Math.max(
    profile.minimumRangeMilliTiles,
    Math.floor((profile.maximumRangeMilliTiles * (profile.movement === 'kite' ? 760 : 820)) / 1000),
  );
  const directionX = (aimPosition.xMilliTiles - actor.position.xMilliTiles) / currentDistance;
  const directionY = (aimPosition.yMilliTiles - actor.position.yMilliTiles) / currentDistance;
  const desired = Object.freeze({
    xMilliTiles: clampBattlefieldCoordinate(
      aimPosition.xMilliTiles - directionX * desiredDistance,
      battlefield.widthMilliTiles,
    ),
    yMilliTiles: clampBattlefieldCoordinate(
      aimPosition.yMilliTiles - directionY * desiredDistance,
      battlefield.heightMilliTiles,
    ),
  });
  return desired;
}

interface TeamMovementPlan {
  readonly from: TeamBattlefieldPosition;
  readonly desiredDestination: TeamBattlefieldPosition;
  readonly to: TeamBattlefieldPosition;
  readonly distanceMilliTiles: number;
  readonly durationTicks: number;
  readonly startedAtTick: number;
  readonly completedAtTick: number;
  readonly path: readonly TeamBattlefieldMovementStep[];
}

interface ActiveTeamMovement {
  readonly round: number;
  readonly combatant: MutableTeamCombatant;
  readonly techniqueKey: string;
  readonly technique: TeamTechniqueDefinition;
  readonly aimPosition: TeamBattlefieldPosition;
  readonly effectiveSpeed: number;
  readonly movementWindowId: string;
  readonly movementWindowCompletedAtTick: number;
  readonly reservationPriority: number;
  plan: TeamMovementPlan;
  interrupted: boolean;
}

interface TeamConcurrentMovementIntent {
  readonly actor: MutableTeamCombatant;
  readonly orderIndex: number;
  readonly aimPosition: TeamBattlefieldPosition;
  readonly technique: TeamTechniqueDefinition;
  readonly effectiveSpeed: number;
}

interface PlannedRoundAction {
  readonly actor: MutableTeamCombatant;
  readonly orderIndex: number;
  readonly technique: TeamTechniqueDefinition | null;
  readonly preference: TeamTargetPreference;
  readonly plannedTargets: TeamSpatialTargetPlan | null;
  readonly movement: TeamMovementPlan | null;
  readonly waitReason:
    'defeated' | 'no_legal_technique' | 'no_spatial_target' | 'recovering' | null;
}

function planConcurrentTeamMovements(
  intents: readonly TeamConcurrentMovementIntent[],
  combatants: readonly MutableTeamCombatant[],
  reservations: TeamMovementReservationTable,
  startedAtTick: number,
  obstacles: readonly TeamBattlefieldObstacle[] = [],
  statuses: ReadonlyMap<string, TeamStatusDefinition> = new Map(),
  battlefield: TeamBattlefieldDefinition = TEAM_BATTLEFIELD_SIZE,
): ReadonlyMap<string, TeamMovementPlan> {
  const ordered = [...intents].sort((left, right) => left.orderIndex - right.orderIndex);
  const startingPositions = new Map(
    combatants.map((combatant) => [
      combatant.combatantId,
      Object.freeze({ ...combatant.position }),
    ]),
  );
  const desiredPositions = new Map(
    ordered.map((intent) => [
      intent.actor.combatantId,
      idealMovementDestination(intent.actor, intent.aimPosition, intent.technique, battlefield),
    ]),
  );
  const currentPositions = new Map(startingPositions);
  const paths = new Map<string, TeamBattlefieldMovementStep[]>();
  const distances = new Map<string, number>();
  const completedAtTicks = new Map<string, number>();
  const completed = new Set<string>();

  for (const combatant of combatants) {
    reserveBattlefieldPosition(
      reservations,
      startedAtTick,
      combatant.combatantId,
      combatant.position,
    );
  }
  for (const intent of ordered) {
    paths.set(intent.actor.combatantId, []);
    distances.set(intent.actor.combatantId, 0);
    if (
      battlefieldDistance(
        startingPositions.get(intent.actor.combatantId)!,
        desiredPositions.get(intent.actor.combatantId)!,
      ) <= 0
    ) {
      completed.add(intent.actor.combatantId);
      completedAtTicks.set(intent.actor.combatantId, startedAtTick);
    }
  }

  for (let step = 1; step <= TEAM_MAXIMUM_MOVEMENT_WINDOW_TICKS; step += 1) {
    if (completed.size === ordered.length) break;
    const tick = startedAtTick + step;
    let anyMovement = false;
    for (const combatant of combatants) {
      combatant.position = currentPositions.get(combatant.combatantId)!;
    }
    for (const intent of ordered) {
      const combatantId = intent.actor.combatantId;
      const previous = currentPositions.get(combatantId)!;
      if (completed.has(combatantId)) {
        reserveBattlefieldPosition(reservations, tick, combatantId, previous);
        continue;
      }
      const desired = desiredPositions.get(combatantId)!;
      const remainingDistance = battlefieldDistance(previous, desired);
      const maximumStepDistance = fieldAdjustedMovementStepDistance(
        intent.effectiveSpeed,
        intent.actor,
        previous,
        obstacles,
        statuses,
      );
      const stepDistance = Math.min(maximumStepDistance, remainingDistance);
      const directionX =
        remainingDistance <= 0
          ? 0
          : (desired.xMilliTiles - previous.xMilliTiles) / remainingDistance;
      const directionY =
        remainingDistance <= 0
          ? 0
          : (desired.yMilliTiles - previous.yMilliTiles) / remainingDistance;
      const proposed = Object.freeze({
        xMilliTiles: clampBattlefieldCoordinate(
          previous.xMilliTiles + directionX * stepDistance,
          battlefield.widthMilliTiles,
        ),
        yMilliTiles: clampBattlefieldCoordinate(
          previous.yMilliTiles + directionY * stepDistance,
          battlefield.heightMilliTiles,
        ),
      });
      const position = nearestAvailablePositionAtTick(
        proposed,
        previous,
        maximumStepDistance + 50,
        combatantId,
        combatants,
        reservations,
        tick,
        obstacles,
        battlefield,
      );
      const travelled = battlefieldDistance(previous, position);
      if (travelled > 0) anyMovement = true;
      distances.set(combatantId, (distances.get(combatantId) ?? 0) + travelled);
      currentPositions.set(combatantId, position);
      intent.actor.position = position;
      reserveBattlefieldPosition(reservations, tick, combatantId, position);
      paths.get(combatantId)!.push(Object.freeze({ tick, position }));

      const profile = resolvedTechniqueSpatialProfile(intent.technique);
      if (
        battlefieldDistance(position, desired) <= 1 ||
        withinCastRange(position, intent.aimPosition, profile)
      ) {
        completed.add(combatantId);
        completedAtTicks.set(combatantId, tick);
      }
    }
    if (!anyMovement) break;
  }

  const plans = new Map<string, TeamMovementPlan>();
  for (const intent of ordered) {
    const combatantId = intent.actor.combatantId;
    const distanceMilliTiles = distances.get(combatantId) ?? 0;
    const path = paths.get(combatantId) ?? [];
    if (distanceMilliTiles <= 0 || path.length === 0) continue;
    const completedAtTick = completedAtTicks.get(combatantId) ?? path.at(-1)!.tick;
    const effectivePath = path.filter((step) => step.tick <= completedAtTick);
    const to = effectivePath.at(-1)!.position;
    intent.actor.position = to;
    plans.set(
      combatantId,
      Object.freeze({
        from: startingPositions.get(combatantId)!,
        desiredDestination: desiredPositions.get(combatantId)!,
        to,
        distanceMilliTiles,
        durationTicks: completedAtTick - startedAtTick,
        startedAtTick,
        completedAtTick,
        path: Object.freeze(effectivePath),
      }),
    );
  }
  return plans;
}

export function teamTargetPreferenceForTactic(
  tacticKey: TeamTacticKey,
  ordinal: number,
): TeamTargetPreference {
  if (tacticKey === 'focus_fire') return 'lowest_health';
  if (tacticKey === 'break_frontline') return 'highest_health';
  if (tacticKey === 'controlled_advance') return 'lowest_id';
  const balancedPattern: readonly TeamTargetPreference[] = [
    'lowest_health',
    'lowest_id',
    'highest_health',
    'lowest_health',
  ];
  return balancedPattern[Math.max(0, Math.trunc(ordinal)) % balancedPattern.length]!;
}

function compileTargetPattern(value: string, path: string): TeamTargetPattern {
  if (
    value === 'self' ||
    value === 'single_enemy' ||
    value === 'single_ally' ||
    value === 'all_enemies' ||
    value === 'all_party_allies' ||
    value === 'all_allies' ||
    value === 'battlefield'
  ) {
    return value;
  }
  fail('combat.team.unsupported_target', `${path} uses unsupported target ${value}`);
}

function compileTeamEffect(
  effect: TeamSharedTechniqueEffectSource,
  path: string,
  fieldObstacleProfiles: Readonly<Record<string, TeamFieldObstacleProfileSource>>,
): TeamTechniqueEffect {
  const targetPattern = compileTargetPattern(effect.targetPattern, path);
  if (effect.kind === 'deal_damage') {
    if (effect.power === undefined) {
      fail('combat.team.invalid_content_effect', `${path} requires damage power`);
    }
    return { kind: 'deal_damage', targetPattern, power: effect.power };
  }
  if (effect.kind === 'heal') {
    if (effect.amount === undefined) {
      fail('combat.team.invalid_content_effect', `${path} requires healing amount`);
    }
    return { kind: 'heal', targetPattern, amount: effect.amount };
  }
  if (effect.kind === 'add_barrier') {
    if (effect.amount === undefined) {
      fail('combat.team.invalid_content_effect', `${path} requires barrier amount`);
    }
    return { kind: 'add_barrier', targetPattern, amount: effect.amount };
  }
  if (effect.kind === 'apply_status') {
    if (!effect.statusKey) {
      fail('combat.team.invalid_content_effect', `${path} requires statusKey`);
    }
    return {
      kind: 'apply_status',
      targetPattern,
      statusKey: effect.statusKey,
      chanceBasisPoints: effect.chanceBasisPoints ?? 10000,
    };
  }
  if (effect.kind === 'remove_status') {
    if (!effect.statusKey) {
      fail('combat.team.invalid_content_effect', `${path} requires statusKey`);
    }
    return { kind: 'remove_status', targetPattern, statusKey: effect.statusKey };
  }
  if (effect.kind === 'force_movement') {
    if (!['push', 'pull', 'dash'].includes(effect.mode ?? '')) {
      fail('combat.team.invalid_content_effect', `${path} requires a supported movement mode`);
    }
    if (!effect.distanceMilliTiles || effect.distanceMilliTiles <= 0) {
      fail('combat.team.invalid_content_effect', `${path} requires positive displacement distance`);
    }
    if (effect.mode === 'dash' && targetPattern !== 'self') {
      fail('combat.team.invalid_content_effect', `${path} dash must target self`);
    }
    if (effect.mode !== 'dash' && targetPattern === 'self') {
      fail('combat.team.invalid_content_effect', `${path} push and pull cannot target self`);
    }
    return {
      kind: 'force_movement',
      targetPattern,
      mode: effect.mode as 'push' | 'pull' | 'dash',
      distanceMilliTiles: effect.distanceMilliTiles,
    };
  }
  if (effect.kind === 'set_field') {
    if (!effect.fieldKey || !/^field\.[a-z0-9_.-]+$/.test(effect.fieldKey)) {
      fail('combat.team.invalid_content_effect', `${path} requires a valid fieldKey`);
    }
    if (!effect.durationRounds || effect.durationRounds <= 0) {
      fail('combat.team.invalid_content_effect', `${path} requires positive field duration`);
    }
    if (targetPattern !== 'battlefield') {
      fail('combat.team.invalid_content_effect', `${path} set_field must target battlefield`);
    }
    const profile = fieldObstacleProfiles[effect.fieldKey];
    if (!profile) {
      fail(
        'combat.team.field_profile_missing',
        `${path} is missing a team obstacle profile for ${effect.fieldKey}`,
      );
    }
    return {
      kind: 'create_obstacle',
      targetPattern: 'battlefield',
      fieldKey: effect.fieldKey,
      radiusMilliTiles: profile.radiusMilliTiles,
      durationRounds: effect.durationRounds,
      blocksMovement: profile.blocksMovement,
      blocksLineOfSight: profile.blocksLineOfSight,
      blocksProjectiles: profile.blocksProjectiles,
      maximumDurability: profile.maximumDurability,
      effectRadiusMilliTiles: profile.effectRadiusMilliTiles,
      fieldEffectTarget: profile.fieldEffectTarget,
      periodicDamage: profile.periodicDamage,
      periodicHealing: profile.periodicHealing,
      movementSpeedBasisPoints: profile.movementSpeedBasisPoints,
      materialClass: profile.materialClass,
      armourClass: profile.armourClass,
      massMilliUnits: profile.massMilliUnits,
      resistanceTags: profile.resistanceTags,
      ...(profile.damageImmunityCapabilities === undefined
        ? {}
        : { damageImmunityCapabilities: profile.damageImmunityCapabilities }),
      ...(profile.movementAffinityCapabilities === undefined
        ? {}
        : { movementAffinityCapabilities: profile.movementAffinityCapabilities }),
      ...(profile.movementAffinitySpeedBasisPoints === undefined
        ? {}
        : { movementAffinitySpeedBasisPoints: profile.movementAffinitySpeedBasisPoints }),
    };
  }
  if (effect.kind === 'clear_field') {
    if (!effect.fieldKey || !/^field\.[a-z0-9_.-]+$/.test(effect.fieldKey)) {
      fail('combat.team.invalid_content_effect', `${path} requires a valid fieldKey`);
    }
    if (targetPattern !== 'battlefield') {
      fail('combat.team.invalid_content_effect', `${path} clear_field must target battlefield`);
    }
    return {
      kind: 'destroy_obstacle',
      targetPattern: 'battlefield',
      fieldKey: effect.fieldKey,
      maximumTargets: 1,
    };
  }
  if (effect.kind === 'damage_obstacle') {
    if (targetPattern !== 'battlefield') {
      fail('combat.team.invalid_content_effect', `${path} damage_obstacle must target battlefield`);
    }
    if (!effect.power || effect.power <= 0) {
      fail('combat.team.invalid_content_effect', `${path} requires positive obstacle power`);
    }
    if (!effect.maximumTargets || effect.maximumTargets <= 0) {
      fail('combat.team.invalid_content_effect', `${path} requires positive maximumTargets`);
    }
    return {
      kind: 'damage_obstacle',
      targetPattern: 'battlefield',
      power: effect.power,
      maximumTargets: effect.maximumTargets,
      armourPenetration: effect.armourPenetration ?? 0,
      structuralTags: effect.structuralTags ?? Object.freeze(['structural.generic']),
    };
  }
  if (effect.kind === 'repair_obstacle' || effect.kind === 'reinforce_obstacle') {
    if (targetPattern !== 'battlefield') {
      fail('combat.team.invalid_content_effect', `${path} ${effect.kind} must target battlefield`);
    }
    if (!effect.amount || effect.amount <= 0) {
      fail('combat.team.invalid_content_effect', `${path} requires positive obstacle amount`);
    }
    if (!effect.maximumTargets || effect.maximumTargets <= 0) {
      fail('combat.team.invalid_content_effect', `${path} requires positive maximumTargets`);
    }
    if (effect.fieldKey && !/^field\.[a-z0-9_.-]+$/.test(effect.fieldKey)) {
      fail('combat.team.invalid_content_effect', `${path} fieldKey is invalid`);
    }
    if (effect.kind === 'repair_obstacle') {
      return {
        kind: 'repair_obstacle',
        targetPattern: 'battlefield',
        amount: effect.amount,
        maximumTargets: effect.maximumTargets,
        fieldKey: effect.fieldKey ?? null,
      };
    }
    return {
      kind: 'reinforce_obstacle',
      targetPattern: 'battlefield',
      amount: effect.amount,
      maximumTargets: effect.maximumTargets,
      fieldKey: effect.fieldKey ?? null,
      armourSteps: effect.armourSteps ?? 0,
    };
  }
  fail('combat.team.unsupported_content_effect', `${path} uses unsupported effect ${effect.kind}`);
}

export function compileTeamTechniqueSlice(
  input: CompileTeamTechniqueSliceInput,
): CompiledTeamTechniqueSlice {
  validateRules(input.rules);
  const techniqueByKey = new Map(input.techniques.map((technique) => [technique.key, technique]));
  if (techniqueByKey.size !== input.techniques.length) {
    fail('combat.team.duplicate_content_technique', 'Technique content contains duplicate keys');
  }
  if (new Set(input.activatedTechniqueKeys).size !== input.activatedTechniqueKeys.length) {
    fail('combat.team.duplicate_activation', 'Activated team technique keys must be unique');
  }
  const statuses = input.statuses.map((status): TeamStatusDefinition =>
    Object.freeze({
      ...status,
      fieldDamageResistanceBasisPoints: status.fieldDamageResistanceBasisPoints ?? 0,
      fieldMovementResistanceBasisPoints: status.fieldMovementResistanceBasisPoints ?? 0,
      interruptsCasting: status.interruptsCasting === true,
      interruptsMovement: status.interruptsMovement === true,
    }),
  );
  const statusMap = new Map(statuses.map((status) => [status.key, status]));
  if (statusMap.size !== statuses.length) {
    fail('combat.team.duplicate_content_status', 'Team status content contains duplicate keys');
  }
  for (const status of statuses) validateStatus(status);

  const techniques = input.activatedTechniqueKeys.map((techniqueKey) => {
    const source = techniqueByKey.get(techniqueKey);
    if (!source) {
      fail(
        'combat.team.unknown_activation',
        `Activated team technique is missing: ${techniqueKey}`,
      );
    }
    const spatialProfileKey = input.spatialAssignments[source.key];
    if (!spatialProfileKey) {
      fail(
        'combat.team.spatial_assignment_missing',
        `Activated team technique is missing a spatial assignment: ${source.key}`,
      );
    }
    const spatialSource = input.spatialProfiles[spatialProfileKey];
    if (!spatialSource) {
      fail(
        'combat.team.spatial_profile_missing',
        `${source.key} references missing spatial profile ${spatialProfileKey}`,
      );
    }
    const spatial = Object.freeze({ ...spatialSource });
    validateTechniqueSpatialProfile(spatialProfileKey, spatial);
    const targetPattern = compileTargetPattern(source.targetPattern, source.key);
    const effects = source.effects.map((effect, index) =>
      Object.freeze(
        compileTeamEffect(
          effect,
          `${source.key}.effects[${index}]`,
          input.fieldObstacleProfiles ?? {},
        ),
      ),
    );
    const technique: TeamTechniqueDefinition = Object.freeze({
      key: source.key,
      displayName: source.displayName,
      targetPattern,
      energyCost: source.energyCost,
      accuracyBasisPoints: source.accuracyBasisPoints,
      cooldownRounds: source.cooldownRounds,
      priority: source.priority,
      spatialProfileKey,
      spatial,
      effects: Object.freeze(effects),
    });
    validateTechnique(technique, statusMap);
    return technique;
  });

  return Object.freeze({
    rules: Object.freeze({ ...input.rules }),
    techniques: Object.freeze(techniques),
    statuses: Object.freeze(statuses),
  });
}

function validateTechniqueSpatialProfile(
  profileKey: string,
  profile: TeamTechniqueSpatialProfile,
): void {
  if (!/^spatial\.[a-z0-9_.-]+$/.test(profileKey)) {
    fail('combat.team.invalid_spatial_profile_key', `Invalid spatial profile key: ${profileKey}`);
  }
  for (const [label, value] of [
    ['minimumRangeMilliTiles', profile.minimumRangeMilliTiles],
    ['maximumRangeMilliTiles', profile.maximumRangeMilliTiles],
    ['radiusMilliTiles', profile.radiusMilliTiles],
    ['widthMilliTiles', profile.widthMilliTiles],
    ['maximumTargets', profile.maximumTargets],
    ['castTicks', profile.castTicks],
    ['recoveryTicks', profile.recoveryTicks],
  ] as const) {
    assertNonNegativeInteger(
      value,
      'combat.team.invalid_spatial_profile',
      `${profileKey}.${label}`,
    );
  }
  if (profile.maximumRangeMilliTiles < profile.minimumRangeMilliTiles) {
    fail(
      'combat.team.invalid_spatial_range',
      `${profileKey}.maximumRangeMilliTiles cannot be below minimumRangeMilliTiles`,
    );
  }
  if (profile.maximumTargets > TEAM_BATTLE_HARD_LIMITS.maximumTotalCombatants) {
    fail(
      'combat.team.spatial_target_limit_exceeded',
      `${profileKey}.maximumTargets cannot exceed ${TEAM_BATTLE_HARD_LIMITS.maximumTotalCombatants}`,
    );
  }
  if (profile.targeting !== 'battlefield' && profile.maximumTargets === 0) {
    fail(
      'combat.team.invalid_spatial_target_limit',
      `${profileKey}.maximumTargets must be positive outside battlefield effects`,
    );
  }
  if (profile.shape === 'battlefield' && profile.targeting !== 'battlefield') {
    fail(
      'combat.team.invalid_spatial_shape',
      `${profileKey}.battlefield shape requires battlefield targeting`,
    );
  }
  const projectileFields = [
    profile.projectileSpeedMilliTilesPerTick,
    profile.projectileRadiusMilliTiles,
    profile.projectileCollision,
  ];
  const projectileFieldCount = projectileFields.filter((value) => value !== undefined).length;
  if (projectileFieldCount !== 0 && projectileFieldCount !== projectileFields.length) {
    fail(
      'combat.team.incomplete_projectile_profile',
      `${profileKey} must configure projectile speed, radius, and collision together`,
    );
  }
  if (profile.projectileSpeedMilliTilesPerTick !== undefined) {
    assertPositiveInteger(
      profile.projectileSpeedMilliTilesPerTick,
      'combat.team.invalid_projectile_speed',
      `${profileKey}.projectileSpeedMilliTilesPerTick`,
    );
    assertPositiveInteger(
      profile.projectileRadiusMilliTiles ?? 0,
      'combat.team.invalid_projectile_radius',
      `${profileKey}.projectileRadiusMilliTiles`,
    );
    if (
      profile.targeting !== 'unit' ||
      profile.shape !== 'single' ||
      profile.maximumTargets !== 1
    ) {
      fail(
        'combat.team.invalid_projectile_targeting',
        `${profileKey} projectiles currently require single-unit targeting`,
      );
    }
  }
}

function validateRules(rules: TeamCombatRules): void {
  if (rules.statScale !== 1000) fail('combat.team.invalid_stat_scale', 'statScale must equal 1000');
  if (rules.accuracyScale !== 10000) {
    fail('combat.team.invalid_accuracy_scale', 'accuracyScale must equal 10000');
  }
  for (const [label, value] of [
    ['maximumEnergy', rules.maximumEnergy],
    ['maximumBarrier', rules.maximumBarrier],
    ['maximumRounds', rules.maximumRounds],
    ['maximumPlayerCombatantsPerTeam', rules.maximumPlayerCombatantsPerTeam],
    ['maximumComputerCombatantsPerTeam', rules.maximumComputerCombatantsPerTeam],
    ['maximumTotalCombatants', rules.maximumTotalCombatants],
  ] as const) {
    assertPositiveInteger(value, 'combat.team.invalid_rule', label);
  }
  if (
    rules.maximumPlayerCombatantsPerTeam > TEAM_BATTLE_HARD_LIMITS.maximumPlayerCombatantsPerTeam
  ) {
    fail(
      'combat.team.player_roster_limit_exceeded',
      `Player teams cannot exceed ${TEAM_BATTLE_HARD_LIMITS.maximumPlayerCombatantsPerTeam} combatants`,
    );
  }
  if (
    rules.maximumComputerCombatantsPerTeam >
    TEAM_BATTLE_HARD_LIMITS.maximumComputerCombatantsPerTeam
  ) {
    fail(
      'combat.team.computer_roster_limit_exceeded',
      `Computer teams cannot exceed ${TEAM_BATTLE_HARD_LIMITS.maximumComputerCombatantsPerTeam} combatants`,
    );
  }
  if (rules.maximumTotalCombatants > TEAM_BATTLE_HARD_LIMITS.maximumTotalCombatants) {
    fail(
      'combat.team.total_roster_limit_exceeded',
      `Battles cannot exceed ${TEAM_BATTLE_HARD_LIMITS.maximumTotalCombatants} combatants`,
    );
  }
  if (
    rules.maximumPlayerCombatantsPerTeam > rules.maximumTotalCombatants ||
    rules.maximumComputerCombatantsPerTeam > rules.maximumTotalCombatants
  ) {
    fail(
      'combat.team.invalid_roster_limits',
      'Per-team roster limits cannot exceed the total battle limit',
    );
  }
  assertNonNegativeInteger(
    rules.energyPerRound,
    'combat.team.invalid_energy_regeneration',
    'energyPerRound',
  );
  if (rules.timelineMode === 'continuous') {
    assertPositiveInteger(
      rules.upkeepIntervalTicks ?? 10,
      'combat.team.invalid_upkeep_interval',
      'upkeepIntervalTicks',
    );
    assertPositiveInteger(
      rules.maximumSimulationTicks ?? 3600,
      'combat.team.invalid_simulation_limit',
      'maximumSimulationTicks',
    );
  }
}

function validateTechnique(
  technique: TeamTechniqueDefinition,
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
): void {
  if (!/^technique\.[a-z0-9_.-]+$/.test(technique.key)) {
    fail('combat.team.invalid_technique_key', `Invalid technique key: ${technique.key}`);
  }
  assertNonNegativeInteger(
    technique.energyCost,
    'combat.team.invalid_energy_cost',
    `${technique.key}.energyCost`,
  );
  assertBasisPoints(technique.accuracyBasisPoints, `${technique.key}.accuracyBasisPoints`);
  assertNonNegativeInteger(
    technique.cooldownRounds,
    'combat.team.invalid_cooldown',
    `${technique.key}.cooldownRounds`,
  );
  if (!Number.isInteger(technique.priority)) {
    fail('combat.team.invalid_priority', `${technique.key}.priority must be an integer`);
  }
  if (technique.effects.length === 0) {
    fail('combat.team.empty_technique', `${technique.key} must contain at least one effect`);
  }
  for (const [index, effect] of technique.effects.entries()) {
    const terrainSideEffect =
      (effect.kind === 'create_obstacle' ||
        effect.kind === 'destroy_obstacle' ||
        effect.kind === 'damage_obstacle' ||
        effect.kind === 'repair_obstacle' ||
        effect.kind === 'reinforce_obstacle') &&
      effect.targetPattern === 'battlefield';
    if (
      effect.targetPattern !== technique.targetPattern &&
      effect.targetPattern !== 'self' &&
      !terrainSideEffect
    ) {
      fail(
        'combat.team.target_mismatch',
        `${technique.key}.effects[${index}] target must match the technique target`,
      );
    }
    if (effect.kind === 'deal_damage') {
      assertPositiveInteger(
        effect.power,
        'combat.team.invalid_damage_power',
        `${technique.key}.effects[${index}].power`,
      );
    } else if (effect.kind === 'heal' || effect.kind === 'add_barrier') {
      assertPositiveInteger(
        effect.amount,
        'combat.team.invalid_effect_amount',
        `${technique.key}.effects[${index}].amount`,
      );
    } else if (effect.kind === 'force_movement') {
      assertPositiveInteger(
        effect.distanceMilliTiles,
        'combat.team.invalid_displacement_distance',
        `${technique.key}.effects[${index}].distanceMilliTiles`,
      );
      if (effect.mode === 'dash' && effect.targetPattern !== 'self') {
        fail(
          'combat.team.invalid_displacement_target',
          `${technique.key}.effects[${index}] dash must target self`,
        );
      }
      if (effect.mode !== 'dash' && effect.targetPattern === 'self') {
        fail(
          'combat.team.invalid_displacement_target',
          `${technique.key}.effects[${index}] push and pull cannot target self`,
        );
      }
    } else if (effect.kind === 'create_obstacle') {
      if (effect.targetPattern !== 'battlefield') {
        fail(
          'combat.team.invalid_terrain_target',
          `${technique.key}.effects[${index}] create_obstacle must target battlefield`,
        );
      }
      if (!/^field\.[a-z0-9_.-]+$/.test(effect.fieldKey)) {
        fail(
          'combat.team.invalid_field_key',
          `${technique.key}.effects[${index}].fieldKey is invalid`,
        );
      }
      assertPositiveInteger(
        effect.radiusMilliTiles,
        'combat.team.invalid_terrain_radius',
        `${technique.key}.effects[${index}].radiusMilliTiles`,
      );
      assertPositiveInteger(
        effect.durationRounds,
        'combat.team.invalid_terrain_duration',
        `${technique.key}.effects[${index}].durationRounds`,
      );
      assertPositiveInteger(
        effect.maximumDurability,
        'combat.team.invalid_terrain_durability',
        `${technique.key}.effects[${index}].maximumDurability`,
      );
      assertPositiveInteger(
        effect.effectRadiusMilliTiles,
        'combat.team.invalid_field_effect_radius',
        `${technique.key}.effects[${index}].effectRadiusMilliTiles`,
      );
      if (effect.effectRadiusMilliTiles < effect.radiusMilliTiles) {
        fail(
          'combat.team.invalid_field_effect_radius',
          `${technique.key}.effects[${index}].effectRadiusMilliTiles cannot be smaller than the obstacle radius`,
        );
      }
      assertNonNegativeInteger(
        effect.periodicDamage,
        'combat.team.invalid_field_periodic_damage',
        `${technique.key}.effects[${index}].periodicDamage`,
      );
      assertNonNegativeInteger(
        effect.periodicHealing,
        'combat.team.invalid_field_periodic_healing',
        `${technique.key}.effects[${index}].periodicHealing`,
      );
      if (effect.periodicDamage > 0 && effect.periodicHealing > 0) {
        fail(
          'combat.team.conflicting_field_periodic_effects',
          `${technique.key}.effects[${index}] cannot damage and heal in the same field profile`,
        );
      }
      if (
        !Number.isInteger(effect.movementSpeedBasisPoints) ||
        effect.movementSpeedBasisPoints < 2500 ||
        effect.movementSpeedBasisPoints > 20000
      ) {
        fail(
          'combat.team.invalid_field_movement_modifier',
          `${technique.key}.effects[${index}].movementSpeedBasisPoints must be between 2500 and 20000`,
        );
      }
      if (
        effect.materialClass !== undefined &&
        !['organic', 'mineral', 'constructed', 'energy'].includes(effect.materialClass)
      ) {
        fail(
          'combat.team.invalid_terrain_material',
          `${technique.key}.effects[${index}].materialClass is invalid`,
        );
      }
      if (
        effect.armourClass !== undefined &&
        !['fragile', 'standard', 'reinforced', 'fortified'].includes(effect.armourClass)
      ) {
        fail(
          'combat.team.invalid_terrain_armour',
          `${technique.key}.effects[${index}].armourClass is invalid`,
        );
      }
      if (effect.massMilliUnits !== undefined) {
        assertPositiveInteger(
          effect.massMilliUnits,
          'combat.team.invalid_terrain_mass',
          `${technique.key}.effects[${index}].massMilliUnits`,
        );
      }
      if (effect.resistanceTags !== undefined) {
        validateStructuralTags(
          effect.resistanceTags,
          'combat.team.invalid_terrain_resistance_tags',
          `${technique.key}.effects[${index}].resistanceTags`,
        );
      }
      if (!effect.blocksMovement && !effect.blocksLineOfSight && !effect.blocksProjectiles) {
        fail(
          'combat.team.inert_terrain_effect',
          `${technique.key}.effects[${index}] must block movement, sight, or projectiles`,
        );
      }
    } else if (effect.kind === 'destroy_obstacle') {
      if (effect.targetPattern !== 'battlefield') {
        fail(
          'combat.team.invalid_terrain_target',
          `${technique.key}.effects[${index}] destroy_obstacle must target battlefield`,
        );
      }
      if (effect.fieldKey !== null && !/^field\.[a-z0-9_.-]+$/.test(effect.fieldKey)) {
        fail(
          'combat.team.invalid_field_key',
          `${technique.key}.effects[${index}].fieldKey is invalid`,
        );
      }
      assertPositiveInteger(
        effect.maximumTargets,
        'combat.team.invalid_terrain_target_count',
        `${technique.key}.effects[${index}].maximumTargets`,
      );
      if (effect.maximumTargets > 16) {
        fail(
          'combat.team.invalid_terrain_target_count',
          `${technique.key}.effects[${index}].maximumTargets cannot exceed 16`,
        );
      }
    } else if (effect.kind === 'damage_obstacle') {
      if (effect.targetPattern !== 'battlefield') {
        fail(
          'combat.team.invalid_terrain_target',
          `${technique.key}.effects[${index}] damage_obstacle must target battlefield`,
        );
      }
      assertPositiveInteger(
        effect.power,
        'combat.team.invalid_terrain_damage_power',
        `${technique.key}.effects[${index}].power`,
      );
      assertPositiveInteger(
        effect.maximumTargets,
        'combat.team.invalid_terrain_target_count',
        `${technique.key}.effects[${index}].maximumTargets`,
      );
      if (effect.maximumTargets > 16) {
        fail(
          'combat.team.invalid_terrain_target_count',
          `${technique.key}.effects[${index}].maximumTargets cannot exceed 16`,
        );
      }
      assertNonNegativeInteger(
        effect.armourPenetration ?? 0,
        'combat.team.invalid_terrain_armour_penetration',
        `${technique.key}.effects[${index}].armourPenetration`,
      );
      if ((effect.armourPenetration ?? 0) > 1000) {
        fail(
          'combat.team.invalid_terrain_armour_penetration',
          `${technique.key}.effects[${index}].armourPenetration cannot exceed 1000`,
        );
      }
      validateStructuralTags(
        effect.structuralTags ?? ['structural.generic'],
        'combat.team.invalid_structural_damage_tags',
        `${technique.key}.effects[${index}].structuralTags`,
      );
    } else if (effect.kind === 'repair_obstacle' || effect.kind === 'reinforce_obstacle') {
      if (effect.targetPattern !== 'battlefield') {
        fail(
          'combat.team.invalid_terrain_target',
          `${technique.key}.effects[${index}] terrain support must target battlefield`,
        );
      }
      assertPositiveInteger(
        effect.amount,
        'combat.team.invalid_terrain_support_amount',
        `${technique.key}.effects[${index}].amount`,
      );
      if (effect.amount > 5000) {
        fail(
          'combat.team.invalid_terrain_support_amount',
          `${technique.key}.effects[${index}].amount cannot exceed 5000`,
        );
      }
      assertPositiveInteger(
        effect.maximumTargets,
        'combat.team.invalid_terrain_target_count',
        `${technique.key}.effects[${index}].maximumTargets`,
      );
      if (effect.maximumTargets > 16) {
        fail(
          'combat.team.invalid_terrain_target_count',
          `${technique.key}.effects[${index}].maximumTargets cannot exceed 16`,
        );
      }
      if (effect.fieldKey !== null && !/^field\.[a-z0-9_.-]+$/.test(effect.fieldKey)) {
        fail(
          'combat.team.invalid_field_key',
          `${technique.key}.effects[${index}].fieldKey is invalid`,
        );
      }
      if (effect.kind === 'reinforce_obstacle') {
        assertNonNegativeInteger(
          effect.armourSteps,
          'combat.team.invalid_terrain_armour_steps',
          `${technique.key}.effects[${index}].armourSteps`,
        );
        if (effect.armourSteps > 3) {
          fail(
            'combat.team.invalid_terrain_armour_steps',
            `${technique.key}.effects[${index}].armourSteps cannot exceed 3`,
          );
        }
      }
    } else {
      if (!statuses.has(effect.statusKey)) {
        fail(
          'combat.team.unknown_status',
          `${technique.key}.effects[${index}] references ${effect.statusKey}`,
        );
      }
      if (effect.kind === 'apply_status') {
        assertBasisPoints(
          effect.chanceBasisPoints,
          `${technique.key}.effects[${index}].chanceBasisPoints`,
        );
      }
    }
  }
}

function validateStatus(status: TeamStatusDefinition): void {
  if (!/^status\.[a-z0-9_.-]+$/.test(status.key)) {
    fail('combat.team.invalid_status_key', `Invalid status key: ${status.key}`);
  }
  assertPositiveInteger(
    status.durationRounds,
    'combat.team.invalid_status_duration',
    `${status.key}.durationRounds`,
  );
  assertPositiveInteger(
    status.maximumStacks,
    'combat.team.invalid_status_stacks',
    `${status.key}.maximumStacks`,
  );
  for (const [label, value] of [
    ['attackDelta', status.attackDelta],
    ['defenceDelta', status.defenceDelta],
    ['speedDelta', status.speedDelta],
    ['accuracyDeltaBasisPoints', status.accuracyDeltaBasisPoints],
  ] as const) {
    if (!Number.isInteger(value)) {
      fail('combat.team.invalid_status_modifier', `${status.key}.${label} must be an integer`);
    }
  }
  assertNonNegativeInteger(
    status.periodicDamage,
    'combat.team.invalid_periodic_damage',
    `${status.key}.periodicDamage`,
  );
  assertNonNegativeInteger(
    status.periodicHealing,
    'combat.team.invalid_periodic_healing',
    `${status.key}.periodicHealing`,
  );
  assertBasisPoints(
    status.fieldDamageResistanceBasisPoints ?? 0,
    `${status.key}.fieldDamageResistanceBasisPoints`,
  );
  assertBasisPoints(
    status.fieldMovementResistanceBasisPoints ?? 0,
    `${status.key}.fieldMovementResistanceBasisPoints`,
  );
  if (status.interruptsCasting !== undefined && typeof status.interruptsCasting !== 'boolean') {
    fail(
      'combat.team.invalid_cast_interruption_flag',
      `${status.key}.interruptsCasting must be a boolean`,
    );
  }
  if (status.interruptsMovement !== undefined && typeof status.interruptsMovement !== 'boolean') {
    fail(
      'combat.team.invalid_movement_interruption_flag',
      `${status.key}.interruptsMovement must be a boolean`,
    );
  }
}

function validateBattlefield(battlefield: TeamBattlefieldDefinition): void {
  const canonical = TEAM_BATTLEFIELD_PROFILES[battlefield.profileKey];
  if (
    !canonical ||
    canonical.widthMilliTiles !== battlefield.widthMilliTiles ||
    canonical.heightMilliTiles !== battlefield.heightMilliTiles
  ) {
    fail(
      'combat.team.invalid_battlefield_profile',
      `${battlefield.profileKey} must match a canonical battlefield profile`,
    );
  }
}

function validateObstacle(
  obstacle: TeamBattlefieldObstacle,
  battlefield: TeamBattlefieldDefinition,
): void {
  if (!/^obstacle\.[a-z0-9_.-]+$/.test(obstacle.obstacleId)) {
    fail(
      'combat.team.invalid_obstacle_id',
      `${obstacle.obstacleId} must match obstacle.<lowercase_key>`,
    );
  }
  assertPositiveInteger(
    obstacle.radiusMilliTiles,
    'combat.team.invalid_obstacle_radius',
    `${obstacle.obstacleId}.radiusMilliTiles`,
  );
  if (obstacle.radiusMilliTiles > 3_000) {
    fail(
      'combat.team.invalid_obstacle_radius',
      `${obstacle.obstacleId}.radiusMilliTiles exceeds 3000`,
    );
  }
  if (
    !Number.isInteger(obstacle.center.xMilliTiles) ||
    !Number.isInteger(obstacle.center.yMilliTiles) ||
    obstacle.center.xMilliTiles < obstacle.radiusMilliTiles ||
    obstacle.center.xMilliTiles > battlefield.widthMilliTiles - obstacle.radiusMilliTiles ||
    obstacle.center.yMilliTiles < obstacle.radiusMilliTiles ||
    obstacle.center.yMilliTiles > battlefield.heightMilliTiles - obstacle.radiusMilliTiles
  ) {
    fail(
      'combat.team.invalid_obstacle_position',
      `${obstacle.obstacleId} must fit inside the battlefield`,
    );
  }
  if (!obstacle.blocksMovement && !obstacle.blocksLineOfSight && !obstacle.blocksProjectiles) {
    fail(
      'combat.team.inert_obstacle',
      `${obstacle.obstacleId} must block movement, line of sight, or projectiles`,
    );
  }
  const hasMaximumDurability = obstacle.maximumDurability !== undefined;
  const hasDurability = obstacle.durability !== undefined;
  if (hasMaximumDurability !== hasDurability) {
    fail(
      'combat.team.incomplete_obstacle_durability',
      `${obstacle.obstacleId} must define both maximumDurability and durability`,
    );
  }
  if (hasMaximumDurability && hasDurability) {
    assertPositiveInteger(
      obstacle.maximumDurability!,
      'combat.team.invalid_obstacle_durability',
      `${obstacle.obstacleId}.maximumDurability`,
    );
    assertPositiveInteger(
      obstacle.durability!,
      'combat.team.invalid_obstacle_durability',
      `${obstacle.obstacleId}.durability`,
    );
    if (obstacle.durability! > obstacle.maximumDurability!) {
      fail(
        'combat.team.invalid_obstacle_durability',
        `${obstacle.obstacleId}.durability exceeds maximumDurability`,
      );
    }
  }
  const hasFieldEffects =
    obstacle.effectRadiusMilliTiles !== undefined ||
    obstacle.fieldEffectTarget !== undefined ||
    obstacle.periodicDamage !== undefined ||
    obstacle.periodicHealing !== undefined ||
    obstacle.movementSpeedBasisPoints !== undefined ||
    obstacle.damageImmunityCapabilities !== undefined ||
    obstacle.movementAffinityCapabilities !== undefined ||
    obstacle.movementAffinitySpeedBasisPoints !== undefined ||
    obstacle.sourceSide !== undefined;
  if (hasFieldEffects) {
    assertPositiveInteger(
      obstacle.effectRadiusMilliTiles ?? 0,
      'combat.team.invalid_field_effect_radius',
      `${obstacle.obstacleId}.effectRadiusMilliTiles`,
    );
    if ((obstacle.effectRadiusMilliTiles ?? 0) < obstacle.radiusMilliTiles) {
      fail(
        'combat.team.invalid_field_effect_radius',
        `${obstacle.obstacleId}.effectRadiusMilliTiles cannot be smaller than radiusMilliTiles`,
      );
    }
    if (
      !obstacle.fieldEffectTarget ||
      !['all', 'allies', 'enemies'].includes(obstacle.fieldEffectTarget) ||
      !obstacle.sourceSide ||
      !['alpha', 'beta'].includes(obstacle.sourceSide)
    ) {
      fail(
        'combat.team.incomplete_field_effect',
        `${obstacle.obstacleId} must define fieldEffectTarget and sourceSide`,
      );
    }
    assertNonNegativeInteger(
      obstacle.periodicDamage ?? 0,
      'combat.team.invalid_field_periodic_damage',
      `${obstacle.obstacleId}.periodicDamage`,
    );
    assertNonNegativeInteger(
      obstacle.periodicHealing ?? 0,
      'combat.team.invalid_field_periodic_healing',
      `${obstacle.obstacleId}.periodicHealing`,
    );
    if ((obstacle.periodicDamage ?? 0) > 0 && (obstacle.periodicHealing ?? 0) > 0) {
      fail(
        'combat.team.conflicting_field_periodic_effects',
        `${obstacle.obstacleId} cannot damage and heal in the same field profile`,
      );
    }
    const movementSpeedBasisPoints = obstacle.movementSpeedBasisPoints ?? 10000;
    if (
      !Number.isInteger(movementSpeedBasisPoints) ||
      movementSpeedBasisPoints < 2500 ||
      movementSpeedBasisPoints > 20000
    ) {
      fail(
        'combat.team.invalid_field_movement_modifier',
        `${obstacle.obstacleId}.movementSpeedBasisPoints must be between 2500 and 20000`,
      );
    }
    if (obstacle.damageImmunityCapabilities !== undefined) {
      validateCapabilityKeys(
        obstacle.damageImmunityCapabilities,
        'combat.team.invalid_field_damage_immunity_capabilities',
        `${obstacle.obstacleId}.damageImmunityCapabilities`,
      );
    }
    if (obstacle.movementAffinityCapabilities !== undefined) {
      validateCapabilityKeys(
        obstacle.movementAffinityCapabilities,
        'combat.team.invalid_field_movement_affinity_capabilities',
        `${obstacle.obstacleId}.movementAffinityCapabilities`,
      );
    }
    const affinitySpeedBasisPoints = obstacle.movementAffinitySpeedBasisPoints ?? 10000;
    if (
      !Number.isInteger(affinitySpeedBasisPoints) ||
      affinitySpeedBasisPoints < 10000 ||
      affinitySpeedBasisPoints > 20000
    ) {
      fail(
        'combat.team.invalid_field_movement_affinity_modifier',
        `${obstacle.obstacleId}.movementAffinitySpeedBasisPoints must be between 10000 and 20000`,
      );
    }
    if (
      obstacle.movementAffinitySpeedBasisPoints !== undefined &&
      obstacle.movementAffinityCapabilities === undefined
    ) {
      fail(
        'combat.team.incomplete_field_movement_affinity',
        `${obstacle.obstacleId} requires movementAffinityCapabilities`,
      );
    }
  }
  if (
    obstacle.materialClass !== undefined &&
    !['organic', 'mineral', 'constructed', 'energy'].includes(obstacle.materialClass)
  ) {
    fail('combat.team.invalid_terrain_material', `${obstacle.obstacleId}.materialClass is invalid`);
  }
  if (
    obstacle.armourClass !== undefined &&
    !['fragile', 'standard', 'reinforced', 'fortified'].includes(obstacle.armourClass)
  ) {
    fail('combat.team.invalid_terrain_armour', `${obstacle.obstacleId}.armourClass is invalid`);
  }
  if (obstacle.massMilliUnits !== undefined) {
    assertPositiveInteger(
      obstacle.massMilliUnits,
      'combat.team.invalid_terrain_mass',
      `${obstacle.obstacleId}.massMilliUnits`,
    );
    if (obstacle.massMilliUnits > 100_000) {
      fail(
        'combat.team.invalid_terrain_mass',
        `${obstacle.obstacleId}.massMilliUnits cannot exceed 100000`,
      );
    }
  }
  if (obstacle.resistanceTags !== undefined) {
    validateStructuralTags(
      obstacle.resistanceTags,
      'combat.team.invalid_terrain_resistance_tags',
      `${obstacle.obstacleId}.resistanceTags`,
    );
  }
}

function validateCombatant(
  combatant: TeamCombatantInput,
  rules: TeamCombatRules,
  techniques: ReadonlyMap<string, TeamTechniqueDefinition>,
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
): void {
  if (!combatant.combatantId.trim()) {
    fail('combat.team.invalid_combatant_id', 'combatantId must not be empty');
  }
  if (combatant.partyId !== undefined && !combatant.partyId.trim()) {
    fail('combat.team.invalid_party_id', `${combatant.combatantId}.partyId must not be empty`);
  }
  if (combatant.tacticKey !== undefined && !isTeamTacticKey(combatant.tacticKey)) {
    fail('combat.team.invalid_tactic', `${combatant.combatantId}.tacticKey is invalid`);
  }
  if (
    combatant.behaviorProfileKey !== undefined &&
    !isTeamBehaviorProfileKey(combatant.behaviorProfileKey)
  ) {
    fail(
      'combat.team.invalid_behavior_profile',
      `${combatant.combatantId}.behaviorProfileKey is invalid`,
    );
  }
  if (
    combatant.deploymentSlot !== undefined &&
    !isTeamDeploymentSlotKey(combatant.deploymentSlot)
  ) {
    fail(
      'combat.team.invalid_deployment_slot',
      `${combatant.combatantId}.deploymentSlot is invalid`,
    );
  }
  assertPositiveInteger(
    combatant.maximumHealth,
    'combat.team.invalid_health',
    `${combatant.combatantId}.maximumHealth`,
  );
  for (const [label, value] of [
    ['health', combatant.health],
    ['energy', combatant.energy],
    ['barrier', combatant.barrier],
    ['attack', combatant.attack],
    ['defence', combatant.defence],
    ['speed', combatant.speed],
  ] as const) {
    assertNonNegativeInteger(
      value,
      'combat.team.invalid_combatant_value',
      `${combatant.combatantId}.${label}`,
    );
  }
  if (combatant.health > combatant.maximumHealth) {
    fail('combat.team.invalid_health', `${combatant.combatantId}.health exceeds maximumHealth`);
  }
  if (combatant.energy > rules.maximumEnergy || combatant.barrier > rules.maximumBarrier) {
    fail('combat.team.invalid_resource', `${combatant.combatantId} exceeds a resource cap`);
  }
  if (
    combatant.massMilliUnits !== undefined &&
    (!Number.isInteger(combatant.massMilliUnits) ||
      combatant.massMilliUnits < 500 ||
      combatant.massMilliUnits > 3000)
  ) {
    fail(
      'combat.team.invalid_combatant_mass',
      `${combatant.combatantId}.massMilliUnits must be between 500 and 3000`,
    );
  }
  if (combatant.techniqueKeys.length === 0) {
    fail('combat.team.empty_loadout', `${combatant.combatantId} must have a technique`);
  }
  if (combatant.capabilities !== undefined) {
    validateCapabilityKeys(
      combatant.capabilities,
      'combat.team.invalid_combatant_capabilities',
      `${combatant.combatantId}.capabilities`,
    );
  }
  if (
    new Set(combatant.techniqueKeys).size !== combatant.techniqueKeys.length ||
    new Set(combatant.strategy.map((entry) => entry.techniqueKey)).size !==
      combatant.strategy.length ||
    combatant.strategy.length !== combatant.techniqueKeys.length
  ) {
    fail('combat.team.invalid_strategy', `${combatant.combatantId} strategy is invalid`);
  }
  const loadout = new Set(combatant.techniqueKeys);
  for (const key of combatant.techniqueKeys) {
    if (!techniques.has(key)) {
      fail('combat.team.unknown_technique', `${combatant.combatantId} references ${key}`);
    }
  }
  for (const entry of combatant.strategy) {
    if (!loadout.has(entry.techniqueKey)) {
      fail('combat.team.invalid_strategy', `${entry.techniqueKey} is outside the loadout`);
    }
  }
  if (
    new Set(combatant.statuses.map((status) => status.statusKey)).size !== combatant.statuses.length
  ) {
    fail('combat.team.duplicate_status', `${combatant.combatantId} has duplicate statuses`);
  }
  for (const active of combatant.statuses) {
    const definition = statuses.get(active.statusKey);
    if (!definition) {
      fail('combat.team.unknown_active_status', `${combatant.combatantId} has ${active.statusKey}`);
    }
    assertPositiveInteger(
      active.remainingRounds,
      'combat.team.invalid_active_status_duration',
      `${combatant.combatantId}.${active.statusKey}.remainingRounds`,
    );
    if (
      !Number.isInteger(active.stacks) ||
      active.stacks <= 0 ||
      active.stacks > definition.maximumStacks
    ) {
      fail(
        'combat.team.invalid_active_status_stacks',
        `${combatant.combatantId}.${active.statusKey}.stacks is invalid`,
      );
    }
  }
}

function validateTeamConfiguration(input: ResolveTeamBattleInput): readonly TeamDescriptorInput[] {
  if (input.teams.length !== 2) {
    fail('combat.team.invalid_team_count', 'A battle requires exactly two team descriptors');
  }
  const teams = [...input.teams].sort((left, right) => left.side.localeCompare(right.side));
  if (teams[0]?.side !== 'alpha' || teams[1]?.side !== 'beta') {
    fail(
      'combat.team.invalid_team_sides',
      'Team descriptors must define alpha and beta exactly once',
    );
  }
  for (const team of teams) {
    if (!team.ownerId.trim()) {
      fail('combat.team.invalid_team_owner', `${team.side} ownerId must not be empty`);
    }
    if (team.tacticKey !== undefined && !isTeamTacticKey(team.tacticKey)) {
      fail('combat.team.invalid_tactic', `${team.side} tactic is invalid`);
    }
  }

  if (input.mode === 'pvp') {
    if (teams.some((team) => team.controller !== 'player')) {
      fail('combat.team.invalid_pvp_controllers', 'PvP requires two player-controlled teams');
    }
    if (teams[0]!.ownerId === teams[1]!.ownerId) {
      fail('combat.team.invalid_pvp_owners', 'PvP teams require distinct player owners');
    }
  } else if (input.mode === 'pve') {
    const controllers = teams.map((team) => team.controller).sort();
    if (controllers[0] !== 'computer' || controllers[1] !== 'player') {
      fail(
        'combat.team.invalid_pve_controllers',
        'PvE requires one player-controlled team and one computer-controlled team',
      );
    }
  } else {
    fail('combat.team.invalid_mode', `Unsupported battle mode: ${String(input.mode)}`);
  }

  if (input.combatants.length > input.rules.maximumTotalCombatants) {
    fail(
      'combat.team.invalid_total_roster',
      `Battle roster exceeds ${input.rules.maximumTotalCombatants} combatants`,
    );
  }
  for (const team of teams) {
    const teamCombatants = input.combatants.filter((combatant) => combatant.side === team.side);
    const count = teamCombatants.length;
    const maximum =
      team.controller === 'player'
        ? input.rules.maximumPlayerCombatantsPerTeam
        : input.rules.maximumComputerCombatantsPerTeam;
    if (count === 0 || count > maximum) {
      fail(
        'combat.team.invalid_roster',
        `${team.side} requires between 1 and ${maximum} combatants for ${team.controller} control`,
      );
    }
    if (team.controller === 'player') {
      const explicitSlots = teamCombatants
        .map((combatant) => combatant.deploymentSlot)
        .filter((slot): slot is TeamDeploymentSlotKey => slot !== undefined);
      if (explicitSlots.length > 0 && explicitSlots.length !== teamCombatants.length) {
        fail(
          'combat.team.incomplete_deployment',
          `${team.side} must provide a deployment slot for every player combatant`,
        );
      }
      if (new Set(explicitSlots).size !== explicitSlots.length) {
        fail(
          'combat.team.duplicate_deployment_slot',
          `${team.side} cannot place two combatants in the same deployment slot`,
        );
      }
    }
  }
  return Object.freeze(
    teams.map((team) => Object.freeze({ ...team, tacticKey: team.tacticKey ?? 'balanced' })),
  );
}

function makeMutable(
  combatant: TeamCombatantInput,
  ordinal: number,
  rosterSize: number,
  battlefield: TeamBattlefieldDefinition = TEAM_BATTLEFIELD_SIZE,
): MutableTeamCombatant {
  const deploymentSlot = combatant.deploymentSlot ?? null;
  return {
    ...combatant,
    partyId: combatant.partyId ?? combatant.side,
    deploymentSlot,
    behaviorProfileKey: combatant.behaviorProfileKey ?? 'balanced',
    position: teamDeploymentPosition(
      combatant.side,
      deploymentSlot,
      ordinal,
      rosterSize,
      battlefield,
    ),
    accuracyBonusBasisPoints: combatant.accuracyBonusBasisPoints ?? 0,
    massMilliUnits: combatant.massMilliUnits ?? TEAM_REFERENCE_COMBATANT_MASS_MILLI_UNITS,
    statusChanceBonusBasisPoints: combatant.statusChanceBonusBasisPoints ?? 0,
    statusResistanceBasisPoints: combatant.statusResistanceBasisPoints ?? 0,
    capabilities: new Set([...(combatant.capabilities ?? [])].sort()),
    statuses: new Map(combatant.statuses.map((status) => [status.statusKey, { ...status }])),
    availableRoundByTechnique: new Map(),
    readyAtTick: 0,
    barrierProtectedFromDecay: 0,
    defeatedEventRecorded: combatant.health <= 0,
  };
}

function effectiveStat(
  combatant: MutableTeamCombatant,
  stat: 'attack' | 'defence' | 'speed',
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
): number {
  const delta = [...combatant.statuses.values()].reduce((total, active) => {
    const definition = statuses.get(active.statusKey)!;
    const value =
      stat === 'attack'
        ? definition.attackDelta
        : stat === 'defence'
          ? definition.defenceDelta
          : definition.speedDelta;
    return total + value * active.stacks;
  }, 0);
  return Math.max(0, combatant[stat] + delta);
}

function effectiveAccuracy(
  combatant: MutableTeamCombatant,
  technique: TeamTechniqueDefinition,
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
): number {
  const delta = [...combatant.statuses.values()].reduce(
    (total, active) =>
      total + statuses.get(active.statusKey)!.accuracyDeltaBasisPoints * active.stacks,
    0,
  );
  return Math.max(
    3500,
    Math.min(10_000, technique.accuracyBasisPoints + combatant.accuracyBonusBasisPoints + delta),
  );
}

function initiativeTieBreak(seed: number, round: number, combatantId: string): number {
  let hash = (Math.trunc(seed) ^ Math.imul(Math.trunc(round), 0x9e3779b1)) >>> 0;
  for (let index = 0; index < combatantId.length; index += 1) {
    hash ^= combatantId.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b) >>> 0;
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
  return (hash ^ (hash >>> 16)) >>> 0;
}

function stableAlive(
  combatants: readonly MutableTeamCombatant[],
  side: TeamSide,
): MutableTeamCombatant[] {
  return combatants
    .filter((combatant) => combatant.side === side && combatant.health > 0)
    .sort((left, right) => left.combatantId.localeCompare(right.combatantId));
}

function combatantPartyId(combatant: TeamCombatantInput): string {
  return combatant.partyId ?? combatant.side;
}

function isFriendlyTargetPattern(pattern: TeamTargetPattern): boolean {
  return (
    pattern === 'self' ||
    pattern === 'single_ally' ||
    pattern === 'all_party_allies' ||
    pattern === 'all_allies'
  );
}

function preferenceOrder(
  combatants: readonly MutableTeamCombatant[],
  preference: TeamTargetPreference,
): MutableTeamCombatant[] {
  return [...combatants].sort((left, right) => {
    if (preference === 'lowest_health') {
      const leftRatio = left.health / left.maximumHealth;
      const rightRatio = right.health / right.maximumHealth;
      if (leftRatio !== rightRatio) return leftRatio - rightRatio;
    } else if (preference === 'highest_health') {
      const leftRatio = left.health / left.maximumHealth;
      const rightRatio = right.health / right.maximumHealth;
      if (leftRatio !== rightRatio) return rightRatio - leftRatio;
    }
    return left.combatantId.localeCompare(right.combatantId);
  });
}

export function resolveTeamTargets(
  actorId: string,
  pattern: TeamTargetPattern,
  preference: TeamTargetPreference,
  combatants: readonly TeamCombatantInput[],
): readonly string[] {
  const actor = combatants.find((combatant) => combatant.combatantId === actorId);
  if (!actor) fail('combat.team.actor_missing', `Unknown actor ${actorId}`);
  const alive = combatants.filter((combatant) => combatant.health > 0);
  const allies = alive
    .filter((combatant) => combatant.side === actor.side)
    .sort((left, right) => left.combatantId.localeCompare(right.combatantId));
  const partyAllies = allies.filter(
    (combatant) => combatantPartyId(combatant) === combatantPartyId(actor),
  );
  const enemies = alive
    .filter((combatant) => combatant.side !== actor.side)
    .sort((left, right) => left.combatantId.localeCompare(right.combatantId));
  if (pattern === 'battlefield') return Object.freeze([]);
  if (pattern === 'self') return Object.freeze([actorId]);
  if (pattern === 'all_party_allies') {
    return Object.freeze(partyAllies.map((target) => target.combatantId));
  }
  if (pattern === 'all_allies') return Object.freeze(allies.map((target) => target.combatantId));
  if (pattern === 'all_enemies') return Object.freeze(enemies.map((target) => target.combatantId));
  const candidates = pattern === 'single_ally' ? allies : enemies;
  return Object.freeze(
    preferenceOrder(
      candidates.map((candidate, index) => makeMutable(candidate, index, candidates.length)),
      preference,
    )
      .slice(0, 1)
      .map((target) => target.combatantId),
  );
}

function targetCandidates(
  actor: MutableTeamCombatant,
  pattern: TeamTargetPattern,
  combatants: readonly MutableTeamCombatant[],
): MutableTeamCombatant[] {
  if (pattern === 'self') return actor.health > 0 ? [actor] : [];
  const allies = stableAlive(combatants, actor.side);
  const partyAllies = allies.filter((combatant) => combatant.partyId === actor.partyId);
  const enemies = stableAlive(combatants, actor.side === 'alpha' ? 'beta' : 'alpha');
  if (pattern === 'battlefield') return enemies;
  if (pattern === 'all_party_allies') return partyAllies;
  if (pattern === 'all_allies') return allies;
  if (pattern === 'all_enemies') return enemies;
  return pattern === 'single_ally' ? allies : enemies;
}

function withinCastRange(
  actorPosition: TeamBattlefieldPosition,
  aimPosition: TeamBattlefieldPosition,
  profile: TeamTechniqueSpatialProfile,
): boolean {
  if (profile.targeting === 'self' || profile.targeting === 'battlefield') return true;
  const distance = battlefieldDistance(actorPosition, aimPosition);
  return distance >= profile.minimumRangeMilliTiles && distance <= profile.maximumRangeMilliTiles;
}

function pointInsideSpatialShape(
  actorPosition: TeamBattlefieldPosition,
  aimPosition: TeamBattlefieldPosition,
  point: TeamBattlefieldPosition,
  profile: TeamTechniqueSpatialProfile,
): boolean {
  if (profile.shape === 'battlefield') return true;
  if (profile.shape === 'circle') {
    return battlefieldDistance(aimPosition, point) <= profile.radiusMilliTiles;
  }
  if (profile.shape === 'ring') {
    const center = profile.targeting === 'self' ? actorPosition : aimPosition;
    const distance = battlefieldDistance(center, point);
    const halfWidth = Math.floor(profile.widthMilliTiles / 2);
    return (
      distance >= Math.max(0, profile.radiusMilliTiles - halfWidth) &&
      distance <= profile.radiusMilliTiles + halfWidth
    );
  }
  const aimDistance = battlefieldDistance(actorPosition, aimPosition);
  if (aimDistance <= 0) return false;
  const axisX = (aimPosition.xMilliTiles - actorPosition.xMilliTiles) / aimDistance;
  const axisY = (aimPosition.yMilliTiles - actorPosition.yMilliTiles) / aimDistance;
  const pointX = point.xMilliTiles - actorPosition.xMilliTiles;
  const pointY = point.yMilliTiles - actorPosition.yMilliTiles;
  const along = pointX * axisX + pointY * axisY;
  if (along < profile.minimumRangeMilliTiles || along > profile.maximumRangeMilliTiles)
    return false;
  const perpendicular = Math.abs(pointX * axisY - pointY * axisX);
  if (profile.shape === 'line') return perpendicular <= profile.widthMilliTiles / 2;
  if (profile.shape === 'cone') {
    const halfWidthAtPoint =
      profile.maximumRangeMilliTiles <= 0
        ? 0
        : (profile.widthMilliTiles * along) / (profile.maximumRangeMilliTiles * 2);
    return perpendicular <= Math.max(250, halfWidthAtPoint);
  }
  return battlefieldDistance(aimPosition, point) <= Math.max(350, profile.radiusMilliTiles);
}

function orderedSpatialTargets(
  primaryTarget: MutableTeamCombatant,
  candidates: readonly MutableTeamCombatant[],
  preference: TeamTargetPreference,
  maximumTargets: number,
): readonly MutableTeamCombatant[] {
  const ordered = preferenceOrder(candidates, preference);
  const primaryIndex = ordered.findIndex(
    (candidate) => candidate.combatantId === primaryTarget.combatantId,
  );
  if (primaryIndex > 0) {
    ordered.splice(primaryIndex, 1);
    ordered.unshift(primaryTarget);
  }
  return Object.freeze(maximumTargets === 0 ? ordered : ordered.slice(0, maximumTargets));
}

function collectSpatialTargetsForAim(
  actor: MutableTeamCombatant,
  actorPosition: TeamBattlefieldPosition,
  technique: TeamTechniqueDefinition,
  preference: TeamTargetPreference,
  candidates: readonly MutableTeamCombatant[],
  primaryTarget: MutableTeamCombatant,
  aimPosition: TeamBattlefieldPosition,
  obstacles: readonly TeamBattlefieldObstacle[] = [],
): readonly MutableTeamCombatant[] {
  const profile = resolvedTechniqueSpatialProfile(technique);
  if (!withinCastRange(actorPosition, aimPosition, profile)) return Object.freeze([]);
  if (profile.requiresLineOfSight && lineOfSightBlocker(actorPosition, aimPosition, obstacles)) {
    return Object.freeze([]);
  }
  if (profile.shape === 'single') {
    return Object.freeze(
      pointInsideSpatialShape(actorPosition, aimPosition, primaryTarget.position, profile) &&
        (!profile.requiresLineOfSight ||
          !lineOfSightBlocker(actorPosition, primaryTarget.position, obstacles))
        ? [primaryTarget]
        : [],
    );
  }
  const geometricTargets = candidates.filter(
    (candidate) =>
      pointInsideSpatialShape(actorPosition, aimPosition, candidate.position, profile) &&
      (!profile.requiresLineOfSight ||
        !lineOfSightBlocker(actorPosition, candidate.position, obstacles)),
  );
  if (geometricTargets.length === 0) return Object.freeze([]);
  return orderedSpatialTargets(primaryTarget, geometricTargets, preference, profile.maximumTargets);
}

function chooseSpatialTargetPlan(
  actor: MutableTeamCombatant,
  technique: TeamTechniqueDefinition,
  preference: TeamTargetPreference,
  combatants: readonly MutableTeamCombatant[],
  simulateMovement: boolean,
  obstacles: readonly TeamBattlefieldObstacle[] = [],
  battlefield: TeamBattlefieldDefinition = TEAM_BATTLEFIELD_SIZE,
): TeamSpatialTargetPlan | null {
  const profile = resolvedTechniqueSpatialProfile(technique);
  const candidates = preferenceOrder(
    targetCandidates(actor, technique.targetPattern, combatants),
    preference,
  );
  if (technique.targetPattern === 'battlefield') {
    return Object.freeze({
      primaryTarget: null,
      aimPosition: battlefieldCentroid(candidates.map((candidate) => candidate.position)),
      targets: Object.freeze([]),
    });
  }
  if (candidates.length === 0) return null;
  if (technique.targetPattern === 'self') {
    return Object.freeze({
      primaryTarget: actor,
      aimPosition: actor.position,
      targets: Object.freeze([actor]),
    });
  }
  if (profile.shape === 'battlefield') {
    const targets =
      profile.maximumTargets === 0 ? candidates : candidates.slice(0, profile.maximumTargets);
    return Object.freeze({
      primaryTarget: targets[0] ?? null,
      aimPosition: battlefieldCentroid(targets.map((target) => target.position)),
      targets: Object.freeze(targets),
    });
  }

  let best: TeamSpatialTargetPlan | null = null;
  let bestPreferenceIndex = Number.MAX_SAFE_INTEGER;
  for (const [preferenceIndex, primaryTarget] of candidates.entries()) {
    const aimPosition = profile.targeting === 'self' ? actor.position : primaryTarget.position;
    const actorPosition = simulateMovement
      ? idealMovementDestination(actor, aimPosition, technique, battlefield)
      : actor.position;
    const targets = collectSpatialTargetsForAim(
      actor,
      actorPosition,
      technique,
      preference,
      candidates,
      primaryTarget,
      aimPosition,
      obstacles,
    );
    if (targets.length === 0) continue;
    if (
      !best ||
      targets.length > best.targets.length ||
      (targets.length === best.targets.length && preferenceIndex < bestPreferenceIndex)
    ) {
      best = Object.freeze({ primaryTarget, aimPosition, targets });
      bestPreferenceIndex = preferenceIndex;
    }
  }
  return best;
}

function finalizeSpatialTargetPlan(
  actor: MutableTeamCombatant,
  technique: TeamTechniqueDefinition,
  preference: TeamTargetPreference,
  combatants: readonly MutableTeamCombatant[],
  planned: TeamSpatialTargetPlan,
  obstacles: readonly TeamBattlefieldObstacle[] = [],
  battlefield: TeamBattlefieldDefinition = TEAM_BATTLEFIELD_SIZE,
): TeamSpatialTargetPlan | null {
  if (technique.targetPattern === 'self' || technique.targetPattern === 'battlefield') {
    return planned;
  }
  const profile = resolvedTechniqueSpatialProfile(technique);
  if (profile.shape === 'battlefield') {
    return chooseSpatialTargetPlan(
      actor,
      technique,
      preference,
      combatants,
      false,
      obstacles,
      battlefield,
    );
  }
  const candidates = preferenceOrder(
    targetCandidates(actor, technique.targetPattern, combatants),
    preference,
  );
  const primaryTarget = planned.primaryTarget
    ? (candidates.find(
        (candidate) => candidate.combatantId === planned.primaryTarget?.combatantId,
      ) ?? null)
    : null;
  if (!primaryTarget) {
    return chooseSpatialTargetPlan(
      actor,
      technique,
      preference,
      combatants,
      false,
      obstacles,
      battlefield,
    );
  }
  const targets = collectSpatialTargetsForAim(
    actor,
    actor.position,
    technique,
    preference,
    candidates,
    primaryTarget,
    planned.aimPosition,
    obstacles,
  );
  if (targets.length === 0) {
    return chooseSpatialTargetPlan(
      actor,
      technique,
      preference,
      combatants,
      false,
      obstacles,
      battlefield,
    );
  }
  return Object.freeze({
    primaryTarget,
    aimPosition: planned.aimPosition,
    targets,
  });
}

const TEAM_SUPPORT_HEAL_THRESHOLD_BASIS_POINTS = 7000;

function techniqueMutatesTerrain(technique: TeamTechniqueDefinition): boolean {
  return technique.effects.some(
    (effect) =>
      effect.kind === 'create_obstacle' ||
      effect.kind === 'destroy_obstacle' ||
      effect.kind === 'damage_obstacle' ||
      effect.kind === 'repair_obstacle' ||
      effect.kind === 'reinforce_obstacle',
  );
}

function terrainTechniqueEffectIsUseful(
  actor: Pick<MutableTeamCombatant, 'side'>,
  effect: TeamTechniqueEffect,
  obstacles: readonly TeamBattlefieldObstacle[],
): boolean {
  if (effect.kind === 'create_obstacle') return true;
  if (effect.kind === 'destroy_obstacle') {
    return obstacles.some((obstacle) => obstacle.sourceSide !== undefined);
  }
  if (effect.kind === 'damage_obstacle') {
    return obstacles.some((obstacle) => obstacle.durability !== undefined);
  }
  if (effect.kind === 'repair_obstacle') {
    return obstacles.some(
      (obstacle) =>
        obstacle.sourceSide === actor.side &&
        obstacle.durability !== undefined &&
        obstacle.maximumDurability !== undefined &&
        obstacle.durability < obstacle.maximumDurability,
    );
  }
  if (effect.kind === 'reinforce_obstacle') {
    return obstacles.some((obstacle) => {
      if (
        obstacle.sourceSide !== actor.side ||
        obstacle.durability === undefined ||
        obstacle.maximumDurability === undefined
      ) {
        return false;
      }
      const armourIndex = TEAM_TERRAIN_ARMOUR_ORDER.indexOf(obstacle.armourClass ?? 'fragile');
      return (
        obstacle.maximumDurability < TEAM_MAXIMUM_TERRAIN_DURABILITY ||
        armourIndex < TEAM_TERRAIN_ARMOUR_ORDER.length - 1
      );
    });
  }
  return false;
}

function teamTechniqueIsUseful(
  actor: MutableTeamCombatant,
  technique: TeamTechniqueDefinition,
  preference: TeamTargetPreference,
  combatants: readonly MutableTeamCombatant[],
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
  simulateMovement = true,
  obstacles: readonly TeamBattlefieldObstacle[] = [],
  battlefield: TeamBattlefieldDefinition = TEAM_BATTLEFIELD_SIZE,
): boolean {
  const plan = chooseSpatialTargetPlan(
    actor,
    technique,
    preference,
    combatants,
    simulateMovement,
    obstacles,
    battlefield,
  );
  if (!plan) return false;
  if (technique.targetPattern === 'battlefield' && techniqueMutatesTerrain(technique)) {
    return true;
  }
  const terrainUseful = technique.effects.some((effect) =>
    terrainTechniqueEffectIsUseful(actor, effect, obstacles),
  );
  if (plan.targets.length === 0) return terrainUseful;
  const targets = plan.targets;
  if (!isFriendlyTargetPattern(technique.targetPattern)) return true;

  return technique.effects.some((effect) => {
    if (effect.kind === 'deal_damage') return true;
    if (effect.kind === 'heal') {
      return targets.some(
        (target) =>
          target.health * 10_000 < target.maximumHealth * TEAM_SUPPORT_HEAL_THRESHOLD_BASIS_POINTS,
      );
    }
    if (effect.kind === 'add_barrier') {
      const recastThreshold = Math.max(1, Math.floor(effect.amount / 2));
      return targets.some((target) => target.barrier < recastThreshold);
    }
    if (effect.kind === 'remove_status') {
      return targets.some((target) => target.statuses.has(effect.statusKey));
    }
    if (effect.kind === 'force_movement') return true;
    if (
      effect.kind === 'create_obstacle' ||
      effect.kind === 'destroy_obstacle' ||
      effect.kind === 'damage_obstacle' ||
      effect.kind === 'repair_obstacle' ||
      effect.kind === 'reinforce_obstacle'
    )
      return terrainTechniqueEffectIsUseful(actor, effect, obstacles);
    const definition = statuses.get(effect.statusKey)!;
    return targets.some((target) => {
      const active = target.statuses.get(effect.statusKey);
      return (
        !active || (definition.stackingMode === 'stack' && active.stacks < definition.maximumStacks)
      );
    });
  });
}

interface TeamBehaviorWeights {
  readonly damage: number;
  readonly healing: number;
  readonly barrier: number;
  readonly cleanse: number;
  readonly buff: number;
  readonly control: number;
  readonly terrain: number;
  readonly mobility: number;
  readonly area: number;
  readonly efficiency: number;
  readonly setup: number;
}

const TEAM_BEHAVIOR_WEIGHTS: Readonly<Record<TeamBehaviorProfileKey, TeamBehaviorWeights>> =
  Object.freeze({
    balanced: Object.freeze({
      damage: 100,
      healing: 100,
      barrier: 100,
      cleanse: 100,
      buff: 100,
      control: 100,
      terrain: 100,
      mobility: 100,
      area: 100,
      efficiency: 100,
      setup: 100,
    }),
    support: Object.freeze({
      damage: 35,
      healing: 180,
      barrier: 150,
      cleanse: 190,
      buff: 160,
      control: 70,
      terrain: 80,
      mobility: 60,
      area: 90,
      efficiency: 120,
      setup: 110,
    }),
    guardian: Object.freeze({
      damage: 65,
      healing: 80,
      barrier: 180,
      cleanse: 100,
      buff: 120,
      control: 150,
      terrain: 160,
      mobility: 80,
      area: 110,
      efficiency: 100,
      setup: 110,
    }),
    striker: Object.freeze({
      damage: 180,
      healing: 35,
      barrier: 50,
      cleanse: 40,
      buff: 80,
      control: 85,
      terrain: 40,
      mobility: 100,
      area: 110,
      efficiency: 85,
      setup: 110,
    }),
    controller: Object.freeze({
      damage: 75,
      healing: 50,
      barrier: 70,
      cleanse: 70,
      buff: 80,
      control: 180,
      terrain: 140,
      mobility: 100,
      area: 140,
      efficiency: 100,
      setup: 110,
    }),
    artillery: Object.freeze({
      damage: 135,
      healing: 40,
      barrier: 45,
      cleanse: 40,
      buff: 50,
      control: 120,
      terrain: 90,
      mobility: 70,
      area: 190,
      efficiency: 90,
      setup: 90,
    }),
    skirmisher: Object.freeze({
      damage: 150,
      healing: 25,
      barrier: 35,
      cleanse: 30,
      buff: 40,
      control: 120,
      terrain: 35,
      mobility: 180,
      area: 100,
      efficiency: 120,
      setup: 90,
    }),
    terrain_specialist: Object.freeze({
      damage: 55,
      healing: 70,
      barrier: 100,
      cleanse: 70,
      buff: 90,
      control: 130,
      terrain: 200,
      mobility: 110,
      area: 130,
      efficiency: 100,
      setup: 110,
    }),
    bruiser: Object.freeze({
      damage: 125,
      healing: 40,
      barrier: 115,
      cleanse: 40,
      buff: 80,
      control: 125,
      terrain: 80,
      mobility: 100,
      area: 90,
      efficiency: 95,
      setup: 100,
    }),
    setup_striker: Object.freeze({
      damage: 145,
      healing: 35,
      barrier: 80,
      cleanse: 40,
      buff: 110,
      control: 90,
      terrain: 55,
      mobility: 90,
      area: 100,
      efficiency: 85,
      setup: 180,
    }),
  });

function statusIsBeneficial(status: TeamStatusDefinition): boolean {
  return (
    status.attackDelta > 0 ||
    status.defenceDelta > 0 ||
    status.speedDelta > 0 ||
    status.accuracyDeltaBasisPoints > 0 ||
    status.periodicHealing > 0 ||
    (status.fieldDamageResistanceBasisPoints ?? 0) > 0 ||
    (status.fieldMovementResistanceBasisPoints ?? 0) > 0
  );
}

function statusIsDisruptive(status: TeamStatusDefinition): boolean {
  return (
    status.attackDelta < 0 ||
    status.defenceDelta < 0 ||
    status.speedDelta < 0 ||
    status.accuracyDeltaBasisPoints < 0 ||
    status.periodicDamage > 0 ||
    status.interruptsCasting === true ||
    status.interruptsMovement === true
  );
}

function targetHealthBasisPoints(target: MutableTeamCombatant): number {
  return Math.floor((target.health * 10_000) / Math.max(1, target.maximumHealth));
}

function predictedTechniqueDamage(
  actor: MutableTeamCombatant,
  target: MutableTeamCombatant,
  power: number,
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
  statScale: number,
): number {
  const rawDamage = Math.max(
    1,
    Math.floor((effectiveStat(actor, 'attack', statuses) * power) / statScale),
  );
  const defence = effectiveStat(target, 'defence', statuses);
  return Math.max(1, Math.floor((rawDamage * 1000) / (1000 + defence)));
}

function teamTechniqueUtility(
  actor: MutableTeamCombatant,
  technique: TeamTechniqueDefinition,
  preference: TeamTargetPreference,
  combatants: readonly MutableTeamCombatant[],
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
  rules: TeamCombatRules,
  strategyIndex: number,
  simulateMovement: boolean,
  obstacles: readonly TeamBattlefieldObstacle[],
  battlefield: TeamBattlefieldDefinition,
): number | null {
  if (
    !teamTechniqueIsUseful(
      actor,
      technique,
      preference,
      combatants,
      statuses,
      simulateMovement,
      obstacles,
      battlefield,
    )
  ) {
    return null;
  }
  const plan = chooseSpatialTargetPlan(
    actor,
    technique,
    preference,
    combatants,
    simulateMovement,
    obstacles,
    battlefield,
  );
  if (!plan) return null;
  const baseWeights = TEAM_BEHAVIOR_WEIGHTS[actor.behaviorProfileKey];
  const hasLivingAlly = combatants.some(
    (candidate) =>
      candidate.side === actor.side &&
      candidate.combatantId !== actor.combatantId &&
      candidate.health > 0,
  );
  const weights: TeamBehaviorWeights =
    !hasLivingAlly && actor.behaviorProfileKey === 'support'
      ? {
          ...baseWeights,
          damage: Math.max(165, baseWeights.damage),
          mobility: Math.max(125, baseWeights.mobility),
          buff: Math.min(70, baseWeights.buff),
          setup: Math.min(55, baseWeights.setup),
        }
      : baseWeights;
  let score = Math.max(0, 40 - strategyIndex * 10);
  const targetCount = Math.max(1, plan.targets.length);
  if (plan.targets.length > 1) score += (plan.targets.length - 1) * weights.area * 3;

  for (const effect of technique.effects) {
    if (effect.kind === 'deal_damage') {
      for (const target of plan.targets) {
        const predicted = predictedTechniqueDamage(
          actor,
          target,
          effect.power,
          statuses,
          rules.statScale,
        );
        score += Math.floor((predicted * weights.damage) / 100);
        if (predicted >= target.health + target.barrier) {
          score += Math.floor((1_200 * weights.damage) / 100);
        } else if (targetHealthBasisPoints(target) <= 3_500) {
          score += Math.floor((300 * weights.damage) / 100);
        }
      }
      continue;
    }
    if (effect.kind === 'heal') {
      for (const target of plan.targets) {
        const missing = Math.max(0, target.maximumHealth - target.health);
        const restored = Math.min(missing, effect.amount);
        score += Math.floor((restored * weights.healing) / 100);
        const healthBasisPoints = targetHealthBasisPoints(target);
        if (healthBasisPoints <= 3_500) score += Math.floor((1_400 * weights.healing) / 100);
        else if (healthBasisPoints <= 5_000) score += Math.floor((650 * weights.healing) / 100);
        else if (healthBasisPoints <= TEAM_SUPPORT_HEAL_THRESHOLD_BASIS_POINTS)
          score += Math.floor((400 * weights.healing) / 100);
      }
      continue;
    }
    if (effect.kind === 'add_barrier') {
      for (const target of plan.targets) {
        const usefulAmount = Math.max(0, effect.amount - target.barrier);
        score += Math.floor((usefulAmount * weights.barrier) / 100);
        if (targetHealthBasisPoints(target) <= 5_000) {
          score += Math.floor((500 * weights.barrier) / 100);
        }
      }
      continue;
    }
    if (effect.kind === 'remove_status') {
      for (const target of plan.targets) {
        if (!target.statuses.has(effect.statusKey)) continue;
        const definition = statuses.get(effect.statusKey);
        const dangerous =
          definition &&
          (definition.periodicDamage > 0 ||
            definition.interruptsCasting === true ||
            definition.interruptsMovement === true);
        score += Math.floor(((dangerous ? 1_600 : 900) * weights.cleanse) / 100);
      }
      continue;
    }
    if (effect.kind === 'apply_status') {
      const definition = statuses.get(effect.statusKey)!;
      const beneficial = statusIsBeneficial(definition);
      const disruptive = statusIsDisruptive(definition);
      for (const target of plan.targets) {
        const active = target.statuses.get(effect.statusKey);
        const canImprove =
          !active ||
          (definition.stackingMode === 'stack' && active.stacks < definition.maximumStacks);
        if (!canImprove) continue;
        if (target.side === actor.side && beneficial) {
          const setupWeight =
            target.combatantId === actor.combatantId ? weights.setup : weights.buff;
          score += Math.floor((700 * setupWeight) / 100);
        } else if (target.side !== actor.side && disruptive) {
          score += Math.floor((850 * weights.control) / 100);
          if (definition.interruptsCasting || definition.interruptsMovement) {
            score += Math.floor((450 * weights.control) / 100);
          }
        }
      }
      continue;
    }
    if (effect.kind === 'force_movement') {
      const weight = effect.mode === 'dash' ? weights.mobility : weights.control;
      score += Math.floor((Math.max(300, effect.distanceMilliTiles) * weight) / 250);
      continue;
    }
    if (
      effect.kind === 'create_obstacle' ||
      effect.kind === 'destroy_obstacle' ||
      effect.kind === 'damage_obstacle' ||
      effect.kind === 'repair_obstacle' ||
      effect.kind === 'reinforce_obstacle'
    ) {
      score += Math.floor((1_000 * weights.terrain) / 100);
    }
  }

  const spatial = resolvedTechniqueSpatialProfile(technique);
  if (spatial.projectileSpeedMilliTilesPerTick !== undefined) {
    score += Math.floor((180 * weights.area) / 100);
  }
  if (spatial.shape === 'cone' || spatial.shape === 'line' || spatial.shape === 'circle') {
    score += Math.floor((targetCount * 120 * weights.area) / 100);
  }
  const destination = simulateMovement
    ? idealMovementDestination(actor, plan.aimPosition, technique, battlefield)
    : actor.position;
  const movementDistance = battlefieldDistance(actor.position, destination);
  score += Math.floor((movementDistance * weights.mobility) / 1000);
  if (weights.mobility < 100) {
    score -= Math.floor((movementDistance * (100 - weights.mobility)) / 500);
  }
  score += Math.floor((technique.priority * weights.mobility) / 20);
  score -= Math.floor(
    ((technique.energyCost + spatial.castTicks * 12 + spatial.recoveryTicks * 8) *
      (200 - weights.efficiency)) /
      100,
  );
  return Math.trunc(score);
}

function selectTeamTechnique(
  combatant: MutableTeamCombatant,
  round: number,
  techniqueMap: ReadonlyMap<string, TeamTechniqueDefinition>,
  statusMap: ReadonlyMap<string, TeamStatusDefinition>,
  rules: TeamCombatRules,
  combatants: readonly MutableTeamCombatant[],
  simulateMovement = true,
  obstacles: readonly TeamBattlefieldObstacle[] = [],
  battlefield: TeamBattlefieldDefinition = TEAM_BATTLEFIELD_SIZE,
  excludedTechniqueKeys: ReadonlySet<string> = new Set(),
): {
  technique: TeamTechniqueDefinition;
  preference: TeamTargetPreference;
  utilityScore: number;
} | null {
  if (combatant.health <= 0) return null;
  const candidates: {
    readonly technique: TeamTechniqueDefinition;
    readonly preference: TeamTargetPreference;
    readonly utilityScore: number;
    readonly strategyIndex: number;
  }[] = [];
  for (const [strategyIndex, entry] of combatant.strategy.entries()) {
    if (excludedTechniqueKeys.has(entry.techniqueKey)) continue;
    const candidate = techniqueMap.get(entry.techniqueKey)!;
    const availableRound = combatant.availableRoundByTechnique.get(candidate.key) ?? 1;
    if (round < availableRound || combatant.energy < candidate.energyCost) continue;
    const utilityScore = teamTechniqueUtility(
      combatant,
      candidate,
      entry.targetPreference,
      combatants,
      statusMap,
      rules,
      strategyIndex,
      simulateMovement,
      obstacles,
      battlefield,
    );
    if (utilityScore === null) continue;
    candidates.push({
      technique: candidate,
      preference: entry.targetPreference,
      utilityScore,
      strategyIndex,
    });
  }
  const selected = candidates.sort(
    (left, right) =>
      right.utilityScore - left.utilityScore ||
      left.strategyIndex - right.strategyIndex ||
      left.technique.key.localeCompare(right.technique.key),
  )[0];
  return selected
    ? {
        technique: selected.technique,
        preference: selected.preference,
        utilityScore: selected.utilityScore,
      }
    : null;
}

function exclusiveSupportReservationSignature(
  actor: MutableTeamCombatant,
  technique: TeamTechniqueDefinition,
  preference: TeamTargetPreference,
  combatants: readonly MutableTeamCombatant[],
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
  obstacles: readonly TeamBattlefieldObstacle[],
  battlefield: TeamBattlefieldDefinition,
): string | null {
  const hasHealing = technique.effects.some((effect) => effect.kind === 'heal');
  const hasExclusiveSupport = technique.effects.some((effect) => {
    if (effect.kind === 'add_barrier' || effect.kind === 'remove_status') return true;
    if (effect.kind !== 'apply_status') return false;
    const status = statuses.get(effect.statusKey);
    return status ? statusIsBeneficial(status) && status.stackingMode === 'refresh' : false;
  });
  if (hasHealing || !hasExclusiveSupport) return null;
  const plan = chooseSpatialTargetPlan(
    actor,
    technique,
    preference,
    combatants,
    true,
    obstacles,
    battlefield,
  );
  if (!plan) return null;
  return `${technique.key}:${plan.targets
    .map((target) => target.combatantId)
    .sort()
    .join(',')}`;
}

interface TeamTechniqueWaitDiagnostics {
  readonly cooldownBlockedTechniqueCount: number;
  readonly energyBlockedTechniqueCount: number;
  readonly notUsefulTechniqueCount: number;
  readonly legalTechniqueCount: number;
}

const EMPTY_TEAM_WAIT_DIAGNOSTICS: TeamTechniqueWaitDiagnostics = Object.freeze({
  cooldownBlockedTechniqueCount: 0,
  energyBlockedTechniqueCount: 0,
  notUsefulTechniqueCount: 0,
  legalTechniqueCount: 0,
});

function teamTechniqueWaitDiagnostics(
  combatant: MutableTeamCombatant,
  round: number,
  techniqueMap: ReadonlyMap<string, TeamTechniqueDefinition>,
  statusMap: ReadonlyMap<string, TeamStatusDefinition>,
  combatants: readonly MutableTeamCombatant[],
  simulateMovement: boolean,
  obstacles: readonly TeamBattlefieldObstacle[],
  battlefield: TeamBattlefieldDefinition,
): TeamTechniqueWaitDiagnostics {
  let cooldownBlockedTechniqueCount = 0;
  let energyBlockedTechniqueCount = 0;
  let notUsefulTechniqueCount = 0;
  let legalTechniqueCount = 0;
  for (const entry of combatant.strategy) {
    const candidate = techniqueMap.get(entry.techniqueKey)!;
    const availableRound = combatant.availableRoundByTechnique.get(candidate.key) ?? 1;
    if (round < availableRound) {
      cooldownBlockedTechniqueCount += 1;
      continue;
    }
    if (combatant.energy < candidate.energyCost) {
      energyBlockedTechniqueCount += 1;
      continue;
    }
    if (
      !teamTechniqueIsUseful(
        combatant,
        candidate,
        entry.targetPreference,
        combatants,
        statusMap,
        simulateMovement,
        obstacles,
        battlefield,
      )
    ) {
      notUsefulTechniqueCount += 1;
      continue;
    }
    legalTechniqueCount += 1;
  }
  return Object.freeze({
    cooldownBlockedTechniqueCount,
    energyBlockedTechniqueCount,
    notUsefulTechniqueCount,
    legalTechniqueCount,
  });
}

function absorbTeamBarrier(target: MutableTeamCombatant, damage: number): number {
  const barrierAbsorbed = Math.min(target.barrier, damage);
  const unprotectedBarrier = Math.max(0, target.barrier - target.barrierProtectedFromDecay);
  const protectedBarrierAbsorbed = Math.max(0, barrierAbsorbed - unprotectedBarrier);
  target.barrier -= barrierAbsorbed;
  target.barrierProtectedFromDecay = Math.max(
    0,
    target.barrierProtectedFromDecay - protectedBarrierAbsorbed,
  );
  return barrierAbsorbed;
}

function snapshot(combatant: MutableTeamCombatant): TeamCombatantResult {
  return Object.freeze({
    combatantId: combatant.combatantId,
    side: combatant.side,
    displayName: combatant.displayName,
    maximumHealth: combatant.maximumHealth,
    health: combatant.health,
    energy: combatant.energy,
    barrier: combatant.barrier,
    defeated: combatant.health <= 0,
    position: Object.freeze({ ...combatant.position }),
    statuses: Object.freeze(
      [...combatant.statuses.values()]
        .sort((left, right) => left.statusKey.localeCompare(right.statusKey))
        .map((status) => Object.freeze({ ...status })),
    ),
  });
}

export function resolveDeterministicTeamBattle(input: ResolveTeamBattleInput): TeamBattleResult {
  validateRules(input.rules);
  if (input.balance) validateCombatBalanceV2Rules(input.balance);
  if (!input.battleId.trim() || !input.rulesetVersion.trim()) {
    fail('combat.team.invalid_identity', 'battleId and rulesetVersion must not be empty');
  }
  const statusMap = new Map(input.statuses.map((status) => [status.key, status]));
  if (statusMap.size !== input.statuses.length) {
    fail('combat.team.duplicate_status_definition', 'Status definitions must use unique keys');
  }
  for (const status of input.statuses) validateStatus(status);
  const techniqueMap = new Map(input.techniques.map((technique) => [technique.key, technique]));
  if (techniqueMap.size !== input.techniques.length) {
    fail(
      'combat.team.duplicate_technique_definition',
      'Technique definitions must use unique keys',
    );
  }
  for (const technique of input.techniques) validateTechnique(technique, statusMap);
  const combatantIds = input.combatants.map((combatant) => combatant.combatantId);
  if (new Set(combatantIds).size !== combatantIds.length) {
    fail('combat.team.duplicate_combatant', 'Combatants must use unique stable IDs');
  }
  const teams = validateTeamConfiguration(input);
  for (const combatant of input.combatants) {
    validateCombatant(combatant, input.rules, techniqueMap, statusMap);
  }
  const battlefield = input.battlefield ?? TEAM_BATTLEFIELD_SIZE;
  validateBattlefield(battlefield);
  let obstacles: readonly TeamBattlefieldObstacle[] = Object.freeze(
    [...(input.obstacles ?? [])]
      .map((obstacle) =>
        Object.freeze({ ...obstacle, center: Object.freeze({ ...obstacle.center }) }),
      )
      .sort((left, right) => left.obstacleId.localeCompare(right.obstacleId)),
  );
  if (obstacles.length > 16) {
    fail('combat.team.too_many_obstacles', 'A team battle supports at most 16 obstacles');
  }
  if (new Set(obstacles.map((obstacle) => obstacle.obstacleId)).size !== obstacles.length) {
    fail('combat.team.duplicate_obstacle', 'Obstacles must use unique stable IDs');
  }
  for (const obstacle of obstacles) validateObstacle(obstacle, battlefield);

  const stableCombatantInputs = [...input.combatants].sort(
    (left, right) =>
      left.side.localeCompare(right.side) || left.combatantId.localeCompare(right.combatantId),
  );
  const sideRosterSizes = new Map<TeamSide, number>([
    ['alpha', stableCombatantInputs.filter((combatant) => combatant.side === 'alpha').length],
    ['beta', stableCombatantInputs.filter((combatant) => combatant.side === 'beta').length],
  ]);
  const sideOrdinals = new Map<TeamSide, number>([
    ['alpha', 0],
    ['beta', 0],
  ]);
  const combatants = stableCombatantInputs.map((combatant) => {
    const ordinal = sideOrdinals.get(combatant.side) ?? 0;
    sideOrdinals.set(combatant.side, ordinal + 1);
    return makeMutable(combatant, ordinal, sideRosterSizes.get(combatant.side) ?? 1, battlefield);
  });
  for (const combatant of combatants) {
    if (obstacleBlocksPosition(combatant.position, obstacles)) {
      fail(
        'combat.team.deployment_blocked',
        `${combatant.combatantId} starts inside a movement-blocking obstacle`,
      );
    }
  }
  const random = createSeededRandomSource(input.seed);
  const events: TeamBattleEvent[] = [];
  let sequence = 0;
  let randomRollsConsumed = 0;
  let currentTick = 0;
  let actionSequence = 0;
  const continuousTimeline = input.rules.timelineMode === 'continuous';
  const upkeepIntervalTicks = input.rules.upkeepIntervalTicks ?? 10;
  const maximumSimulationTicks = input.rules.maximumSimulationTicks ?? 3600;
  let nextUpkeepTick = upkeepIntervalTicks;
  let lastEnergyRegenerationTick = 0;
  const balanceStepAtTick = (legacyRound: number, tick: number): number =>
    continuousTimeline ? Math.floor(Math.max(0, tick) / upkeepIntervalTicks) + 1 : legacyRound;
  const movementReservations: TeamMovementReservationTable = new Map();
  const pendingCasts: PendingTeamCast[] = [];
  const activeCastByActorId = new Map<string, PendingTeamCast>();
  const activeMovementByCombatantId = new Map<string, ActiveTeamMovement>();
  const dynamicTerrainByObstacleId = new Map<string, ActiveDynamicTerrain>();
  const replaceObstacles = (next: readonly TeamBattlefieldObstacle[]): void => {
    obstacles = Object.freeze(
      [...next]
        .map((obstacle) =>
          Object.freeze({ ...obstacle, center: Object.freeze({ ...obstacle.center }) }),
        )
        .sort((left, right) => left.obstacleId.localeCompare(right.obstacleId)),
    );
  };
  const emit = (payload: EventPayload): void => {
    events.push({ sequence, ...payload } as TeamBattleEvent);
    sequence += 1;
  };

  const interruptActiveCast = (
    combatantId: string,
    round: number,
    interruptedAtTick: number,
    reason: 'defeated' | 'status' | 'target_lost' | 'no_longer_useful' | 'forced_displacement',
    sourceCombatantId: string | null,
    statusKey: string | null,
  ): void => {
    const cast = activeCastByActorId.get(combatantId);
    if (
      !cast ||
      cast.interrupted ||
      cast.impactResolved ||
      cast.projectileLaunched ||
      interruptedAtTick > cast.launchTick
    )
      return;
    cast.interrupted = true;
    activeCastByActorId.delete(combatantId);
    emit({
      kind: 'cast_interrupted',
      round,
      actionId: cast.actionId,
      actorId: combatantId,
      techniqueKey: cast.technique.key,
      interruptedAtTick,
      reason,
      sourceCombatantId,
      statusKey,
    });
  };

  const replanActiveMovements = (
    movementWindowId: string,
    round: number,
    replannedAtTick: number,
    sourceCombatantId: string,
    sourceReason:
      'defeated' | 'status' | 'forced_displacement' | 'terrain_created' | 'terrain_removed',
    sourceStatusKey: string | null,
    sourceObstacleId: string | null = null,
  ): void => {
    const candidates = [...activeMovementByCombatantId.values()]
      .filter(
        (movement) =>
          !movement.interrupted &&
          movement.movementWindowId === movementWindowId &&
          (sourceReason === 'terrain_created' ||
            sourceReason === 'terrain_removed' ||
            movement.combatant.combatantId !== sourceCombatantId) &&
          movement.combatant.health > 0 &&
          replannedAtTick < movement.plan.completedAtTick,
      )
      .sort(
        (left, right) =>
          left.reservationPriority - right.reservationPriority ||
          left.combatant.combatantId.localeCompare(right.combatant.combatantId),
      );
    if (candidates.length === 0) return;

    const currentPositions = new Map(
      candidates.map((movement) => [
        movement.combatant.combatantId,
        battlefieldPositionAtTick(movement.combatant, movementReservations, replannedAtTick),
      ]),
    );
    const movementWindowCompletedAtTick = Math.max(
      ...candidates.map((movement) => movement.movementWindowCompletedAtTick),
    );
    for (let tick = replannedAtTick + 1; tick <= movementWindowCompletedAtTick; tick += 1) {
      const reservations = movementReservations.get(tick);
      for (const movement of candidates) {
        reservations?.delete(movement.combatant.combatantId);
      }
      if (reservations?.size === 0) movementReservations.delete(tick);
    }

    const replacementPaths = new Map<string, TeamBattlefieldMovementStep[]>();
    const completedAtTicks = new Map<string, number>();
    const completed = new Set<string>();
    for (const movement of candidates) {
      const combatantId = movement.combatant.combatantId;
      replacementPaths.set(
        combatantId,
        movement.plan.path.filter((step) => step.tick <= replannedAtTick),
      );
      const position = currentPositions.get(combatantId)!;
      if (
        battlefieldDistance(position, movement.plan.desiredDestination) <= 1 ||
        withinCastRange(
          position,
          movement.aimPosition,
          resolvedTechniqueSpatialProfile(movement.technique),
        )
      ) {
        completed.add(combatantId);
        completedAtTicks.set(combatantId, replannedAtTick);
      }
    }

    for (let tick = replannedAtTick + 1; tick <= movementWindowCompletedAtTick; tick += 1) {
      for (const combatant of combatants) {
        combatant.position =
          currentPositions.get(combatant.combatantId) ??
          battlefieldPositionAtTick(combatant, movementReservations, tick - 1);
      }
      for (const movement of candidates) {
        const combatantId = movement.combatant.combatantId;
        const previous = currentPositions.get(combatantId)!;
        if (completed.has(combatantId) || tick > movement.plan.completedAtTick) {
          reserveBattlefieldPosition(movementReservations, tick, combatantId, previous);
          continue;
        }
        const desired = movement.plan.desiredDestination;
        const remainingDistance = battlefieldDistance(previous, desired);
        const maximumStepDistance = fieldAdjustedMovementStepDistance(
          movement.effectiveSpeed,
          movement.combatant,
          previous,
          obstacles,
          statusMap,
        );
        const stepDistance = Math.min(maximumStepDistance, remainingDistance);
        const directionX =
          remainingDistance <= 0
            ? 0
            : (desired.xMilliTiles - previous.xMilliTiles) / remainingDistance;
        const directionY =
          remainingDistance <= 0
            ? 0
            : (desired.yMilliTiles - previous.yMilliTiles) / remainingDistance;
        const proposed = Object.freeze({
          xMilliTiles: clampBattlefieldCoordinate(
            previous.xMilliTiles + directionX * stepDistance,
            battlefield.widthMilliTiles,
          ),
          yMilliTiles: clampBattlefieldCoordinate(
            previous.yMilliTiles + directionY * stepDistance,
            battlefield.heightMilliTiles,
          ),
        });
        const position = nearestAvailablePositionAtTick(
          proposed,
          previous,
          maximumStepDistance + 50,
          combatantId,
          combatants,
          movementReservations,
          tick,
          obstacles,
          battlefield,
        );
        currentPositions.set(combatantId, position);
        movement.combatant.position = position;
        reserveBattlefieldPosition(movementReservations, tick, combatantId, position);
        replacementPaths.get(combatantId)!.push(Object.freeze({ tick, position }));
        if (
          battlefieldDistance(position, desired) <= 1 ||
          withinCastRange(
            position,
            movement.aimPosition,
            resolvedTechniqueSpatialProfile(movement.technique),
          )
        ) {
          completed.add(combatantId);
          completedAtTicks.set(combatantId, tick);
        }
      }
    }

    for (const movement of candidates) {
      const previousPlan = movement.plan;
      const combatantId = movement.combatant.combatantId;
      const completedAtTick = completedAtTicks.get(combatantId) ?? previousPlan.completedAtTick;
      const path = (replacementPaths.get(combatantId) ?? []).filter(
        (step) => step.tick <= completedAtTick,
      );
      const to = path.at(-1)?.position ?? currentPositions.get(combatantId) ?? previousPlan.from;
      let previous = previousPlan.from;
      let distanceMilliTiles = 0;
      for (const step of path) {
        distanceMilliTiles += battlefieldDistance(previous, step.position);
        previous = step.position;
      }
      const nextPlan = Object.freeze({
        from: previousPlan.from,
        desiredDestination: previousPlan.desiredDestination,
        to,
        distanceMilliTiles,
        durationTicks: completedAtTick - previousPlan.startedAtTick,
        startedAtTick: previousPlan.startedAtTick,
        completedAtTick,
        path: Object.freeze(path),
      });
      const pathChanged =
        previousPlan.path.length !== nextPlan.path.length ||
        previousPlan.path.some((step, index) => {
          const replacement = nextPlan.path[index];
          return (
            !replacement ||
            step.tick !== replacement.tick ||
            step.position.xMilliTiles !== replacement.position.xMilliTiles ||
            step.position.yMilliTiles !== replacement.position.yMilliTiles
          );
        });
      movement.plan = nextPlan;
      if (
        !pathChanged &&
        previousPlan.completedAtTick === nextPlan.completedAtTick &&
        previousPlan.to.xMilliTiles === nextPlan.to.xMilliTiles &&
        previousPlan.to.yMilliTiles === nextPlan.to.yMilliTiles
      ) {
        continue;
      }
      emit({
        kind: 'movement_replanned',
        round,
        combatantId,
        techniqueKey: movement.techniqueKey,
        movementWindowId,
        replannedAtTick,
        reason: 'occupancy_changed',
        sourceCombatantId,
        sourceReason,
        sourceStatusKey,
        sourceObstacleId,
        previousDestination: previousPlan.to,
        previousCompletedAtTick: previousPlan.completedAtTick,
        newDestination: nextPlan.to,
        newCompletedAtTick: nextPlan.completedAtTick,
        distanceMilliTiles: nextPlan.distanceMilliTiles,
        durationTicks: nextPlan.durationTicks,
        path: nextPlan.path,
      });
    }
    for (const combatant of combatants) {
      combatant.position = battlefieldPositionAtTick(
        combatant,
        movementReservations,
        replannedAtTick,
      );
    }
  };

  const interruptActiveMovement = (
    combatantId: string,
    round: number,
    interruptedAtTick: number,
    reason: 'defeated' | 'status' | 'forced_displacement',
    sourceCombatantId: string | null,
    statusKey: string | null,
    options: {
      readonly reserveStopPosition?: boolean;
      readonly replan?: boolean;
    } = {},
  ): ActiveTeamMovement | null => {
    const movement = activeMovementByCombatantId.get(combatantId);
    if (
      !movement ||
      movement.interrupted ||
      interruptedAtTick < movement.plan.startedAtTick ||
      interruptedAtTick >= movement.plan.completedAtTick
    ) {
      return null;
    }
    movement.interrupted = true;
    activeMovementByCombatantId.delete(combatantId);
    const path = movement.plan.path.filter((step) => step.tick <= interruptedAtTick);
    const position = battlefieldPositionAtTick(
      movement.combatant,
      movementReservations,
      interruptedAtTick,
    );
    const actualPath =
      path.at(-1)?.tick === interruptedAtTick
        ? path
        : [...path, Object.freeze({ tick: interruptedAtTick, position })];
    let previous = movement.plan.from;
    let actualDistanceMilliTiles = 0;
    for (const step of actualPath) {
      actualDistanceMilliTiles += battlefieldDistance(previous, step.position);
      previous = step.position;
    }
    for (
      let tick = interruptedAtTick + 1;
      tick <= movement.movementWindowCompletedAtTick;
      tick += 1
    ) {
      const reservations = movementReservations.get(tick);
      reservations?.delete(combatantId);
      if (reservations?.size === 0) movementReservations.delete(tick);
    }
    movement.combatant.position = position;
    if (movement.combatant.health > 0 && options.reserveStopPosition !== false) {
      for (
        let tick = interruptedAtTick + 1;
        tick <= movement.movementWindowCompletedAtTick;
        tick += 1
      ) {
        reserveBattlefieldPosition(movementReservations, tick, combatantId, position);
      }
    }
    emit({
      kind: 'movement_interrupted',
      round: movement.round,
      combatantId,
      techniqueKey: movement.techniqueKey,
      movementWindowId: movement.movementWindowId,
      interruptedAtTick,
      reason,
      sourceCombatantId,
      statusKey,
      position,
      plannedDestination: movement.plan.to,
      plannedCompletedAtTick: movement.plan.completedAtTick,
      actualDistanceMilliTiles,
      path: Object.freeze(actualPath),
    });
    if (options.replan !== false) {
      replanActiveMovements(
        movement.movementWindowId,
        movement.round,
        interruptedAtTick,
        combatantId,
        reason,
        statusKey,
      );
    }
    return movement;
  };

  const activeMovementWindowAtTick = (
    tick: number,
  ): {
    readonly movementWindowId: string;
    readonly round: number;
    readonly completedAtTick: number;
  } | null => {
    const movement = [...activeMovementByCombatantId.values()]
      .filter(
        (candidate) =>
          !candidate.interrupted &&
          candidate.plan.startedAtTick <= tick &&
          tick <= candidate.movementWindowCompletedAtTick,
      )
      .sort(
        (left, right) =>
          left.round - right.round || left.movementWindowId.localeCompare(right.movementWindowId),
      )[0];
    return movement
      ? {
          movementWindowId: movement.movementWindowId,
          round: movement.round,
          completedAtTick: movement.movementWindowCompletedAtTick,
        }
      : null;
  };

  const legalDynamicObstacleCenter = (
    desired: TeamBattlefieldPosition,
    radiusMilliTiles: number,
    tick: number,
  ): TeamBattlefieldPosition | null => {
    synchronizeCombatantPositionsAtTick(tick);
    const centerFits = (center: TeamBattlefieldPosition): boolean => {
      if (
        center.xMilliTiles < radiusMilliTiles ||
        center.xMilliTiles > battlefield.widthMilliTiles - radiusMilliTiles ||
        center.yMilliTiles < radiusMilliTiles ||
        center.yMilliTiles > battlefield.heightMilliTiles - radiusMilliTiles
      ) {
        return false;
      }
      if (
        obstacles.some(
          (obstacle) =>
            battlefieldDistance(center, obstacle.center) <
            radiusMilliTiles + obstacle.radiusMilliTiles + 100,
        )
      ) {
        return false;
      }
      return combatants
        .filter((combatant) => combatant.health > 0)
        .every(
          (combatant) => battlefieldDistance(center, combatant.position) >= radiusMilliTiles + 350,
        );
    };

    const clamped = Object.freeze({
      xMilliTiles: Math.max(
        radiusMilliTiles,
        Math.min(battlefield.widthMilliTiles - radiusMilliTiles, Math.round(desired.xMilliTiles)),
      ),
      yMilliTiles: Math.max(
        radiusMilliTiles,
        Math.min(battlefield.heightMilliTiles - radiusMilliTiles, Math.round(desired.yMilliTiles)),
      ),
    });
    if (centerFits(clamped)) return clamped;

    const directions = Object.freeze([
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ] as const);
    for (let distance = 250; distance <= 3000; distance += 250) {
      for (const [directionX, directionY] of directions) {
        const diagonalScale = directionX !== 0 && directionY !== 0 ? Math.SQRT1_2 : 1;
        const candidate = Object.freeze({
          xMilliTiles: Math.round(clamped.xMilliTiles + directionX * distance * diagonalScale),
          yMilliTiles: Math.round(clamped.yMilliTiles + directionY * distance * diagonalScale),
        });
        if (centerFits(candidate)) return candidate;
      }
    }
    return null;
  };

  const terrainMutationReplan = (
    tick: number,
    actorId: string,
    reason: 'terrain_created' | 'terrain_removed',
    obstacleId: string,
  ): void => {
    const window = activeMovementWindowAtTick(tick);
    if (!window) return;
    replanActiveMovements(
      window.movementWindowId,
      window.round,
      tick,
      actorId,
      reason,
      null,
      obstacleId,
    );
  };

  const removeDynamicTerrain = (
    terrain: ActiveDynamicTerrain,
    round: number,
    tick: number,
    reason: 'destroyed' | 'destroyed_by_damage' | 'expired' | 'replaced',
    source: {
      readonly actionId: string | null;
      readonly actorId: string | null;
      readonly techniqueKey: string | null;
    },
  ): void => {
    dynamicTerrainByObstacleId.delete(terrain.obstacle.obstacleId);
    replaceObstacles(
      obstacles.filter((obstacle) => obstacle.obstacleId !== terrain.obstacle.obstacleId),
    );
    emit({
      kind: 'terrain_removed',
      round,
      tick,
      actionId: source.actionId,
      actorId: source.actorId,
      techniqueKey: source.techniqueKey,
      fieldKey: terrain.fieldKey,
      obstacleId: terrain.obstacle.obstacleId,
      reason,
    });
    terrainMutationReplan(
      tick,
      source.actorId ?? terrain.sourceActorId,
      'terrain_removed',
      terrain.obstacle.obstacleId,
    );
  };

  const applyCreateObstacle = (
    cast: PendingTeamCast,
    effect: Extract<TeamTechniqueEffect, { readonly kind: 'create_obstacle' }>,
    aimPosition: TeamBattlefieldPosition,
    effectIndex: number,
  ): void => {
    const existing = [...dynamicTerrainByObstacleId.values()]
      .filter(
        (terrain) =>
          terrain.fieldKey === effect.fieldKey && terrain.sourceActorId === cast.actor.combatantId,
      )
      .sort(
        (left, right) =>
          battlefieldDistance(left.obstacle.center, aimPosition) -
            battlefieldDistance(right.obstacle.center, aimPosition) ||
          left.obstacle.obstacleId.localeCompare(right.obstacle.obstacleId),
      )[0];
    const expiresAfterRound = continuousTimeline
      ? cast.impactTick + effect.durationRounds * upkeepIntervalTicks
      : cast.round + effect.durationRounds - 1;
    if (existing) {
      existing.expiresAfterRound = Math.max(existing.expiresAfterRound, expiresAfterRound);
      emit({
        kind: 'terrain_created',
        round: cast.round,
        tick: cast.impactTick,
        actionId: cast.actionId,
        actorId: cast.actor.combatantId,
        techniqueKey: cast.technique.key,
        fieldKey: effect.fieldKey,
        obstacle: existing.obstacle,
        expiresAfterRound: existing.expiresAfterRound,
        change: 'refreshed',
      });
      return;
    }

    if (obstacles.length >= 16) {
      const replacement = [...dynamicTerrainByObstacleId.values()].sort(
        (left, right) =>
          left.createdRound - right.createdRound ||
          left.obstacle.obstacleId.localeCompare(right.obstacle.obstacleId),
      )[0];
      if (!replacement) return;
      removeDynamicTerrain(replacement, cast.round, cast.impactTick, 'replaced', {
        actionId: cast.actionId,
        actorId: cast.actor.combatantId,
        techniqueKey: cast.technique.key,
      });
    }

    const center = legalDynamicObstacleCenter(
      aimPosition,
      effect.radiusMilliTiles,
      cast.impactTick,
    );
    if (!center) return;
    const obstacle = Object.freeze({
      obstacleId: `${cast.actionId}:terrain:${String(effectIndex).padStart(2, '0')}`,
      center,
      radiusMilliTiles: effect.radiusMilliTiles,
      blocksMovement: effect.blocksMovement,
      blocksLineOfSight: effect.blocksLineOfSight,
      blocksProjectiles: effect.blocksProjectiles,
      maximumDurability: effect.maximumDurability,
      durability: effect.maximumDurability,
      sourceSide: cast.actor.side,
      effectRadiusMilliTiles: effect.effectRadiusMilliTiles,
      fieldEffectTarget: effect.fieldEffectTarget,
      periodicDamage: effect.periodicDamage,
      periodicHealing: effect.periodicHealing,
      movementSpeedBasisPoints: effect.movementSpeedBasisPoints,
      materialClass: effect.materialClass ?? 'mineral',
      armourClass: effect.armourClass ?? 'fragile',
      massMilliUnits: effect.massMilliUnits ?? 1000,
      resistanceTags: Object.freeze([...(effect.resistanceTags ?? [])].sort()),
      damageImmunityCapabilities: Object.freeze(
        [...(effect.damageImmunityCapabilities ?? [])].sort(),
      ),
      movementAffinityCapabilities: Object.freeze(
        [...(effect.movementAffinityCapabilities ?? [])].sort(),
      ),
      movementAffinitySpeedBasisPoints: effect.movementAffinitySpeedBasisPoints ?? 10000,
    });
    const terrain: ActiveDynamicTerrain = {
      obstacle,
      fieldKey: effect.fieldKey,
      sourceActionId: cast.actionId,
      sourceActorId: cast.actor.combatantId,
      sourceTechniqueKey: cast.technique.key,
      createdRound: cast.round,
      expiresAfterRound,
    };
    dynamicTerrainByObstacleId.set(obstacle.obstacleId, terrain);
    replaceObstacles([...obstacles, obstacle]);
    emit({
      kind: 'terrain_created',
      round: cast.round,
      tick: cast.impactTick,
      actionId: cast.actionId,
      actorId: cast.actor.combatantId,
      techniqueKey: cast.technique.key,
      fieldKey: effect.fieldKey,
      obstacle,
      expiresAfterRound,
      change: 'created',
    });
    terrainMutationReplan(
      cast.impactTick,
      cast.actor.combatantId,
      'terrain_created',
      obstacle.obstacleId,
    );
  };

  const applyDestroyObstacle = (
    cast: PendingTeamCast,
    effect: Extract<TeamTechniqueEffect, { readonly kind: 'destroy_obstacle' }>,
    aimPosition: TeamBattlefieldPosition,
  ): void => {
    const targets = [...dynamicTerrainByObstacleId.values()]
      .filter((terrain) => effect.fieldKey === null || terrain.fieldKey === effect.fieldKey)
      .sort(
        (left, right) =>
          battlefieldDistance(left.obstacle.center, aimPosition) -
            battlefieldDistance(right.obstacle.center, aimPosition) ||
          left.obstacle.obstacleId.localeCompare(right.obstacle.obstacleId),
      )
      .slice(0, effect.maximumTargets);
    for (const terrain of targets) {
      removeDynamicTerrain(terrain, cast.round, cast.impactTick, 'destroyed', {
        actionId: cast.actionId,
        actorId: cast.actor.combatantId,
        techniqueKey: cast.technique.key,
      });
    }
  };

  const applyTerrainStructuralDamage = (inputDamage: {
    readonly terrain: ActiveDynamicTerrain;
    readonly round: number;
    readonly tick: number;
    readonly actionId: string;
    readonly actorId: string;
    readonly techniqueKey: string;
    readonly rawDamage: number;
    readonly armourPenetration: number;
    readonly structuralTags: readonly string[];
    readonly source: 'technique' | 'collision';
    readonly collisionCombatantId: string | null;
  }): void => {
    const { terrain } = inputDamage;
    if (terrain.obstacle.durability === undefined) return;
    const rawDamage = Math.max(1, inputDamage.rawDamage);
    const obstacleArmour = TEAM_TERRAIN_ARMOUR_VALUE[terrain.obstacle.armourClass ?? 'fragile'];
    const armourAbsorbed = Math.min(
      rawDamage - 1,
      Math.max(0, obstacleArmour - inputDamage.armourPenetration),
    );
    const afterArmour = Math.max(1, rawDamage - armourAbsorbed);
    const attackTags = [...inputDamage.structuralTags].sort();
    const resistanceTags = new Set(terrain.obstacle.resistanceTags ?? []);
    const matchedResistanceTags = Object.freeze(
      attackTags.filter((tag) => resistanceTags.has(tag)),
    );
    const resistanceReductionBasisPoints = Math.min(
      TEAM_TERRAIN_MAXIMUM_RESISTANCE_BASIS_POINTS,
      matchedResistanceTags.length * TEAM_TERRAIN_RESISTANCE_PER_TAG_BASIS_POINTS,
    );
    const resistanceBasisPoints = 10000 - resistanceReductionBasisPoints;
    const resolvedDamage = Math.max(1, Math.floor((afterArmour * resistanceBasisPoints) / 10000));
    const durabilityBefore = terrain.obstacle.durability;
    const damage = Math.min(resolvedDamage, durabilityBefore);
    const durabilityAfter = Math.max(0, durabilityBefore - damage);
    const materialClass = terrain.obstacle.materialClass ?? 'mineral';
    const updatedObstacle = Object.freeze({
      ...terrain.obstacle,
      durability: durabilityAfter,
    });
    terrain.obstacle = updatedObstacle;
    replaceObstacles(
      obstacles.map((obstacle) =>
        obstacle.obstacleId === updatedObstacle.obstacleId ? updatedObstacle : obstacle,
      ),
    );
    emit({
      kind: 'terrain_damaged',
      round: inputDamage.round,
      tick: inputDamage.tick,
      actionId: inputDamage.actionId,
      actorId: inputDamage.actorId,
      techniqueKey: inputDamage.techniqueKey,
      obstacleId: updatedObstacle.obstacleId,
      source: inputDamage.source,
      collisionCombatantId: inputDamage.collisionCombatantId,
      materialClass,
      rawDamage,
      armourAbsorbed,
      resistanceBasisPoints,
      matchedResistanceTags,
      resolvedDamage,
      damage,
      durabilityBefore,
      durabilityAfter,
      destroyed: durabilityAfter === 0,
    });
    if (durabilityAfter === 0) {
      removeDynamicTerrain(terrain, inputDamage.round, inputDamage.tick, 'destroyed_by_damage', {
        actionId: inputDamage.actionId,
        actorId: inputDamage.actorId,
        techniqueKey: inputDamage.techniqueKey,
      });
    }
  };

  const applyDamageObstacle = (
    cast: PendingTeamCast,
    effect: Extract<TeamTechniqueEffect, { readonly kind: 'damage_obstacle' }>,
    aimPosition: TeamBattlefieldPosition,
    specificObstacleId: string | null,
  ): void => {
    const spatial = resolvedTechniqueSpatialProfile(cast.technique);
    const actorPosition = cast.actor.position;
    const targets = [...dynamicTerrainByObstacleId.values()]
      .filter(
        (terrain) =>
          terrain.obstacle.durability !== undefined &&
          (specificObstacleId !== null
            ? terrain.obstacle.obstacleId === specificObstacleId
            : pointInsideSpatialShape(
                actorPosition,
                aimPosition,
                terrain.obstacle.center,
                spatial,
              )),
      )
      .sort(
        (left, right) =>
          battlefieldDistance(left.obstacle.center, aimPosition) -
            battlefieldDistance(right.obstacle.center, aimPosition) ||
          left.obstacle.obstacleId.localeCompare(right.obstacle.obstacleId),
      )
      .slice(0, effect.maximumTargets);
    const rawStructuralDamage = Math.max(
      1,
      Math.floor(
        (effectiveStat(cast.actor, 'attack', statusMap) * effect.power) / input.rules.statScale,
      ),
    );
    for (const terrain of targets) {
      applyTerrainStructuralDamage({
        terrain,
        round: cast.round,
        tick: cast.impactTick,
        actionId: cast.actionId,
        actorId: cast.actor.combatantId,
        techniqueKey: cast.technique.key,
        rawDamage: rawStructuralDamage,
        armourPenetration: effect.armourPenetration ?? 0,
        structuralTags: effect.structuralTags ?? Object.freeze(['structural.generic']),
        source: 'technique',
        collisionCombatantId: null,
      });
    }
  };

  const terrainSupportTargets = (
    cast: PendingTeamCast,
    aimPosition: TeamBattlefieldPosition,
    fieldKey: string | null,
    maximumTargets: number,
    useful: (terrain: ActiveDynamicTerrain) => boolean,
  ): readonly ActiveDynamicTerrain[] => {
    const spatial = resolvedTechniqueSpatialProfile(cast.technique);
    return [...dynamicTerrainByObstacleId.values()]
      .filter(
        (terrain) =>
          terrain.obstacle.sourceSide === cast.actor.side &&
          terrain.obstacle.durability !== undefined &&
          terrain.obstacle.maximumDurability !== undefined &&
          (fieldKey === null || terrain.fieldKey === fieldKey) &&
          pointInsideSpatialShape(
            cast.actor.position,
            aimPosition,
            terrain.obstacle.center,
            spatial,
          ) &&
          useful(terrain),
      )
      .sort(
        (left, right) =>
          battlefieldDistance(left.obstacle.center, aimPosition) -
            battlefieldDistance(right.obstacle.center, aimPosition) ||
          left.obstacle.obstacleId.localeCompare(right.obstacle.obstacleId),
      )
      .slice(0, maximumTargets);
  };

  const replaceDynamicTerrainObstacle = (
    terrain: ActiveDynamicTerrain,
    obstacle: TeamBattlefieldObstacle,
  ): void => {
    terrain.obstacle = obstacle;
    replaceObstacles(
      obstacles.map((candidate) =>
        candidate.obstacleId === obstacle.obstacleId ? obstacle : candidate,
      ),
    );
  };

  const applyRepairObstacle = (
    cast: PendingTeamCast,
    effect: Extract<TeamTechniqueEffect, { readonly kind: 'repair_obstacle' }>,
    aimPosition: TeamBattlefieldPosition,
  ): void => {
    const targets = terrainSupportTargets(
      cast,
      aimPosition,
      effect.fieldKey,
      effect.maximumTargets,
      (terrain) => terrain.obstacle.durability! < terrain.obstacle.maximumDurability!,
    );
    for (const terrain of targets) {
      const materialClass = terrain.obstacle.materialClass ?? 'mineral';
      const supportRule = TEAM_TERRAIN_SUPPORT_RULES[materialClass];
      const effectiveAmount = Math.min(
        supportRule.maximumAmountPerEffect,
        Math.floor((effect.amount * supportRule.efficiencyBasisPoints) / 10000),
      );
      const durabilityBefore = terrain.obstacle.durability!;
      const maximumDurability = terrain.obstacle.maximumDurability!;
      const repairedAmount = Math.min(effectiveAmount, maximumDurability - durabilityBefore);
      if (repairedAmount <= 0) continue;
      const durabilityAfter = durabilityBefore + repairedAmount;
      const updatedObstacle = Object.freeze({
        ...terrain.obstacle,
        durability: durabilityAfter,
      });
      replaceDynamicTerrainObstacle(terrain, updatedObstacle);
      emit({
        kind: 'terrain_repaired',
        round: cast.round,
        tick: cast.impactTick,
        actionId: cast.actionId,
        actorId: cast.actor.combatantId,
        techniqueKey: cast.technique.key,
        obstacleId: updatedObstacle.obstacleId,
        fieldKey: terrain.fieldKey,
        requestedAmount: effect.amount,
        materialClass,
        materialEfficiencyBasisPoints: supportRule.efficiencyBasisPoints,
        materialAmountLimit: supportRule.maximumAmountPerEffect,
        effectiveAmount,
        repairedAmount,
        durabilityBefore,
        durabilityAfter,
        maximumDurability,
      });
    }
  };

  const applyReinforceObstacle = (
    cast: PendingTeamCast,
    effect: Extract<TeamTechniqueEffect, { readonly kind: 'reinforce_obstacle' }>,
    aimPosition: TeamBattlefieldPosition,
  ): void => {
    const targets = terrainSupportTargets(
      cast,
      aimPosition,
      effect.fieldKey,
      effect.maximumTargets,
      (terrain) => {
        const materialClass = terrain.obstacle.materialClass ?? 'mineral';
        const supportRule = TEAM_TERRAIN_SUPPORT_RULES[materialClass];
        const armourIndex = TEAM_TERRAIN_ARMOUR_ORDER.indexOf(
          terrain.obstacle.armourClass ?? 'fragile',
        );
        const maximumArmourIndex = TEAM_TERRAIN_ARMOUR_ORDER.indexOf(
          supportRule.maximumArmourClass,
        );
        return (
          terrain.obstacle.maximumDurability! < supportRule.maximumDurability ||
          armourIndex < maximumArmourIndex
        );
      },
    );
    for (const terrain of targets) {
      const materialClass = terrain.obstacle.materialClass ?? 'mineral';
      const supportRule = TEAM_TERRAIN_SUPPORT_RULES[materialClass];
      const effectiveAmount = Math.min(
        supportRule.maximumAmountPerEffect,
        Math.floor((effect.amount * supportRule.efficiencyBasisPoints) / 10000),
      );
      const maximumDurabilityBefore = terrain.obstacle.maximumDurability!;
      const durabilityBefore = terrain.obstacle.durability!;
      const maximumDurabilityAfter = Math.min(
        supportRule.maximumDurability,
        maximumDurabilityBefore + effectiveAmount,
      );
      const addedDurability = maximumDurabilityAfter - maximumDurabilityBefore;
      const durabilityAfter = Math.min(maximumDurabilityAfter, durabilityBefore + addedDurability);
      const armourClassBefore = terrain.obstacle.armourClass ?? 'fragile';
      const armourIndexBefore = TEAM_TERRAIN_ARMOUR_ORDER.indexOf(armourClassBefore);
      const maximumArmourIndex = TEAM_TERRAIN_ARMOUR_ORDER.indexOf(supportRule.maximumArmourClass);
      const armourIndexAfter = Math.min(maximumArmourIndex, armourIndexBefore + effect.armourSteps);
      const armourClassAfter = TEAM_TERRAIN_ARMOUR_ORDER[armourIndexAfter]!;
      const armourStepsApplied = armourIndexAfter - armourIndexBefore;
      if (addedDurability <= 0 && armourStepsApplied <= 0) continue;
      const updatedObstacle = Object.freeze({
        ...terrain.obstacle,
        maximumDurability: maximumDurabilityAfter,
        durability: durabilityAfter,
        armourClass: armourClassAfter,
      });
      replaceDynamicTerrainObstacle(terrain, updatedObstacle);
      emit({
        kind: 'terrain_reinforced',
        round: cast.round,
        tick: cast.impactTick,
        actionId: cast.actionId,
        actorId: cast.actor.combatantId,
        techniqueKey: cast.technique.key,
        obstacleId: updatedObstacle.obstacleId,
        fieldKey: terrain.fieldKey,
        requestedAmount: effect.amount,
        materialClass,
        materialEfficiencyBasisPoints: supportRule.efficiencyBasisPoints,
        materialAmountLimit: supportRule.maximumAmountPerEffect,
        effectiveAmount,
        maximumDurabilityLimit: supportRule.maximumDurability,
        armourClassLimit: supportRule.maximumArmourClass,
        addedDurability,
        durabilityBefore,
        durabilityAfter,
        maximumDurabilityBefore,
        maximumDurabilityAfter,
        armourClassBefore,
        armourClassAfter,
        armourStepsApplied,
      });
    }
  };

  const expireDynamicTerrain = (round: number, tick: number): void => {
    const expired = [...dynamicTerrainByObstacleId.values()]
      .filter((terrain) => terrain.expiresAfterRound <= round)
      .sort((left, right) => left.obstacle.obstacleId.localeCompare(right.obstacle.obstacleId));
    for (const terrain of expired) {
      removeDynamicTerrain(terrain, round, tick, 'expired', {
        actionId: null,
        actorId: null,
        techniqueKey: null,
      });
    }
  };

  const applyDynamicFieldEffects = (round: number, tick: number): void => {
    const terrain = [...dynamicTerrainByObstacleId.values()].sort((left, right) =>
      left.obstacle.obstacleId.localeCompare(right.obstacle.obstacleId),
    );
    const orderedCombatants = [...combatants].sort((left, right) =>
      left.combatantId.localeCompare(right.combatantId),
    );
    for (const activeTerrain of terrain) {
      const obstacle = activeTerrain.obstacle;
      const periodicDamage = obstacle.periodicDamage ?? 0;
      const periodicHealing = obstacle.periodicHealing ?? 0;
      if (periodicDamage <= 0 && periodicHealing <= 0) continue;
      for (const combatant of orderedCombatants) {
        if (
          combatant.health <= 0 ||
          !combatantInsideFieldEffect(obstacle, combatant, combatant.position)
        ) {
          continue;
        }
        if (periodicDamage > 0) {
          const statusResistanceBasisPoints = activeFieldResistanceBasisPoints(
            combatant,
            statusMap,
            'fieldDamageResistanceBasisPoints',
          );
          const matchedImmunityCapability = matchingCombatantCapability(
            combatant,
            obstacle.damageImmunityCapabilities,
          );
          const capabilityImmunityApplied = matchedImmunityCapability !== null;
          const fieldResistanceBasisPoints = capabilityImmunityApplied
            ? 10000
            : statusResistanceBasisPoints;
          const resistedAmount = Math.floor((periodicDamage * fieldResistanceBasisPoints) / 10000);
          const unresistedDamage = Math.max(0, periodicDamage - resistedAmount);
          const mitigatedDamage =
            unresistedDamage <= 0
              ? 0
              : input.balance
                ? mitigateCombatDamageV2(
                    unresistedDamage,
                    0,
                    balanceStepAtTick(round, tick),
                    input.balance,
                  )
                : unresistedDamage;
          const barrierAbsorbed = absorbTeamBarrier(combatant, mitigatedDamage);
          const healthBefore = combatant.health;
          combatant.health = Math.max(0, combatant.health - (mitigatedDamage - barrierAbsorbed));
          emit({
            kind: 'field_effect_applied',
            round,
            tick,
            obstacleId: obstacle.obstacleId,
            fieldKey: activeTerrain.fieldKey,
            sourceActorId: activeTerrain.sourceActorId,
            targetCombatantId: combatant.combatantId,
            effect: 'damage',
            rawAmount: periodicDamage,
            fieldResistanceBasisPoints,
            capabilityImmunityApplied,
            matchedImmunityCapability,
            resistedAmount,
            resolvedAmount: mitigatedDamage,
            barrierAbsorbed,
            healthBefore,
            healthAfter: combatant.health,
          });
          recordDefeated(round, combatant, tick, activeTerrain.sourceActorId);
          continue;
        }
        if (periodicHealing > 0) {
          const healthBefore = combatant.health;
          const amount = input.balance
            ? scaleCombatRecoveryV2(periodicHealing, balanceStepAtTick(round, tick), input.balance)
            : periodicHealing;
          combatant.health = Math.min(combatant.maximumHealth, combatant.health + amount);
          if (combatant.health === healthBefore) continue;
          emit({
            kind: 'field_effect_applied',
            round,
            tick,
            obstacleId: obstacle.obstacleId,
            fieldKey: activeTerrain.fieldKey,
            sourceActorId: activeTerrain.sourceActorId,
            targetCombatantId: combatant.combatantId,
            effect: 'healing',
            rawAmount: periodicHealing,
            fieldResistanceBasisPoints: 0,
            capabilityImmunityApplied: false,
            matchedImmunityCapability: null,
            resistedAmount: 0,
            resolvedAmount: amount,
            barrierAbsorbed: 0,
            healthBefore,
            healthAfter: combatant.health,
          });
        }
      }
    }
  };

  const forcedMovementDestination = (
    combatant: MutableTeamCombatant,
    origin: TeamBattlefieldPosition,
    directionTarget: TeamBattlefieldPosition,
    distanceMilliTiles: number,
    tick: number,
  ): ForcedMovementDestinationResult => {
    const directionDistance = battlefieldDistance(origin, directionTarget);
    if (directionDistance <= 0 || distanceMilliTiles <= 0) {
      return Object.freeze({ position: origin, collision: null });
    }
    const directionX = (directionTarget.xMilliTiles - origin.xMilliTiles) / directionDistance;
    const directionY = (directionTarget.yMilliTiles - origin.yMilliTiles) / directionDistance;
    let current = origin;
    let travelled = 0;
    let collision: ForcedMovementCollision | null = null;
    while (travelled < distanceMilliTiles) {
      const nextTravelled = Math.min(distanceMilliTiles, travelled + 250);
      const rawX = origin.xMilliTiles + directionX * nextTravelled;
      const rawY = origin.yMilliTiles + directionY * nextTravelled;
      const candidate = Object.freeze({
        xMilliTiles: clampBattlefieldCoordinate(rawX, battlefield.widthMilliTiles),
        yMilliTiles: clampBattlefieldCoordinate(rawY, battlefield.heightMilliTiles),
      });
      const obstacleCollision = firstMovementBlockingObstacle(current, candidate, obstacles);
      if (obstacleCollision) {
        const contact = segmentPointAt(current, candidate, obstacleCollision.progress);
        if (
          positionIsAvailableAtTick(
            contact,
            combatant.combatantId,
            combatants,
            movementReservations,
            tick,
            obstacles,
          ) &&
          !movementStepSwapsWithReservation(
            current,
            contact,
            combatant.combatantId,
            combatants,
            movementReservations,
            tick,
          )
        ) {
          current = contact;
        }
        collision = Object.freeze({ kind: 'obstacle', obstacle: obstacleCollision.obstacle });
        break;
      }
      if (
        !positionIsAvailableAtTick(
          candidate,
          combatant.combatantId,
          combatants,
          movementReservations,
          tick,
          obstacles,
        ) ||
        movementStepSwapsWithReservation(
          current,
          candidate,
          combatant.combatantId,
          combatants,
          movementReservations,
          tick,
        )
      ) {
        break;
      }
      const hitBattlefieldEdge =
        rawX < 450 ||
        rawX > battlefield.widthMilliTiles - 450 ||
        rawY < 450 ||
        rawY > battlefield.heightMilliTiles - 450;
      if (
        candidate.xMilliTiles === current.xMilliTiles &&
        candidate.yMilliTiles === current.yMilliTiles
      ) {
        if (hitBattlefieldEdge) {
          collision = Object.freeze({ kind: 'battlefield_edge', obstacle: null });
        }
        break;
      }
      current = candidate;
      travelled = nextTravelled;
      if (hitBattlefieldEdge) {
        collision = Object.freeze({ kind: 'battlefield_edge', obstacle: null });
        break;
      }
    }
    return Object.freeze({ position: current, collision });
  };

  const applyForcedMovement = (
    cast: PendingTeamCast,
    effect: Extract<TeamTechniqueEffect, { readonly kind: 'force_movement' }>,
    target: MutableTeamCombatant,
    aimPosition: TeamBattlefieldPosition,
  ): void => {
    if (target.health <= 0) return;
    synchronizeCombatantPositionsAtTick(cast.impactTick);
    const from = Object.freeze({ ...target.position });
    const targetActiveMovement = activeMovementByCombatantId.get(target.combatantId) ?? null;
    const window = targetActiveMovement
      ? {
          movementWindowId: targetActiveMovement.movementWindowId,
          round: targetActiveMovement.round,
          completedAtTick: targetActiveMovement.movementWindowCompletedAtTick,
        }
      : activeMovementWindowAtTick(cast.impactTick);

    interruptActiveMovement(
      target.combatantId,
      window?.round ?? cast.round,
      cast.impactTick,
      'forced_displacement',
      cast.actor.combatantId,
      null,
      { reserveStopPosition: false, replan: false },
    );
    interruptActiveCast(
      target.combatantId,
      cast.round,
      cast.impactTick,
      'forced_displacement',
      cast.actor.combatantId,
      null,
    );

    if (window) {
      for (let tick = cast.impactTick; tick <= window.completedAtTick; tick += 1) {
        const reservations = movementReservations.get(tick);
        reservations?.delete(target.combatantId);
        if (reservations?.size === 0) movementReservations.delete(tick);
      }
    }

    const directionTarget =
      effect.mode === 'push'
        ? Object.freeze({
            xMilliTiles: from.xMilliTiles + (from.xMilliTiles - cast.actor.position.xMilliTiles),
            yMilliTiles: from.yMilliTiles + (from.yMilliTiles - cast.actor.position.yMilliTiles),
          })
        : effect.mode === 'pull'
          ? cast.actor.position
          : aimPosition;
    const massAdjustedDistanceMilliTiles = massAdjustedForcedMovementDistance(
      effect.mode,
      effect.distanceMilliTiles,
      target.massMilliUnits,
    );
    const destination = forcedMovementDestination(
      target,
      from,
      directionTarget,
      massAdjustedDistanceMilliTiles,
      cast.impactTick,
    );
    const to = destination.position;
    const actualDistanceMilliTiles = battlefieldDistance(from, to);
    const impactDistanceMilliTiles = Math.max(
      0,
      massAdjustedDistanceMilliTiles - actualDistanceMilliTiles,
    );
    const round = window?.round ?? cast.round;
    target.position = to;
    reserveBattlefieldPosition(movementReservations, cast.impactTick, target.combatantId, to);
    if (window) {
      for (let tick = cast.impactTick + 1; tick <= window.completedAtTick; tick += 1) {
        reserveBattlefieldPosition(movementReservations, tick, target.combatantId, to);
      }
    }
    emit({
      kind: 'forced_movement_applied',
      round,
      actionId: cast.actionId,
      actorId: cast.actor.combatantId,
      combatantId: target.combatantId,
      techniqueKey: cast.technique.key,
      tick: cast.impactTick,
      mode: effect.mode,
      requestedDistanceMilliTiles: effect.distanceMilliTiles,
      massAdjustedDistanceMilliTiles,
      combatantMassMilliUnits: target.massMilliUnits,
      actualDistanceMilliTiles,
      from,
      to,
      blocked: actualDistanceMilliTiles < massAdjustedDistanceMilliTiles,
      movementWindowId: window?.movementWindowId ?? null,
    });
    if (destination.collision && impactDistanceMilliTiles > 0) {
      const obstacleMassMilliUnits =
        destination.collision.obstacle?.massMilliUnits ??
        (destination.collision.kind === 'battlefield_edge'
          ? TEAM_BATTLEFIELD_EDGE_MASS_MILLI_UNITS
          : 1000);
      const rawDamage = Math.min(
        TEAM_MAXIMUM_COLLISION_RAW_DAMAGE,
        Math.max(
          1,
          Math.floor(
            (impactDistanceMilliTiles * obstacleMassMilliUnits) / TEAM_COLLISION_DAMAGE_DIVISOR,
          ),
        ),
      );
      const targetDefence = effectiveStat(target, 'defence', statusMap);
      const mitigatedDamage = input.balance
        ? mitigateCombatDamageV2(
            rawDamage,
            targetDefence,
            balanceStepAtTick(round, cast.impactTick),
            input.balance,
          )
        : Math.max(1, rawDamage - targetDefence);
      const barrierAbsorbed = absorbTeamBarrier(target, mitigatedDamage);
      const healthBefore = target.health;
      target.health = Math.max(0, target.health - (mitigatedDamage - barrierAbsorbed));
      emit({
        kind: 'collision_damage_applied',
        round,
        tick: cast.impactTick,
        actionId: cast.actionId,
        actorId: cast.actor.combatantId,
        combatantId: target.combatantId,
        techniqueKey: cast.technique.key,
        collisionKind: destination.collision.kind,
        obstacleId: destination.collision.obstacle?.obstacleId ?? null,
        obstacleMaterialClass: destination.collision.obstacle?.materialClass ?? null,
        obstacleMassMilliUnits,
        combatantMassMilliUnits: target.massMilliUnits,
        requestedDistanceMilliTiles: effect.distanceMilliTiles,
        massAdjustedDistanceMilliTiles,
        actualDistanceMilliTiles,
        impactDistanceMilliTiles,
        impactPosition: to,
        rawDamage,
        mitigatedDamage,
        barrierAbsorbed,
        healthBefore,
        healthAfter: target.health,
      });
      const collisionObstacleId = destination.collision.obstacle?.obstacleId ?? null;
      const collidedTerrain = collisionObstacleId
        ? dynamicTerrainByObstacleId.get(collisionObstacleId)
        : undefined;
      if (collidedTerrain?.obstacle.durability !== undefined) {
        const reciprocalRawDamage = Math.min(
          TEAM_MAXIMUM_COLLISION_RAW_DAMAGE,
          Math.max(
            1,
            Math.floor(
              (impactDistanceMilliTiles * target.massMilliUnits) / TEAM_COLLISION_DAMAGE_DIVISOR,
            ),
          ),
        );
        applyTerrainStructuralDamage({
          terrain: collidedTerrain,
          round,
          tick: cast.impactTick,
          actionId: cast.actionId,
          actorId: cast.actor.combatantId,
          techniqueKey: cast.technique.key,
          rawDamage: reciprocalRawDamage,
          armourPenetration: 0,
          structuralTags: Object.freeze(['structural.impact']),
          source: 'collision',
          collisionCombatantId: target.combatantId,
        });
      }
      recordDefeated(round, target, cast.impactTick, cast.actor.combatantId);
    }
    if (window) {
      replanActiveMovements(
        window.movementWindowId,
        window.round,
        cast.impactTick,
        target.combatantId,
        'forced_displacement',
        null,
      );
    }
  };

  const recordDefeated = (
    round: number,
    combatant: MutableTeamCombatant,
    defeatedAtTick = currentTick,
    sourceCombatantId: string | null = null,
  ): void => {
    if (combatant.health > 0 || combatant.defeatedEventRecorded) return;
    combatant.defeatedEventRecorded = true;
    interruptActiveCast(
      combatant.combatantId,
      round,
      defeatedAtTick,
      'defeated',
      sourceCombatantId,
      null,
    );
    interruptActiveMovement(
      combatant.combatantId,
      round,
      defeatedAtTick,
      'defeated',
      sourceCombatantId,
      null,
    );
    emit({
      kind: 'combatant_defeated',
      round,
      combatantId: combatant.combatantId,
      side: combatant.side,
    });
  };

  const emitProjectileLaunch = (cast: PendingTeamCast): void => {
    const projectile = cast.projectile;
    if (!projectile || cast.projectileLaunched || cast.interrupted) return;
    cast.projectileLaunched = true;
    if (activeCastByActorId.get(cast.actor.combatantId) === cast) {
      activeCastByActorId.delete(cast.actor.combatantId);
    }
    emit({
      kind: 'projectile_launched',
      round: cast.round,
      projectileId: projectile.projectileId,
      actionId: cast.actionId,
      actorId: cast.actor.combatantId,
      techniqueKey: cast.technique.key,
      intendedTargetId: projectile.intendedTargetId,
      origin: projectile.origin,
      destination: projectile.destination,
      launchedAtTick: projectile.launchedAtTick,
      expectedImpactTick: projectile.maximumImpactTick,
      speedMilliTilesPerTick: projectile.speedMilliTilesPerTick,
      radiusMilliTiles: projectile.radiusMilliTiles,
      collisionMode: projectile.collisionMode,
    });
  };

  const synchronizeCombatantPositionsAtTick = (tick: number): void => {
    for (const combatant of combatants) {
      combatant.position = battlefieldPositionAtTick(combatant, movementReservations, tick);
    }
  };

  const processProjectileStep = (cast: PendingTeamCast): void => {
    const projectile = cast.projectile;
    if (!projectile || !cast.projectileLaunched || cast.impactResolved) return;
    const step = projectile.path[projectile.nextStepIndex];
    if (!step) return;
    synchronizeCombatantPositionsAtTick(step.tick);
    const segmentStart =
      projectile.nextStepIndex === 0
        ? projectile.origin
        : projectile.path[projectile.nextStepIndex - 1]!.position;
    const terrainHits = obstacles
      .filter((obstacle) => obstacle.blocksProjectiles)
      .map((obstacle) => ({
        kind: 'terrain' as const,
        id: obstacle.obstacleId,
        obstacle,
        target: null,
        progress: segmentCircleFirstIntersection(
          segmentStart,
          step.position,
          obstacle.center,
          obstacle.radiusMilliTiles + projectile.radiusMilliTiles,
        ),
      }))
      .filter((entry): entry is typeof entry & { progress: number } => entry.progress !== null);
    const targetHits = combatants
      .filter(
        (combatant) =>
          combatant.health > 0 &&
          combatant.combatantId !== cast.actor.combatantId &&
          (projectile.collisionMode === 'target_only'
            ? combatant.combatantId === projectile.intendedTargetId
            : combatant.side !== cast.actor.side),
      )
      .sort((left, right) => left.combatantId.localeCompare(right.combatantId))
      .map((combatant) => ({
        kind: 'combatant' as const,
        id: combatant.combatantId,
        obstacle: null,
        target: combatant,
        progress: segmentCircleFirstIntersection(
          segmentStart,
          step.position,
          combatant.position,
          projectile.radiusMilliTiles + 350,
        ),
      }))
      .filter((entry): entry is typeof entry & { progress: number } => entry.progress !== null);
    const collision = [...terrainHits, ...targetHits].sort(
      (left, right) =>
        left.progress - right.progress ||
        (left.kind === right.kind
          ? left.id.localeCompare(right.id)
          : left.kind === 'terrain'
            ? -1
            : 1),
    )[0];
    projectile.nextStepIndex += 1;
    if (!collision && projectile.nextStepIndex < projectile.path.length) return;
    projectile.collisionTargetId = collision?.target?.combatantId ?? null;
    projectile.collisionObstacleId = collision?.obstacle?.obstacleId ?? null;
    projectile.collisionPosition = collision
      ? segmentPointAt(segmentStart, step.position, collision.progress)
      : step.position;
    cast.impactTick = step.tick;
    resolveCastImpact(cast);
  };

  const resolveCastImpact = (cast: PendingTeamCast): void => {
    if (cast.interrupted) {
      cast.impactResolved = true;
      return;
    }
    const actor = cast.actor;
    if (actor.health <= 0 && !cast.projectileLaunched) {
      interruptActiveCast(actor.combatantId, cast.round, cast.impactTick, 'defeated', null, null);
      cast.impactResolved = true;
      return;
    }
    if (
      isFriendlyTargetPattern(cast.technique.targetPattern) &&
      !teamTechniqueIsUseful(
        actor,
        cast.technique,
        cast.preference,
        combatants,
        statusMap,
        false,
        obstacles,
        battlefield,
      )
    ) {
      interruptActiveCast(
        actor.combatantId,
        cast.round,
        cast.impactTick,
        'no_longer_useful',
        null,
        null,
      );
      cast.impactResolved = true;
      return;
    }
    let finalPlan: TeamSpatialTargetPlan | null;
    if (cast.projectile) {
      const projectile = cast.projectile;
      const travelledPath = projectile.path
        .slice(0, projectile.nextStepIndex)
        .map((step, index, path) =>
          index === path.length - 1
            ? Object.freeze({ tick: step.tick, position: projectile.collisionPosition })
            : step,
        );
      emit({
        kind: 'projectile_travelled',
        round: cast.round,
        projectileId: projectile.projectileId,
        actionId: cast.actionId,
        actorId: actor.combatantId,
        techniqueKey: cast.technique.key,
        startedAtTick: projectile.launchedAtTick,
        completedAtTick: cast.impactTick,
        path: Object.freeze(travelledPath),
      });
      emit({
        kind: 'projectile_collided',
        round: cast.round,
        projectileId: projectile.projectileId,
        actionId: cast.actionId,
        actorId: actor.combatantId,
        techniqueKey: cast.technique.key,
        tick: cast.impactTick,
        position: projectile.collisionPosition,
        intendedTargetId: projectile.intendedTargetId,
        targetCombatantId: projectile.collisionTargetId,
        obstacleId: projectile.collisionObstacleId,
        intercepted:
          projectile.collisionTargetId !== null &&
          projectile.collisionTargetId !== projectile.intendedTargetId,
      });
      const collisionTarget =
        combatants.find(
          (combatant) =>
            combatant.combatantId === projectile.collisionTargetId && combatant.health > 0,
        ) ?? null;
      emit({
        kind: 'projectile_impacted',
        round: cast.round,
        projectileId: projectile.projectileId,
        actionId: cast.actionId,
        actorId: actor.combatantId,
        techniqueKey: cast.technique.key,
        tick: cast.impactTick,
        position: projectile.collisionPosition,
        targetCombatantId: collisionTarget?.combatantId ?? null,
        obstacleId: projectile.collisionObstacleId,
      });
      finalPlan = collisionTarget
        ? Object.freeze({
            primaryTarget: collisionTarget,
            aimPosition: Object.freeze({ ...projectile.collisionPosition }),
            targets: Object.freeze([collisionTarget]),
          })
        : projectile.collisionObstacleId !== null &&
            cast.technique.effects.some((effect) => effect.kind === 'damage_obstacle')
          ? Object.freeze({
              primaryTarget: null,
              aimPosition: Object.freeze({ ...projectile.collisionPosition }),
              targets: Object.freeze([]),
            })
          : null;
    } else {
      finalPlan = finalizeSpatialTargetPlan(
        actor,
        cast.technique,
        cast.preference,
        combatants,
        cast.planned,
        obstacles,
      );
    }
    const technique = cast.technique;
    const mutatesTerrain = techniqueMutatesTerrain(technique);
    if (!finalPlan || (finalPlan.targets.length === 0 && !mutatesTerrain)) {
      if (!cast.projectile) {
        interruptActiveCast(
          actor.combatantId,
          cast.round,
          cast.impactTick,
          'target_lost',
          null,
          null,
        );
      }
      cast.impactResolved = true;
      return;
    }
    cast.impactResolved = true;
    const targets = finalPlan.targets;
    const spatial = resolvedTechniqueSpatialProfile(technique);
    emit({
      kind: 'technique_used',
      round: cast.round,
      actionId: cast.actionId,
      actorId: actor.combatantId,
      techniqueKey: technique.key,
      behaviorProfileKey: actor.behaviorProfileKey,
      utilityScore: cast.utilityScore,
      targetIds: Object.freeze(targets.map((target) => target.combatantId)),
      energyBefore: cast.energyBefore,
      energyAfter: cast.energyAfter,
      spatialProfileKey: technique.spatialProfileKey ?? 'spatial.legacy_unbounded',
      spatial,
      primaryTargetId: finalPlan.primaryTarget?.combatantId ?? null,
      aimPosition: Object.freeze({ ...finalPlan.aimPosition }),
      castStartedAtTick: cast.startedAtTick,
      launchTick: cast.launchTick,
      impactTick: cast.impactTick,
      recoveryCompletedAtTick: cast.recoveryCompletedAtTick,
    });

    const hitTargets: MutableTeamCombatant[] = [];
    const accuracy = isFriendlyTargetPattern(technique.targetPattern)
      ? input.rules.accuracyScale
      : effectiveAccuracy(actor, technique, statusMap);
    for (const target of targets) {
      const roll = random.nextInteger(input.rules.accuracyScale);
      randomRollsConsumed += 1;
      const hit = roll < accuracy;
      emit({
        kind: 'target_roll',
        round: cast.round,
        actorId: actor.combatantId,
        targetId: target.combatantId,
        techniqueKey: technique.key,
        accuracyBasisPoints: accuracy,
        roll,
        hit,
      });
      if (hit) hitTargets.push(target);
    }

    for (const [effectIndex, effect] of technique.effects.entries()) {
      if (effect.kind === 'create_obstacle') {
        applyCreateObstacle(cast, effect, finalPlan.aimPosition, effectIndex);
        continue;
      }
      if (effect.kind === 'destroy_obstacle') {
        applyDestroyObstacle(cast, effect, finalPlan.aimPosition);
        continue;
      }
      if (effect.kind === 'damage_obstacle') {
        applyDamageObstacle(
          cast,
          effect,
          finalPlan.aimPosition,
          cast.projectile?.collisionObstacleId ?? null,
        );
        continue;
      }
      if (effect.kind === 'repair_obstacle') {
        applyRepairObstacle(cast, effect, finalPlan.aimPosition);
        continue;
      }
      if (effect.kind === 'reinforce_obstacle') {
        applyReinforceObstacle(cast, effect, finalPlan.aimPosition);
        continue;
      }
      if (effect.kind === 'force_movement' && effect.targetPattern === 'self') {
        if (hitTargets.length > 0) {
          applyForcedMovement(cast, effect, actor, finalPlan.aimPosition);
        }
        continue;
      }
      for (const target of hitTargets) {
        if (target.health <= 0 && effect.kind !== 'heal') continue;
        if (effect.kind === 'deal_damage') {
          const rawDamage = Math.floor(
            (effectiveStat(actor, 'attack', statusMap) * effect.power) / input.rules.statScale,
          );
          const targetDefence = effectiveStat(target, 'defence', statusMap);
          const mitigatedDamage = input.balance
            ? mitigateCombatDamageV2(
                rawDamage,
                targetDefence,
                balanceStepAtTick(cast.round, cast.impactTick),
                input.balance,
              )
            : Math.max(1, rawDamage - targetDefence);
          const barrierAbsorbed = absorbTeamBarrier(target, mitigatedDamage);
          const healthBefore = target.health;
          target.health = Math.max(0, target.health - (mitigatedDamage - barrierAbsorbed));
          emit({
            kind: 'damage_applied',
            round: cast.round,
            sourceCombatantId: actor.combatantId,
            targetCombatantId: target.combatantId,
            techniqueKey: technique.key,
            statusKey: null,
            rawDamage,
            mitigatedDamage,
            barrierAbsorbed,
            healthBefore,
            healthAfter: target.health,
          });
          recordDefeated(cast.round, target, cast.impactTick, actor.combatantId);
        } else if (effect.kind === 'heal') {
          if (target.health <= 0) continue;
          const before = target.health;
          const amount = input.balance
            ? scaleCombatRecoveryV2(
                effect.amount,
                balanceStepAtTick(cast.round, cast.impactTick),
                input.balance,
              )
            : effect.amount;
          target.health = Math.min(target.maximumHealth, before + amount);
          if (target.health !== before) {
            emit({
              kind: 'health_changed',
              round: cast.round,
              combatantId: target.combatantId,
              techniqueKey: technique.key,
              statusKey: null,
              before,
              after: target.health,
            });
          }
        } else if (effect.kind === 'add_barrier') {
          const before = target.barrier;
          const amount = input.balance
            ? scaleCombatRecoveryV2(
                effect.amount,
                balanceStepAtTick(cast.round, cast.impactTick),
                input.balance,
              )
            : effect.amount;
          const maximumBarrier = input.balance
            ? combatBarrierCapV2(target.maximumHealth, input.rules.maximumBarrier, input.balance)
            : input.rules.maximumBarrier;
          target.barrier = Math.min(maximumBarrier, before + amount);
          if (target.barrier !== before) {
            target.barrierProtectedFromDecay += target.barrier - before;
            emit({
              kind: 'barrier_changed',
              round: cast.round,
              combatantId: target.combatantId,
              techniqueKey: technique.key,
              before,
              after: target.barrier,
            });
          }
        } else if (effect.kind === 'force_movement') {
          applyForcedMovement(cast, effect, target, finalPlan.aimPosition);
        } else if (effect.kind === 'remove_status') {
          const active = target.statuses.get(effect.statusKey);
          if (!active) continue;
          target.statuses.delete(effect.statusKey);
          emit({
            kind: 'status_changed',
            round: cast.round,
            combatantId: target.combatantId,
            techniqueKey: technique.key,
            statusKey: effect.statusKey,
            change: 'removed',
            remainingRounds: 0,
            stacks: active.stacks,
          });
        } else {
          const statusChanceBasisPoints =
            target.side === actor.side
              ? effect.chanceBasisPoints
              : input.balance
                ? Math.max(
                    0,
                    Math.min(
                      input.rules.accuracyScale,
                      effect.chanceBasisPoints +
                        actor.statusChanceBonusBasisPoints -
                        target.statusResistanceBasisPoints,
                    ),
                  )
                : effect.chanceBasisPoints;
          const roll = random.nextInteger(input.rules.accuracyScale);
          randomRollsConsumed += 1;
          const applied = roll < statusChanceBasisPoints;
          emit({
            kind: 'status_roll',
            round: cast.round,
            actorId: actor.combatantId,
            targetId: target.combatantId,
            techniqueKey: technique.key,
            statusKey: effect.statusKey,
            chanceBasisPoints: statusChanceBasisPoints,
            roll,
            applied,
          });
          if (!applied) continue;
          const definition = statusMap.get(effect.statusKey)!;
          const active = target.statuses.get(effect.statusKey);
          const stacks = active
            ? definition.stackingMode === 'stack'
              ? Math.min(definition.maximumStacks, active.stacks + 1)
              : active.stacks
            : 1;
          const change = !active ? 'applied' : stacks > active.stacks ? 'stacked' : 'refreshed';
          const next: TeamActiveStatus = {
            statusKey: effect.statusKey,
            remainingRounds: definition.durationRounds,
            stacks,
          };
          target.statuses.set(effect.statusKey, next);
          emit({
            kind: 'status_changed',
            round: cast.round,
            combatantId: target.combatantId,
            techniqueKey: technique.key,
            statusKey: effect.statusKey,
            change,
            remainingRounds: next.remainingRounds,
            stacks: next.stacks,
          });
          if (definition.interruptsCasting === true) {
            interruptActiveCast(
              target.combatantId,
              cast.round,
              cast.impactTick,
              'status',
              actor.combatantId,
              effect.statusKey,
            );
          }
          if (definition.interruptsMovement === true) {
            interruptActiveMovement(
              target.combatantId,
              cast.round,
              cast.impactTick,
              'status',
              actor.combatantId,
              effect.statusKey,
            );
          }
        }
      }
    }
    if (activeCastByActorId.get(actor.combatantId) === cast) {
      activeCastByActorId.delete(actor.combatantId);
    }
  };

  const emitCastRecovery = (cast: PendingTeamCast): void => {
    if (cast.recoveryEmitted) return;
    cast.recoveryEmitted = true;
    emit({
      kind: 'recovery_completed',
      round: cast.round,
      actionId: cast.actionId,
      actorId: cast.actor.combatantId,
      techniqueKey: cast.technique.key,
      tick: cast.recoveryCompletedAtTick,
      interrupted: cast.interrupted,
    });
  };

  const drainScheduledCasts = (throughTick: number): void => {
    while (true) {
      const scheduled = pendingCasts
        .flatMap((cast) => {
          const candidates: {
            readonly cast: PendingTeamCast;
            readonly tick: number;
            readonly phase: 'impact' | 'launch' | 'projectile_step' | 'recovery';
          }[] = [];
          if (cast.projectile && !cast.projectileLaunched && !cast.interrupted) {
            candidates.push({ cast, tick: cast.launchTick, phase: 'launch' });
          }
          if (cast.projectile && cast.projectileLaunched && !cast.impactResolved) {
            const nextStep = cast.projectile.path[cast.projectile.nextStepIndex];
            if (nextStep) candidates.push({ cast, tick: nextStep.tick, phase: 'projectile_step' });
          } else if (!cast.impactResolved) {
            candidates.push({ cast, tick: cast.impactTick, phase: 'impact' });
          }
          if (!cast.recoveryEmitted && (cast.impactResolved || cast.interrupted)) {
            candidates.push({ cast, tick: cast.recoveryCompletedAtTick, phase: 'recovery' });
          }
          return candidates;
        })
        .sort(
          (left, right) =>
            left.tick - right.tick ||
            { impact: 0, launch: 1, projectile_step: 2, recovery: 3 }[left.phase] -
              { impact: 0, launch: 1, projectile_step: 2, recovery: 3 }[right.phase] ||
            left.cast.actionId.localeCompare(right.cast.actionId),
        )[0];
      if (!scheduled || scheduled.tick > throughTick) return;
      currentTick = Math.max(currentTick, scheduled.tick);
      if (scheduled.phase === 'impact') {
        synchronizeCombatantPositionsAtTick(scheduled.tick);
        resolveCastImpact(scheduled.cast);
      } else if (scheduled.phase === 'launch') emitProjectileLaunch(scheduled.cast);
      else if (scheduled.phase === 'projectile_step') processProjectileStep(scheduled.cast);
      else emitCastRecovery(scheduled.cast);
    }
  };
  const teamDefeated = (side: TeamSide): boolean =>
    combatants
      .filter((combatant) => combatant.side === side)
      .every((combatant) => combatant.health <= 0);

  emit({
    kind: 'battle_started',
    battleId: input.battleId,
    seed: input.seed,
    rulesetVersion: input.rulesetVersion,
    mode: input.mode,
    alphaController: teams[0]!.controller,
    alphaOwnerId: teams[0]!.ownerId,
    betaController: teams[1]!.controller,
    betaOwnerId: teams[1]!.ownerId,
    alphaTacticKey: teams[0]!.tacticKey ?? 'balanced',
    betaTacticKey: teams[1]!.tacticKey ?? 'balanced',
    alphaCombatantIds: Object.freeze(
      combatants
        .filter((combatant) => combatant.side === 'alpha')
        .map((combatant) => combatant.combatantId)
        .sort(),
    ),
    betaCombatantIds: Object.freeze(
      combatants
        .filter((combatant) => combatant.side === 'beta')
        .map((combatant) => combatant.combatantId)
        .sort(),
    ),
    battlefield,
    deployments: Object.freeze(
      combatants
        .map((combatant) =>
          Object.freeze({
            combatantId: combatant.combatantId,
            side: combatant.side,
            slotKey: combatant.deploymentSlot,
            behaviorProfileKey: combatant.behaviorProfileKey,
            position: Object.freeze({ ...combatant.position }),
          }),
        )
        .sort((left, right) => left.combatantId.localeCompare(right.combatantId)),
    ),
    obstacles,
    tickRatePerSecond: 10,
    timelineMode: continuousTimeline ? 'continuous' : 'rounds',
  });

  let winnerSide: TeamSide | null = null;
  let reason: TeamBattleResult['reason'] = continuousTimeline ? 'decision' : 'maximum_rounds';
  let roundsCompleted = 0;
  const maximumDecisionWindows = continuousTimeline
    ? Number.MAX_SAFE_INTEGER
    : input.rules.maximumRounds;
  for (
    let round = 1;
    round <= maximumDecisionWindows &&
    (!continuousTimeline || currentTick < maximumSimulationTicks);
    round += 1
  ) {
    roundsCompleted = round;
    const livingCombatants = combatants.filter((combatant) => combatant.health > 0);
    if (livingCombatants.length === 0) {
      winnerSide = null;
      reason = 'team_defeated';
      break;
    }
    const earliestReadyTick = Math.min(
      ...livingCombatants.map((combatant) => combatant.readyAtTick),
    );
    const roundStartingTick =
      round === 1 ? currentTick : Math.max(currentTick + 1, earliestReadyTick);
    drainScheduledCasts(roundStartingTick);
    const availabilityTime = continuousTimeline ? currentTick + 1 : round;
    currentTick = Math.max(currentTick, roundStartingTick);
    if (teamDefeated('alpha') || teamDefeated('beta')) {
      winnerSide =
        teamDefeated('alpha') && teamDefeated('beta')
          ? null
          : teamDefeated('alpha')
            ? 'beta'
            : 'alpha';
      reason = 'team_defeated';
      break;
    }
    const energyIntervals = continuousTimeline
      ? Math.floor((roundStartingTick - lastEnergyRegenerationTick) / upkeepIntervalTicks)
      : round > 1
        ? 1
        : 0;
    if (energyIntervals > 0 && input.rules.energyPerRound > 0) {
      if (continuousTimeline) lastEnergyRegenerationTick += energyIntervals * upkeepIntervalTicks;
      for (const combatant of [...combatants].sort((left, right) =>
        left.combatantId.localeCompare(right.combatantId),
      )) {
        if (combatant.health <= 0) continue;
        const before = combatant.energy;
        combatant.energy = Math.min(
          input.rules.maximumEnergy,
          before + input.rules.energyPerRound * energyIntervals,
        );
        if (combatant.energy !== before) {
          emit({
            kind: 'energy_changed',
            round,
            combatantId: combatant.combatantId,
            before,
            after: combatant.energy,
            source: 'round_regeneration',
          });
        }
      }
    }

    const selected = new Map<
      string,
      { technique: TeamTechniqueDefinition | null; preference: TeamTargetPreference }
    >();
    for (const combatant of combatants) {
      const selection =
        combatant.readyAtTick <= roundStartingTick
          ? selectTeamTechnique(
              combatant,
              availabilityTime,
              techniqueMap,
              statusMap,
              input.rules,
              combatants,
              true,
              obstacles,
              battlefield,
            )
          : null;
      selected.set(combatant.combatantId, {
        technique: selection?.technique ?? null,
        preference: selection?.preference ?? 'lowest_id',
      });
    }

    const initiativeOrder = () =>
      [...combatants].sort((left, right) => {
        const leftTechnique = selected.get(left.combatantId)!.technique;
        const rightTechnique = selected.get(right.combatantId)!.technique;
        const leftInitiative =
          effectiveStat(left, 'speed', statusMap) + (leftTechnique?.priority ?? -1000);
        const rightInitiative =
          effectiveStat(right, 'speed', statusMap) + (rightTechnique?.priority ?? -1000);
        if (leftInitiative !== rightInitiative) return rightInitiative - leftInitiative;
        if (left.side !== right.side) {
          const preferredSide: TeamSide =
            initiativeTieBreak(input.seed, round, 'initiative-side') % 2 === 0 ? 'alpha' : 'beta';
          return left.side === preferredSide ? -1 : 1;
        }
        return (
          initiativeTieBreak(input.seed, round, left.combatantId) -
            initiativeTieBreak(input.seed, round, right.combatantId) ||
          left.combatantId.localeCompare(right.combatantId)
        );
      });
    let order = initiativeOrder();
    const reservedSupportPlans = new Set<string>();
    for (const actor of order) {
      let selection = selected.get(actor.combatantId)!;
      const excludedTechniqueKeys = new Set<string>();
      while (selection.technique) {
        const signature = exclusiveSupportReservationSignature(
          actor,
          selection.technique,
          selection.preference,
          combatants,
          statusMap,
          obstacles,
          battlefield,
        );
        if (!signature || !reservedSupportPlans.has(signature)) {
          if (signature) reservedSupportPlans.add(signature);
          break;
        }
        excludedTechniqueKeys.add(selection.technique.key);
        const replacement = selectTeamTechnique(
          actor,
          availabilityTime,
          techniqueMap,
          statusMap,
          input.rules,
          combatants,
          true,
          obstacles,
          battlefield,
          excludedTechniqueKeys,
        );
        selection = {
          technique: replacement?.technique ?? null,
          preference: replacement?.preference ?? selection.preference,
        };
        selected.set(actor.combatantId, selection);
      }
    }
    order = initiativeOrder();
    const movementWindowId = `${input.battleId}:round:${round}:movement`;
    emit({
      kind: 'round_started',
      round,
      startingTick: roundStartingTick,
      actionOrder: Object.freeze(order.map((combatant) => combatant.combatantId)),
    });
    const intentions: PlannedRoundAction[] = order.map((actor, orderIndex) => {
      if (actor.health <= 0) {
        return {
          actor,
          orderIndex,
          technique: null,
          preference: 'lowest_id',
          plannedTargets: null,
          movement: null,
          waitReason: 'defeated',
        };
      }
      if (actor.readyAtTick > roundStartingTick) {
        return {
          actor,
          orderIndex,
          technique: null,
          preference: 'lowest_id',
          plannedTargets: null,
          movement: null,
          waitReason: 'recovering',
        };
      }
      const selection = selected.get(actor.combatantId)!;
      if (!selection.technique) {
        return {
          actor,
          orderIndex,
          technique: null,
          preference: selection.preference,
          plannedTargets: null,
          movement: null,
          waitReason: 'no_legal_technique',
        };
      }
      const plannedTargets = chooseSpatialTargetPlan(
        actor,
        selection.technique,
        selection.preference,
        combatants,
        true,
        obstacles,
        battlefield,
      );
      if (
        !plannedTargets ||
        (plannedTargets.targets.length === 0 && !techniqueMutatesTerrain(selection.technique))
      ) {
        return {
          actor,
          orderIndex,
          technique: selection.technique,
          preference: selection.preference,
          plannedTargets: null,
          movement: null,
          waitReason: 'no_spatial_target',
        };
      }
      return {
        actor,
        orderIndex,
        technique: selection.technique,
        preference: selection.preference,
        plannedTargets,
        movement: null,
        waitReason: null,
      };
    });

    const movementPlans = planConcurrentTeamMovements(
      intentions
        .filter(
          (
            intention,
          ): intention is PlannedRoundAction & {
            readonly technique: TeamTechniqueDefinition;
            readonly plannedTargets: TeamSpatialTargetPlan;
          } =>
            intention.technique !== null &&
            intention.plannedTargets !== null &&
            intention.waitReason === null,
        )
        .map((intention) => ({
          actor: intention.actor,
          orderIndex: intention.orderIndex,
          aimPosition: intention.plannedTargets.aimPosition,
          technique: intention.technique,
          effectiveSpeed: effectiveStat(intention.actor, 'speed', statusMap),
        })),
      combatants,
      movementReservations,
      roundStartingTick,
      obstacles,
      statusMap,
      battlefield,
    );
    const plannedActions: PlannedRoundAction[] = intentions.map((intention) => ({
      ...intention,
      movement: movementPlans.get(intention.actor.combatantId) ?? null,
    }));

    const movementActions = plannedActions
      .filter(
        (action): action is PlannedRoundAction & { readonly movement: TeamMovementPlan } =>
          action.movement !== null,
      )
      .sort(
        (left, right) =>
          left.movement.completedAtTick - right.movement.completedAtTick ||
          left.orderIndex - right.orderIndex,
      );
    const movementWindowCompletedAtTick = Math.max(
      roundStartingTick,
      ...movementActions.map((action) => action.movement.completedAtTick),
    );
    for (const action of movementActions) {
      const movementAffinity = movementAffinityEvidenceForPath(
        action.actor,
        action.movement.path,
        obstacles,
      );
      activeMovementByCombatantId.set(action.actor.combatantId, {
        round,
        combatant: action.actor,
        techniqueKey: action.technique!.key,
        technique: action.technique!,
        aimPosition: action.plannedTargets!.aimPosition,
        effectiveSpeed: effectiveStat(action.actor, 'speed', statusMap),
        movementWindowId,
        movementWindowCompletedAtTick,
        reservationPriority: action.orderIndex,
        plan: action.movement,
        interrupted: false,
      });
      emit({
        kind: 'combatant_moved',
        round,
        combatantId: action.actor.combatantId,
        techniqueKey: action.technique!.key,
        reason: 'technique_range',
        from: action.movement.from,
        to: action.movement.to,
        distanceMilliTiles: action.movement.distanceMilliTiles,
        durationTicks: action.movement.durationTicks,
        startedAtTick: action.movement.startedAtTick,
        completedAtTick: action.movement.completedAtTick,
        movementWindowId,
        reservationPriority: action.orderIndex,
        movementAffinityApplied: movementAffinity !== null,
        movementAffinityCapability: movementAffinity?.capability ?? null,
        movementAffinityObstacleId: movementAffinity?.obstacleId ?? null,
        movementAffinitySpeedBasisPoints: movementAffinity?.speedBasisPoints ?? null,
        path: action.movement.path,
      });
    }
    for (const action of plannedActions) {
      if (action.movement) action.actor.position = action.movement.to;
    }
    currentTick = movementWindowCompletedAtTick;
    drainScheduledCasts(currentTick);
    for (const action of plannedActions) {
      if (action.movement) {
        action.actor.position = battlefieldPositionAtTick(
          action.actor,
          movementReservations,
          currentTick,
        );
      }
    }
    for (const action of movementActions) {
      const active = activeMovementByCombatantId.get(action.actor.combatantId);
      if (active && active.plan.completedAtTick <= currentTick) {
        activeMovementByCombatantId.delete(action.actor.combatantId);
      }
    }

    const liveReservedSupportPlans = new Set<string>();
    for (const action of plannedActions.sort((left, right) => left.orderIndex - right.orderIndex)) {
      const actor = action.actor;
      if (action.waitReason || !action.technique || !action.plannedTargets) {
        const waitReason = action.waitReason ?? 'no_legal_technique';
        const waitDiagnostics =
          waitReason === 'no_legal_technique'
            ? teamTechniqueWaitDiagnostics(
                actor,
                availabilityTime,
                techniqueMap,
                statusMap,
                combatants,
                false,
                obstacles,
                battlefield,
              )
            : EMPTY_TEAM_WAIT_DIAGNOSTICS;
        emit({
          kind: 'combatant_waited',
          round,
          tick: currentTick,
          combatantId: actor.combatantId,
          reason: waitReason,
          ...waitDiagnostics,
        });
        if (action.waitReason !== 'recovering' && actor.health > 0) {
          actor.readyAtTick = Math.max(actor.readyAtTick, currentTick + 1);
        }
        continue;
      }
      if (actor.health <= 0) {
        emit({
          kind: 'combatant_waited',
          round,
          tick: currentTick,
          combatantId: actor.combatantId,
          reason: 'defeated',
          ...EMPTY_TEAM_WAIT_DIAGNOSTICS,
        });
        continue;
      }
      const excludedTechniqueKeys = new Set<string>();
      let liveSelection = selectTeamTechnique(
        actor,
        availabilityTime,
        techniqueMap,
        statusMap,
        input.rules,
        combatants,
        false,
        obstacles,
        battlefield,
      );
      while (liveSelection) {
        const signature = exclusiveSupportReservationSignature(
          actor,
          liveSelection.technique,
          liveSelection.preference,
          combatants,
          statusMap,
          obstacles,
          battlefield,
        );
        if (!signature || !liveReservedSupportPlans.has(signature)) {
          if (signature) liveReservedSupportPlans.add(signature);
          break;
        }
        excludedTechniqueKeys.add(liveSelection.technique.key);
        liveSelection = selectTeamTechnique(
          actor,
          availabilityTime,
          techniqueMap,
          statusMap,
          input.rules,
          combatants,
          false,
          obstacles,
          battlefield,
          excludedTechniqueKeys,
        );
      }
      if (!liveSelection) {
        const waitDiagnostics = teamTechniqueWaitDiagnostics(
          actor,
          availabilityTime,
          techniqueMap,
          statusMap,
          combatants,
          false,
          obstacles,
          battlefield,
        );
        emit({
          kind: 'combatant_waited',
          round,
          tick: currentTick,
          combatantId: actor.combatantId,
          reason: 'no_legal_technique',
          ...waitDiagnostics,
        });
        continue;
      }
      const finalPlan = chooseSpatialTargetPlan(
        actor,
        liveSelection.technique,
        liveSelection.preference,
        combatants,
        false,
        obstacles,
        battlefield,
      );
      if (
        !finalPlan ||
        (finalPlan.targets.length === 0 && !techniqueMutatesTerrain(liveSelection.technique))
      ) {
        emit({
          kind: 'combatant_waited',
          round,
          tick: currentTick,
          combatantId: actor.combatantId,
          reason: 'no_spatial_target',
          ...EMPTY_TEAM_WAIT_DIAGNOSTICS,
        });
        continue;
      }
      const spatial = resolvedTechniqueSpatialProfile(liveSelection.technique);
      const castStartedAtTick = currentTick;
      const launchTick = castStartedAtTick + spatial.castTicks;
      const actionId = `${input.battleId}:round:${round}:action:${String(actionSequence).padStart(4, '0')}`;
      actionSequence += 1;
      const projectile = planTeamProjectile(
        actionId,
        actor,
        liveSelection.technique,
        finalPlan,
        launchTick,
      );
      const impactTick = projectile?.maximumImpactTick ?? launchTick;
      const recoveryCompletedAtTick = impactTick + spatial.recoveryTicks;
      const energyBefore = actor.energy;
      actor.energy -= liveSelection.technique.energyCost;
      actor.availableRoundByTechnique.set(
        liveSelection.technique.key,
        continuousTimeline
          ? currentTick + liveSelection.technique.cooldownRounds * upkeepIntervalTicks + 1
          : round + liveSelection.technique.cooldownRounds + 1,
      );
      actor.readyAtTick = Math.max(currentTick + 1, recoveryCompletedAtTick);
      const cast: PendingTeamCast = {
        actionId,
        round,
        actor,
        technique: liveSelection.technique,
        preference: liveSelection.preference,
        utilityScore: liveSelection.utilityScore,
        planned: finalPlan,
        projectile,
        startedAtTick: castStartedAtTick,
        launchTick,
        impactTick,
        recoveryCompletedAtTick,
        energyBefore,
        energyAfter: actor.energy,
        interrupted: false,
        projectileLaunched: false,
        impactResolved: false,
        recoveryEmitted: false,
      };
      pendingCasts.push(cast);
      activeCastByActorId.set(actor.combatantId, cast);
      emit({
        kind: 'cast_started',
        round,
        actionId,
        actorId: actor.combatantId,
        techniqueKey: liveSelection.technique.key,
        behaviorProfileKey: actor.behaviorProfileKey,
        utilityScore: liveSelection.utilityScore,
        targetIds: Object.freeze(finalPlan.targets.map((target) => target.combatantId)),
        primaryTargetId: finalPlan.primaryTarget?.combatantId ?? null,
        aimPosition: Object.freeze({ ...finalPlan.aimPosition }),
        energyBefore,
        energyAfter: actor.energy,
        spatialProfileKey: liveSelection.technique.spatialProfileKey ?? 'spatial.legacy_unbounded',
        spatial,
        startedAtTick: castStartedAtTick,
        launchTick,
        impactTick,
        recoveryCompletedAtTick,
      });
      drainScheduledCasts(currentTick);
      if (teamDefeated('alpha') || teamDefeated('beta')) break;
    }

    if (teamDefeated('alpha') || teamDefeated('beta')) {
      winnerSide =
        teamDefeated('alpha') && teamDefeated('beta')
          ? null
          : teamDefeated('alpha')
            ? 'beta'
            : 'alpha';
      reason = 'team_defeated';
      break;
    }

    const upkeepTicks = continuousTimeline
      ? currentTick < nextUpkeepTick
        ? []
        : Array.from(
            { length: Math.floor((currentTick - nextUpkeepTick) / upkeepIntervalTicks) + 1 },
            (_, index) => nextUpkeepTick + index * upkeepIntervalTicks,
          )
      : [currentTick];
    for (const upkeepTick of upkeepTicks) {
      applyDynamicFieldEffects(round, upkeepTick);

      for (const combatant of [...combatants].sort((left, right) =>
        left.combatantId.localeCompare(right.combatantId),
      )) {
        if (combatant.health <= 0) continue;
        for (const active of [...combatant.statuses.values()].sort((left, right) =>
          left.statusKey.localeCompare(right.statusKey),
        )) {
          const definition = statusMap.get(active.statusKey)!;
          if (definition.periodicDamage > 0) {
            const rawAmount = definition.periodicDamage * active.stacks;
            const amount = input.balance
              ? mitigateCombatDamageV2(
                  rawAmount,
                  0,
                  balanceStepAtTick(round, upkeepTick),
                  input.balance,
                )
              : rawAmount;
            const barrierAbsorbed = absorbTeamBarrier(combatant, amount);
            const healthBefore = combatant.health;
            combatant.health = Math.max(0, combatant.health - (amount - barrierAbsorbed));
            emit({
              kind: 'damage_applied',
              round,
              sourceCombatantId: combatant.combatantId,
              targetCombatantId: combatant.combatantId,
              techniqueKey: null,
              statusKey: active.statusKey,
              rawDamage: rawAmount,
              mitigatedDamage: amount,
              barrierAbsorbed,
              healthBefore,
              healthAfter: combatant.health,
            });
            recordDefeated(round, combatant);
          }
          if (combatant.health > 0 && definition.periodicHealing > 0) {
            const before = combatant.health;
            const amount = input.balance
              ? scaleCombatRecoveryV2(
                  definition.periodicHealing * active.stacks,
                  balanceStepAtTick(round, upkeepTick),
                  input.balance,
                )
              : definition.periodicHealing * active.stacks;
            combatant.health = Math.min(combatant.maximumHealth, before + amount);
            if (combatant.health !== before) {
              emit({
                kind: 'health_changed',
                round,
                combatantId: combatant.combatantId,
                techniqueKey: null,
                statusKey: active.statusKey,
                before,
                after: combatant.health,
              });
            }
          }
          const current = combatant.statuses.get(active.statusKey);
          if (!current) continue;
          const remainingRounds = current.remainingRounds - 1;
          if (remainingRounds <= 0) {
            combatant.statuses.delete(active.statusKey);
            emit({
              kind: 'status_changed',
              round,
              combatantId: combatant.combatantId,
              techniqueKey: null,
              statusKey: active.statusKey,
              change: 'expired',
              remainingRounds: 0,
              stacks: current.stacks,
            });
          } else {
            combatant.statuses.set(active.statusKey, { ...current, remainingRounds });
          }
        }
        if (input.balance && combatant.barrier > 0) {
          const before = combatant.barrier;
          const protectedBarrier = Math.min(combatant.barrier, combatant.barrierProtectedFromDecay);
          const decayingBarrier = combatant.barrier - protectedBarrier;
          combatant.barrier =
            protectedBarrier + decayCombatBarrierV2(decayingBarrier, input.balance);
          if (combatant.barrier !== before) {
            emit({
              kind: 'barrier_changed',
              round,
              combatantId: combatant.combatantId,
              techniqueKey: 'system.barrier_decay',
              before,
              after: combatant.barrier,
            });
          }
        }
        combatant.barrierProtectedFromDecay = 0;
      }
      expireDynamicTerrain(continuousTimeline ? upkeepTick : round, upkeepTick);
    }
    if (continuousTimeline && upkeepTicks.length > 0) {
      nextUpkeepTick = upkeepTicks[upkeepTicks.length - 1]! + upkeepIntervalTicks;
    }
    if (teamDefeated('alpha') || teamDefeated('beta')) {
      winnerSide =
        teamDefeated('alpha') && teamDefeated('beta')
          ? null
          : teamDefeated('alpha')
            ? 'beta'
            : 'alpha';
      reason = 'team_defeated';
      break;
    }
  }

  drainScheduledCasts(Number.MAX_SAFE_INTEGER);
  if (teamDefeated('alpha') || teamDefeated('beta')) {
    winnerSide =
      teamDefeated('alpha') && teamDefeated('beta')
        ? null
        : teamDefeated('alpha')
          ? 'beta'
          : 'alpha';
    reason = 'team_defeated';
  }

  if (winnerSide === null && input.balance) {
    const alpha = combatants.filter((combatant) => combatant.side === 'alpha');
    const beta = combatants.filter((combatant) => combatant.side === 'beta');
    const alphaAlive = alpha.filter((combatant) => combatant.health > 0).length;
    const betaAlive = beta.filter((combatant) => combatant.health > 0).length;
    if (alphaAlive !== betaAlive) {
      winnerSide = alphaAlive > betaAlive ? 'alpha' : 'beta';
    } else {
      const alphaHealth = alpha.reduce((total, combatant) => total + combatant.health, 0);
      const alphaMaximumHealth = alpha.reduce(
        (total, combatant) => total + combatant.maximumHealth,
        0,
      );
      const betaHealth = beta.reduce((total, combatant) => total + combatant.health, 0);
      const betaMaximumHealth = beta.reduce(
        (total, combatant) => total + combatant.maximumHealth,
        0,
      );
      const alphaWeightedHealth = alphaHealth * betaMaximumHealth;
      const betaWeightedHealth = betaHealth * alphaMaximumHealth;
      if (alphaWeightedHealth !== betaWeightedHealth) {
        winnerSide = alphaWeightedHealth > betaWeightedHealth ? 'alpha' : 'beta';
      } else {
        const alphaEnergy = alpha.reduce((total, combatant) => total + combatant.energy, 0);
        const betaEnergy = beta.reduce((total, combatant) => total + combatant.energy, 0);
        winnerSide =
          alphaEnergy === betaEnergy
            ? input.seed % 2 === 0
              ? 'alpha'
              : 'beta'
            : alphaEnergy > betaEnergy
              ? 'alpha'
              : 'beta';
      }
    }
    if (winnerSide !== null) reason = 'decision';
  }

  emit({
    kind: 'battle_finished',
    round: roundsCompleted,
    tick: currentTick,
    winnerSide,
    reason,
  });
  return Object.freeze({
    battleId: input.battleId,
    seed: input.seed,
    rulesetVersion: input.rulesetVersion,
    mode: input.mode,
    teams,
    winnerSide,
    reason,
    roundsCompleted,
    ticksCompleted: currentTick,
    randomRollsConsumed,
    battlefield,
    obstacles,
    combatants: Object.freeze(
      combatants
        .sort((left, right) => left.combatantId.localeCompare(right.combatantId))
        .map(snapshot),
    ),
    events: Object.freeze(events.map((event) => Object.freeze(event))),
  });
}
