import { ContentValidationError } from './errors.js';
import {
  booleanValue,
  enumValue,
  freezeRecord,
  integerValue,
  ParseContext,
  record,
  stringValue,
} from './parse-utils.js';
import type { ContentStatus, RestRuleset } from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;

export function parseRestRuleset(value: unknown, sourceName = 'rest ruleset'): RestRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const result: RestRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    defaultWakeLocalMinute: integerValue(
      source.defaultWakeLocalMinute,
      '$.defaultWakeLocalMinute',
      context,
    ),
    activeDurationMinutes: integerValue(
      source.activeDurationMinutes,
      '$.activeDurationMinutes',
      context,
    ),
    restDurationMinutes: integerValue(source.restDurationMinutes, '$.restDurationMinutes', context),
    earlySleepLeadMinutes: integerValue(
      source.earlySleepLeadMinutes,
      '$.earlySleepLeadMinutes',
      context,
    ),
    routineChangeCooldownSeconds: integerValue(
      source.routineChangeCooldownSeconds,
      '$.routineChangeCooldownSeconds',
      context,
    ),
    pauseCareCallsDuringRest: booleanValue(
      source.pauseCareCallsDuringRest,
      '$.pauseCareCallsDuringRest',
      context,
    ),
    pauseRandomEventDeadlinesDuringRest: booleanValue(
      source.pauseRandomEventDeadlinesDuringRest,
      '$.pauseRandomEventDeadlinesDuringRest',
      context,
    ),
    continueBiologicalAgeDuringRest: booleanValue(
      source.continueBiologicalAgeDuringRest,
      '$.continueBiologicalAgeDuringRest',
      context,
    ),
    continueEvolutionDuringRest: booleanValue(
      source.continueEvolutionDuringRest,
      '$.continueEvolutionDuringRest',
      context,
    ),
  });

  if (!/^rest\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match rest.<lowercase_key>');
  }
  if (result.defaultWakeLocalMinute < 0 || result.defaultWakeLocalMinute >= 1_440) {
    context.issue('$.defaultWakeLocalMinute', 'must be a minute within a local day');
  }
  if (result.activeDurationMinutes + result.restDurationMinutes !== 1_440) {
    context.issue('$', 'activeDurationMinutes and restDurationMinutes must total 1440');
  }
  if (result.earlySleepLeadMinutes > result.activeDurationMinutes) {
    context.issue('$.earlySleepLeadMinutes', 'must not exceed the active window');
  }
  if (
    !result.pauseCareCallsDuringRest ||
    !result.pauseRandomEventDeadlinesDuringRest ||
    !result.continueBiologicalAgeDuringRest ||
    !result.continueEvolutionDuringRest
  ) {
    context.issue('$', 'foundation rest semantics must preserve the accepted Phase 24 contract');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
