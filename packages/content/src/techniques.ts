import { ContentValidationError } from './errors.js';
import type { ContentIssue } from './errors.js';
import {
  arrayValue,
  enumValue,
  freezeRecord,
  integerValue,
  ParseContext,
  record,
  stringArray,
  stringValue,
} from './parse-utils.js';
import {
  combatTechniqueCategories,
  evolutionStages,
  sharedTechniqueSchools,
  sharedTechniqueTargetPatterns,
  type ContentStatus,
  type EvolutionStage,
  type ResolvedSpeciesTechniqueCompatibility,
  type SharedTechniqueCatalog,
  type SharedTechniqueDefinition,
  type SharedTechniqueEffectDefinition,
  type SpeciesTechniqueCapabilitiesCatalog,
  type SpeciesTechniqueCapabilityProfile,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;
const activationStates = ['planned', 'approved', 'pilot'] as const;
const effectKinds = [
  'deal_damage',
  'add_barrier',
  'modify_energy',
  'apply_status',
  'heal',
  'remove_status',
  'modify_stat',
  'set_field',
] as const;

const stageRank = new Map<EvolutionStage, number>(
  evolutionStages.map((stage, index) => [stage, index]),
);

function optionalInteger(value: unknown, path: string, context: ParseContext): number | undefined {
  return value === undefined ? undefined : integerValue(value, path, context);
}

function optionalString(value: unknown, path: string, context: ParseContext): string | undefined {
  return value === undefined ? undefined : stringValue(value, path, context);
}

function parseSharedTechniqueEffect(
  value: unknown,
  path: string,
  context: ParseContext,
): SharedTechniqueEffectDefinition {
  const source = record(value, path, context);
  const power = optionalInteger(source.power, `${path}.power`, context);
  const amount = optionalInteger(source.amount, `${path}.amount`, context);
  const statusKey = optionalString(source.statusKey, `${path}.statusKey`, context);
  const chanceBasisPoints = optionalInteger(
    source.chanceBasisPoints,
    `${path}.chanceBasisPoints`,
    context,
  );
  const statKey = optionalString(source.statKey, `${path}.statKey`, context);
  const fieldKey = optionalString(source.fieldKey, `${path}.fieldKey`, context);
  return freezeRecord({
    kind: enumValue(source.kind, effectKinds, `${path}.kind`, context),
    targetPattern: enumValue(
      source.targetPattern,
      sharedTechniqueTargetPatterns,
      `${path}.targetPattern`,
      context,
    ),
    ...(power === undefined ? {} : { power }),
    ...(amount === undefined ? {} : { amount }),
    ...(statusKey === undefined ? {} : { statusKey }),
    ...(chanceBasisPoints === undefined ? {} : { chanceBasisPoints }),
    ...(statKey === undefined ? {} : { statKey }),
    ...(fieldKey === undefined ? {} : { fieldKey }),
  });
}

function parseSharedTechnique(
  value: unknown,
  path: string,
  context: ParseContext,
): SharedTechniqueDefinition {
  const source = record(value, path, context);
  const compatibility = record(source.compatibility, `${path}.compatibility`, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    school: enumValue(source.school, sharedTechniqueSchools, `${path}.school`, context),
    category: enumValue(source.category, combatTechniqueCategories, `${path}.category`, context),
    minimumStage: enumValue(source.minimumStage, evolutionStages, `${path}.minimumStage`, context),
    targetPattern: enumValue(
      source.targetPattern,
      sharedTechniqueTargetPatterns,
      `${path}.targetPattern`,
      context,
    ),
    power: integerValue(source.power, `${path}.power`, context),
    accuracyBasisPoints: integerValue(
      source.accuracyBasisPoints,
      `${path}.accuracyBasisPoints`,
      context,
    ),
    energyCost: integerValue(source.energyCost, `${path}.energyCost`, context),
    cooldownRounds: integerValue(source.cooldownRounds, `${path}.cooldownRounds`, context),
    priority: integerValue(source.priority, `${path}.priority`, context),
    tags: stringArray(source.tags, `${path}.tags`, context),
    compatibility: freezeRecord({
      requiredAll: stringArray(
        compatibility.requiredAll,
        `${path}.compatibility.requiredAll`,
        context,
      ),
      requiredAny: stringArray(
        compatibility.requiredAny,
        `${path}.compatibility.requiredAny`,
        context,
      ),
      forbidden: stringArray(compatibility.forbidden, `${path}.compatibility.forbidden`, context),
    }),
    activationState: enumValue(
      source.activationState,
      activationStates,
      `${path}.activationState`,
      context,
    ),
    effects: Object.freeze(
      arrayValue(source.effects, `${path}.effects`, context).map((effect, index) =>
        parseSharedTechniqueEffect(effect, `${path}.effects[${index}]`, context),
      ),
    ),
  });
}

export function parseSharedTechniqueCatalog(
  value: unknown,
  sourceName = 'shared technique catalog',
): SharedTechniqueCatalog {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const techniques = Object.freeze(
    arrayValue(source.techniques, '$.techniques', context).map((technique, index) =>
      parseSharedTechnique(technique, `$.techniques[${index}]`, context),
    ),
  );
  const result: SharedTechniqueCatalog = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    catalogKey: stringValue(source.catalogKey, '$.catalogKey', context),
    catalogVersion: stringValue(source.catalogVersion, '$.catalogVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    statScale: integerValue(source.statScale, '$.statScale', context) as 1000,
    accuracyScale: integerValue(source.accuracyScale, '$.accuracyScale', context) as 10000,
    statusKeys: stringArray(source.statusKeys, '$.statusKeys', context),
    techniques,
  });

  if (result.statScale !== 1000) context.issue('$.statScale', 'must equal 1000');
  if (result.accuracyScale !== 10000) context.issue('$.accuracyScale', 'must equal 10000');
  if (!/^technique_catalog\.[a-z0-9_.-]+$/.test(result.catalogKey)) {
    context.issue('$.catalogKey', 'must match technique_catalog.<lowercase_key>');
  }
  if (new Set(result.statusKeys).size !== result.statusKeys.length) {
    context.issue('$.statusKeys', 'status keys must be unique');
  }
  const keys = techniques.map((technique) => technique.key);
  if (new Set(keys).size !== keys.length)
    context.issue('$.techniques', 'stable keys must be unique');
  const knownStatuses = new Set(result.statusKeys);
  for (const [index, technique] of techniques.entries()) {
    const path = `$.techniques[${index}]`;
    if (!/^technique\.shared\.[a-z0-9_.-]+$/.test(technique.key)) {
      context.issue(`${path}.key`, 'must match technique.shared.<lowercase_key>');
    }
    if (technique.accuracyBasisPoints < 0 || technique.accuracyBasisPoints > 10000) {
      context.issue(`${path}.accuracyBasisPoints`, 'must be between 0 and 10000');
    }
    if (technique.effects.length === 0) context.issue(`${path}.effects`, 'must not be empty');
    for (const [effectIndex, effect] of technique.effects.entries()) {
      const effectPath = `${path}.effects[${effectIndex}]`;
      if (effect.targetPattern !== technique.targetPattern && effect.targetPattern !== 'self') {
        context.issue(
          `${effectPath}.targetPattern`,
          'must match the technique target pattern or explicitly target self',
        );
      }
      if (effect.kind === 'deal_damage' && (!effect.power || effect.power <= 0)) {
        context.issue(`${effectPath}.power`, 'deal_damage requires positive power');
      }
      if (effect.kind === 'apply_status') {
        if (!effect.statusKey)
          context.issue(`${effectPath}.statusKey`, 'apply_status requires statusKey');
        if (effect.statusKey && !knownStatuses.has(effect.statusKey)) {
          context.issue(`${effectPath}.statusKey`, `references unknown status ${effect.statusKey}`);
        }
      }
      if (
        effect.chanceBasisPoints !== undefined &&
        (effect.chanceBasisPoints < 0 || effect.chanceBasisPoints > 10000)
      ) {
        context.issue(`${effectPath}.chanceBasisPoints`, 'must be between 0 and 10000');
      }
    }
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}

function parseCapabilityProfile(
  value: unknown,
  path: string,
  context: ParseContext,
): SpeciesTechniqueCapabilityProfile {
  const source = record(value, path, context);
  return freezeRecord({
    speciesKey: stringValue(source.speciesKey, `${path}.speciesKey`, context),
    stage: enumValue(source.stage, evolutionStages, `${path}.stage`, context),
    affinities: stringArray(source.affinities, `${path}.affinities`, context),
    anatomy: stringArray(source.anatomy, `${path}.anatomy`, context),
    forbidden: stringArray(source.forbidden, `${path}.forbidden`, context),
    expectedTechniqueKeys: stringArray(
      source.expectedTechniqueKeys,
      `${path}.expectedTechniqueKeys`,
      context,
    ),
    pilotGrantTechniqueKey: stringValue(
      source.pilotGrantTechniqueKey,
      `${path}.pilotGrantTechniqueKey`,
      context,
    ),
  });
}

export function parseSpeciesTechniqueCapabilitiesCatalog(
  value: unknown,
  sourceName = 'species technique capabilities',
): SpeciesTechniqueCapabilitiesCatalog {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const profiles = Object.freeze(
    arrayValue(source.profiles, '$.profiles', context).map((profile, index) =>
      parseCapabilityProfile(profile, `$.profiles[${index}]`, context),
    ),
  );
  const result: SpeciesTechniqueCapabilitiesCatalog = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    catalogKey: stringValue(source.catalogKey, '$.catalogKey', context),
    catalogVersion: stringValue(source.catalogVersion, '$.catalogVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    profiles,
  });
  const speciesKeys = profiles.map((profile) => profile.speciesKey);
  if (new Set(speciesKeys).size !== speciesKeys.length) {
    context.issue('$.profiles', 'species keys must be unique');
  }
  for (const [index, profile] of profiles.entries()) {
    const allTags = [...profile.affinities, ...profile.anatomy];
    if (new Set(allTags).size !== allTags.length) {
      context.issue(`$.profiles[${index}]`, 'affinity and anatomy tags must not overlap');
    }
    if (profile.forbidden.some((tag) => allTags.includes(tag))) {
      context.issue(`$.profiles[${index}].forbidden`, 'forbidden tags conflict with capabilities');
    }
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}

export function isSharedTechniqueCompatible(
  technique: SharedTechniqueDefinition,
  profile: SpeciesTechniqueCapabilityProfile,
): boolean {
  const minimumRank = stageRank.get(technique.minimumStage) ?? Number.MAX_SAFE_INTEGER;
  const profileRank = stageRank.get(profile.stage) ?? -1;
  if (profileRank < minimumRank) return false;
  const capabilities = new Set([...profile.affinities, ...profile.anatomy]);
  if (technique.compatibility.requiredAll.some((tag) => !capabilities.has(tag))) return false;
  if (
    technique.compatibility.requiredAny.length > 0 &&
    !technique.compatibility.requiredAny.some((tag) => capabilities.has(tag))
  ) {
    return false;
  }
  if (technique.compatibility.forbidden.some((tag) => capabilities.has(tag))) return false;
  if (profile.forbidden.some((tag) => technique.tags.includes(tag))) return false;
  return true;
}

export function resolveSpeciesTechniqueCompatibility(
  catalog: SharedTechniqueCatalog,
  capabilities: SpeciesTechniqueCapabilitiesCatalog,
): readonly ResolvedSpeciesTechniqueCompatibility[] {
  return Object.freeze(
    capabilities.profiles.map((profile) =>
      freezeRecord({
        speciesKey: profile.speciesKey,
        techniqueKeys: Object.freeze(
          catalog.techniques
            .filter((technique) => isSharedTechniqueCompatible(technique, profile))
            .map((technique) => technique.key)
            .sort(),
        ),
        pilotGrantTechniqueKey: profile.pilotGrantTechniqueKey,
      }),
    ),
  );
}

export function assertExpectedSpeciesTechniqueCompatibility(
  catalog: SharedTechniqueCatalog,
  capabilities: SpeciesTechniqueCapabilitiesCatalog,
): readonly ResolvedSpeciesTechniqueCompatibility[] {
  const resolved = resolveSpeciesTechniqueCompatibility(catalog, capabilities);
  const issues: ContentIssue[] = [];
  for (const profile of capabilities.profiles) {
    const actual =
      resolved.find((entry) => entry.speciesKey === profile.speciesKey)?.techniqueKeys ?? [];
    const expected = [...profile.expectedTechniqueKeys].sort();
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      issues.push({
        path: profile.speciesKey,
        message: `expected ${expected.join(', ')}, resolved ${actual.join(', ')}`,
      });
    }
    if (!actual.includes(profile.pilotGrantTechniqueKey)) {
      issues.push({
        path: profile.speciesKey,
        message: `pilot grant ${profile.pilotGrantTechniqueKey} is not compatible`,
      });
    }
  }
  if (issues.length > 0) {
    throw new ContentValidationError('species technique compatibility', issues);
  }
  return resolved;
}
