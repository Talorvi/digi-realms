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
  BondEventDefinition,
  BondLevelDefinition,
  BondRuleset,
  ContentStatus,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;

function parseBondLevel(value: unknown, path: string, context: ParseContext): BondLevelDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    minimumExperience: integerValue(source.minimumExperience, `${path}.minimumExperience`, context),
    normalizedLevel: integerValue(source.normalizedLevel, `${path}.normalizedLevel`, context),
  });
}

function parseBondEvent(value: unknown, path: string, context: ParseContext): BondEventDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    experienceDelta: integerValue(source.experienceDelta, `${path}.experienceDelta`, context),
  });
}

export function parseBondRuleset(value: unknown, sourceName = 'bond ruleset'): BondRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const levels = Object.freeze(
    arrayValue(source.levels, '$.levels', context).map((item, index) =>
      parseBondLevel(item, `$.levels[${index}]`, context),
    ),
  );
  const events = Object.freeze(
    arrayValue(source.events, '$.events', context).map((item, index) =>
      parseBondEvent(item, `$.events[${index}]`, context),
    ),
  );

  for (const [path, keys] of [
    ['$.levels', levels.map((level) => level.key)],
    ['$.events', events.map((event) => event.key)],
  ] as const) {
    if (new Set(keys).size !== keys.length) context.issue(path, 'keys must be unique');
  }

  for (let index = 0; index < levels.length; index += 1) {
    const level = levels[index];
    const previous = levels[index - 1];
    if (!level) continue;
    if (level.minimumExperience < 0) {
      context.issue(`$.levels[${index}].minimumExperience`, 'must be non-negative');
    }
    if (level.normalizedLevel < 0 || level.normalizedLevel > 1000) {
      context.issue(`$.levels[${index}].normalizedLevel`, 'must be between 0 and 1000');
    }
    if (previous && level.minimumExperience <= previous.minimumExperience) {
      context.issue('$.levels', 'minimumExperience values must be strictly increasing');
    }
    if (previous && level.normalizedLevel <= previous.normalizedLevel) {
      context.issue('$.levels', 'normalizedLevel values must be strictly increasing');
    }
  }
  if (levels[0]?.minimumExperience !== 0 || levels[0]?.normalizedLevel !== 0) {
    context.issue('$.levels[0]', 'first bond level must start at zero');
  }
  if (levels.at(-1)?.normalizedLevel !== 1000) {
    context.issue('$.levels', 'final bond level must normalize to 1000');
  }
  for (const [index, event] of events.entries()) {
    if (event.experienceDelta <= 0) {
      context.issue(`$.events[${index}].experienceDelta`, 'must be positive');
    }
  }

  const result: BondRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    normalizedScale: integerValue(source.normalizedScale, '$.normalizedScale', context) as 1000,
    levels,
    events,
  });

  if (result.normalizedScale !== 1000) context.issue('$.normalizedScale', 'must equal 1000');
  if (!/^bond\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match bond.<lowercase_key>');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
