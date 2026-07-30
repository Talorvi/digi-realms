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
import type { ContentStatus, LifecycleRuleset } from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;

export function parseLifecycleRuleset(
  value: unknown,
  sourceName = 'lifecycle ruleset',
): LifecycleRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const biologicalAge = record(source.biologicalAge, '$.biologicalAge', context);
  const mortality = record(source.mortality, '$.mortality', context);
  const rescue = record(source.rescue, '$.rescue', context);
  const legacy = record(source.legacy, '$.legacy', context);
  const result: LifecycleRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    biologicalAge: freezeRecord({
      matureAgeSeconds: integerValue(
        biologicalAge.matureAgeSeconds,
        '$.biologicalAge.matureAgeSeconds',
        context,
      ),
      seniorAgeSeconds: integerValue(
        biologicalAge.seniorAgeSeconds,
        '$.biologicalAge.seniorAgeSeconds',
        context,
      ),
      frailAgeSeconds: integerValue(
        biologicalAge.frailAgeSeconds,
        '$.biologicalAge.frailAgeSeconds',
        context,
      ),
      naturalDeathAgeSeconds: integerValue(
        biologicalAge.naturalDeathAgeSeconds,
        '$.biologicalAge.naturalDeathAgeSeconds',
        context,
      ),
      migrationGraceSeconds: integerValue(
        biologicalAge.migrationGraceSeconds,
        '$.biologicalAge.migrationGraceSeconds',
        context,
      ),
    }),
    mortality: freezeRecord({
      careMistakeThreshold: integerValue(
        mortality.careMistakeThreshold,
        '$.mortality.careMistakeThreshold',
        context,
      ),
      frailCareMistakeThreshold: integerValue(
        mortality.frailCareMistakeThreshold,
        '$.mortality.frailCareMistakeThreshold',
        context,
      ),
      conditionEpisodeThreshold: integerValue(
        mortality.conditionEpisodeThreshold,
        '$.mortality.conditionEpisodeThreshold',
        context,
      ),
      injuryEpisodeThreshold: integerValue(
        mortality.injuryEpisodeThreshold,
        '$.mortality.injuryEpisodeThreshold',
        context,
      ),
      untreatedConditionSeconds: integerValue(
        mortality.untreatedConditionSeconds,
        '$.mortality.untreatedConditionSeconds',
        context,
      ),
      fatalConditionSeverities: Object.freeze(
        arrayValue(
          mortality.fatalConditionSeverities,
          '$.mortality.fatalConditionSeverities',
          context,
        ).map((severity, index) =>
          enumValue(
            severity,
            ['moderate', 'severe'] as const,
            `$.mortality.fatalConditionSeverities[${index}]`,
            context,
          ),
        ),
      ),
    }),
    rescue: freezeRecord({
      noticeMaximumSeconds: integerValue(
        rescue.noticeMaximumSeconds,
        '$.rescue.noticeMaximumSeconds',
        context,
      ),
      windowSeconds: integerValue(rescue.windowSeconds, '$.rescue.windowSeconds', context),
      requiredPoints: integerValue(rescue.requiredPoints, '$.rescue.requiredPoints', context),
      maximumPointsPerInput: integerValue(
        rescue.maximumPointsPerInput,
        '$.rescue.maximumPointsPerInput',
        context,
      ),
      minimumInputIntervalMilliseconds: integerValue(
        rescue.minimumInputIntervalMilliseconds,
        '$.rescue.minimumInputIntervalMilliseconds',
        context,
      ),
      naturalLifeExtensionSeconds: integerValue(
        rescue.naturalLifeExtensionSeconds,
        '$.rescue.naturalLifeExtensionSeconds',
        context,
      ),
    }),
    legacy: freezeRecord({
      minimumFinalFormSeconds: integerValue(
        legacy.minimumFinalFormSeconds,
        '$.legacy.minimumFinalFormSeconds',
        context,
      ),
      traitKey: stringValue(legacy.traitKey, '$.legacy.traitKey', context),
      displayName: stringValue(legacy.displayName, '$.legacy.displayName', context),
      summary: stringValue(legacy.summary, '$.legacy.summary', context),
      startingBondExperience: integerValue(
        legacy.startingBondExperience,
        '$.legacy.startingBondExperience',
        context,
      ),
      startingExperience: integerValue(
        legacy.startingExperience,
        '$.legacy.startingExperience',
        context,
      ),
    }),
  });

  const ages = result.biologicalAge;
  if (!(
    ages.matureAgeSeconds < ages.seniorAgeSeconds &&
    ages.seniorAgeSeconds < ages.frailAgeSeconds &&
    ages.frailAgeSeconds < ages.naturalDeathAgeSeconds
  )) {
    context.issue('$.biologicalAge', 'life-stage thresholds must be strictly increasing');
  }
  if (!/^lifecycle\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match lifecycle.<lowercase_key>');
  }
  if (!/^legacy_trait\.[a-z0-9_.-]+$/.test(result.legacy.traitKey)) {
    context.issue('$.legacy.traitKey', 'must match legacy_trait.<lowercase_key>');
  }
  if (result.rescue.maximumPointsPerInput > result.rescue.requiredPoints) {
    context.issue('$.rescue.maximumPointsPerInput', 'must not exceed requiredPoints');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
