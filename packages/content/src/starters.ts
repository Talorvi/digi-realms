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
  StarterAvailability,
  StarterCatalog,
  StarterDefinition,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;
const starterAvailabilities = ['launch', 'hidden', 'future'] as const;

function parseStarter(value: unknown, path: string, context: ParseContext): StarterDefinition {
  const source = record(value, path, context);
  const starter = freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    lineKey: stringValue(source.lineKey, `${path}.lineKey`, context),
    eggKey: stringValue(source.eggKey, `${path}.eggKey`, context),
    hatchRouteKey: stringValue(source.hatchRouteKey, `${path}.hatchRouteKey`, context),
    requirementSetKey: stringValue(source.requirementSetKey, `${path}.requirementSetKey`, context),
    initialSpeciesKey: stringValue(source.initialSpeciesKey, `${path}.initialSpeciesKey`, context),
    availability: enumValue(
      source.availability,
      starterAvailabilities,
      `${path}.availability`,
      context,
    ) as StarterAvailability,
    sortOrder: integerValue(source.sortOrder, `${path}.sortOrder`, context),
  });

  if (!/^starter\.[a-z0-9_.]+$/.test(starter.key)) {
    context.issue(`${path}.key`, 'must match starter.<lowercase_key>');
  }
  if (starter.sortOrder < 0) context.issue(`${path}.sortOrder`, 'must be non-negative');
  return starter;
}

export function parseStarterCatalog(
  value: unknown,
  sourceName = 'starter catalog',
): StarterCatalog {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const starters = Object.freeze(
    arrayValue(source.starters, '$.starters', context).map((starter, index) =>
      parseStarter(starter, `$.starters[${index}]`, context),
    ),
  );

  if (starters.length === 0) context.issue('$.starters', 'must contain at least one starter');
  if (new Set(starters.map((starter) => starter.key)).size !== starters.length) {
    context.issue('$.starters', 'starter keys must be unique');
  }
  if (new Set(starters.map((starter) => starter.eggKey)).size !== starters.length) {
    context.issue('$.starters', 'starter egg keys must be unique');
  }

  const result: StarterCatalog = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    catalogKey: stringValue(source.catalogKey, '$.catalogKey', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    starters,
  });

  if (!/^starter_catalog\.[a-z0-9_]+$/.test(result.catalogKey)) {
    context.issue('$.catalogKey', 'must match starter_catalog.<lowercase_key>');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
