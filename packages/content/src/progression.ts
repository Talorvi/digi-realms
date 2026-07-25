import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  enumValue,
  freezeRecord,
  integerValue,
  ParseContext,
  record,
  stringValue,
} from './parse-utils.js';
import type {
  ContentStatus,
  PartnerLevelDefinition,
  ProgressionRewardDefinition,
  ProgressionRuleset,
  ProgressionTechniqueUnlockDefinition,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;

function parseLevel(value: unknown, path: string, context: ParseContext): PartnerLevelDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    level: integerValue(source.level, `${path}.level`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    minimumExperience: integerValue(source.minimumExperience, `${path}.minimumExperience`, context),
  });
}

function parseReward(
  value: unknown,
  path: string,
  context: ParseContext,
): ProgressionRewardDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    sourceKind: enumValue(
      source.sourceKind,
      ['practice_battle'] as const,
      `${path}.sourceKind`,
      context,
    ),
    sourceKey: stringValue(source.sourceKey, `${path}.sourceKey`, context),
    experienceDelta: integerValue(source.experienceDelta, `${path}.experienceDelta`, context),
    outcomePolicy: enumValue(
      source.outcomePolicy,
      ['completion'] as const,
      `${path}.outcomePolicy`,
      context,
    ),
  });
}

function parseTechniqueUnlock(
  value: unknown,
  path: string,
  context: ParseContext,
): ProgressionTechniqueUnlockDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    speciesKey: stringValue(source.speciesKey, `${path}.speciesKey`, context),
    requiredLevel: integerValue(source.requiredLevel, `${path}.requiredLevel`, context),
    techniqueKey: stringValue(source.techniqueKey, `${path}.techniqueKey`, context),
  });
}

export function parseProgressionRuleset(
  value: unknown,
  sourceName = 'progression ruleset',
): ProgressionRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const levels = Object.freeze(
    arrayValue(source.levels, '$.levels', context).map((level, index) =>
      parseLevel(level, `$.levels[${index}]`, context),
    ),
  );
  const rewards = Object.freeze(
    arrayValue(source.rewards, '$.rewards', context).map((reward, index) =>
      parseReward(reward, `$.rewards[${index}]`, context),
    ),
  );
  const techniqueUnlocks = Object.freeze(
    arrayValue(source.techniqueUnlocks, '$.techniqueUnlocks', context).map((unlock, index) =>
      parseTechniqueUnlock(unlock, `$.techniqueUnlocks[${index}]`, context),
    ),
  );
  const result: ProgressionRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    maximumLevel: integerValue(source.maximumLevel, '$.maximumLevel', context),
    levels,
    rewards,
    techniqueUnlocks,
  });

  if (!/^progression\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match progression.<lowercase_key>');
  }
  if (levels.length === 0 || levels[0]?.level !== 1 || levels[0].minimumExperience !== 0) {
    context.issue('$.levels', 'must start at level 1 with zero experience');
  }
  for (let index = 1; index < levels.length; index += 1) {
    const previous = levels[index - 1];
    const current = levels[index];
    if (
      !previous ||
      !current ||
      current.level !== previous.level + 1 ||
      current.minimumExperience <= previous.minimumExperience
    ) {
      context.issue('$.levels', 'levels and thresholds must increase strictly and consecutively');
      break;
    }
  }
  if (levels.at(-1)?.level !== result.maximumLevel) {
    context.issue('$.maximumLevel', 'must equal the final configured level');
  }
  const rewardKeys = new Set<string>();
  for (const [index, reward] of rewards.entries()) {
    if (!/^progression_reward\.[a-z0-9_.-]+$/.test(reward.key)) {
      context.issue(`$.rewards[${index}].key`, 'must match progression_reward.<lowercase_key>');
    }
    if (rewardKeys.has(reward.key)) context.issue('$.rewards', 'keys must be unique');
    rewardKeys.add(reward.key);
    if (reward.experienceDelta <= 0) {
      context.issue(`$.rewards[${index}].experienceDelta`, 'must be positive');
    }
  }
  const unlockKeys = new Set<string>();
  const unlockTargets = new Set<string>();
  for (const [index, unlock] of techniqueUnlocks.entries()) {
    const path = `$.techniqueUnlocks[${index}]`;
    if (!/^technique_unlock\.[a-z0-9_.-]+$/.test(unlock.key)) {
      context.issue(`${path}.key`, 'must match technique_unlock.<lowercase_key>');
    }
    if (!/^species\.[a-z0-9_.-]+$/.test(unlock.speciesKey)) {
      context.issue(`${path}.speciesKey`, 'must match species.<lowercase_key>');
    }
    if (!/^technique\.[a-z0-9_.-]+$/.test(unlock.techniqueKey)) {
      context.issue(`${path}.techniqueKey`, 'must match technique.<lowercase_key>');
    }
    if (unlock.requiredLevel < 2 || unlock.requiredLevel > result.maximumLevel) {
      context.issue(`${path}.requiredLevel`, 'must be between 2 and maximumLevel');
    }
    if (unlockKeys.has(unlock.key)) context.issue('$.techniqueUnlocks', 'keys must be unique');
    unlockKeys.add(unlock.key);
    const target = `${unlock.speciesKey}:${unlock.techniqueKey}`;
    if (unlockTargets.has(target)) {
      context.issue('$.techniqueUnlocks', 'species and technique targets must be unique');
    }
    unlockTargets.add(target);
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
