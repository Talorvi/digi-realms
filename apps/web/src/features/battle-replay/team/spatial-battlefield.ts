import type { TeamBattleDeploymentSlotKey, TeamBattleSide } from '@digital-realms/contracts';

export const TEAM_BATTLEFIELD_WIDTH = 12;
export const TEAM_BATTLEFIELD_HEIGHT = 9;

export interface TeamBattlefieldDimensions {
  readonly profileKey: string;
  readonly width: number;
  readonly height: number;
}

export const STANDARD_TEAM_BATTLEFIELD: TeamBattlefieldDimensions = Object.freeze({
  profileKey: 'battlefield.standard',
  width: TEAM_BATTLEFIELD_WIDTH,
  height: TEAM_BATTLEFIELD_HEIGHT,
});

export interface TeamBattlefieldPoint {
  readonly x: number;
  readonly y: number;
}

export type SpatialTechniqueShape = 'single' | 'circle' | 'cone' | 'line' | 'ring' | 'battlefield';

export interface SpatialTechniqueProfile {
  readonly profileKey?: string;
  readonly targeting?: 'self' | 'unit' | 'ground' | 'direction' | 'battlefield';
  readonly shape: SpatialTechniqueShape;
  readonly minimumRange: number;
  readonly maximumRange: number;
  readonly radius: number;
  readonly width: number;
  readonly maximumTargets: number;
  readonly movement: 'engage' | 'hold' | 'kite';
  readonly castTicks?: number;
  readonly recoveryTicks?: number;
  readonly requiresLineOfSight?: boolean;
  readonly friendlyFire?: boolean;
  readonly projectileSpeed?: number;
  readonly projectileRadius?: number;
  readonly projectileCollision?: 'target_only' | 'first_enemy';
}

export interface SpatialTechniqueGeometry {
  readonly shape: SpatialTechniqueShape;
  readonly center: TeamBattlefieldPoint;
  readonly origin: TeamBattlefieldPoint | null;
  readonly end: TeamBattlefieldPoint | null;
  readonly width: number;
  readonly height: number;
  readonly rotationDegrees: number;
}

export interface SpatialMovementGeometry {
  readonly center: TeamBattlefieldPoint;
  readonly length: number;
  readonly rotationDegrees: number;
}

const balancedFormationSlots = Object.freeze([
  { depth: 'front', lane: 1 },
  { depth: 'front', lane: 2 },
  { depth: 'back', lane: 1 },
  { depth: 'back', lane: 2 },
  { depth: 'front', lane: 0 },
  { depth: 'front', lane: 3 },
  { depth: 'back', lane: 0 },
  { depth: 'back', lane: 3 },
] as const);

const laneCoordinates = Object.freeze([1.2, 3.35, 5.65, 7.8] as const);

export function deploymentPointForSlot(
  side: TeamBattleSide,
  slotKey: TeamBattleDeploymentSlotKey,
  battlefield: TeamBattlefieldDimensions = STANDARD_TEAM_BATTLEFIELD,
): TeamBattlefieldPoint {
  const [rank, laneText] = slotKey.split('_') as ['front' | 'back', string];
  const lane = Math.max(0, Math.min(3, Number(laneText) - 1));
  const standard = battlefield.profileKey === 'battlefield.standard';
  const compact = battlefield.profileKey === 'battlefield.compact';
  const large = battlefield.profileKey === 'battlefield.large';
  const layout = compact
    ? { alphaBack: 0.9, alphaFront: 2, betaFront: 7, betaBack: 8.1, lanes: [0.9, 2.55, 4.45, 6.1] }
    : large
      ? {
          alphaBack: 2.45,
          alphaFront: 4,
          betaFront: 9,
          betaBack: 10.55,
          lanes: [1.4, 4.1, 6.9, 9.6],
        }
      : standard
        ? { alphaBack: 1.45, alphaFront: 3, betaFront: 8, betaBack: 9.55, lanes: laneCoordinates }
        : {
            alphaBack: 3.95,
            alphaFront: 5.5,
            betaFront: 10.5,
            betaBack: 12.05,
            lanes: [1.5, 4.8, 8.2, 11.5],
          };
  const x =
    side === 'alpha'
      ? rank === 'front'
        ? layout.alphaFront
        : layout.alphaBack
      : rank === 'front'
        ? layout.betaFront
        : layout.betaBack;
  return Object.freeze({ x, y: layout.lanes[lane]! });
}

const battlefieldTechniqueSuffixes = new Set([
  'wildfire_front',
  'high_tide',
  'stormfront',
  'unstable_ground',
  'overgrowth',
  'miasma_basin',
]);

const trueGlobalTechniqueSuffixes = new Set(['primal_challenge', 'overload_chorus']);

const partySupportTechniqueSuffixes = new Set([
  'rallying_roar',
  'cooling_mist',
  'tailwind_path',
  'harmonic_lattice',
]);

const singleAllyTechniqueSuffixes = new Set(['mending_sap', 'antidote_secretion']);

const selfTechniqueSuffixes = new Set(['thermal_shell', 'stonehide']);

const contactTechniqueSuffixes = new Set([
  'quick_claw',
  'crushing_bite',
  'furnace_pounce',
  'dive_breaker',
  'quarry_slam',
  'thorn_lash',
  'venom_fang',
]);

const lineTechniqueKeys = new Map<
  string,
  Pick<SpatialTechniqueProfile, 'width' | 'maximumTargets'>
>([
  ['riptide_arc', { width: 1.6, maximumTargets: 4 }],
  ['crosswind_barrage', { width: 2.4, maximumTargets: 5 }],
  ['faultline_wave', { width: 1.8, maximumTargets: 5 }],
]);

const coneTechniqueKeys = new Map<
  string,
  Pick<SpatialTechniqueProfile, 'width' | 'maximumTargets'>
>([
  ['tail_sweep', { width: 2.6, maximumTargets: 3 }],
  ['cinder_fan', { width: 3.4, maximumTargets: 4 }],
]);

const circleTechniqueKeys = new Map<
  string,
  Pick<SpatialTechniqueProfile, 'radius' | 'maximumTargets'>
>([
  ['pollen_cloud', { radius: 2.1, maximumTargets: 5 }],
  ['toxic_mist', { radius: 2.2, maximumTargets: 5 }],
  ['resonant_wave', { radius: 2.4, maximumTargets: 5 }],
]);

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}

function distance(left: TeamBattlefieldPoint, right: TeamBattlefieldPoint): number {
  return Math.hypot(right.x - left.x, right.y - left.y);
}

export function deploymentPoint(
  side: TeamBattleSide,
  ordinal: number,
  rosterSize: number,
  battlefield: TeamBattlefieldDimensions = STANDARD_TEAM_BATTLEFIELD,
): TeamBattlefieldPoint {
  const safeOrdinal = Math.max(0, ordinal);
  if (rosterSize <= balancedFormationSlots.length) {
    const slot = balancedFormationSlots[safeOrdinal % balancedFormationSlots.length]!;
    return deploymentPointForSlot(
      side,
      `${slot.depth}_${slot.lane + 1}` as TeamBattleDeploymentSlotKey,
      battlefield,
    );
  }

  const rank = Math.floor(safeOrdinal / laneCoordinates.length);
  const lane = safeOrdinal % laneCoordinates.length;
  if (battlefield.profileKey === 'battlefield.standard') {
    return Object.freeze({
      x:
        side === 'alpha'
          ? clamp(3 - rank * 0.78, 0.55, 3)
          : clamp(8 + rank * 0.78, 8, battlefield.width - 0.55),
      y: laneCoordinates[lane]!,
    });
  }
  const denseRankSpacing = 1.25;
  const x =
    side === 'alpha'
      ? clamp(battlefield.width * 0.34 - rank * denseRankSpacing, 0.55, battlefield.width * 0.34)
      : clamp(
          battlefield.width * 0.66 + rank * denseRankSpacing,
          battlefield.width * 0.66,
          battlefield.width - 0.55,
        );
  return Object.freeze({
    x,
    y: ((lane + 1) * battlefield.height) / (laneCoordinates.length + 1),
  });
}

export function centroid(
  points: readonly TeamBattlefieldPoint[],
  battlefield: TeamBattlefieldDimensions = STANDARD_TEAM_BATTLEFIELD,
): TeamBattlefieldPoint {
  if (points.length === 0) {
    return Object.freeze({
      x: battlefield.width / 2,
      y: battlefield.height / 2,
    });
  }
  return Object.freeze({
    x: points.reduce((total, point) => total + point.x, 0) / points.length,
    y: points.reduce((total, point) => total + point.y, 0) / points.length,
  });
}

export function spatialTechniqueProfile(
  techniqueKey: string,
  selectedTargetCount = 1,
): SpatialTechniqueProfile {
  const suffix = techniqueKey.split('.').at(-1) ?? techniqueKey;
  if (battlefieldTechniqueSuffixes.has(suffix)) {
    return Object.freeze({
      shape: 'battlefield',
      minimumRange: 0,
      maximumRange: TEAM_BATTLEFIELD_WIDTH,
      radius: 0,
      width: TEAM_BATTLEFIELD_HEIGHT,
      maximumTargets: 0,
      movement: 'hold',
    });
  }
  if (trueGlobalTechniqueSuffixes.has(suffix)) {
    return Object.freeze({
      shape: 'battlefield',
      minimumRange: 0,
      maximumRange: TEAM_BATTLEFIELD_WIDTH,
      radius: 0,
      width: TEAM_BATTLEFIELD_HEIGHT,
      maximumTargets: 8,
      movement: 'hold',
    });
  }
  if (partySupportTechniqueSuffixes.has(suffix)) {
    return Object.freeze({
      shape: 'circle',
      minimumRange: 0,
      maximumRange: 4.5,
      radius: 3,
      width: 6,
      maximumTargets: 4,
      movement: 'hold',
    });
  }
  if (singleAllyTechniqueSuffixes.has(suffix)) {
    return Object.freeze({
      shape: 'single',
      minimumRange: 0,
      maximumRange: 4.5,
      radius: 0.65,
      width: 1.3,
      maximumTargets: 1,
      movement: 'hold',
    });
  }
  if (selfTechniqueSuffixes.has(suffix)) {
    return Object.freeze({
      shape: 'ring',
      minimumRange: 0,
      maximumRange: 0,
      radius: 1.05,
      width: 2.1,
      maximumTargets: 1,
      movement: 'hold',
    });
  }
  const line = lineTechniqueKeys.get(suffix);
  if (line) {
    return Object.freeze({
      shape: 'line',
      minimumRange: 1,
      maximumRange: 5.5,
      radius: 0,
      width: line.width,
      maximumTargets: line.maximumTargets,
      movement: 'engage',
    });
  }
  const cone = coneTechniqueKeys.get(suffix);
  if (cone) {
    return Object.freeze({
      shape: 'cone',
      minimumRange: 0,
      maximumRange: suffix === 'tail_sweep' ? 1.5 : 4,
      radius: 0,
      width: cone.width,
      maximumTargets: cone.maximumTargets,
      movement: 'engage',
    });
  }
  const circle = circleTechniqueKeys.get(suffix);
  if (circle) {
    return Object.freeze({
      shape: 'circle',
      minimumRange: 1,
      maximumRange: 5,
      radius: circle.radius,
      width: circle.radius * 2,
      maximumTargets: circle.maximumTargets,
      movement: 'kite',
    });
  }
  if (contactTechniqueSuffixes.has(suffix)) {
    return Object.freeze({
      shape: 'single',
      minimumRange: 0,
      maximumRange: 1.15,
      radius: 0.7,
      width: 1.4,
      maximumTargets: 1,
      movement: 'engage',
    });
  }
  if (selectedTargetCount > 1) {
    return Object.freeze({
      shape: 'circle',
      minimumRange: 1,
      maximumRange: 5,
      radius: 1.8,
      width: 3.6,
      maximumTargets: Math.min(4, selectedTargetCount),
      movement: 'kite',
    });
  }
  return Object.freeze({
    shape: 'single',
    minimumRange: 1.5,
    maximumRange: 5.5,
    radius: 0.65,
    width: 1.3,
    maximumTargets: 1,
    movement: 'kite',
  });
}

export function spatialTechniqueProfileFromEvent(
  value: unknown,
  profileKey: unknown,
  techniqueKey: string,
  selectedTargetCount = 1,
): SpatialTechniqueProfile {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return spatialTechniqueProfile(techniqueKey, selectedTargetCount);
  }
  const source = value as Record<string, unknown>;
  const shapes: readonly SpatialTechniqueShape[] = [
    'single',
    'circle',
    'cone',
    'line',
    'ring',
    'battlefield',
  ];
  const movements = ['engage', 'hold', 'kite'] as const;
  const targetingModes = ['self', 'unit', 'ground', 'direction', 'battlefield'] as const;
  const shape = shapes.includes(source.shape as SpatialTechniqueShape)
    ? (source.shape as SpatialTechniqueShape)
    : null;
  const movement = movements.includes(source.movement as (typeof movements)[number])
    ? (source.movement as (typeof movements)[number])
    : null;
  const targeting = targetingModes.includes(source.targeting as (typeof targetingModes)[number])
    ? (source.targeting as (typeof targetingModes)[number])
    : null;
  const numberField = (key: string): number | null =>
    typeof source[key] === 'number' && Number.isFinite(source[key])
      ? Math.max(0, Math.trunc(source[key]))
      : null;
  const minimumRange = numberField('minimumRangeMilliTiles');
  const maximumRange = numberField('maximumRangeMilliTiles');
  const radius = numberField('radiusMilliTiles');
  const width = numberField('widthMilliTiles');
  const maximumTargets = numberField('maximumTargets');
  const castTicks = numberField('castTicks');
  const recoveryTicks = numberField('recoveryTicks');
  const projectileSpeed = numberField('projectileSpeedMilliTilesPerTick');
  const projectileRadius = numberField('projectileRadiusMilliTiles');
  const projectileCollision = ['target_only', 'first_enemy'].includes(
    source.projectileCollision as string,
  )
    ? (source.projectileCollision as 'target_only' | 'first_enemy')
    : null;
  if (
    !shape ||
    !movement ||
    !targeting ||
    minimumRange === null ||
    maximumRange === null ||
    radius === null ||
    width === null ||
    maximumTargets === null ||
    castTicks === null ||
    recoveryTicks === null ||
    typeof source.requiresLineOfSight !== 'boolean' ||
    typeof source.friendlyFire !== 'boolean'
  ) {
    return spatialTechniqueProfile(techniqueKey, selectedTargetCount);
  }
  return Object.freeze({
    ...(typeof profileKey === 'string' ? { profileKey } : {}),
    targeting,
    shape,
    minimumRange: minimumRange / 1000,
    maximumRange: maximumRange / 1000,
    radius: radius / 1000,
    width: width / 1000,
    maximumTargets,
    movement,
    castTicks,
    recoveryTicks,
    requiresLineOfSight: source.requiresLineOfSight,
    friendlyFire: source.friendlyFire,
    ...(projectileSpeed !== null ? { projectileSpeed: projectileSpeed / 1000 } : {}),
    ...(projectileRadius !== null ? { projectileRadius: projectileRadius / 1000 } : {}),
    ...(projectileCollision !== null ? { projectileCollision } : {}),
  });
}

export function movementPoint(
  actor: TeamBattlefieldPoint,
  targets: readonly TeamBattlefieldPoint[],
  profile: SpatialTechniqueProfile,
  battlefield: TeamBattlefieldDimensions = STANDARD_TEAM_BATTLEFIELD,
): TeamBattlefieldPoint {
  if (targets.length === 0 || profile.movement === 'hold' || profile.shape === 'battlefield') {
    return actor;
  }
  const target = centroid(targets, battlefield);
  const currentDistance = distance(actor, target);
  const desiredDistance =
    profile.movement === 'kite'
      ? Math.max(profile.minimumRange, profile.maximumRange * 0.76)
      : Math.max(profile.minimumRange, profile.maximumRange * 0.82);
  if (
    currentDistance >= Math.max(0.2, profile.minimumRange) &&
    currentDistance <= profile.maximumRange
  ) {
    return actor;
  }
  if (currentDistance <= 0.001) return actor;
  const directionX = (target.x - actor.x) / currentDistance;
  const directionY = (target.y - actor.y) / currentDistance;
  return Object.freeze({
    x: clamp(target.x - directionX * desiredDistance, 0.45, battlefield.width - 0.45),
    y: clamp(target.y - directionY * desiredDistance, 0.45, battlefield.height - 0.45),
  });
}

export function techniqueGeometry(
  profile: SpatialTechniqueProfile,
  actor: TeamBattlefieldPoint,
  targets: readonly TeamBattlefieldPoint[],
  authoritativeAim: TeamBattlefieldPoint | null = null,
  battlefield: TeamBattlefieldDimensions = STANDARD_TEAM_BATTLEFIELD,
): SpatialTechniqueGeometry {
  if (profile.shape === 'battlefield') {
    return Object.freeze({
      shape: profile.shape,
      center: Object.freeze({
        x: battlefield.width / 2,
        y: battlefield.height / 2,
      }),
      origin: null,
      end: null,
      width: battlefield.width,
      height: battlefield.height,
      rotationDegrees: 0,
    });
  }

  const target =
    profile.targeting === 'self'
      ? actor
      : (authoritativeAim ?? (targets.length > 0 ? centroid(targets, battlefield) : actor));
  const deltaX = target.x - actor.x;
  const deltaY = target.y - actor.y;
  const rotationDegrees = (Math.atan2(deltaY, deltaX) * 180) / Math.PI;
  if (profile.shape === 'line' || profile.shape === 'cone') {
    const targetDistance = distance(actor, target);
    const length = Math.min(profile.maximumRange, Math.max(1, targetDistance));
    const directionX = targetDistance <= 0.001 ? 1 : deltaX / targetDistance;
    const directionY = targetDistance <= 0.001 ? 0 : deltaY / targetDistance;
    const end = Object.freeze({
      x: actor.x + directionX * length,
      y: actor.y + directionY * length,
    });
    return Object.freeze({
      shape: profile.shape,
      center: Object.freeze({
        x: actor.x + directionX * (length / 2),
        y: actor.y + directionY * (length / 2),
      }),
      origin: actor,
      end,
      width: length,
      height: profile.width,
      rotationDegrees,
    });
  }

  const diameter = Math.max(1.1, profile.radius * 2);
  return Object.freeze({
    shape: profile.shape,
    center: profile.shape === 'ring' ? actor : target,
    origin: null,
    end: null,
    width: diameter,
    height: diameter,
    rotationDegrees: 0,
  });
}

export function movementGeometry(
  before: TeamBattlefieldPoint,
  after: TeamBattlefieldPoint,
): SpatialMovementGeometry | null {
  const length = distance(before, after);
  if (length < 0.08) return null;
  return Object.freeze({
    center: Object.freeze({ x: (before.x + after.x) / 2, y: (before.y + after.y) / 2 }),
    length,
    rotationDegrees: (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI,
  });
}

export function battlefieldPercentage(
  point: TeamBattlefieldPoint,
  battlefield: TeamBattlefieldDimensions = STANDARD_TEAM_BATTLEFIELD,
): Readonly<{ left: number; top: number }> {
  return Object.freeze({
    left: (point.x / battlefield.width) * 100,
    top: (point.y / battlefield.height) * 100,
  });
}
