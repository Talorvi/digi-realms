import {
  pulseglassCombatRuleset,
  pulseglassSharedRichStatusCatalog,
  pulseglassSharedTeamEffectCatalog,
  pulseglassSharedTechniqueCatalog,
  pulseglassSharedTechniqueCompatibility,
  pulseglassSpeciesTechniqueCapabilities,
} from '../../packages/content/src/generated/server-runtime-content.js';
import {
  compileTeamTechniqueSlice,
  resolveDeterministicTeamBattle,
  teamBattlefieldForRoster,
  teamTargetPreferenceForTactic,
  type TeamBattleResult,
  type TeamBattlefieldDefinition,
  type TeamBattlefieldObstacle,
  type TeamBehaviorProfileKey,
  type TeamCombatantInput,
  type TeamStatusSource,
  type TeamTacticKey,
  type TeamTechniqueDefinition,
} from '../../packages/domain/src/combat/index.js';

export type PulseglassStage = 'Rookie' | 'Champion' | 'Ultimate' | 'Mega';
export type UtilityActionCategory = 'offense' | 'support' | 'control' | 'terrain';

interface CombatProfile {
  readonly key: string;
  readonly speciesKey: string | null;
  readonly displayName: string;
  readonly maximumHealth: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
}

export interface PulseglassUtilitySpecies {
  readonly speciesKey: string;
  readonly displayName: string;
  readonly stage: PulseglassStage;
  readonly behaviorProfileKey: TeamBehaviorProfileKey;
  readonly combatMassMilliUnits: number;
  readonly capabilities: readonly string[];
  readonly techniqueKeys: readonly string[];
}

export interface UtilityBattleSummary {
  readonly winnerSide: 'alpha' | 'beta' | null;
  readonly reason: TeamBattleResult['reason'];
  readonly roundsCompleted: number;
  readonly actions: number;
  readonly casts: number;
  readonly noLongerUsefulInterruptions: number;
  readonly noLegalTechniqueWaits: number;
  readonly resourceBlockedWaits: number;
  readonly notUsefulWaits: number;
  readonly unexpectedLegalWaits: number;
  readonly recoveringWaits: number;
  readonly actionCategoryCounts: Readonly<Record<UtilityActionCategory, number>>;
  readonly actionCountsByTechnique: Readonly<Record<string, number>>;
  readonly actionCountsBySpecies: Readonly<Record<string, number>>;
  readonly actionCategoryCountsBySpecies: Readonly<
    Record<string, Readonly<Record<UtilityActionCategory, number>>>
  >;
  readonly utilityScoreTotal: number;
  readonly utilityScoreMinimum: number | null;
  readonly utilityScoreMaximum: number | null;
}

export interface UtilityDuelAggregate {
  readonly leftSpeciesKey: string;
  readonly rightSpeciesKey: string;
  readonly battles: number;
  readonly leftWins: number;
  readonly rightWins: number;
  readonly draws: number;
  readonly decisions: number;
  readonly medianRounds: number;
  readonly p90Rounds: number;
  readonly noLongerUsefulRate: number;
  readonly resourceWaitRate: number;
  readonly notUsefulWaitRate: number;
  readonly unexpectedLegalWaitRate: number;
}

const reusedStatuses: readonly TeamStatusSource[] =
  pulseglassSharedTeamEffectCatalog.requiredSharedStatusKeys.map((statusKey) => {
    const source = pulseglassSharedRichStatusCatalog.statuses.find(
      (status) => status.key === statusKey,
    );
    if (!source) throw new Error(`Missing shared team status ${statusKey}`);
    const periodicEffects = source.periodicEffects as readonly {
      readonly kind: string;
      readonly amount: number;
    }[];
    return Object.freeze({
      key: source.key,
      displayName: source.displayName,
      durationRounds: source.durationRounds,
      maximumStacks: source.maximumStacks,
      stackingMode: source.stackingMode,
      attackDelta: source.attackDelta,
      defenceDelta: source.defenceDelta,
      speedDelta: source.speedDelta,
      accuracyDeltaBasisPoints: 0,
      periodicDamage: periodicEffects
        .filter((effect) => effect.kind === 'damage')
        .reduce((total, effect) => total + effect.amount, 0),
      periodicHealing: periodicEffects
        .filter((effect) => effect.kind === 'restore_health')
        .reduce((total, effect) => total + effect.amount, 0),
      interruptsCasting: false,
      interruptsMovement: false,
    });
  });

const fieldObstacleProfiles = Object.freeze({
  'field.unstable_ground': Object.freeze({
    radiusMilliTiles: 900,
    blocksMovement: true,
    blocksLineOfSight: true,
    blocksProjectiles: true,
    maximumDurability: 1200,
    effectRadiusMilliTiles: 2200,
    fieldEffectTarget: 'all' as const,
    periodicDamage: 0,
    periodicHealing: 0,
    movementSpeedBasisPoints: 7000,
    materialClass: 'mineral' as const,
    armourClass: 'reinforced' as const,
    massMilliUnits: 1800,
    resistanceTags: Object.freeze(['structural.piercing']),
  }),
});

export const pulseglassUtilityTeamSlice = compileTeamTechniqueSlice({
  rules: pulseglassSharedTeamEffectCatalog.teamRules,
  techniques: pulseglassSharedTechniqueCatalog.techniques,
  spatialProfiles: pulseglassSharedTechniqueCatalog.spatialProfiles,
  spatialAssignments: pulseglassSharedTechniqueCatalog.spatialAssignments,
  activatedTechniqueKeys: pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys,
  statuses: [...reusedStatuses, ...pulseglassSharedTeamEffectCatalog.statuses],
  fieldObstacleProfiles,
});

export const pulseglassUtilityRules = Object.freeze({
  ...pulseglassUtilityTeamSlice.rules,
  maximumRounds: pulseglassCombatRuleset.maximumRounds,
  energyPerRound: pulseglassCombatRuleset.energyPerRound,
});

const combatProfiles = pulseglassCombatRuleset.combatantProfiles as readonly CombatProfile[];
const activeTechniqueKeys = new Set(pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys);

const loadoutCategoryWeights: Readonly<
  Record<TeamBehaviorProfileKey, Readonly<Record<UtilityActionCategory, number>>>
> = Object.freeze({
  balanced: Object.freeze({ offense: 100, support: 100, control: 100, terrain: 100 }),
  support: Object.freeze({ offense: 40, support: 190, control: 75, terrain: 100 }),
  guardian: Object.freeze({ offense: 70, support: 155, control: 145, terrain: 170 }),
  striker: Object.freeze({ offense: 200, support: 35, control: 90, terrain: 35 }),
  controller: Object.freeze({ offense: 75, support: 65, control: 190, terrain: 155 }),
  artillery: Object.freeze({ offense: 170, support: 35, control: 135, terrain: 85 }),
  skirmisher: Object.freeze({ offense: 155, support: 55, control: 135, terrain: 45 }),
  terrain_specialist: Object.freeze({ offense: 55, support: 100, control: 140, terrain: 210 }),
  bruiser: Object.freeze({ offense: 155, support: 70, control: 145, terrain: 95 }),
  setup_striker: Object.freeze({ offense: 160, support: 105, control: 120, terrain: 80 }),
});

function combatProfile(speciesKey: string): CombatProfile {
  const profile = combatProfiles.find((candidate) => candidate.speciesKey === speciesKey);
  if (!profile) throw new Error(`Missing combat profile for ${speciesKey}`);
  return profile;
}

export function utilityTechnique(techniqueKey: string): TeamTechniqueDefinition {
  const result = pulseglassUtilityTeamSlice.techniques.find(
    (candidate) => candidate.key === techniqueKey,
  );
  if (!result) throw new Error(`Missing active team technique ${techniqueKey}`);
  return result;
}

function statusIsBeneficial(statusKey: string): boolean {
  const status = pulseglassUtilityTeamSlice.statuses.find(
    (candidate) => candidate.key === statusKey,
  );
  return Boolean(
    status &&
    (status.attackDelta > 0 ||
      status.defenceDelta > 0 ||
      status.speedDelta > 0 ||
      status.accuracyDeltaBasisPoints > 0 ||
      status.periodicHealing > 0 ||
      (status.fieldDamageResistanceBasisPoints ?? 0) > 0 ||
      (status.fieldMovementResistanceBasisPoints ?? 0) > 0),
  );
}

export function techniqueActionCategories(
  definition: TeamTechniqueDefinition,
): ReadonlySet<UtilityActionCategory> {
  const categories = new Set<UtilityActionCategory>();
  for (const effect of definition.effects) {
    if (effect.kind === 'deal_damage') categories.add('offense');
    if (
      effect.kind === 'heal' ||
      effect.kind === 'add_barrier' ||
      effect.kind === 'remove_status'
    ) {
      categories.add('support');
    }
    if (effect.kind === 'apply_status') {
      categories.add(statusIsBeneficial(effect.statusKey) ? 'support' : 'control');
    }
    if (effect.kind === 'force_movement') categories.add('control');
    if (
      effect.kind === 'create_obstacle' ||
      effect.kind === 'destroy_obstacle' ||
      effect.kind === 'damage_obstacle' ||
      effect.kind === 'repair_obstacle' ||
      effect.kind === 'reinforce_obstacle'
    ) {
      categories.add('terrain');
    }
  }
  return categories;
}

function loadoutScore(
  definition: TeamTechniqueDefinition,
  behaviorProfileKey: TeamBehaviorProfileKey,
): number {
  const weights = loadoutCategoryWeights[behaviorProfileKey];
  const categories = techniqueActionCategories(definition);
  let score = [...categories].reduce((total, category) => total + weights[category], 0);
  const spatial = definition.spatial;
  if (definition.targetPattern === 'all_enemies') score += weights.offense / 3;
  if (definition.targetPattern === 'all_party_allies') score += weights.support / 3;
  if (spatial?.projectileSpeedMilliTilesPerTick !== undefined) {
    score += behaviorProfileKey === 'skirmisher' || behaviorProfileKey === 'artillery' ? 90 : 25;
  }
  if (definition.energyCost <= 240) score += 20;
  score += definition.priority / 5;
  return score;
}

export const pulseglassUtilitySpecies: readonly PulseglassUtilitySpecies[] = Object.freeze(
  pulseglassSpeciesTechniqueCapabilities.profiles.map((capability) => {
    const profile = combatProfile(capability.speciesKey);
    const compatibility = pulseglassSharedTechniqueCompatibility.find(
      (entry) => entry.speciesKey === capability.speciesKey,
    );
    if (!compatibility) throw new Error(`Missing compatibility for ${capability.speciesKey}`);
    const candidates = compatibility.techniqueKeys
      .filter((techniqueKey) => activeTechniqueKeys.has(techniqueKey))
      .map((techniqueKey) => utilityTechnique(techniqueKey))
      .sort(
        (left, right) =>
          loadoutScore(right, capability.behaviorProfileKey) -
            loadoutScore(left, capability.behaviorProfileKey) || left.key.localeCompare(right.key),
      )
      .slice(0, 4)
      .map((entry) => entry.key);
    if (candidates.length === 0) {
      throw new Error(`No active team techniques for ${capability.speciesKey}`);
    }
    return Object.freeze({
      speciesKey: capability.speciesKey,
      displayName: profile.displayName,
      stage: capability.stage as PulseglassStage,
      behaviorProfileKey: capability.behaviorProfileKey,
      combatMassMilliUnits: capability.combatMassMilliUnits,
      capabilities: Object.freeze([...capability.affinities, ...capability.anatomy].sort()),
      techniqueKeys: Object.freeze(candidates),
    });
  }),
);

export function utilitySpecies(speciesKey: string): PulseglassUtilitySpecies {
  const species = pulseglassUtilitySpecies.find((candidate) => candidate.speciesKey === speciesKey);
  if (!species) throw new Error(`Unknown Pulseglass utility species ${speciesKey}`);
  return species;
}

function roleUsesFrontline(profile: TeamBehaviorProfileKey): boolean {
  return ['guardian', 'striker', 'bruiser', 'setup_striker'].includes(profile);
}

function deploymentSlot(
  behaviorProfileKey: TeamBehaviorProfileKey,
  ordinal: number,
): NonNullable<TeamCombatantInput['deploymentSlot']> {
  const lane = (ordinal % 4) + 1;
  return `${roleUsesFrontline(behaviorProfileKey) ? 'front' : 'back'}_${lane}` as NonNullable<
    TeamCombatantInput['deploymentSlot']
  >;
}

export function utilityCombatant(
  speciesKey: string,
  side: 'alpha' | 'beta',
  ordinal: number,
  tacticKey: TeamTacticKey = 'balanced',
  options: {
    readonly healthBasisPoints?: number;
    readonly reverseLoadout?: boolean;
  } = {},
): TeamCombatantInput {
  const species = utilitySpecies(speciesKey);
  const profile = combatProfile(speciesKey);
  const techniqueKeys = options.reverseLoadout
    ? Object.freeze([...species.techniqueKeys].reverse())
    : species.techniqueKeys;
  return Object.freeze({
    combatantId: `${side}:${ordinal}:${speciesKey}`,
    side,
    partyId: `party:${side}`,
    tacticKey,
    behaviorProfileKey: species.behaviorProfileKey,
    deploymentSlot: deploymentSlot(species.behaviorProfileKey, ordinal),
    displayName: species.displayName,
    maximumHealth: profile.maximumHealth,
    health: Math.max(
      1,
      Math.floor((profile.maximumHealth * (options.healthBasisPoints ?? 10_000)) / 10_000),
    ),
    energy: pulseglassCombatRuleset.initialEnergy,
    barrier: 0,
    attack: profile.attack,
    defence: profile.defence,
    speed: profile.speed,
    massMilliUnits: species.combatMassMilliUnits,
    capabilities: species.capabilities,
    statuses: Object.freeze([]),
    techniqueKeys,
    strategy: Object.freeze(
      techniqueKeys.map((techniqueKey) =>
        Object.freeze({
          techniqueKey,
          targetPreference: teamTargetPreferenceForTactic(tacticKey, ordinal),
        }),
      ),
    ),
  });
}

function signalReefObstacle(
  obstacleId: string,
  xMilliTiles: number,
  yMilliTiles: number,
  radiusMilliTiles = 650,
): TeamBattlefieldObstacle {
  return Object.freeze({
    obstacleId,
    center: Object.freeze({ xMilliTiles, yMilliTiles }),
    radiusMilliTiles,
    blocksMovement: true,
    blocksLineOfSight: true,
    blocksProjectiles: true,
    materialClass: 'mineral',
    armourClass: 'fortified',
    massMilliUnits: 5000,
    resistanceTags: Object.freeze(['structural.seismic', 'structural.piercing']),
  });
}

export function utilityBattlefieldObstacles(
  battlefield: TeamBattlefieldDefinition,
): readonly TeamBattlefieldObstacle[] {
  if (battlefield.profileKey === 'battlefield.compact') {
    return Object.freeze([signalReefObstacle('obstacle.signal_reef.center', 4_500, 3_500, 550)]);
  }
  if (battlefield.profileKey === 'battlefield.large') {
    return Object.freeze([
      signalReefObstacle('obstacle.signal_reef.north', 7_000, 2_750),
      signalReefObstacle('obstacle.signal_reef.south', 7_000, 8_250),
      signalReefObstacle('obstacle.signal_reef.flank', 10_900, 5_500, 500),
    ]);
  }
  if (battlefield.profileKey === 'battlefield.horde') {
    return Object.freeze([
      signalReefObstacle('obstacle.signal_reef.north', 8_000, 2_600),
      signalReefObstacle('obstacle.signal_reef.center', 8_000, 6_500),
      signalReefObstacle('obstacle.signal_reef.south', 8_000, 10_400),
    ]);
  }
  return Object.freeze([
    signalReefObstacle('obstacle.signal_reef.north', 6_000, 2_250),
    signalReefObstacle('obstacle.signal_reef.south', 6_000, 6_750),
  ]);
}

export function runUtilityBattle(input: {
  readonly battleId: string;
  readonly seed: number;
  readonly alphaSpeciesKeys: readonly string[];
  readonly betaSpeciesKeys: readonly string[];
  readonly alphaTacticKey?: TeamTacticKey;
  readonly betaTacticKey?: TeamTacticKey;
  readonly reverseAlphaLoadout?: boolean;
  readonly reverseBetaLoadout?: boolean;
  readonly initialHealthBasisPoints?: number;
  readonly timelineMode?: 'rounds' | 'continuous';
}): TeamBattleResult {
  const alphaTacticKey = input.alphaTacticKey ?? 'balanced';
  const betaTacticKey = input.betaTacticKey ?? 'balanced';
  const combatants = Object.freeze([
    ...input.alphaSpeciesKeys.map((speciesKey, ordinal) =>
      utilityCombatant(speciesKey, 'alpha', ordinal, alphaTacticKey, {
        reverseLoadout: input.reverseAlphaLoadout,
        healthBasisPoints: input.initialHealthBasisPoints,
      }),
    ),
    ...input.betaSpeciesKeys.map((speciesKey, ordinal) =>
      utilityCombatant(speciesKey, 'beta', ordinal, betaTacticKey, {
        reverseLoadout: input.reverseBetaLoadout,
        healthBasisPoints: input.initialHealthBasisPoints,
      }),
    ),
  ]);
  const battlefield = teamBattlefieldForRoster(combatants);
  return resolveDeterministicTeamBattle({
    battleId: input.battleId,
    seed: input.seed,
    rulesetVersion: pulseglassSharedTeamEffectCatalog.rulesetVersion,
    mode: 'pvp',
    teams: Object.freeze([
      Object.freeze({
        side: 'alpha' as const,
        controller: 'player' as const,
        ownerId: 'balance:alpha',
        tacticKey: alphaTacticKey,
      }),
      Object.freeze({
        side: 'beta' as const,
        controller: 'player' as const,
        ownerId: 'balance:beta',
        tacticKey: betaTacticKey,
      }),
    ]),
    rules:
      input.timelineMode === 'continuous'
        ? Object.freeze({
            ...pulseglassUtilityRules,
            timelineMode: 'continuous' as const,
            upkeepIntervalTicks: 10,
            maximumSimulationTicks: 3600,
          })
        : pulseglassUtilityRules,
    balance: pulseglassCombatRuleset.balance,
    techniques: pulseglassUtilityTeamSlice.techniques,
    statuses: pulseglassUtilityTeamSlice.statuses,
    combatants,
    battlefield,
    obstacles: utilityBattlefieldObstacles(battlefield),
  });
}

function incrementRecord(record: Record<string, number>, key: string, amount = 1): void {
  record[key] = (record[key] ?? 0) + amount;
}

export function summarizeUtilityBattle(result: TeamBattleResult): UtilityBattleSummary {
  const actionCategoryCounts: Record<UtilityActionCategory, number> = {
    offense: 0,
    support: 0,
    control: 0,
    terrain: 0,
  };
  const actionCountsByTechnique: Record<string, number> = {};
  const actionCountsBySpecies: Record<string, number> = {};
  const actionCategoryCountsBySpecies: Record<string, Record<UtilityActionCategory, number>> = {};
  const speciesByCombatantId = new Map(
    result.events
      .find((event) => event.kind === 'battle_started')
      ?.deployments.map((deployment) => [
        deployment.combatantId,
        deployment.combatantId.split(':').slice(2).join(':'),
      ]) ?? [],
  );
  let actions = 0;
  let casts = 0;
  let noLongerUsefulInterruptions = 0;
  let noLegalTechniqueWaits = 0;
  let resourceBlockedWaits = 0;
  let notUsefulWaits = 0;
  let unexpectedLegalWaits = 0;
  let recoveringWaits = 0;
  let utilityScoreTotal = 0;
  let utilityScoreMinimum: number | null = null;
  let utilityScoreMaximum: number | null = null;
  for (const event of result.events) {
    if (event.kind === 'cast_started') casts += 1;
    if (event.kind === 'cast_interrupted' && event.reason === 'no_longer_useful') {
      noLongerUsefulInterruptions += 1;
    }
    if (event.kind === 'combatant_waited' && event.reason === 'no_legal_technique') {
      noLegalTechniqueWaits += 1;
      if (event.legalTechniqueCount > 0) unexpectedLegalWaits += 1;
      else if (event.cooldownBlockedTechniqueCount > 0 || event.energyBlockedTechniqueCount > 0) {
        resourceBlockedWaits += 1;
      } else if (event.notUsefulTechniqueCount > 0) {
        notUsefulWaits += 1;
      }
    }
    if (event.kind === 'combatant_waited' && event.reason === 'recovering') recoveringWaits += 1;
    if (event.kind !== 'technique_used') continue;
    actions += 1;
    utilityScoreTotal += event.utilityScore;
    utilityScoreMinimum =
      utilityScoreMinimum === null
        ? event.utilityScore
        : Math.min(utilityScoreMinimum, event.utilityScore);
    utilityScoreMaximum =
      utilityScoreMaximum === null
        ? event.utilityScore
        : Math.max(utilityScoreMaximum, event.utilityScore);
    incrementRecord(actionCountsByTechnique, event.techniqueKey);
    const speciesKey = speciesByCombatantId.get(event.actorId) ?? event.actorId;
    incrementRecord(actionCountsBySpecies, speciesKey);
    const speciesCategories = (actionCategoryCountsBySpecies[speciesKey] ??= {
      offense: 0,
      support: 0,
      control: 0,
      terrain: 0,
    });
    for (const category of techniqueActionCategories(utilityTechnique(event.techniqueKey))) {
      actionCategoryCounts[category] += 1;
      speciesCategories[category] += 1;
    }
  }
  return Object.freeze({
    winnerSide: result.winnerSide,
    reason: result.reason,
    roundsCompleted: result.roundsCompleted,
    actions,
    casts,
    noLongerUsefulInterruptions,
    noLegalTechniqueWaits,
    resourceBlockedWaits,
    notUsefulWaits,
    unexpectedLegalWaits,
    recoveringWaits,
    actionCategoryCounts: Object.freeze(actionCategoryCounts),
    actionCountsByTechnique: Object.freeze(actionCountsByTechnique),
    actionCountsBySpecies: Object.freeze(actionCountsBySpecies),
    actionCategoryCountsBySpecies: Object.freeze(
      Object.fromEntries(
        Object.entries(actionCategoryCountsBySpecies).map(([speciesKey, categories]) => [
          speciesKey,
          Object.freeze(categories),
        ]),
      ),
    ),
    utilityScoreTotal,
    utilityScoreMinimum,
    utilityScoreMaximum,
  });
}

function percentile(sorted: readonly number[], fraction: number): number {
  const index = Math.min(sorted.length - 1, Math.floor(sorted.length * fraction));
  return sorted[index] ?? 0;
}

export function runUtilityDuelAggregate(input: {
  readonly leftSpeciesKey: string;
  readonly rightSpeciesKey: string;
  readonly samples: number;
  readonly reverseLoadoutEveryOtherSeed?: boolean;
}): UtilityDuelAggregate {
  let leftWins = 0;
  let rightWins = 0;
  let draws = 0;
  let decisions = 0;
  let actions = 0;
  let noLongerUsefulInterruptions = 0;
  let noLegalTechniqueWaits = 0;
  let resourceBlockedWaits = 0;
  let notUsefulWaits = 0;
  let unexpectedLegalWaits = 0;
  const rounds: number[] = [];
  for (let seed = 1; seed <= input.samples; seed += 1) {
    const reverse = input.reverseLoadoutEveryOtherSeed === true && seed % 2 === 0;
    const result = runUtilityBattle({
      battleId: `utility-duel:${input.leftSpeciesKey}:${input.rightSpeciesKey}:${seed}`,
      seed,
      alphaSpeciesKeys: [input.leftSpeciesKey],
      betaSpeciesKeys: [input.rightSpeciesKey],
      reverseAlphaLoadout: reverse,
      reverseBetaLoadout: reverse,
    });
    const summary = summarizeUtilityBattle(result);
    if (summary.winnerSide === 'alpha') leftWins += 1;
    else if (summary.winnerSide === 'beta') rightWins += 1;
    else draws += 1;
    if (summary.reason === 'decision') decisions += 1;
    actions += summary.actions;
    noLongerUsefulInterruptions += summary.noLongerUsefulInterruptions;
    noLegalTechniqueWaits += summary.noLegalTechniqueWaits;
    resourceBlockedWaits += summary.resourceBlockedWaits;
    notUsefulWaits += summary.notUsefulWaits;
    unexpectedLegalWaits += summary.unexpectedLegalWaits;
    rounds.push(summary.roundsCompleted);
  }
  rounds.sort((left, right) => left - right);
  return Object.freeze({
    leftSpeciesKey: input.leftSpeciesKey,
    rightSpeciesKey: input.rightSpeciesKey,
    battles: input.samples,
    leftWins,
    rightWins,
    draws,
    decisions,
    medianRounds: percentile(rounds, 0.5),
    p90Rounds: percentile(rounds, 0.9),
    noLongerUsefulRate: noLongerUsefulInterruptions / Math.max(1, actions),
    resourceWaitRate: resourceBlockedWaits / Math.max(1, actions + noLegalTechniqueWaits),
    notUsefulWaitRate: notUsefulWaits / Math.max(1, actions + noLegalTechniqueWaits),
    unexpectedLegalWaitRate: unexpectedLegalWaits / Math.max(1, actions + noLegalTechniqueWaits),
  });
}
