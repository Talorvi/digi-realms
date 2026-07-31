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
import type { ContentStatus, InjuryBodyRegion, InjuryRuleset } from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;
const severities = ['minor', 'moderate', 'severe'] as const;
const bodyRegions = ['head', 'torso', 'forelimb', 'hindlimb', 'tail', 'plate', 'membrane'] as const;
const blockedActions = ['train_extreme', 'battle_pvp'] as const;
const permanentStats = ['maximumHealth', 'attack', 'defence', 'speed'] as const;

function parseBodyRegions(
  value: unknown,
  path: string,
  context: ParseContext,
): readonly InjuryBodyRegion[] {
  return Object.freeze(
    arrayValue(value, path, context).map((region, index) =>
      enumValue(region, bodyRegions, `${path}[${index}]`, context),
    ),
  );
}

export function parseInjuryRuleset(value: unknown, sourceName = 'injury ruleset'): InjuryRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const pvp = record(source.pvp, '$.pvp', context);
  const careCall = record(source.careCall, '$.careCall', context);
  const result: InjuryRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    pvp: freezeRecord({
      minimumRounds: integerValue(pvp.minimumRounds, '$.pvp.minimumRounds', context),
      pairCooldownSeconds: integerValue(
        pvp.pairCooldownSeconds,
        '$.pvp.pairCooldownSeconds',
        context,
      ),
      defeatedChancePermille: integerValue(
        pvp.defeatedChancePermille,
        '$.pvp.defeatedChancePermille',
        context,
      ),
      lowHealthThresholdPermille: integerValue(
        pvp.lowHealthThresholdPermille,
        '$.pvp.lowHealthThresholdPermille',
        context,
      ),
      lowHealthChancePermille: integerValue(
        pvp.lowHealthChancePermille,
        '$.pvp.lowHealthChancePermille',
        context,
      ),
      permanentChanceWithinInjuryPermille: integerValue(
        pvp.permanentChanceWithinInjuryPermille,
        '$.pvp.permanentChanceWithinInjuryPermille',
        context,
      ),
      maximumPermanentWounds: integerValue(
        pvp.maximumPermanentWounds,
        '$.pvp.maximumPermanentWounds',
        context,
      ),
    }),
    injuries: Object.freeze(
      arrayValue(source.injuries, '$.injuries', context).map((value, index) => {
        const entry = record(value, `$.injuries[${index}]`, context);
        return freezeRecord({
          key: stringValue(entry.key, `$.injuries[${index}].key`, context),
          displayName: stringValue(entry.displayName, `$.injuries[${index}].displayName`, context),
          summary: stringValue(entry.summary, `$.injuries[${index}].summary`, context),
          symptomSummary: stringValue(
            entry.symptomSummary,
            `$.injuries[${index}].symptomSummary`,
            context,
          ),
          severity: enumValue(entry.severity, severities, `$.injuries[${index}].severity`, context),
          eligibleBodyRegions: parseBodyRegions(
            entry.eligibleBodyRegions,
            `$.injuries[${index}].eligibleBodyRegions`,
            context,
          ),
          blockedActions: Object.freeze(
            arrayValue(entry.blockedActions, `$.injuries[${index}].blockedActions`, context).map(
              (action, actionIndex) =>
                enumValue(
                  action,
                  blockedActions,
                  `$.injuries[${index}].blockedActions[${actionIndex}]`,
                  context,
                ),
            ),
          ),
          treatmentKeys: stringArray(
            entry.treatmentKeys,
            `$.injuries[${index}].treatmentKeys`,
            context,
          ),
          permanentWoundKey: stringValue(
            entry.permanentWoundKey,
            `$.injuries[${index}].permanentWoundKey`,
            context,
          ),
        });
      }),
    ),
    treatments: Object.freeze(
      arrayValue(source.treatments, '$.treatments', context).map((value, index) => {
        const entry = record(value, `$.treatments[${index}]`, context);
        return freezeRecord({
          key: stringValue(entry.key, `$.treatments[${index}].key`, context),
          displayName: stringValue(
            entry.displayName,
            `$.treatments[${index}].displayName`,
            context,
          ),
          summary: stringValue(entry.summary, `$.treatments[${index}].summary`, context),
          eligibleInjuryKeys: stringArray(
            entry.eligibleInjuryKeys,
            `$.treatments[${index}].eligibleInjuryKeys`,
            context,
          ),
          recoverySeconds: integerValue(
            entry.recoverySeconds,
            `$.treatments[${index}].recoverySeconds`,
            context,
          ),
        });
      }),
    ),
    permanentWounds: Object.freeze(
      arrayValue(source.permanentWounds, '$.permanentWounds', context).map((value, index) => {
        const entry = record(value, `$.permanentWounds[${index}]`, context);
        return freezeRecord({
          key: stringValue(entry.key, `$.permanentWounds[${index}].key`, context),
          displayName: stringValue(
            entry.displayName,
            `$.permanentWounds[${index}].displayName`,
            context,
          ),
          summary: stringValue(entry.summary, `$.permanentWounds[${index}].summary`, context),
          sourceInjuryKeys: stringArray(
            entry.sourceInjuryKeys,
            `$.permanentWounds[${index}].sourceInjuryKeys`,
            context,
          ),
          stat: enumValue(entry.stat, permanentStats, `$.permanentWounds[${index}].stat`, context),
          multiplierMilli: integerValue(
            entry.multiplierMilli,
            `$.permanentWounds[${index}].multiplierMilli`,
            context,
          ),
        });
      }),
    ),
    anatomyProfiles: Object.freeze(
      arrayValue(source.anatomyProfiles, '$.anatomyProfiles', context).map((value, index) => {
        const entry = record(value, `$.anatomyProfiles[${index}]`, context);
        return freezeRecord({
          key: stringValue(entry.key, `$.anatomyProfiles[${index}].key`, context),
          speciesKeys: stringArray(
            entry.speciesKeys,
            `$.anatomyProfiles[${index}].speciesKeys`,
            context,
          ),
          bodyRegions: parseBodyRegions(
            entry.bodyRegions,
            `$.anatomyProfiles[${index}].bodyRegions`,
            context,
          ),
        });
      }),
    ),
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

  if (!/^injury\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match injury.<lowercase_key>');
  }
  const injuryKeys = new Set(result.injuries.map((entry) => entry.key));
  const treatmentKeys = new Set(result.treatments.map((entry) => entry.key));
  const woundKeys = new Set(result.permanentWounds.map((entry) => entry.key));
  if (injuryKeys.size !== result.injuries.length)
    context.issue('$.injuries', 'keys must be unique');
  if (treatmentKeys.size !== result.treatments.length)
    context.issue('$.treatments', 'keys must be unique');
  if (woundKeys.size !== result.permanentWounds.length) {
    context.issue('$.permanentWounds', 'keys must be unique');
  }
  for (const [index, injury] of result.injuries.entries()) {
    if (!/^injury\.[a-z0-9_.-]+$/.test(injury.key)) {
      context.issue(`$.injuries[${index}].key`, 'must match injury.<lowercase_key>');
    }
    if (!woundKeys.has(injury.permanentWoundKey)) {
      context.issue(`$.injuries[${index}].permanentWoundKey`, 'references an unknown wound');
    }
    for (const key of injury.treatmentKeys) {
      if (!treatmentKeys.has(key)) {
        context.issue(`$.injuries[${index}].treatmentKeys`, `references unknown treatment ${key}`);
      }
    }
  }
  for (const [index, treatment] of result.treatments.entries()) {
    if (!/^injury_treatment\.[a-z0-9_.-]+$/.test(treatment.key)) {
      context.issue(`$.treatments[${index}].key`, 'must match injury_treatment.<lowercase_key>');
    }
    for (const key of treatment.eligibleInjuryKeys) {
      if (!injuryKeys.has(key)) {
        context.issue(
          `$.treatments[${index}].eligibleInjuryKeys`,
          `references unknown injury ${key}`,
        );
      }
    }
  }
  for (const [index, wound] of result.permanentWounds.entries()) {
    if (!/^permanent_wound\.[a-z0-9_.-]+$/.test(wound.key)) {
      context.issue(
        `$.permanentWounds[${index}].key`,
        'must match permanent_wound.<lowercase_key>',
      );
    }
    if (wound.multiplierMilli < 900 || wound.multiplierMilli > 1000) {
      context.issue(`$.permanentWounds[${index}].multiplierMilli`, 'must be between 900 and 1000');
    }
    for (const key of wound.sourceInjuryKeys) {
      if (!injuryKeys.has(key)) {
        context.issue(
          `$.permanentWounds[${index}].sourceInjuryKeys`,
          `references unknown injury ${key}`,
        );
      }
    }
  }
  for (const value of [
    result.pvp.defeatedChancePermille,
    result.pvp.lowHealthThresholdPermille,
    result.pvp.lowHealthChancePermille,
    result.pvp.permanentChanceWithinInjuryPermille,
  ]) {
    if (value < 0 || value > 1000)
      context.issue('$.pvp', 'permille values must be between 0 and 1000');
  }
  if (result.pvp.maximumPermanentWounds !== 1) {
    context.issue(
      '$.pvp.maximumPermanentWounds',
      'the current persistence model supports exactly one',
    );
  }
  if (result.careCall.canGenerateCareMistake !== false) {
    context.issue('$.careCall.canGenerateCareMistake', 'must be false');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
