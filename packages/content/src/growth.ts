import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  booleanValue,
  enumValue,
  freezeRecord,
  integerValue,
  nullableString,
  ParseContext,
  record,
  stringValue,
} from './parse-utils.js';
import type {
  ContentStatus,
  EvolutionGrowthFormDefinition,
  EvolutionGrowthRuleset,
  EvolutionStage,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;
const growthStages = ['Fresh', 'In-Training', 'Rookie', 'Champion', 'Ultimate', 'Mega'] as const;
const resolutionModes = [
  'single_route',
  'best_candidate_at_deadline',
  'eligible_then_fallback',
  'eligible_or_fail',
  'none',
] as const;

function parseForm(
  value: unknown,
  path: string,
  context: ParseContext,
): EvolutionGrowthFormDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    sourceSpeciesKey: stringValue(source.sourceSpeciesKey, `${path}.sourceSpeciesKey`, context),
    stage: enumValue(source.stage, growthStages, `${path}.stage`, context) as Exclude<
      EvolutionStage,
      'Egg'
    >,
    evaluationAfterSeconds: integerValue(
      source.evaluationAfterSeconds,
      `${path}.evaluationAfterSeconds`,
      context,
    ),
    resolutionMode: enumValue(
      source.resolutionMode,
      resolutionModes,
      `${path}.resolutionMode`,
      context,
    ),
    fallbackRouteKey: nullableString(source.fallbackRouteKey, `${path}.fallbackRouteKey`, context),
    enabled: booleanValue(source.enabled, `${path}.enabled`, context),
  });
}

export function parseEvolutionGrowthRuleset(
  value: unknown,
  sourceName = 'evolution growth ruleset',
): EvolutionGrowthRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const forms = Object.freeze(
    arrayValue(source.forms, '$.forms', context).map((item, index) =>
      parseForm(item, `$.forms[${index}]`, context),
    ),
  );
  const result: EvolutionGrowthRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    pauseWhileResting: booleanValue(source.pauseWhileResting, '$.pauseWhileResting', context),
    migrationGraceSeconds: integerValue(
      source.migrationGraceSeconds,
      '$.migrationGraceSeconds',
      context,
    ),
    forms,
  });

  const species = new Set<string>();
  for (const [index, form] of forms.entries()) {
    if (species.has(form.sourceSpeciesKey)) {
      context.issue(`$.forms[${index}].sourceSpeciesKey`, 'must be unique');
    }
    species.add(form.sourceSpeciesKey);
    if (form.evaluationAfterSeconds <= 0) {
      context.issue(`$.forms[${index}].evaluationAfterSeconds`, 'must be positive');
    }
    const needsFallback =
      form.resolutionMode === 'best_candidate_at_deadline' ||
      form.resolutionMode === 'eligible_then_fallback';
    if (needsFallback !== (form.fallbackRouteKey !== null)) {
      context.issue(
        `$.forms[${index}].fallbackRouteKey`,
        needsFallback
          ? 'is required for this resolution mode'
          : 'must be null for this resolution mode',
      );
    }
  }
  if (result.migrationGraceSeconds < 0) {
    context.issue('$.migrationGraceSeconds', 'must not be negative');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
