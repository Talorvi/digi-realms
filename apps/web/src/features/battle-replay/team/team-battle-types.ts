import type { TeamBattleSide, TeamBattleTacticKey } from '@digital-realms/contracts';

import type {
  SpatialTechniqueProfile,
  TeamBattlefieldDimensions,
  TeamBattlefieldPoint,
} from './spatial-battlefield';

export interface TeamReplayCombatantState {
  readonly combatantId: string;
  readonly side: TeamBattleSide;
  readonly speciesKey: string;
  readonly displayName: string;
  readonly ordinal: number;
  readonly maximumHealth: number;
  readonly health: number;
  readonly energy: number;
  readonly barrier: number;
  readonly defeated: boolean;
  readonly statuses: readonly string[];
  readonly presentationPosition: TeamBattlefieldPoint;
}

export interface TeamReplayState {
  readonly round: number;
  readonly combatants: readonly TeamReplayCombatantState[];
  readonly obstacles: readonly TeamReplayObstacle[];
}

export interface TeamReplayTargetOutcome {
  readonly targetId: string;
  readonly hit: boolean | null;
  readonly damage: number;
  readonly barrierAbsorbed: number;
  readonly defeated: boolean;
  readonly statusKeys: readonly string[];
}

export interface TeamReplayAction {
  readonly actionId: string | null;
  readonly actorId: string;
  readonly actorSide: TeamBattleSide;
  readonly techniqueKey: string;
  readonly techniqueName: string;
  readonly behaviorProfileKey: string;
  readonly utilityScore: number | null;
  readonly spatialProfile: SpatialTechniqueProfile;
  readonly primaryTargetId: string | null;
  readonly aimPosition: TeamBattlefieldPoint | null;
  readonly castStartedAtTick: number | null;
  readonly launchTick: number | null;
  readonly impactTick: number | null;
  readonly recoveryCompletedAtTick: number | null;
  readonly targetIds: readonly string[];
  readonly outcomes: readonly TeamReplayTargetOutcome[];
  readonly totalDamage: number;
  readonly totalBarrierAbsorbed: number;
}

export type TeamReplayBeatKind =
  | 'intro'
  | 'round'
  | 'simultaneous'
  | 'move'
  | 'displacement'
  | 'collision'
  | 'terrain'
  | 'field'
  | 'cast'
  | 'projectile'
  | 'action'
  | 'interrupted'
  | 'recovery'
  | 'wait'
  | 'defeat'
  | 'finish';

export interface TeamReplayProjectile {
  readonly projectileId: string;
  readonly origin: TeamBattlefieldPoint;
  readonly destination: TeamBattlefieldPoint;
  readonly impactPosition: TeamBattlefieldPoint;
  readonly intendedTargetId: string | null;
  readonly targetCombatantId: string | null;
  readonly obstacleId: string | null;
  readonly launchedAtTick: number;
  readonly impactTick: number;
  readonly intercepted: boolean;
}

export interface TeamReplayMovementAffinity {
  readonly combatantId: string;
  readonly capability: string;
  readonly obstacleId: string;
  readonly speedBasisPoints: number;
}

export interface TeamReplayObstacle {
  readonly obstacleId: string;
  readonly center: TeamBattlefieldPoint;
  readonly radius: number;
  readonly blocksMovement: boolean;
  readonly blocksLineOfSight: boolean;
  readonly blocksProjectiles: boolean;
  readonly maximumDurability: number | null;
  readonly durability: number | null;
  readonly effectRadius: number | null;
  readonly fieldEffectTarget: 'all' | 'allies' | 'enemies' | null;
  readonly periodicDamage: number;
  readonly periodicHealing: number;
  readonly movementSpeedBasisPoints: number;
  readonly materialClass: 'organic' | 'mineral' | 'constructed' | 'energy' | null;
  readonly armourClass: 'fragile' | 'standard' | 'reinforced' | 'fortified' | null;
  readonly massMilliUnits: number | null;
  readonly resistanceTags: readonly string[];
  readonly damageImmunityCapabilities: readonly string[];
  readonly movementAffinityCapabilities: readonly string[];
  readonly movementAffinitySpeedBasisPoints: number;
}

export interface TeamReplayBeat {
  readonly id: string;
  readonly kind: TeamReplayBeatKind;
  readonly round: number;
  readonly tick?: number;
  readonly durationMs: number;
  readonly narration: string;
  readonly actorId: string | null;
  readonly actorIds?: readonly string[];
  readonly movingActorIds?: readonly string[];
  readonly movementAffinities?: readonly TeamReplayMovementAffinity[];
  readonly targetIds: readonly string[];
  readonly action: TeamReplayAction | null;
  readonly actions?: readonly TeamReplayAction[];
  readonly projectile?: TeamReplayProjectile;
  readonly projectiles?: readonly TeamReplayProjectile[];
  readonly stateBefore: TeamReplayState;
  readonly stateAfter: TeamReplayState;
  readonly rawEvents: readonly Readonly<Record<string, unknown>>[];
}

export interface TeamReplayAnalysisReason {
  readonly title: string;
  readonly detail: string;
  readonly evidence: string;
  readonly favorable: boolean;
  readonly weight: number;
}

export interface TeamReplayAnalysis {
  readonly outcome: 'victory' | 'defeat' | 'draw';
  readonly headline: string;
  readonly reasons: readonly TeamReplayAnalysisReason[];
  readonly nextStep: string;
}

export interface TeamReplayTimeline {
  readonly battleId: string;
  readonly ownSide: TeamBattleSide;
  readonly opponentSide: TeamBattleSide;
  readonly battlefield: TeamBattlefieldDimensions;
  readonly tacticKeys: Readonly<Record<TeamBattleSide, TeamBattleTacticKey>>;
  readonly obstacles: readonly TeamReplayObstacle[];
  readonly beats: readonly TeamReplayBeat[];
  readonly analysis: TeamReplayAnalysis;
}
