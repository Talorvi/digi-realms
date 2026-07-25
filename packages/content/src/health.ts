import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  booleanValue,
  enumValue,
  freezeRecord,
  integerValue,
  ParseContext,
  record,
  stringArray,
  stringValue,
} from './parse-utils.js';
import {
  evolutionStages,
  type ContentStatus,
  type HealthConditionDefinition,
  type HealthRuleset,
  type HealthTreatmentDefinition,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;
const healthActions = ['feed', 'train', 'clean', 'sleep', 'wake', 'battle'] as const;

function parseCondition(
  value: unknown,
  path: string,
  context: ParseContext,
): HealthConditionDefinition {
  const source = record(value, path, context);
  const trigger = record(source.trigger, `${path}.trigger`, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    symptomSummary: stringValue(source.symptomSummary, `${path}.symptomSummary`, context),
    severity: enumValue(
      source.severity,
      ['mild', 'moderate', 'severe'] as const,
      `${path}.severity`,
      context,
    ),
    initialSeverity: integerValue(source.initialSeverity, `${path}.initialSeverity`, context),
    maximumSeverity: integerValue(source.maximumSeverity, `${path}.maximumSeverity`, context),
    causeCategory: stringValue(source.causeCategory, `${path}.causeCategory`, context),
    blockedActions: Object.freeze(
      arrayValue(source.blockedActions, `${path}.blockedActions`, context).map((action, index) =>
        enumValue(action, healthActions, `${path}.blockedActions[${index}]`, context),
      ),
    ),
    trigger: freezeRecord({
      kind: enumValue(
        trigger.kind,
        ['consecutive_care_action'] as const,
        `${path}.trigger.kind`,
        context,
      ),
      careKind: enumValue(
        trigger.careKind,
        ['train'] as const,
        `${path}.trigger.careKind`,
        context,
      ),
      actionKey: stringValue(trigger.actionKey, `${path}.trigger.actionKey`, context),
      minimumCount: integerValue(trigger.minimumCount, `${path}.trigger.minimumCount`, context),
      eligibleStages: Object.freeze(
        arrayValue(trigger.eligibleStages, `${path}.trigger.eligibleStages`, context).map(
          (stage, index) =>
            enumValue(stage, evolutionStages, `${path}.trigger.eligibleStages[${index}]`, context),
        ),
      ),
    }),
    treatmentKeys: stringArray(source.treatmentKeys, `${path}.treatmentKeys`, context),
  });
}

function parseTreatment(
  value: unknown,
  path: string,
  context: ParseContext,
): HealthTreatmentDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    eligibleConditionKeys: stringArray(
      source.eligibleConditionKeys,
      `${path}.eligibleConditionKeys`,
      context,
    ),
    recoverySeconds: integerValue(source.recoverySeconds, `${path}.recoverySeconds`, context),
  });
}

export function parseHealthRuleset(value: unknown, sourceName = 'health ruleset'): HealthRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const conditions = Object.freeze(
    arrayValue(source.conditions, '$.conditions', context).map((condition, index) =>
      parseCondition(condition, `$.conditions[${index}]`, context),
    ),
  );
  const treatments = Object.freeze(
    arrayValue(source.treatments, '$.treatments', context).map((treatment, index) =>
      parseTreatment(treatment, `$.treatments[${index}]`, context),
    ),
  );
  const careCall = record(source.careCall, '$.careCall', context);
  const result: HealthRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    severityScale: integerValue(source.severityScale, '$.severityScale', context) as 1000,
    conditions,
    treatments,
    careCall: freezeRecord({
      key: stringValue(careCall.key, '$.careCall.key', context),
      displayName: stringValue(careCall.displayName, '$.careCall.displayName', context),
      summary: stringValue(careCall.summary, '$.careCall.summary', context),
      graceSeconds: integerValue(careCall.graceSeconds, '$.careCall.graceSeconds', context),
      canGenerateCareMistake: booleanValue(
        careCall.canGenerateCareMistake,
        '$.careCall.canGenerateCareMistake',
        context,
      ) as false,
    }),
  });

  if (result.severityScale !== 1000) context.issue('$.severityScale', 'must equal 1000');
  if (result.careCall.canGenerateCareMistake !== false) {
    context.issue('$.careCall.canGenerateCareMistake', 'must be false in the foundation slice');
  }
  if (!/^health\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match health.<lowercase_key>');
  }
  const conditionKeys = new Set(conditions.map((condition) => condition.key));
  const treatmentKeys = new Set(treatments.map((treatment) => treatment.key));
  if (conditionKeys.size !== conditions.length)
    context.issue('$.conditions', 'keys must be unique');
  if (treatmentKeys.size !== treatments.length)
    context.issue('$.treatments', 'keys must be unique');
  for (const [index, condition] of conditions.entries()) {
    const path = `$.conditions[${index}]`;
    if (!/^health_condition\.[a-z0-9_.-]+$/.test(condition.key)) {
      context.issue(`${path}.key`, 'must match health_condition.<lowercase_key>');
    }
    if (condition.initialSeverity <= 0 || condition.maximumSeverity < condition.initialSeverity) {
      context.issue(`${path}.initialSeverity`, 'must be positive and not exceed maximumSeverity');
    }
    if (condition.trigger.minimumCount < 2) {
      context.issue(`${path}.trigger.minimumCount`, 'must be at least 2');
    }
    for (const treatmentKey of condition.treatmentKeys) {
      if (!treatmentKeys.has(treatmentKey)) {
        context.issue(`${path}.treatmentKeys`, `references unknown treatment ${treatmentKey}`);
      }
    }
  }
  for (const [index, treatment] of treatments.entries()) {
    const path = `$.treatments[${index}]`;
    if (!/^treatment\.[a-z0-9_.-]+$/.test(treatment.key)) {
      context.issue(`${path}.key`, 'must match treatment.<lowercase_key>');
    }
    if (treatment.recoverySeconds < 0) {
      context.issue(`${path}.recoverySeconds`, 'must be non-negative');
    }
    for (const conditionKey of treatment.eligibleConditionKeys) {
      if (!conditionKeys.has(conditionKey)) {
        context.issue(
          `${path}.eligibleConditionKeys`,
          `references unknown condition ${conditionKey}`,
        );
      }
    }
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
