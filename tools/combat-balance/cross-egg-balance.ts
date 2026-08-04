import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  pulseglassCombatRuleset,
  pulseglassSharedRichStatusCatalog,
  pulseglassSharedTeamEffectCatalog,
  pulseglassSharedTechniqueCatalog,
  pulseglassSharedTechniqueCompatibility,
  pulseglassSpeciesTechniqueCapabilities,
} from '../../packages/content/src/generated/server-runtime-content.js';
import type {
  CombatRuleset,
  CombatStatusDefinition,
  CombatTechniqueDefinition,
  SpeciesTechniqueCapabilitiesCatalog,
  SpeciesTechniqueCapabilityProfile,
} from '../../packages/content/src/types.js';
import {
  compileTeamTechniqueSlice,
  resolveDeterministicTeamBattle,
  teamBattlefieldForRoster,
  teamTargetPreferenceForTactic,
  type TeamBattleResult,
  type TeamBehaviorProfileKey,
  type TeamCombatantInput,
  type TeamFieldObstacleProfileSource,
  type TeamSide,
  type TeamStatusSource,
  type TeamSharedTechniqueSource,
  type TeamTacticKey,
  type TeamTechniqueDefinition,
} from '../../packages/domain/src/combat/index.js';

import { utilityBattlefieldObstacles } from './pulseglass-team-utility.js';
import {
  underbloomAiPreferenceBySpecies,
  underbloomCombatStats,
  underbloomFieldProfiles,
  underbloomInheritanceSources,
  underbloomRouteModifiersBySpecies,
  underbloomSignatureKeyBySpecies,
  underbloomSignatureSources,
  underbloomSpatialAssignments,
  underbloomStatusSources,
  type UnderbloomCombatStats,
  type UnderbloomManifestRoute,
} from './underbloom-runtime.js';

export type CrossEggFamily = 'pulseglass' | 'underbloom';
export type CrossEggStage = 'Rookie' | 'Champion' | 'Ultimate' | 'Mega';
export type CrossEggMode = '1v1' | '2v2' | '4v4';
export type CrossEggActionCategory = 'offense' | 'support' | 'control' | 'terrain';

interface EvolutionManifestNode {
  readonly key: string;
  readonly displayName: string;
  readonly stage: string;
  readonly primaryRole: string | null;
  readonly secondaryRoles: readonly string[];
}

interface EvolutionManifest {
  readonly nodes: readonly EvolutionManifestNode[];
  readonly routes: readonly UnderbloomManifestRoute[];
}

export interface CrossEggSpecies {
  readonly family: CrossEggFamily;
  readonly speciesKey: string;
  readonly displayName: string;
  readonly stage: CrossEggStage;
  readonly primaryRole: string;
  readonly secondaryRoles: readonly string[];
  readonly behaviorProfileKey: TeamBehaviorProfileKey;
  readonly combatMassMilliUnits: number;
  readonly capabilities: readonly string[];
  readonly techniqueKeys: readonly string[];
  readonly routeTechniqueKeys: readonly string[];
  readonly stats: UnderbloomCombatStats;
}

export interface CrossEggMatchup {
  readonly key: string;
  readonly stage: CrossEggStage;
  readonly pulseglass: readonly string[];
  readonly underbloom: readonly string[];
}

export interface OpenEggRosterMatchup {
  readonly key: string;
  readonly stage: CrossEggStage;
  readonly rosterA: readonly string[];
  readonly rosterB: readonly string[];
}

export interface CrossEggMatchupAggregate {
  readonly matchupKey: string;
  readonly mode: CrossEggMode;
  readonly stage: CrossEggStage;
  readonly battles: number;
  readonly pulseglassWins: number;
  readonly underbloomWins: number;
  readonly draws: number;
  readonly alphaWins: number;
  readonly betaWins: number;
  readonly medianTicks: number;
  readonly p90Ticks: number;
  readonly unexpectedLegalWaits: number;
  readonly noLongerUsefulInterruptions: number;
  readonly actions: number;
  readonly actionCategoryCountsByFamily: Readonly<
    Record<CrossEggFamily, Readonly<Record<CrossEggActionCategory, number>>>
  >;
}

export interface OpenEggRosterAggregate {
  readonly matchupKey: string;
  readonly mode: CrossEggMode;
  readonly stage: CrossEggStage;
  readonly battles: number;
  readonly rosterAWins: number;
  readonly rosterBWins: number;
  readonly draws: number;
  readonly alphaWins: number;
  readonly betaWins: number;
  readonly medianTicks: number;
  readonly p90Ticks: number;
  readonly unexpectedLegalWaits: number;
  readonly noLongerUsefulInterruptions: number;
  readonly actions: number;
  readonly actionCategoryCountsByFamily: Readonly<
    Record<CrossEggFamily, Readonly<Record<CrossEggActionCategory, number>>>
  >;
}

const root = fileURLToPath(new URL('../../', import.meta.url));

function loadJson<T>(relativePath: string): T {
  return JSON.parse(readFileSync(`${root}${relativePath}`, 'utf8')) as T;
}

const pulseglassManifest = loadJson<EvolutionManifest>(
  'content/evolution-lines/pulseglass/manifest.json',
);
const underbloomManifest = loadJson<EvolutionManifest>(
  'content/evolution-lines/underbloom-covenant/manifest.json',
);
const underbloomCapabilities = loadJson<SpeciesTechniqueCapabilitiesCatalog>(
  'content/techniques/underbloom-capabilities-1.json',
);

const battleStages = new Set<CrossEggStage>(['Rookie', 'Champion', 'Ultimate', 'Mega']);

const addedUnderbloomTechniqueKeys = Object.freeze([
  'technique.shared.bloom.thorn_lash',
  'technique.shared.bloom.spore_dart',
  'technique.shared.bloom.pollen_cloud',
  'technique.shared.bloom.mending_sap',
  'technique.shared.bloom.overgrowth',
  'technique.shared.venom.venom_fang',
  'technique.shared.venom.acid_spit',
  'technique.shared.venom.toxic_mist',
  'technique.shared.venom.antidote_secretion',
  'technique.shared.venom.miasma_basin',
]);

const pulseglassCombat = pulseglassCombatRuleset as unknown as CombatRuleset;

function combatStatusToTeamStatus(status: CombatStatusDefinition): TeamStatusSource {
  return Object.freeze({
    key: status.key,
    displayName: status.displayName,
    durationRounds: status.durationRounds,
    maximumStacks: status.maximumStacks,
    stackingMode: status.stackingMode,
    attackDelta: status.attackDelta,
    defenceDelta: status.defenceDelta,
    speedDelta: status.speedDelta,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 0,
    interruptsCasting: false,
    interruptsMovement: false,
  });
}

function combatTechniqueToTeamSource(source: CombatTechniqueDefinition): TeamSharedTechniqueSource {
  const hasOpponentEffect = source.effects.some((effect) => effect.target === 'opponent');
  const targetPattern = hasOpponentEffect ? ('single_enemy' as const) : ('self' as const);
  const effects: TeamSharedTechniqueSource['effects'] = source.effects.flatMap((effect) => {
    const effectTarget =
      effect.target === 'opponent' ? ('single_enemy' as const) : ('self' as const);
    switch (effect.kind) {
      case 'deal_damage':
        return [
          Object.freeze({
            kind: 'deal_damage' as const,
            targetPattern: effectTarget,
            power: effect.power,
          }),
        ];
      case 'add_barrier':
        return [
          Object.freeze({
            kind: 'add_barrier' as const,
            targetPattern: effectTarget,
            amount: effect.amount,
          }),
        ];
      case 'restore_health':
        return [
          Object.freeze({
            kind: 'heal' as const,
            targetPattern: effectTarget,
            amount: effect.amount,
          }),
        ];
      case 'apply_status':
        return [
          Object.freeze({
            kind: 'apply_status' as const,
            targetPattern: effectTarget,
            statusKey: effect.statusKey,
            chanceBasisPoints: 10000,
          }),
        ];
      case 'cleanse_to_barrier':
        return [
          Object.freeze({
            kind: 'add_barrier' as const,
            targetPattern: effectTarget,
            amount: effect.maximumStatuses * effect.barrierPerStatus,
          }),
        ];
      case 'modify_energy':
        return [];
    }
  });
  if (effects.length === 0) {
    effects.push(
      Object.freeze({ kind: 'add_barrier' as const, targetPattern: 'self' as const, amount: 120 }),
    );
  }
  return Object.freeze({
    key: source.key,
    displayName: source.displayName,
    targetPattern,
    energyCost: source.energyCost,
    accuracyBasisPoints: source.accuracyBasisPoints,
    cooldownRounds: source.cooldownRounds,
    priority: source.priority,
    effects: Object.freeze(effects),
  });
}

function pulseglassSignatureSpatialProfile(source: CombatTechniqueDefinition): string {
  const hasOpponentEffect = source.effects.some((effect) => effect.target === 'opponent');
  if (!hasOpponentEffect) return 'spatial.self_guard';
  if (source.tags.includes('contact') || source.tags.includes('charge')) return 'spatial.lunge';
  if (source.category === 'control') return 'spatial.reach_control';
  if (source.tags.includes('ranged')) return 'spatial.ranged_heavy';
  return 'spatial.contact_heavy';
}

const pulseglassSignatureTechniqueKeysBySpecies = new Map<string, readonly string[]>();
const pulseglassSignatureSources = (() => {
  const sources = new Map<string, TeamSharedTechniqueSource>();
  for (const profile of pulseglassCombat.combatantProfiles) {
    if (!profile.speciesKey) continue;
    const signatureKeys = Object.freeze([...profile.initialTechniqueKeys]);
    pulseglassSignatureTechniqueKeysBySpecies.set(profile.speciesKey, signatureKeys);
    for (const signatureKey of signatureKeys) {
      const source = pulseglassCombat.techniques.find(
        (technique) => technique.key === signatureKey,
      );
      if (!source) throw new Error(`Missing Pulseglass signature ${signatureKey}`);
      sources.set(signatureKey, combatTechniqueToTeamSource(source));
    }
  }
  return Object.freeze([...sources.values()]);
})();

const pulseglassSignatureSpatialAssignments = Object.freeze(
  Object.fromEntries(
    pulseglassSignatureSources.map((source) => {
      const combatSource = pulseglassCombat.techniques.find(
        (candidate) => candidate.key === source.key,
      );
      if (!combatSource) throw new Error(`Missing Pulseglass spatial source ${source.key}`);
      return [source.key, pulseglassSignatureSpatialProfile(combatSource)];
    }),
  ),
);

export const crossEggActivatedTechniqueKeys = Object.freeze([
  ...pulseglassSharedTeamEffectCatalog.activatedTechniqueKeys,
  ...addedUnderbloomTechniqueKeys,
  ...pulseglassSignatureSources.map((technique) => technique.key),
  ...underbloomSignatureSources.map((technique) => technique.key),
  ...underbloomInheritanceSources.map((technique) => technique.key),
]);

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

const sharedUnderbloomStatusSources: readonly TeamStatusSource[] = Object.freeze([
  Object.freeze({
    key: 'status.rooted',
    displayName: 'Rooted',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: -180,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 0,
    interruptsCasting: false,
    interruptsMovement: true,
  }),
  Object.freeze({
    key: 'status.poisoned',
    displayName: 'Poisoned',
    durationRounds: 3,
    maximumStacks: 2,
    stackingMode: 'stack',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: 0,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 70,
    periodicHealing: 0,
  }),
  Object.freeze({
    key: 'status.corrosion',
    displayName: 'Corrosion',
    durationRounds: 2,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: -140,
    speedDelta: 0,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 0,
  }),
  Object.freeze({
    key: 'status.regeneration',
    displayName: 'Regeneration',
    durationRounds: 3,
    maximumStacks: 1,
    stackingMode: 'refresh',
    attackDelta: 0,
    defenceDelta: 0,
    speedDelta: 0,
    accuracyDeltaBasisPoints: 0,
    periodicDamage: 0,
    periodicHealing: 95,
  }),
]);

const fieldObstacleProfiles: Readonly<Record<string, TeamFieldObstacleProfileSource>> =
  Object.freeze({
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
    ...underbloomFieldProfiles,
  });

function uniqueStatusesByKey(
  ...groups: readonly (readonly TeamStatusSource[])[]
): readonly TeamStatusSource[] {
  const statuses = new Map<string, TeamStatusSource>();
  for (const group of groups) {
    for (const status of group) statuses.set(status.key, status);
  }
  return Object.freeze([...statuses.values()]);
}

export const crossEggTechniqueSlice = compileTeamTechniqueSlice({
  rules: pulseglassSharedTeamEffectCatalog.teamRules,
  techniques: Object.freeze([
    ...pulseglassSharedTechniqueCatalog.techniques,
    ...pulseglassSignatureSources,
    ...underbloomSignatureSources,
    ...underbloomInheritanceSources,
  ]),
  spatialProfiles: pulseglassSharedTechniqueCatalog.spatialProfiles,
  spatialAssignments: Object.freeze({
    ...pulseglassSharedTechniqueCatalog.spatialAssignments,
    ...pulseglassSignatureSpatialAssignments,
    ...underbloomSpatialAssignments,
  }),
  activatedTechniqueKeys: crossEggActivatedTechniqueKeys,
  statuses: uniqueStatusesByKey(
    pulseglassCombat.statuses.map(combatStatusToTeamStatus),
    reusedStatuses,
    pulseglassSharedTeamEffectCatalog.statuses,
    sharedUnderbloomStatusSources,
    underbloomStatusSources,
  ),
  fieldObstacleProfiles,
});

const crossEggRules = Object.freeze({
  ...crossEggTechniqueSlice.rules,
  maximumRounds: pulseglassCombatRuleset.maximumRounds,
  energyPerRound: pulseglassCombatRuleset.energyPerRound,
  timelineMode: 'continuous' as const,
  upkeepIntervalTicks: 10,
  maximumSimulationTicks: 3600,
});

const techniqueByKey = new Map(
  crossEggTechniqueSlice.techniques.map((technique) => [technique.key, technique]),
);
const activeTechniqueKeys = new Set(crossEggActivatedTechniqueKeys);

const loadoutCategoryWeights: Readonly<
  Record<TeamBehaviorProfileKey, Readonly<Record<CrossEggActionCategory, number>>>
> = Object.freeze({
  balanced: Object.freeze({ offense: 100, support: 100, control: 100, terrain: 100 }),
  support: Object.freeze({ offense: 45, support: 190, control: 75, terrain: 110 }),
  guardian: Object.freeze({ offense: 75, support: 155, control: 140, terrain: 175 }),
  striker: Object.freeze({ offense: 205, support: 30, control: 90, terrain: 35 }),
  controller: Object.freeze({ offense: 75, support: 70, control: 190, terrain: 160 }),
  artillery: Object.freeze({ offense: 175, support: 35, control: 140, terrain: 90 }),
  skirmisher: Object.freeze({ offense: 160, support: 50, control: 140, terrain: 45 }),
  terrain_specialist: Object.freeze({ offense: 55, support: 105, control: 140, terrain: 215 }),
  bruiser: Object.freeze({ offense: 160, support: 65, control: 140, terrain: 95 }),
  setup_striker: Object.freeze({ offense: 165, support: 100, control: 120, terrain: 85 }),
});

function manifestNode(manifest: EvolutionManifest, speciesKey: string): EvolutionManifestNode {
  const node = manifest.nodes.find((candidate) => candidate.key === speciesKey);
  if (!node) throw new Error(`Missing manifest node ${speciesKey}`);
  if (!battleStages.has(node.stage as CrossEggStage)) {
    throw new Error(`Species ${speciesKey} is not battle-ready`);
  }
  if (!node.primaryRole) throw new Error(`Missing primary role for ${speciesKey}`);
  return node;
}

function crossEggTechnique(techniqueKey: string): TeamTechniqueDefinition {
  const technique = techniqueByKey.get(techniqueKey);
  if (!technique) throw new Error(`Missing cross-Egg technique ${techniqueKey}`);
  return technique;
}

function statusIsBeneficial(statusKey: string): boolean {
  const status = crossEggTechniqueSlice.statuses.find((candidate) => candidate.key === statusKey);
  return Boolean(
    status &&
    (status.attackDelta > 0 ||
      status.defenceDelta > 0 ||
      status.speedDelta > 0 ||
      status.accuracyDeltaBasisPoints > 0 ||
      status.periodicHealing > 0 ||
      status.fieldDamageResistanceBasisPoints > 0 ||
      status.fieldMovementResistanceBasisPoints > 0),
  );
}

export function crossEggTechniqueActionCategories(
  technique: TeamTechniqueDefinition,
): ReadonlySet<CrossEggActionCategory> {
  const categories = new Set<CrossEggActionCategory>();
  for (const effect of technique.effects) {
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
  technique: TeamTechniqueDefinition,
  behaviorProfileKey: TeamBehaviorProfileKey,
  speciesKey: string,
): number {
  const weights = loadoutCategoryWeights[behaviorProfileKey];
  const categories = crossEggTechniqueActionCategories(technique);
  let score = [...categories].reduce((total, category) => total + weights[category], 0);
  const underbloomPreference = underbloomAiPreferenceBySpecies[speciesKey];
  if (underbloomPreference && categories.has(underbloomPreference)) score += 85;
  if (technique.targetPattern === 'all_enemies') score += weights.offense / 3;
  if (technique.targetPattern === 'all_party_allies') score += weights.support / 3;
  if (technique.targetPattern === 'battlefield') score += weights.terrain / 3;
  if (technique.spatial?.projectileSpeedMilliTilesPerTick !== undefined) {
    score += behaviorProfileKey === 'skirmisher' || behaviorProfileKey === 'artillery' ? 90 : 25;
  }
  if (technique.energyCost <= 240) score += 20;
  score += technique.priority / 5;
  return score;
}

function selectedLoadout(
  profile: SpeciesTechniqueCapabilityProfile,
  compatibleTechniqueKeys: readonly string[],
  signatureTechniqueKeys: readonly string[],
  routeTechniqueKeys: readonly string[],
): readonly string[] {
  const routeSlotCount = routeTechniqueKeys.length > 0 ? 1 : 0;
  const selectedSignatures = signatureTechniqueKeys.slice(0, 4 - routeSlotCount);
  const sharedSlotCount = Math.max(0, 4 - routeSlotCount - selectedSignatures.length);
  const sharedCandidates = compatibleTechniqueKeys
    .filter((techniqueKey) => activeTechniqueKeys.has(techniqueKey))
    .map(crossEggTechnique)
    .sort(
      (left, right) =>
        loadoutScore(right, profile.behaviorProfileKey, profile.speciesKey) -
          loadoutScore(left, profile.behaviorProfileKey, profile.speciesKey) ||
        left.key.localeCompare(right.key),
    )
    .slice(0, sharedSlotCount)
    .map((technique) => technique.key);
  if (selectedSignatures.length === 0 || (sharedSlotCount > 0 && sharedCandidates.length === 0)) {
    throw new Error(`No active cross-Egg techniques for ${profile.speciesKey}`);
  }
  return Object.freeze([...selectedSignatures, ...sharedCandidates]);
}

function speciesFromProfile(input: {
  readonly family: CrossEggFamily;
  readonly manifest: EvolutionManifest;
  readonly profile: SpeciesTechniqueCapabilityProfile;
  readonly compatibleTechniqueKeys: readonly string[];
  readonly signatureTechniqueKeys: readonly string[];
  readonly routeTechniqueKeys: readonly string[];
  readonly stats: UnderbloomCombatStats;
}): CrossEggSpecies {
  const node = manifestNode(input.manifest, input.profile.speciesKey);
  return Object.freeze({
    family: input.family,
    speciesKey: input.profile.speciesKey,
    displayName: node.displayName,
    stage: node.stage as CrossEggStage,
    primaryRole: node.primaryRole!,
    secondaryRoles: Object.freeze([...node.secondaryRoles]),
    behaviorProfileKey: input.profile.behaviorProfileKey,
    combatMassMilliUnits: input.profile.combatMassMilliUnits,
    capabilities: Object.freeze([...input.profile.affinities, ...input.profile.anatomy].sort()),
    techniqueKeys: selectedLoadout(
      input.profile,
      input.compatibleTechniqueKeys,
      input.signatureTechniqueKeys,
      input.routeTechniqueKeys,
    ),
    routeTechniqueKeys: Object.freeze([...input.routeTechniqueKeys]),
    stats: Object.freeze({ ...input.stats }),
  });
}

const pulseglassSpecies = pulseglassSpeciesTechniqueCapabilities.profiles.map((profile) => {
  const compatibility = pulseglassSharedTechniqueCompatibility.find(
    (entry) => entry.speciesKey === profile.speciesKey,
  );
  if (!compatibility) throw new Error(`Missing Pulseglass compatibility ${profile.speciesKey}`);
  const combatProfile = pulseglassCombat.combatantProfiles.find(
    (candidate) => candidate.speciesKey === profile.speciesKey,
  );
  if (!combatProfile) throw new Error(`Missing Pulseglass combat profile ${profile.speciesKey}`);
  const signatureTechniqueKeys = pulseglassSignatureTechniqueKeysBySpecies.get(profile.speciesKey);
  if (!signatureTechniqueKeys)
    throw new Error(`Missing Pulseglass signature ${profile.speciesKey}`);
  return speciesFromProfile({
    family: 'pulseglass',
    manifest: pulseglassManifest,
    profile,
    compatibleTechniqueKeys: compatibility.techniqueKeys,
    signatureTechniqueKeys,
    routeTechniqueKeys: Object.freeze([]),
    stats: Object.freeze({
      maximumHealth: combatProfile.maximumHealth,
      attack: combatProfile.attack,
      defence: combatProfile.defence,
      speed: combatProfile.speed,
    }),
  });
});

const underbloomRouteModifiers = underbloomRouteModifiersBySpecies(underbloomManifest.routes);

const underbloomSpecies = underbloomCapabilities.profiles.map((profile) =>
  speciesFromProfile({
    family: 'underbloom',
    manifest: underbloomManifest,
    profile,
    compatibleTechniqueKeys: profile.expectedTechniqueKeys,
    signatureTechniqueKeys: Object.freeze([underbloomSignatureKeyBySpecies[profile.speciesKey]!]),
    routeTechniqueKeys: underbloomRouteModifiers[profile.speciesKey] ?? Object.freeze([]),
    stats: underbloomCombatStats[profile.speciesKey]!,
  }),
);

export const crossEggSpecies: readonly CrossEggSpecies[] = Object.freeze([
  ...pulseglassSpecies,
  ...underbloomSpecies,
]);

export function crossEggSpeciesFor(speciesKey: string): CrossEggSpecies {
  const species = crossEggSpecies.find((candidate) => candidate.speciesKey === speciesKey);
  if (!species) throw new Error(`Unknown cross-Egg species ${speciesKey}`);
  return species;
}

function roleUsesFrontline(profile: TeamBehaviorProfileKey): boolean {
  return ['guardian', 'striker', 'bruiser', 'setup_striker', 'terrain_specialist'].includes(
    profile,
  );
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

function crossEggCombatant(
  speciesKey: string,
  side: TeamSide,
  ordinal: number,
  tacticKey: TeamTacticKey,
  reverseLoadout: boolean,
  routeVariant: number,
): TeamCombatantInput {
  const species = crossEggSpeciesFor(speciesKey);
  const routeTechniqueKey =
    species.routeTechniqueKeys.length === 0
      ? null
      : species.routeTechniqueKeys[routeVariant % species.routeTechniqueKeys.length]!;
  const canonicalTechniqueKeys = Object.freeze([
    ...species.techniqueKeys,
    ...(routeTechniqueKey ? [routeTechniqueKey] : []),
  ]);
  const techniqueKeys = reverseLoadout
    ? Object.freeze([...canonicalTechniqueKeys].reverse())
    : canonicalTechniqueKeys;
  return Object.freeze({
    combatantId: `${species.family}:${side}:${ordinal}:${species.speciesKey}`,
    side,
    partyId: `party:${side}`,
    tacticKey,
    behaviorProfileKey: species.behaviorProfileKey,
    deploymentSlot: deploymentSlot(species.behaviorProfileKey, ordinal),
    displayName: species.displayName,
    maximumHealth: species.stats.maximumHealth,
    health: species.stats.maximumHealth,
    energy: pulseglassCombatRuleset.initialEnergy,
    barrier: 0,
    attack: species.stats.attack,
    defence: species.stats.defence,
    speed: species.stats.speed,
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

export function runCrossEggBattle(input: {
  readonly battleId: string;
  readonly seed: number;
  readonly alphaSpeciesKeys: readonly string[];
  readonly betaSpeciesKeys: readonly string[];
  readonly alphaTacticKey?: TeamTacticKey;
  readonly betaTacticKey?: TeamTacticKey;
  readonly reverseAlphaLoadout?: boolean;
  readonly reverseBetaLoadout?: boolean;
}): TeamBattleResult {
  const alphaTacticKey = input.alphaTacticKey ?? 'balanced';
  const betaTacticKey = input.betaTacticKey ?? 'balanced';
  const combatants = Object.freeze([
    ...input.alphaSpeciesKeys.map((speciesKey, ordinal) =>
      crossEggCombatant(
        speciesKey,
        'alpha',
        ordinal,
        alphaTacticKey,
        input.reverseAlphaLoadout === true,
        input.seed + ordinal,
      ),
    ),
    ...input.betaSpeciesKeys.map((speciesKey, ordinal) =>
      crossEggCombatant(
        speciesKey,
        'beta',
        ordinal,
        betaTacticKey,
        input.reverseBetaLoadout === true,
        input.seed + ordinal,
      ),
    ),
  ]);
  const battlefield = teamBattlefieldForRoster(combatants);
  return resolveDeterministicTeamBattle({
    battleId: input.battleId,
    seed: input.seed,
    rulesetVersion: 'combat-team-cross-egg-design-1',
    mode: 'pvp',
    teams: Object.freeze([
      Object.freeze({
        side: 'alpha' as const,
        controller: 'player' as const,
        ownerId: 'cross-egg:alpha',
        tacticKey: alphaTacticKey,
      }),
      Object.freeze({
        side: 'beta' as const,
        controller: 'player' as const,
        ownerId: 'cross-egg:beta',
        tacticKey: betaTacticKey,
      }),
    ]),
    rules: crossEggRules,
    balance: pulseglassCombatRuleset.balance,
    techniques: crossEggTechniqueSlice.techniques,
    statuses: crossEggTechniqueSlice.statuses,
    combatants,
    battlefield,
    obstacles: utilityBattlefieldObstacles(battlefield),
  });
}

function percentile(sorted: readonly number[], fraction: number): number {
  const index = Math.min(sorted.length - 1, Math.floor(sorted.length * fraction));
  return sorted[index] ?? 0;
}

function familyForCombatantId(combatantId: string): CrossEggFamily {
  return combatantId.startsWith('underbloom:') ? 'underbloom' : 'pulseglass';
}

function familyForSide(result: TeamBattleResult, side: TeamSide): CrossEggFamily {
  const combatant = result.combatants.find((candidate) => candidate.side === side);
  if (!combatant) throw new Error(`Missing ${side} combatant`);
  return familyForCombatantId(combatant.combatantId);
}

interface BattleTelemetryAggregate {
  unexpectedLegalWaits: number;
  noLongerUsefulInterruptions: number;
  actions: number;
  ticks: number[];
  categories: Record<CrossEggFamily, Record<CrossEggActionCategory, number>>;
}

function recordBattleTelemetry(
  aggregate: BattleTelemetryAggregate,
  result: TeamBattleResult,
): void {
  aggregate.ticks.push(result.ticksCompleted);
  for (const event of result.events) {
    if (event.kind === 'combatant_waited' && event.legalTechniqueCount > 0) {
      aggregate.unexpectedLegalWaits += 1;
    }
    if (event.kind === 'cast_interrupted' && event.reason === 'no_longer_useful') {
      aggregate.noLongerUsefulInterruptions += 1;
    }
    if (event.kind !== 'technique_used') continue;
    aggregate.actions += 1;
    const family = familyForCombatantId(event.actorId);
    for (const category of crossEggTechniqueActionCategories(
      crossEggTechnique(event.techniqueKey),
    )) {
      aggregate.categories[family][category] += 1;
    }
  }
}

function recordBattle(
  aggregate: {
    pulseglassWins: number;
    underbloomWins: number;
    draws: number;
    alphaWins: number;
    betaWins: number;
    unexpectedLegalWaits: number;
    noLongerUsefulInterruptions: number;
    actions: number;
    ticks: number[];
    categories: Record<CrossEggFamily, Record<CrossEggActionCategory, number>>;
  },
  result: TeamBattleResult,
): void {
  if (result.winnerSide === null) aggregate.draws += 1;
  else {
    if (result.winnerSide === 'alpha') aggregate.alphaWins += 1;
    else aggregate.betaWins += 1;
    const family = familyForSide(result, result.winnerSide);
    if (family === 'pulseglass') aggregate.pulseglassWins += 1;
    else aggregate.underbloomWins += 1;
  }
  recordBattleTelemetry(aggregate, result);
}

const tacticSchedule: readonly Readonly<{
  pulseglass: TeamTacticKey;
  underbloom: TeamTacticKey;
}>[] = Object.freeze([
  Object.freeze({ pulseglass: 'balanced', underbloom: 'balanced' }),
  Object.freeze({ pulseglass: 'focus_fire', underbloom: 'break_frontline' }),
  Object.freeze({ pulseglass: 'break_frontline', underbloom: 'focus_fire' }),
  Object.freeze({ pulseglass: 'controlled_advance', underbloom: 'balanced' }),
  Object.freeze({ pulseglass: 'balanced', underbloom: 'controlled_advance' }),
]);

const openRosterTacticSchedule: readonly Readonly<{
  rosterA: TeamTacticKey;
  rosterB: TeamTacticKey;
}>[] = Object.freeze([
  Object.freeze({ rosterA: 'balanced', rosterB: 'balanced' }),
  Object.freeze({ rosterA: 'focus_fire', rosterB: 'break_frontline' }),
  Object.freeze({ rosterA: 'break_frontline', rosterB: 'focus_fire' }),
  Object.freeze({ rosterA: 'controlled_advance', rosterB: 'balanced' }),
  Object.freeze({ rosterA: 'balanced', rosterB: 'controlled_advance' }),
]);

function rotateRoster(roster: readonly string[], offset: number): readonly string[] {
  if (roster.length <= 1) return roster;
  const normalizedOffset = offset % roster.length;
  return Object.freeze([...roster.slice(normalizedOffset), ...roster.slice(0, normalizedOffset)]);
}

export function runCrossEggMatchupAggregate(input: {
  readonly matchup: CrossEggMatchup;
  readonly samples: number;
}): CrossEggMatchupAggregate {
  const aggregate = {
    pulseglassWins: 0,
    underbloomWins: 0,
    draws: 0,
    alphaWins: 0,
    betaWins: 0,
    unexpectedLegalWaits: 0,
    noLongerUsefulInterruptions: 0,
    actions: 0,
    ticks: [] as number[],
    categories: {
      pulseglass: { offense: 0, support: 0, control: 0, terrain: 0 },
      underbloom: { offense: 0, support: 0, control: 0, terrain: 0 },
    },
  };
  for (let sample = 1; sample <= input.samples; sample += 1) {
    const tactics = tacticSchedule[(sample - 1) % tacticSchedule.length]!;
    const reversePulseglass = sample % 2 === 0;
    const reverseUnderbloom = sample % 3 === 0;
    const seed = input.matchup.pulseglass.length * 100_000 + sample;
    recordBattle(
      aggregate,
      runCrossEggBattle({
        battleId: `cross-egg:${input.matchup.key}:${sample}:pulseglass-alpha`,
        seed,
        alphaSpeciesKeys: input.matchup.pulseglass,
        betaSpeciesKeys: input.matchup.underbloom,
        alphaTacticKey: tactics.pulseglass,
        betaTacticKey: tactics.underbloom,
        reverseAlphaLoadout: reversePulseglass,
        reverseBetaLoadout: reverseUnderbloom,
      }),
    );
    recordBattle(
      aggregate,
      runCrossEggBattle({
        battleId: `cross-egg:${input.matchup.key}:${sample}:underbloom-alpha`,
        seed,
        alphaSpeciesKeys: input.matchup.underbloom,
        betaSpeciesKeys: input.matchup.pulseglass,
        alphaTacticKey: tactics.underbloom,
        betaTacticKey: tactics.pulseglass,
        reverseAlphaLoadout: reverseUnderbloom,
        reverseBetaLoadout: reversePulseglass,
      }),
    );
  }
  aggregate.ticks.sort((left, right) => left - right);
  const mode =
    `${input.matchup.pulseglass.length}v${input.matchup.underbloom.length}` as CrossEggMode;
  return Object.freeze({
    matchupKey: input.matchup.key,
    mode,
    stage: input.matchup.stage,
    battles: input.samples * 2,
    pulseglassWins: aggregate.pulseglassWins,
    underbloomWins: aggregate.underbloomWins,
    draws: aggregate.draws,
    alphaWins: aggregate.alphaWins,
    betaWins: aggregate.betaWins,
    medianTicks: percentile(aggregate.ticks, 0.5),
    p90Ticks: percentile(aggregate.ticks, 0.9),
    unexpectedLegalWaits: aggregate.unexpectedLegalWaits,
    noLongerUsefulInterruptions: aggregate.noLongerUsefulInterruptions,
    actions: aggregate.actions,
    actionCategoryCountsByFamily: Object.freeze({
      pulseglass: Object.freeze(aggregate.categories.pulseglass),
      underbloom: Object.freeze(aggregate.categories.underbloom),
    }),
  });
}

export function runOpenEggRosterAggregate(input: {
  readonly matchup: OpenEggRosterMatchup;
  readonly samples: number;
}): OpenEggRosterAggregate {
  if (input.matchup.rosterA.length !== input.matchup.rosterB.length) {
    throw new Error(`Open roster matchup ${input.matchup.key} must use equal team sizes`);
  }
  const aggregate = {
    rosterAWins: 0,
    rosterBWins: 0,
    draws: 0,
    alphaWins: 0,
    betaWins: 0,
    unexpectedLegalWaits: 0,
    noLongerUsefulInterruptions: 0,
    actions: 0,
    ticks: [] as number[],
    categories: {
      pulseglass: { offense: 0, support: 0, control: 0, terrain: 0 },
      underbloom: { offense: 0, support: 0, control: 0, terrain: 0 },
    },
  };
  const record = (result: TeamBattleResult, alphaRoster: 'a' | 'b'): void => {
    if (result.winnerSide === null) aggregate.draws += 1;
    else {
      if (result.winnerSide === 'alpha') aggregate.alphaWins += 1;
      else aggregate.betaWins += 1;
      const winningRoster =
        result.winnerSide === 'alpha' ? alphaRoster : alphaRoster === 'a' ? 'b' : 'a';
      if (winningRoster === 'a') aggregate.rosterAWins += 1;
      else aggregate.rosterBWins += 1;
    }
    recordBattleTelemetry(aggregate, result);
  };

  for (let sample = 1; sample <= input.samples; sample += 1) {
    const tactics = openRosterTacticSchedule[(sample - 1) % openRosterTacticSchedule.length]!;
    const rosterA = rotateRoster(input.matchup.rosterA, sample - 1);
    const rosterB = rotateRoster(input.matchup.rosterB, sample * 2 - 1);
    const reverseRosterA = sample % 2 === 0;
    const reverseRosterB = sample % 3 === 0;
    const seed = input.matchup.rosterA.length * 200_000 + sample;
    record(
      runCrossEggBattle({
        battleId: `open-egg-roster:${input.matchup.key}:${sample}:a-alpha`,
        seed,
        alphaSpeciesKeys: rosterA,
        betaSpeciesKeys: rosterB,
        alphaTacticKey: tactics.rosterA,
        betaTacticKey: tactics.rosterB,
        reverseAlphaLoadout: reverseRosterA,
        reverseBetaLoadout: reverseRosterB,
      }),
      'a',
    );
    record(
      runCrossEggBattle({
        battleId: `open-egg-roster:${input.matchup.key}:${sample}:b-alpha`,
        seed,
        alphaSpeciesKeys: rosterB,
        betaSpeciesKeys: rosterA,
        alphaTacticKey: tactics.rosterB,
        betaTacticKey: tactics.rosterA,
        reverseAlphaLoadout: reverseRosterB,
        reverseBetaLoadout: reverseRosterA,
      }),
      'b',
    );
  }
  aggregate.ticks.sort((left, right) => left - right);
  const mode = `${input.matchup.rosterA.length}v${input.matchup.rosterB.length}` as CrossEggMode;
  return Object.freeze({
    matchupKey: input.matchup.key,
    mode,
    stage: input.matchup.stage,
    battles: input.samples * 2,
    rosterAWins: aggregate.rosterAWins,
    rosterBWins: aggregate.rosterBWins,
    draws: aggregate.draws,
    alphaWins: aggregate.alphaWins,
    betaWins: aggregate.betaWins,
    medianTicks: percentile(aggregate.ticks, 0.5),
    p90Ticks: percentile(aggregate.ticks, 0.9),
    unexpectedLegalWaits: aggregate.unexpectedLegalWaits,
    noLongerUsefulInterruptions: aggregate.noLongerUsefulInterruptions,
    actions: aggregate.actions,
    actionCategoryCountsByFamily: Object.freeze({
      pulseglass: Object.freeze(aggregate.categories.pulseglass),
      underbloom: Object.freeze(aggregate.categories.underbloom),
    }),
  });
}

export const crossEggMatchups: Readonly<Record<CrossEggMode, readonly CrossEggMatchup[]>> =
  Object.freeze({
    '1v1': Object.freeze([
      Object.freeze({
        key: 'rookie-controller',
        stage: 'Rookie',
        pulseglass: Object.freeze(['species.mirebit']),
        underbloom: Object.freeze(['species.plasmire']),
      }),
      Object.freeze({
        key: 'rookie-mobile-offense',
        stage: 'Rookie',
        pulseglass: Object.freeze(['species.cinderlyn']),
        underbloom: Object.freeze(['species.puffskip']),
      }),
      Object.freeze({
        key: 'champion-guardian',
        stage: 'Champion',
        pulseglass: Object.freeze(['species.rampartusk']),
        underbloom: Object.freeze(['species.bracketusk']),
      }),
      Object.freeze({
        key: 'champion-controller',
        stage: 'Champion',
        pulseglass: Object.freeze(['species.patchmire']),
        underbloom: Object.freeze(['species.mazeplasmod']),
      }),
      Object.freeze({
        key: 'champion-skirmisher',
        stage: 'Champion',
        pulseglass: Object.freeze(['species.veilwing']),
        underbloom: Object.freeze(['species.sporehorn']),
      }),
      Object.freeze({
        key: 'champion-support',
        stage: 'Champion',
        pulseglass: Object.freeze(['species.skyribbon']),
        underbloom: Object.freeze(['species.orchidwisp']),
      }),
      Object.freeze({
        key: 'ultimate-guardian',
        stage: 'Ultimate',
        pulseglass: Object.freeze(['species.bastiora']),
        underbloom: Object.freeze(['species.lichen_citadel']),
      }),
      Object.freeze({
        key: 'ultimate-support',
        stage: 'Ultimate',
        pulseglass: Object.freeze(['species.hearthloom']),
        underbloom: Object.freeze(['species.hollow_nursery']),
      }),
      Object.freeze({
        key: 'ultimate-setup',
        stage: 'Ultimate',
        pulseglass: Object.freeze(['species.kernox']),
        underbloom: Object.freeze(['species.mycoforger']),
      }),
      Object.freeze({
        key: 'mega-guardian',
        stage: 'Mega',
        pulseglass: Object.freeze(['species.auralith_sovereign']),
        underbloom: Object.freeze(['species.walking_biome']),
      }),
    ]),
    '2v2': Object.freeze([
      Object.freeze({
        key: 'rookie-complete-pulseglass',
        stage: 'Rookie',
        pulseglass: Object.freeze(['species.cinderlyn', 'species.mirebit']),
        underbloom: Object.freeze(['species.puffskip', 'species.plasmire']),
      }),
      Object.freeze({
        key: 'champion-guardian-support',
        stage: 'Champion',
        pulseglass: Object.freeze(['species.rampartusk', 'species.skyribbon']),
        underbloom: Object.freeze(['species.bracketusk', 'species.orchidwisp']),
      }),
      Object.freeze({
        key: 'champion-control-mobility',
        stage: 'Champion',
        pulseglass: Object.freeze(['species.patchmire', 'species.veilwing']),
        underbloom: Object.freeze(['species.mazeplasmod', 'species.sporehorn']),
      }),
      Object.freeze({
        key: 'ultimate-guardian-support',
        stage: 'Ultimate',
        pulseglass: Object.freeze(['species.bastiora', 'species.hearthloom']),
        underbloom: Object.freeze(['species.lichen_citadel', 'species.hollow_nursery']),
      }),
      Object.freeze({
        key: 'mega-protection-pressure',
        stage: 'Mega',
        pulseglass: Object.freeze(['species.auralith_sovereign', 'species.kinetarch']),
        underbloom: Object.freeze(['species.walking_biome', 'species.storm_of_seeds']),
      }),
    ]),
    '4v4': Object.freeze([
      Object.freeze({
        key: 'rookie-full-rosters',
        stage: 'Rookie',
        pulseglass: Object.freeze([
          'species.cinderlyn',
          'species.mirebit',
          'species.cinderlyn',
          'species.mirebit',
        ]),
        underbloom: Object.freeze([
          'species.mosscap',
          'species.rootkin',
          'species.puffskip',
          'species.plasmire',
        ]),
      }),
      Object.freeze({
        key: 'champion-role-coverage',
        stage: 'Champion',
        pulseglass: Object.freeze([
          'species.rampartusk',
          'species.skyribbon',
          'species.veilwing',
          'species.gravemaw',
        ]),
        underbloom: Object.freeze([
          'species.bracketusk',
          'species.orchidwisp',
          'species.sporehorn',
          'species.mazeplasmod',
        ]),
      }),
      Object.freeze({
        key: 'ultimate-role-coverage',
        stage: 'Ultimate',
        pulseglass: Object.freeze([
          'species.bastiora',
          'species.kernox',
          'species.hearthloom',
          'species.bastiora',
        ]),
        underbloom: Object.freeze([
          'species.lichen_citadel',
          'species.mycoforger',
          'species.hollow_nursery',
          'species.canopyweaver',
        ]),
      }),
      Object.freeze({
        key: 'mega-role-coverage',
        stage: 'Mega',
        pulseglass: Object.freeze([
          'species.auralith_sovereign',
          'species.kinetarch',
          'species.auralith_sovereign',
          'species.kinetarch',
        ]),
        underbloom: Object.freeze([
          'species.walking_biome',
          'species.worldroot_concord',
          'species.storm_of_seeds',
          'species.crown_beneath_soil',
        ]),
      }),
    ]),
  });

export const openEggRosterMatchups: Readonly<
  Record<CrossEggMode, readonly OpenEggRosterMatchup[]>
> = Object.freeze({
  '1v1': Object.freeze([
    Object.freeze({
      key: 'rookie-cross-family-pressure',
      stage: 'Rookie',
      rosterA: Object.freeze(['species.cinderlyn']),
      rosterB: Object.freeze(['species.puffskip']),
    }),
    Object.freeze({
      key: 'rookie-pulseglass-internal',
      stage: 'Rookie',
      rosterA: Object.freeze(['species.cinderlyn']),
      rosterB: Object.freeze(['species.mirebit']),
    }),
    Object.freeze({
      key: 'rookie-underbloom-internal',
      stage: 'Rookie',
      rosterA: Object.freeze(['species.puffskip']),
      rosterB: Object.freeze(['species.plasmire']),
    }),
    Object.freeze({
      key: 'champion-cross-family-support',
      stage: 'Champion',
      rosterA: Object.freeze(['species.skyribbon']),
      rosterB: Object.freeze(['species.orchidwisp']),
    }),
  ]),
  '2v2': Object.freeze([
    Object.freeze({
      key: 'champion-mixed-guardian-support',
      stage: 'Champion',
      rosterA: Object.freeze(['species.rampartusk', 'species.orchidwisp']),
      rosterB: Object.freeze(['species.bracketusk', 'species.skyribbon']),
    }),
    Object.freeze({
      key: 'champion-mixed-control-mobility',
      stage: 'Champion',
      rosterA: Object.freeze(['species.patchmire', 'species.sporehorn']),
      rosterB: Object.freeze(['species.mazeplasmod', 'species.veilwing']),
    }),
    Object.freeze({
      key: 'ultimate-mixed-protection',
      stage: 'Ultimate',
      rosterA: Object.freeze(['species.bastiora', 'species.hollow_nursery']),
      rosterB: Object.freeze(['species.lichen_citadel', 'species.hearthloom']),
    }),
    Object.freeze({
      key: 'mega-mixed-pressure',
      stage: 'Mega',
      rosterA: Object.freeze(['species.auralith_sovereign', 'species.storm_of_seeds']),
      rosterB: Object.freeze(['species.walking_biome', 'species.kinetarch']),
    }),
  ]),
  '4v4': Object.freeze([
    Object.freeze({
      key: 'rookie-mixed-complete',
      stage: 'Rookie',
      rosterA: Object.freeze([
        'species.cinderlyn',
        'species.mirebit',
        'species.mosscap',
        'species.puffskip',
      ]),
      rosterB: Object.freeze([
        'species.cinderlyn',
        'species.mirebit',
        'species.rootkin',
        'species.plasmire',
      ]),
    }),
    Object.freeze({
      key: 'champion-mixed-role-mesh',
      stage: 'Champion',
      rosterA: Object.freeze([
        'species.rampartusk',
        'species.skyribbon',
        'species.sporehorn',
        'species.mazeplasmod',
      ]),
      rosterB: Object.freeze([
        'species.bracketusk',
        'species.orchidwisp',
        'species.veilwing',
        'species.gravemaw',
      ]),
    }),
    Object.freeze({
      key: 'ultimate-mixed-role-mesh',
      stage: 'Ultimate',
      rosterA: Object.freeze([
        'species.bastiora',
        'species.hearthloom',
        'species.mycoforger',
        'species.spore_tempest',
      ]),
      rosterB: Object.freeze([
        'species.kernox',
        'species.bastiora',
        'species.lichen_citadel',
        'species.hollow_nursery',
      ]),
    }),
    Object.freeze({
      key: 'mega-mixed-role-mesh',
      stage: 'Mega',
      rosterA: Object.freeze([
        'species.auralith_sovereign',
        'species.kinetarch',
        'species.storm_of_seeds',
        'species.worldroot_concord',
      ]),
      rosterB: Object.freeze([
        'species.auralith_sovereign',
        'species.kinetarch',
        'species.walking_biome',
        'species.crown_beneath_soil',
      ]),
    }),
  ]),
});
