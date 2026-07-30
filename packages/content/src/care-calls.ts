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
  CareCallResolutionKind,
  CareCallRuleset,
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
const triggers = ['form_entered', 'stat_depleted'] as const;
const triggerStats = ['satiety', 'energy'] as const;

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

  if (new Set(eligibleStages).size !== eligibleStages.length) {
    context.issue(`${path}.eligibleStages`, 'values must be unique');
  }
  if (new Set(parsedResolutionKinds).size !== parsedResolutionKinds.length) {
    context.issue(`${path}.resolutionKinds`, 'values must be unique');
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
    bondEventKey: stringValue(source.bondEventKey, `${path}.bondEventKey`, context),
    canGenerateCareMistake: booleanValue(
      source.canGenerateCareMistake,
      `${path}.canGenerateCareMistake`,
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
  if (result.trigger === 'stat_depleted' && result.triggerStat === null) {
    context.issue(`${path}.triggerStat`, 'must identify the depleted stat');
  }
  if (result.trigger === 'stat_depleted' && result.availableAfterSeconds !== 0) {
    context.issue(`${path}.availableAfterSeconds`, 'must be zero for stat_depleted calls');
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
