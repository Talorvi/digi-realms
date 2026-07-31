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
import type {
  CareCallDefinition,
  CareCallRepeatPolicy,
  CareCallResolutionKind,
  CareCallRuleset,
  CareMistakeKind,
  ContentStatus,
  EvolutionStage,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;
const evolutionStages = [
  'Egg',
  'Fresh',
  'In-Training',
  'Rookie',
  'Champion',
  'Ultimate',
  'Mega',
] as const;
const resolutionKinds = ['feed', 'train', 'clean', 'sleep', 'wake', 'environment'] as const;
const severities = ['gentle', 'normal', 'urgent'] as const;
const scopes = ['species', 'universal'] as const;
const triggers = ['form_entered', 'stat_depleted', 'daily_rest_preparation'] as const;
const triggerStats = ['satiety', 'energy'] as const;
const mistakeKinds = ['hunger', 'exhaustion', 'sleep_preparation'] as const;
const repeatPolicies = ['none', 'while_need_unresolved', 'daily'] as const;

function parseCareCall(value: unknown, path: string, context: ParseContext): CareCallDefinition {
  const source = record(value, path, context);
  const eligibleStages = Object.freeze(
    arrayValue(source.eligibleStages, `${path}.eligibleStages`, context).map((stage, index) =>
      enumValue(stage, evolutionStages, `${path}.eligibleStages[${index}]`, context),
    ),
  ) as readonly EvolutionStage[];
  const parsedResolutionKinds = Object.freeze(
    arrayValue(source.resolutionKinds, `${path}.resolutionKinds`, context).map((kind, index) =>
      enumValue(kind, resolutionKinds, `${path}.resolutionKinds[${index}]`, context),
    ),
  ) as readonly CareCallResolutionKind[];
  const resolutionActionKeys = stringArray(
    source.resolutionActionKeys,
    `${path}.resolutionActionKeys`,
    context,
  );

  if (new Set(eligibleStages).size !== eligibleStages.length) {
    context.issue(`${path}.eligibleStages`, 'values must be unique');
  }
  if (new Set(parsedResolutionKinds).size !== parsedResolutionKinds.length) {
    context.issue(`${path}.resolutionKinds`, 'values must be unique');
  }
  if (new Set(resolutionActionKeys).size !== resolutionActionKeys.length) {
    context.issue(`${path}.resolutionActionKeys`, 'values must be unique');
  }

  const result = freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    scope: enumValue(source.scope, scopes, `${path}.scope`, context),
    eligibleSpeciesKeys: stringArray(
      source.eligibleSpeciesKeys,
      `${path}.eligibleSpeciesKeys`,
      context,
    ),
    eligibleStages,
    trigger: enumValue(source.trigger, triggers, `${path}.trigger`, context),
    triggerStat:
      source.triggerStat === null
        ? null
        : enumValue(source.triggerStat, triggerStats, `${path}.triggerStat`, context),
    availableAfterSeconds: integerValue(
      source.availableAfterSeconds,
      `${path}.availableAfterSeconds`,
      context,
    ),
    graceSeconds: integerValue(source.graceSeconds, `${path}.graceSeconds`, context),
    severity: enumValue(source.severity, severities, `${path}.severity`, context),
    resolutionKinds: parsedResolutionKinds,
    resolutionActionKeys,
    bondEventKey: stringValue(source.bondEventKey, `${path}.bondEventKey`, context),
    canGenerateCareMistake: booleanValue(
      source.canGenerateCareMistake,
      `${path}.canGenerateCareMistake`,
      context,
    ),
    mistakeKind:
      source.mistakeKind === null
        ? null
        : (enumValue(
            source.mistakeKind,
            mistakeKinds,
            `${path}.mistakeKind`,
            context,
          ) as CareMistakeKind),
    repeatPolicy: enumValue(
      source.repeatPolicy,
      repeatPolicies,
      `${path}.repeatPolicy`,
      context,
    ) as CareCallRepeatPolicy,
    repeatAfterSeconds: integerValue(
      source.repeatAfterSeconds,
      `${path}.repeatAfterSeconds`,
      context,
    ),
    maximumMistakesPerActiveWindow: integerValue(
      source.maximumMistakesPerActiveWindow,
      `${path}.maximumMistakesPerActiveWindow`,
      context,
    ),
    routineLeadSeconds: integerValue(
      source.routineLeadSeconds,
      `${path}.routineLeadSeconds`,
      context,
    ),
  });

  if (!/^care_call\.[a-z0-9_.-]+$/.test(result.key)) {
    context.issue(`${path}.key`, 'must match care_call.<lowercase_key>');
  }
  if (result.availableAfterSeconds < 0 || result.availableAfterSeconds > 86_400) {
    context.issue(`${path}.availableAfterSeconds`, 'must be between 0 and 86400');
  }
  if (result.graceSeconds < 60 || result.graceSeconds > 86_400) {
    context.issue(`${path}.graceSeconds`, 'must be between 60 and 86400');
  }
  if (result.scope === 'species' && result.eligibleSpeciesKeys.length === 0) {
    context.issue(
      `${path}.eligibleSpeciesKeys`,
      'must contain at least one species for species scope',
    );
  }
  if (result.scope === 'universal' && result.eligibleSpeciesKeys.length > 0) {
    context.issue(`${path}.eligibleSpeciesKeys`, 'must be empty for universal scope');
  }
  if (result.eligibleStages.length === 0) {
    context.issue(`${path}.eligibleStages`, 'must contain at least one stage');
  }
  if (result.resolutionKinds.length === 0) {
    context.issue(`${path}.resolutionKinds`, 'must contain at least one resolution kind');
  }
  if (!/^bond\.[a-z0-9_.-]+$/.test(result.bondEventKey)) {
    context.issue(`${path}.bondEventKey`, 'must reference a stable bond.* key');
  }
  if (result.trigger === 'form_entered' && result.triggerStat !== null) {
    context.issue(`${path}.triggerStat`, 'must be null for form_entered calls');
  }
  if (result.trigger === 'daily_rest_preparation' && result.triggerStat !== null) {
    context.issue(`${path}.triggerStat`, 'must be null for daily_rest_preparation calls');
  }
  if (result.trigger === 'stat_depleted' && result.triggerStat === null) {
    context.issue(`${path}.triggerStat`, 'must identify the depleted stat');
  }
  if (result.trigger === 'stat_depleted' && result.availableAfterSeconds !== 0) {
    context.issue(`${path}.availableAfterSeconds`, 'must be zero for stat_depleted calls');
  }
  if (result.canGenerateCareMistake && result.mistakeKind === null) {
    context.issue(`${path}.mistakeKind`, 'is required when the call can generate a care mistake');
  }
  if (!result.canGenerateCareMistake && result.mistakeKind !== null) {
    context.issue(`${path}.mistakeKind`, 'must be null for informational calls');
  }
  if (result.repeatAfterSeconds < 0 || result.repeatAfterSeconds > 86_400) {
    context.issue(`${path}.repeatAfterSeconds`, 'must be between 0 and 86400');
  }
  if (result.maximumMistakesPerActiveWindow < 1 || result.maximumMistakesPerActiveWindow > 24) {
    context.issue(`${path}.maximumMistakesPerActiveWindow`, 'must be between 1 and 24');
  }
  if (result.routineLeadSeconds < 0 || result.routineLeadSeconds > 14_400) {
    context.issue(`${path}.routineLeadSeconds`, 'must be between 0 and 14400');
  }
  if (result.repeatPolicy === 'while_need_unresolved' && result.trigger !== 'stat_depleted') {
    context.issue(`${path}.repeatPolicy`, 'while_need_unresolved requires stat_depleted');
  }
  if (result.repeatPolicy === 'daily' && result.trigger !== 'daily_rest_preparation') {
    context.issue(`${path}.repeatPolicy`, 'daily requires daily_rest_preparation');
  }
  if (result.trigger === 'daily_rest_preparation') {
    if (result.repeatPolicy !== 'daily') {
      context.issue(`${path}.repeatPolicy`, 'must be daily for daily_rest_preparation');
    }
    if (result.routineLeadSeconds < result.graceSeconds) {
      context.issue(
        `${path}.routineLeadSeconds`,
        'must be at least the grace window for daily_rest_preparation',
      );
    }
  } else if (result.routineLeadSeconds !== 0) {
    context.issue(`${path}.routineLeadSeconds`, 'must be zero outside daily_rest_preparation');
  }
  if (result.repeatPolicy === 'none' && result.repeatAfterSeconds !== 0) {
    context.issue(`${path}.repeatAfterSeconds`, 'must be zero when repeatPolicy is none');
  }
  for (const [index, actionKey] of result.resolutionActionKeys.entries()) {
    if (!/^[a-z]+\.[a-z0-9_.-]+$/.test(actionKey)) {
      context.issue(`${path}.resolutionActionKeys[${index}]`, 'must be a stable action key');
    }
  }
  return result;
}

export function parseCareCallRuleset(
  value: unknown,
  sourceName = 'care-call ruleset',
): CareCallRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const calls = Object.freeze(
    arrayValue(source.calls, '$.calls', context).map((call, index) =>
      parseCareCall(call, `$.calls[${index}]`, context),
    ),
  );
  const callKeys = calls.map((call) => call.key);
  if (new Set(callKeys).size !== callKeys.length) {
    context.issue('$.calls', 'call keys must be unique');
  }

  const result: CareCallRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    calls,
  });

  if (!/^care_calls\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match care_calls.<lowercase_key>');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
