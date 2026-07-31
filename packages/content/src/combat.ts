import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  enumValue,
  freezeRecord,
  integerValue,
  nullableString,
  ParseContext,
  record,
  stringArray,
  stringValue,
} from './parse-utils.js';
import {
  combatTechniqueCategories,
  evolutionStages,
  type CombatEffectDefinition,
  type CombatBalanceDefinition,
  type CombatRuleset,
  type CombatStatusDefinition,
  type CombatTechniqueDefinition,
  type CombatantProfileDefinition,
  type ContentStatus,
  type PracticeEncounterDefinition,
  type RouteTechniqueInheritanceDefinition,
} from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;
const combatTargets = ['self', 'opponent'] as const;

function parseCombatBalance(
  value: unknown,
  path: string,
  context: ParseContext,
): CombatBalanceDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    model: enumValue(source.model, ['global_balance_v2'] as const, `${path}.model`, context),
    defenceConstant: integerValue(source.defenceConstant, `${path}.defenceConstant`, context),
    minimumDamagePermille: integerValue(
      source.minimumDamagePermille,
      `${path}.minimumDamagePermille`,
      context,
    ),
    pressureStartRound: integerValue(
      source.pressureStartRound,
      `${path}.pressureStartRound`,
      context,
    ),
    pressureDamageStepPermille: integerValue(
      source.pressureDamageStepPermille,
      `${path}.pressureDamageStepPermille`,
      context,
    ),
    pressureDamageMaximumPermille: integerValue(
      source.pressureDamageMaximumPermille,
      `${path}.pressureDamageMaximumPermille`,
      context,
    ),
    pressureRecoveryStepPermille: integerValue(
      source.pressureRecoveryStepPermille,
      `${path}.pressureRecoveryStepPermille`,
      context,
    ),
    pressureRecoveryMinimumPermille: integerValue(
      source.pressureRecoveryMinimumPermille,
      `${path}.pressureRecoveryMinimumPermille`,
      context,
    ),
    barrierCapBasisPoints: integerValue(
      source.barrierCapBasisPoints,
      `${path}.barrierCapBasisPoints`,
      context,
    ),
    barrierDecayPermille: integerValue(
      source.barrierDecayPermille,
      `${path}.barrierDecayPermille`,
      context,
    ),
  });
}

function parseEffect(value: unknown, path: string, context: ParseContext): CombatEffectDefinition {
  const source = record(value, path, context);
  const kind = enumValue(
    source.kind,
    [
      'deal_damage',
      'add_barrier',
      'modify_energy',
      'restore_health',
      'cleanse_to_barrier',
      'apply_status',
    ] as const,
    `${path}.kind`,
    context,
  );
  const target = enumValue(source.target, combatTargets, `${path}.target`, context);

  if (kind === 'deal_damage') {
    if (target !== 'opponent') context.issue(`${path}.target`, 'deal_damage must target opponent');
    return freezeRecord({
      kind,
      target: 'opponent',
      power: integerValue(source.power, `${path}.power`, context),
    });
  }
  if (kind === 'add_barrier') {
    return freezeRecord({
      kind,
      target,
      amount: integerValue(source.amount, `${path}.amount`, context),
    });
  }
  if (kind === 'apply_status') {
    return freezeRecord({
      kind,
      target,
      statusKey: stringValue(source.statusKey, `${path}.statusKey`, context),
    });
  }
  if (kind === 'cleanse_to_barrier') {
    return freezeRecord({
      kind,
      target,
      classification: enumValue(
        source.classification,
        ['beneficial', 'harmful', 'neutral'] as const,
        `${path}.classification`,
        context,
      ),
      maximumStatuses: integerValue(source.maximumStatuses, `${path}.maximumStatuses`, context),
      barrierPerStatus: integerValue(source.barrierPerStatus, `${path}.barrierPerStatus`, context),
    });
  }
  return freezeRecord({
    kind,
    target,
    amount: integerValue(source.amount, `${path}.amount`, context),
  });
}

function parseStatus(value: unknown, path: string, context: ParseContext): CombatStatusDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    classification: enumValue(
      source.classification,
      ['beneficial', 'harmful', 'neutral'] as const,
      `${path}.classification`,
      context,
    ),
    durationRounds: integerValue(source.durationRounds, `${path}.durationRounds`, context),
    maximumStacks: integerValue(source.maximumStacks, `${path}.maximumStacks`, context),
    stackingMode: enumValue(
      source.stackingMode,
      ['refresh'] as const,
      `${path}.stackingMode`,
      context,
    ),
    attackDelta: integerValue(source.attackDelta, `${path}.attackDelta`, context),
    defenceDelta: integerValue(source.defenceDelta, `${path}.defenceDelta`, context),
    speedDelta: integerValue(source.speedDelta, `${path}.speedDelta`, context),
  });
}

function parseTechnique(
  value: unknown,
  path: string,
  context: ParseContext,
): CombatTechniqueDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    category: enumValue(source.category, combatTechniqueCategories, `${path}.category`, context),
    tags: stringArray(source.tags, `${path}.tags`, context),
    energyCost: integerValue(source.energyCost, `${path}.energyCost`, context),
    cooldownRounds: integerValue(source.cooldownRounds, `${path}.cooldownRounds`, context),
    priority: integerValue(source.priority, `${path}.priority`, context),
    accuracyBasisPoints: integerValue(
      source.accuracyBasisPoints,
      `${path}.accuracyBasisPoints`,
      context,
    ),
    effects: Object.freeze(
      arrayValue(source.effects, `${path}.effects`, context).map((effect, index) =>
        parseEffect(effect, `${path}.effects[${index}]`, context),
      ),
    ),
  });
}

function parseCombatantProfile(
  value: unknown,
  path: string,
  context: ParseContext,
): CombatantProfileDefinition {
  const source = record(value, path, context);
  const routeTechniqueInheritance = Object.freeze(
    (source.routeTechniqueInheritance === undefined
      ? []
      : arrayValue(source.routeTechniqueInheritance, `${path}.routeTechniqueInheritance`, context)
    ).map((entry, index): RouteTechniqueInheritanceDefinition => {
      const inheritancePath = `${path}.routeTechniqueInheritance[${index}]`;
      const inheritance = record(entry, inheritancePath, context);
      return freezeRecord({
        routeKey: stringValue(inheritance.routeKey, `${inheritancePath}.routeKey`, context),
        techniqueKeys: stringArray(
          inheritance.techniqueKeys,
          `${inheritancePath}.techniqueKeys`,
          context,
        ),
      });
    }),
  );
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    speciesKey: nullableString(source.speciesKey, `${path}.speciesKey`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    maximumHealth: integerValue(source.maximumHealth, `${path}.maximumHealth`, context),
    attack: integerValue(source.attack, `${path}.attack`, context),
    defence: integerValue(source.defence, `${path}.defence`, context),
    speed: integerValue(source.speed, `${path}.speed`, context),
    initialTechniqueKeys: stringArray(
      source.initialTechniqueKeys,
      `${path}.initialTechniqueKeys`,
      context,
    ),
    techniqueKeys: stringArray(source.techniqueKeys, `${path}.techniqueKeys`, context),
    strategyTechniqueKeys: stringArray(
      source.strategyTechniqueKeys,
      `${path}.strategyTechniqueKeys`,
      context,
    ),
    routeTechniqueInheritance,
  });
}

function parsePracticeEncounter(
  value: unknown,
  path: string,
  context: ParseContext,
): PracticeEncounterDefinition {
  const source = record(value, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    summary: stringValue(source.summary, `${path}.summary`, context),
    opponentProfileKey: stringValue(
      source.opponentProfileKey,
      `${path}.opponentProfileKey`,
      context,
    ),
    eligibleSpeciesKeys: stringArray(
      source.eligibleSpeciesKeys,
      `${path}.eligibleSpeciesKeys`,
      context,
    ),
    eligibleStages: Object.freeze(
      arrayValue(source.eligibleStages, `${path}.eligibleStages`, context).map((stage, index) =>
        enumValue(stage, evolutionStages, `${path}.eligibleStages[${index}]`, context),
      ),
    ),
    rewardPolicy: enumValue(
      source.rewardPolicy,
      ['none'] as const,
      `${path}.rewardPolicy`,
      context,
    ),
  });
}

export function parseCombatRuleset(value: unknown, sourceName = 'combat ruleset'): CombatRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const techniques = Object.freeze(
    arrayValue(source.techniques, '$.techniques', context).map((technique, index) =>
      parseTechnique(technique, `$.techniques[${index}]`, context),
    ),
  );
  const statuses = Object.freeze(
    arrayValue(source.statuses, '$.statuses', context).map((status, index) =>
      parseStatus(status, `$.statuses[${index}]`, context),
    ),
  );
  const combatantProfiles = Object.freeze(
    arrayValue(source.combatantProfiles, '$.combatantProfiles', context).map((profile, index) =>
      parseCombatantProfile(profile, `$.combatantProfiles[${index}]`, context),
    ),
  );
  const practiceEncounters = Object.freeze(
    arrayValue(source.practiceEncounters, '$.practiceEncounters', context).map((encounter, index) =>
      parsePracticeEncounter(encounter, `$.practiceEncounters[${index}]`, context),
    ),
  );
  const balance =
    source.balance === undefined
      ? undefined
      : parseCombatBalance(source.balance, '$.balance', context);

  const result: CombatRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    statScale: integerValue(source.statScale, '$.statScale', context) as 1000,
    accuracyScale: integerValue(source.accuracyScale, '$.accuracyScale', context) as 10000,
    maximumEnergy: integerValue(source.maximumEnergy, '$.maximumEnergy', context),
    initialEnergy: integerValue(source.initialEnergy, '$.initialEnergy', context),
    energyPerRound: integerValue(source.energyPerRound, '$.energyPerRound', context),
    maximumBarrier: integerValue(source.maximumBarrier, '$.maximumBarrier', context),
    maximumRounds: integerValue(source.maximumRounds, '$.maximumRounds', context),
    maximumEffectsPerTechnique: integerValue(
      source.maximumEffectsPerTechnique,
      '$.maximumEffectsPerTechnique',
      context,
    ),
    maximumStatusesPerCombatant: integerValue(
      source.maximumStatusesPerCombatant,
      '$.maximumStatusesPerCombatant',
      context,
    ),
    ...(balance ? { balance } : {}),
    statuses,
    techniques,
    combatantProfiles,
    practiceEncounters,
  });

  if (result.statScale !== 1000) context.issue('$.statScale', 'must equal 1000');
  if (result.accuracyScale !== 10000) context.issue('$.accuracyScale', 'must equal 10000');
  if (!/^combat\.[a-z0-9_.-]+$/.test(result.rulesetKey)) {
    context.issue('$.rulesetKey', 'must match combat.<lowercase_key>');
  }
  for (const [path, keys] of [
    ['$.statuses', statuses.map((status) => status.key)],
    ['$.techniques', techniques.map((technique) => technique.key)],
    ['$.combatantProfiles', combatantProfiles.map((profile) => profile.key)],
    ['$.practiceEncounters', practiceEncounters.map((encounter) => encounter.key)],
  ] as const) {
    if (new Set(keys).size !== keys.length) context.issue(path, 'stable keys must be unique');
  }

  const techniqueKeys = new Set(techniques.map((technique) => technique.key));
  const statusKeys = new Set(statuses.map((status) => status.key));
  for (const [index, status] of statuses.entries()) {
    if (!/^status\.[a-z0-9_.-]+$/.test(status.key)) {
      context.issue(`$.statuses[${index}].key`, 'must match status.<lowercase_key>');
    }
  }
  for (const [index, technique] of techniques.entries()) {
    const path = `$.techniques[${index}]`;
    if (!/^technique\.[a-z0-9_.-]+$/.test(technique.key)) {
      context.issue(`${path}.key`, 'must match technique.<lowercase_key>');
    }
    if (technique.effects.length === 0) context.issue(`${path}.effects`, 'must not be empty');
    if (technique.effects.length > result.maximumEffectsPerTechnique) {
      context.issue(`${path}.effects`, 'exceeds maximumEffectsPerTechnique');
    }
    if (technique.accuracyBasisPoints < 0 || technique.accuracyBasisPoints > 10000) {
      context.issue(`${path}.accuracyBasisPoints`, 'must be between 0 and 10000');
    }
    for (const effect of technique.effects) {
      if (effect.kind === 'apply_status' && !statusKeys.has(effect.statusKey)) {
        context.issue(`${path}.effects`, `references unknown status ${effect.statusKey}`);
      }
    }
  }

  const profileKeys = new Set(combatantProfiles.map((profile) => profile.key));
  for (const [index, profile] of combatantProfiles.entries()) {
    const path = `$.combatantProfiles[${index}]`;
    for (const techniqueKey of profile.initialTechniqueKeys) {
      if (!profile.techniqueKeys.includes(techniqueKey)) {
        context.issue(
          `${path}.initialTechniqueKeys`,
          `references ineligible technique ${techniqueKey}`,
        );
      }
    }
    for (const techniqueKey of profile.techniqueKeys) {
      if (!techniqueKeys.has(techniqueKey)) {
        context.issue(`${path}.techniqueKeys`, `references unknown technique ${techniqueKey}`);
      }
    }
    for (const techniqueKey of profile.strategyTechniqueKeys) {
      if (!profile.initialTechniqueKeys.includes(techniqueKey)) {
        context.issue(
          `${path}.strategyTechniqueKeys`,
          `references non-initial technique ${techniqueKey}`,
        );
      }
    }
    const routeTechniqueInheritance = profile.routeTechniqueInheritance ?? [];
    const routeKeys = routeTechniqueInheritance.map((inheritance) => inheritance.routeKey);
    if (new Set(routeKeys).size !== routeKeys.length) {
      context.issue(`${path}.routeTechniqueInheritance`, 'route keys must be unique');
    }
    for (const [inheritanceIndex, inheritance] of routeTechniqueInheritance.entries()) {
      const inheritancePath = `${path}.routeTechniqueInheritance[${inheritanceIndex}]`;
      if (!/^route\.[a-z0-9_]+\.[a-z0-9_]+$/.test(inheritance.routeKey)) {
        context.issue(`${inheritancePath}.routeKey`, 'must match route.<from>.<to>');
      }
      if (inheritance.techniqueKeys.length === 0) {
        context.issue(`${inheritancePath}.techniqueKeys`, 'must not be empty');
      }
      for (const techniqueKey of inheritance.techniqueKeys) {
        if (!profile.techniqueKeys.includes(techniqueKey)) {
          context.issue(
            `${inheritancePath}.techniqueKeys`,
            `references ineligible technique ${techniqueKey}`,
          );
        }
        if (!techniqueKeys.has(techniqueKey)) {
          context.issue(
            `${inheritancePath}.techniqueKeys`,
            `references unknown technique ${techniqueKey}`,
          );
        }
      }
    }
  }
  for (const [index, encounter] of practiceEncounters.entries()) {
    if (!profileKeys.has(encounter.opponentProfileKey)) {
      context.issue(
        `$.practiceEncounters[${index}].opponentProfileKey`,
        `references unknown profile ${encounter.opponentProfileKey}`,
      );
    }
  }

  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
