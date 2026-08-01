import { DomainInvariantError } from '../common/errors.js';
import { createSeededRandomSource, type RandomSource } from '../common/random.js';
import {
  combatBarrierCapV2,
  decayCombatBarrierV2,
  decideDuelByRemainingHealth,
  mitigateCombatDamageV2,
  scaleCombatRecoveryV2,
  validateCombatBalanceV2Rules,
  type CombatBalanceV2Rules,
} from './balance-v2.js';

export type RichCombatTarget = 'self' | 'opponent';
export type RichCombatStatKey = 'attack' | 'defence' | 'speed';
export type RichCombatClassification = 'beneficial' | 'harmful' | 'neutral';

export interface RichCombatRules {
  readonly statScale: 1000;
  readonly accuracyScale: 10000;
  readonly maximumEnergy: number;
  readonly maximumBarrier: number;
  readonly maximumStatusesPerCombatant: number;
  readonly maximumModifiersPerCombatant: number;
  readonly maximumEffectsPerAction: number;
  readonly maximumEffectDepth: number;
  readonly maximumReactionDepth: number;
  readonly maximumTriggeredEffects: number;
}

export type RichCombatCondition =
  | { readonly kind: 'always' }
  | {
      readonly kind: 'health_below';
      readonly target: RichCombatTarget;
      readonly thresholdBasisPoints: number;
    }
  | {
      readonly kind: 'has_status';
      readonly target: RichCombatTarget;
      readonly statusKey: string;
    }
  | {
      readonly kind: 'status_classification_count';
      readonly target: RichCombatTarget;
      readonly classification: RichCombatClassification;
      readonly minimumCount: number;
    };

export type RichCombatEffect =
  | {
      readonly kind: 'deal_damage';
      readonly target: 'opponent';
      readonly power: number;
      readonly contact: boolean;
    }
  | {
      readonly kind: 'restore_health';
      readonly target: RichCombatTarget;
      readonly amount: number;
    }
  | {
      readonly kind: 'add_barrier';
      readonly target: RichCombatTarget;
      readonly amount: number;
    }
  | {
      readonly kind: 'modify_energy';
      readonly target: RichCombatTarget;
      readonly amount: number;
    }
  | {
      readonly kind: 'apply_status';
      readonly target: RichCombatTarget;
      readonly statusKey: string;
      readonly chanceBasisPoints: number;
    }
  | {
      readonly kind: 'remove_status';
      readonly target: RichCombatTarget;
      readonly classification: RichCombatClassification;
      readonly maximumStatuses: number;
    }
  | {
      readonly kind: 'modify_stat';
      readonly target: RichCombatTarget;
      readonly modifierKey: string;
      readonly classification: RichCombatClassification;
      readonly statKey: RichCombatStatKey;
      readonly amount: number;
      readonly durationRounds: number;
      readonly maximumStacks: number;
    }
  | {
      readonly kind: 'set_field';
      readonly fieldKey: string;
      readonly durationRounds: number;
    }
  | {
      readonly kind: 'conditional';
      readonly condition: RichCombatCondition;
      readonly effects: readonly RichCombatEffect[];
    };

export type RichPeriodicEffect =
  | {
      readonly kind: 'damage';
      readonly amount: number;
      readonly chanceBasisPoints: number;
    }
  | {
      readonly kind: 'restore_health';
      readonly amount: number;
      readonly chanceBasisPoints: number;
    }
  | {
      readonly kind: 'modify_energy';
      readonly amount: number;
      readonly chanceBasisPoints: number;
    };

export interface RichContactReaction {
  readonly chanceBasisPoints: number;
  readonly effects: readonly RichCombatEffect[];
}

export interface RichCombatStatusDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly classification: RichCombatClassification;
  readonly durationRounds: number;
  readonly maximumStacks: number;
  readonly stackingMode: 'refresh' | 'stack';
  readonly attackDelta: number;
  readonly defenceDelta: number;
  readonly speedDelta: number;
  readonly periodicEffects: readonly RichPeriodicEffect[];
  readonly contactReactions: readonly RichContactReaction[];
}

export interface RichCombatTechniqueDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly energyCost: number;
  readonly cooldownRounds: number;
  readonly priority: number;
  readonly accuracyBasisPoints: number;
  readonly effects: readonly RichCombatEffect[];
}

export interface RichActiveStatus {
  readonly statusKey: string;
  readonly remainingRounds: number;
  readonly stacks: number;
}

export interface RichActiveModifier {
  readonly modifierKey: string;
  readonly classification: RichCombatClassification;
  readonly statKey: RichCombatStatKey;
  readonly amount: number;
  readonly remainingRounds: number;
  readonly stacks: number;
  readonly maximumStacks: number;
}

export interface RichActiveField {
  readonly fieldKey: string;
  readonly remainingRounds: number;
  readonly sourceTechniqueKey: string;
}

export interface RichCombatantState {
  readonly combatantId: string;
  readonly maximumHealth: number;
  readonly health: number;
  readonly energy: number;
  readonly barrier: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
  readonly accuracyBonusBasisPoints?: number;
  readonly statusChanceBonusBasisPoints?: number;
  readonly statusResistanceBasisPoints?: number;
  readonly statuses: readonly RichActiveStatus[];
  readonly modifiers: readonly RichActiveModifier[];
}

export type RichEffectSource =
  | {
      readonly kind: 'technique';
      readonly sourceKey: string;
    }
  | {
      readonly kind: 'reaction';
      readonly sourceKey: string;
    }
  | {
      readonly kind: 'periodic';
      readonly sourceKey: string;
    }
  | {
      readonly kind: 'system';
      readonly sourceKey: 'round_regeneration' | 'barrier_decay' | 'field_duration';
    };

export type RichCombatEvent =
  | {
      readonly sequence: number;
      readonly kind: 'battle_started';
      readonly battleId: string;
      readonly seed: number;
      readonly rulesetVersion: string;
    }
  | {
      readonly sequence: number;
      readonly kind: 'round_started';
      readonly round: number;
      readonly firstActorId: string;
    }
  | {
      readonly sequence: number;
      readonly kind: 'technique_used';
      readonly round: number;
      readonly actorId: string;
      readonly targetId: string;
      readonly techniqueKey: string;
      readonly energyBefore: number;
      readonly energyAfter: number;
      readonly accuracyRoll: number;
      readonly hit: boolean;
    }
  | {
      readonly sequence: number;
      readonly kind: 'combatant_waited';
      readonly round: number;
      readonly combatantId: string;
      readonly reason: 'no_legal_technique';
    }
  | {
      readonly sequence: number;
      readonly kind: 'effect_roll';
      readonly round: number;
      readonly actorId: string;
      readonly targetId: string;
      readonly source: RichEffectSource;
      readonly effectPath: string;
      readonly chanceBasisPoints: number;
      readonly roll: number;
      readonly succeeded: boolean;
    }
  | {
      readonly sequence: number;
      readonly kind: 'conditional_checked';
      readonly round: number;
      readonly actorId: string;
      readonly targetId: string;
      readonly source: RichEffectSource;
      readonly effectPath: string;
      readonly conditionKind: RichCombatCondition['kind'];
      readonly matched: boolean;
    }
  | {
      readonly sequence: number;
      readonly kind: 'damage_applied';
      readonly round: number;
      readonly sourceCombatantId: string;
      readonly targetCombatantId: string;
      readonly source: RichEffectSource;
      readonly effectPath: string;
      readonly rawDamage: number;
      readonly mitigatedDamage: number;
      readonly barrierAbsorbed: number;
      readonly healthBefore: number;
      readonly healthAfter: number;
      readonly contact: boolean;
    }
  | {
      readonly sequence: number;
      readonly kind: 'health_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly source: RichEffectSource;
      readonly effectPath: string;
      readonly before: number;
      readonly after: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'barrier_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly source: RichEffectSource;
      readonly effectPath: string;
      readonly before: number;
      readonly after: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'energy_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly source: RichEffectSource;
      readonly effectPath: string;
      readonly before: number;
      readonly after: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'status_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly source: RichEffectSource;
      readonly effectPath: string;
      readonly statusKey: string;
      readonly change: 'applied' | 'refreshed' | 'stacked' | 'removed' | 'expired';
      readonly remainingRounds: number;
      readonly stacks: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'modifier_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly source: RichEffectSource;
      readonly effectPath: string;
      readonly modifierKey: string;
      readonly change: 'applied' | 'refreshed' | 'stacked' | 'expired';
      readonly remainingRounds: number;
      readonly stacks: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'field_changed';
      readonly round: number;
      readonly source: RichEffectSource;
      readonly effectPath: string;
      readonly change: 'set' | 'refreshed' | 'replaced' | 'advanced' | 'expired';
      readonly previousFieldKey: string | null;
      readonly fieldKey: string | null;
      readonly remainingRounds: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'reaction_triggered';
      readonly round: number;
      readonly reactorId: string;
      readonly triggeringCombatantId: string;
      readonly statusKey: string;
      readonly reactionIndex: number;
      readonly reactionDepth: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'reaction_suppressed';
      readonly round: number;
      readonly reactorId: string;
      readonly triggeringCombatantId: string;
      readonly statusKey: string;
      readonly reactionIndex: number;
      readonly reactionDepth: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'battle_finished';
      readonly round: number;
      readonly winnerSide: 'player' | 'opponent' | null;
      readonly reason: 'combatant_defeated' | 'decision' | 'maximum_rounds';
    };

export interface ResolveRichTechniqueInput {
  readonly seed: number;
  readonly round: number;
  readonly rules: RichCombatRules;
  readonly technique: RichCombatTechniqueDefinition;
  readonly statuses: readonly RichCombatStatusDefinition[];
  readonly actor: RichCombatantState;
  readonly opponent: RichCombatantState;
  readonly activeField?: RichActiveField | null;
}

export interface ResolveRichRoundEndInput {
  readonly seed: number;
  readonly round: number;
  readonly rules: RichCombatRules;
  readonly statuses: readonly RichCombatStatusDefinition[];
  readonly combatants: readonly [RichCombatantState, RichCombatantState];
  readonly activeField?: RichActiveField | null;
}

export interface RichBattleCombatantState extends RichCombatantState {
  readonly side: 'player' | 'opponent';
  readonly techniqueKeys: readonly string[];
  readonly strategyTechniqueKeys: readonly string[];
}

export interface ResolveRichBattleInput {
  readonly battleId: string;
  readonly seed: number;
  readonly rulesetVersion: string;
  readonly maximumRounds: number;
  readonly energyPerRound: number;
  readonly rules: RichCombatRules;
  readonly techniques: readonly RichCombatTechniqueDefinition[];
  readonly statuses: readonly RichCombatStatusDefinition[];
  readonly player: RichBattleCombatantState;
  readonly opponent: RichBattleCombatantState;
  readonly balance?: CombatBalanceV2Rules;
}

export interface RichBattleResult extends RichCombatResolution {
  readonly battleId: string;
  readonly seed: number;
  readonly rulesetVersion: string;
  readonly winnerSide: 'player' | 'opponent' | null;
  readonly reason: 'combatant_defeated' | 'decision' | 'maximum_rounds';
  readonly roundsCompleted: number;
}

export interface RichCombatResolution {
  readonly combatants: readonly [RichCombatantState, RichCombatantState];
  readonly activeField: RichActiveField | null;
  readonly events: readonly RichCombatEvent[];
  readonly randomRollsConsumed: number;
}

export interface RichSharedTechniqueEffectSource {
  readonly kind: string;
  readonly targetPattern: string;
  readonly power?: number;
  readonly amount?: number;
  readonly statusKey?: string;
  readonly chanceBasisPoints?: number;
  readonly fieldKey?: string;
  readonly durationRounds?: number;
}

export interface RichSharedTechniqueSource {
  readonly key: string;
  readonly displayName: string;
  readonly targetPattern: string;
  readonly energyCost: number;
  readonly cooldownRounds: number;
  readonly priority: number;
  readonly accuracyBasisPoints: number;
  readonly tags: readonly string[];
  readonly effects: readonly RichSharedTechniqueEffectSource[];
}

export interface RichSharedStatusSource {
  readonly key: string;
  readonly displayName: string;
  readonly classification: RichCombatClassification;
  readonly durationRounds: number;
  readonly maximumStacks: number;
  readonly stackingMode: 'refresh' | 'stack';
  readonly attackDelta: number;
  readonly defenceDelta: number;
  readonly speedDelta: number;
  readonly periodicEffects: readonly RichPeriodicEffect[];
  readonly contactReactions: readonly {
    readonly chanceBasisPoints: number;
    readonly effects: readonly RichSharedTechniqueEffectSource[];
  }[];
}

export interface CompileRichSharedTechniqueSliceInput {
  readonly techniques: readonly RichSharedTechniqueSource[];
  readonly activatedTechniqueKeys: readonly string[];
  readonly interpreterRules: RichCombatRules;
  readonly statuses: readonly RichSharedStatusSource[];
}

export interface CompiledRichSharedTechniqueSlice {
  readonly rules: RichCombatRules;
  readonly statuses: readonly RichCombatStatusDefinition[];
  readonly techniques: readonly RichCombatTechniqueDefinition[];
}

interface MutableRichCombatant {
  readonly combatantId: string;
  readonly maximumHealth: number;
  health: number;
  energy: number;
  barrier: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
  readonly accuracyBonusBasisPoints: number;
  readonly statusChanceBonusBasisPoints: number;
  readonly statusResistanceBasisPoints: number;
  readonly statuses: Map<string, RichActiveStatus>;
  readonly modifiers: Map<string, RichActiveModifier>;
  readonly availableRoundByTechnique: Map<string, number>;
}

interface ResolutionContext {
  round: number;
  readonly rules: RichCombatRules;
  readonly statusDefinitions: ReadonlyMap<string, RichCombatStatusDefinition>;
  readonly balance: CombatBalanceV2Rules | undefined;
  readonly random: RandomSource;
  readonly events: RichCombatEvent[];
  sequence: number;
  rollsConsumed: number;
  triggeredEffects: number;
  activeField: RichActiveField | null;
}

type EventPayload = RichCombatEvent extends infer Event
  ? Event extends { readonly sequence: number }
    ? Omit<Event, 'sequence'>
    : never
  : never;

function fail(code: string, message: string): never {
  throw new DomainInvariantError(code, message);
}

function compileSingleTarget(targetPattern: string, path: string): RichCombatTarget {
  if (targetPattern === 'self') return 'self';
  if (targetPattern === 'single_enemy') return 'opponent';
  fail('combat.v2.unsupported_target', `${path} uses unsupported target ${targetPattern}`);
}

function compileRichSharedEffect(
  effect: RichSharedTechniqueEffectSource,
  contact: boolean,
  path: string,
): RichCombatEffect {
  if (effect.kind === 'deal_damage') {
    if (effect.targetPattern !== 'single_enemy' || effect.power === undefined) {
      fail('combat.v2.invalid_content_effect', `${path} requires enemy target and damage power`);
    }
    return {
      kind: 'deal_damage',
      target: 'opponent',
      power: effect.power,
      contact,
    };
  }
  if (effect.kind === 'add_barrier') {
    if (effect.amount === undefined) {
      fail('combat.v2.invalid_content_effect', `${path} requires barrier amount`);
    }
    return {
      kind: 'add_barrier',
      target: compileSingleTarget(effect.targetPattern, path),
      amount: effect.amount,
    };
  }
  if (effect.kind === 'modify_energy') {
    if (effect.amount === undefined) {
      fail('combat.v2.invalid_content_effect', `${path} requires energy amount`);
    }
    return {
      kind: 'modify_energy',
      target: compileSingleTarget(effect.targetPattern, path),
      amount: effect.amount,
    };
  }
  if (effect.kind === 'heal') {
    if (effect.amount === undefined) {
      fail('combat.v2.invalid_content_effect', `${path} requires healing amount`);
    }
    return {
      kind: 'restore_health',
      target: compileSingleTarget(effect.targetPattern, path),
      amount: effect.amount,
    };
  }
  if (effect.kind === 'apply_status') {
    if (!effect.statusKey) {
      fail('combat.v2.invalid_content_effect', `${path} requires statusKey`);
    }
    return {
      kind: 'apply_status',
      target: compileSingleTarget(effect.targetPattern, path),
      statusKey: effect.statusKey,
      chanceBasisPoints: effect.chanceBasisPoints ?? 10000,
    };
  }
  if (effect.kind === 'set_field') {
    if (
      effect.targetPattern !== 'battlefield' ||
      !effect.fieldKey ||
      effect.durationRounds === undefined
    ) {
      fail(
        'combat.v2.invalid_content_effect',
        `${path} requires battlefield target, fieldKey, and durationRounds`,
      );
    }
    return {
      kind: 'set_field',
      fieldKey: effect.fieldKey,
      durationRounds: effect.durationRounds,
    };
  }
  fail('combat.v2.unsupported_content_effect', `${path} uses unsupported effect ${effect.kind}`);
}

export function compileRichSharedTechniqueSlice(
  input: CompileRichSharedTechniqueSliceInput,
): CompiledRichSharedTechniqueSlice {
  validateRules(input.interpreterRules);
  const techniqueByKey = new Map(input.techniques.map((technique) => [technique.key, technique]));
  if (techniqueByKey.size !== input.techniques.length) {
    fail(
      'combat.v2.duplicate_content_technique',
      'Shared technique source contains duplicate keys',
    );
  }
  if (new Set(input.activatedTechniqueKeys).size !== input.activatedTechniqueKeys.length) {
    fail('combat.v2.duplicate_activation', 'Activated shared technique keys must be unique');
  }

  const statuses = input.statuses.map((status): RichCombatStatusDefinition => ({
    key: status.key,
    displayName: status.displayName,
    classification: status.classification,
    durationRounds: status.durationRounds,
    maximumStacks: status.maximumStacks,
    stackingMode: status.stackingMode,
    attackDelta: status.attackDelta,
    defenceDelta: status.defenceDelta,
    speedDelta: status.speedDelta,
    periodicEffects: Object.freeze(
      status.periodicEffects.map((effect) => Object.freeze({ ...effect })),
    ),
    contactReactions: Object.freeze(
      status.contactReactions.map((reaction, reactionIndex) =>
        Object.freeze({
          chanceBasisPoints: reaction.chanceBasisPoints,
          effects: Object.freeze(
            reaction.effects.map((effect, effectIndex) =>
              Object.freeze(
                compileRichSharedEffect(
                  effect,
                  false,
                  `${status.key}.contactReactions[${reactionIndex}].effects[${effectIndex}]`,
                ),
              ),
            ),
          ),
        }),
      ),
    ),
  }));
  const statusKeys = new Set(statuses.map((status) => status.key));
  if (statusKeys.size !== statuses.length) {
    fail('combat.v2.duplicate_content_status', 'Shared status source contains duplicate keys');
  }

  const techniques = input.activatedTechniqueKeys.map((techniqueKey) => {
    const technique = techniqueByKey.get(techniqueKey);
    if (!technique) {
      fail(
        'combat.v2.unknown_activation',
        `Activated shared technique is missing: ${techniqueKey}`,
      );
    }
    if (technique.targetPattern === 'battlefield') {
      if (!technique.effects.some((effect) => effect.kind === 'set_field')) {
        fail(
          'combat.v2.invalid_battlefield_technique',
          `${technique.key} must contain a set_field effect`,
        );
      }
    } else {
      compileSingleTarget(technique.targetPattern, technique.key);
    }
    const contact = technique.tags.includes('contact');
    const effects = technique.effects.map((effect, effectIndex) =>
      Object.freeze(
        compileRichSharedEffect(effect, contact, `${technique.key}.effects[${effectIndex}]`),
      ),
    );
    for (const effect of effects) {
      if (effect.kind === 'apply_status' && !statusKeys.has(effect.statusKey)) {
        fail(
          'combat.v2.unknown_status',
          `${technique.key} references unknown status ${effect.statusKey}`,
        );
      }
    }
    return Object.freeze({
      key: technique.key,
      displayName: technique.displayName,
      energyCost: technique.energyCost,
      cooldownRounds: technique.cooldownRounds,
      priority: technique.priority,
      accuracyBasisPoints: technique.accuracyBasisPoints,
      effects: Object.freeze(effects),
    });
  });

  const statusMap = new Map(statuses.map((status) => [status.key, status]));
  for (const status of statuses) validateStatus(status, input.interpreterRules, statusMap);
  for (const technique of techniques) {
    validateTechnique(technique, input.interpreterRules, statusMap);
  }
  return Object.freeze({
    rules: Object.freeze({ ...input.interpreterRules }),
    statuses: Object.freeze(statuses.map((status) => Object.freeze(status))),
    techniques: Object.freeze(techniques),
  });
}

function assertPositiveInteger(value: number, code: string, label: string): void {
  if (!Number.isInteger(value) || value <= 0) fail(code, `${label} must be a positive integer`);
}

function assertNonNegativeInteger(value: number, code: string, label: string): void {
  if (!Number.isInteger(value) || value < 0) fail(code, `${label} must be a non-negative integer`);
}

function assertBasisPoints(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0 || value > 10_000) {
    fail('combat.v2.invalid_basis_points', `${label} must be between 0 and 10000`);
  }
}

function validateRules(rules: RichCombatRules): void {
  if (rules.statScale !== 1000) fail('combat.v2.invalid_stat_scale', 'statScale must equal 1000');
  if (rules.accuracyScale !== 10000) {
    fail('combat.v2.invalid_accuracy_scale', 'accuracyScale must equal 10000');
  }
  for (const [label, value] of [
    ['maximumEnergy', rules.maximumEnergy],
    ['maximumBarrier', rules.maximumBarrier],
    ['maximumStatusesPerCombatant', rules.maximumStatusesPerCombatant],
    ['maximumModifiersPerCombatant', rules.maximumModifiersPerCombatant],
    ['maximumEffectsPerAction', rules.maximumEffectsPerAction],
    ['maximumEffectDepth', rules.maximumEffectDepth],
    ['maximumReactionDepth', rules.maximumReactionDepth],
    ['maximumTriggeredEffects', rules.maximumTriggeredEffects],
  ] as const) {
    assertPositiveInteger(value, 'combat.v2.invalid_rule_limit', label);
  }
}

function validateCondition(condition: RichCombatCondition, path: string): void {
  if (condition.kind === 'health_below') {
    assertBasisPoints(condition.thresholdBasisPoints, `${path}.thresholdBasisPoints`);
  } else if (condition.kind === 'has_status') {
    if (!/^status\.[a-z0-9_.-]+$/.test(condition.statusKey)) {
      fail('combat.v2.invalid_status_key', `${path}.statusKey is invalid`);
    }
  } else if (condition.kind === 'status_classification_count') {
    assertPositiveInteger(
      condition.minimumCount,
      'combat.v2.invalid_condition_count',
      `${path}.minimumCount`,
    );
  }
}

function validateEffect(
  effect: RichCombatEffect,
  path: string,
  rules: RichCombatRules,
  statuses: ReadonlyMap<string, RichCombatStatusDefinition>,
  depth: number,
): number {
  if (depth > rules.maximumEffectDepth) {
    fail('combat.v2.effect_depth_exceeded', `${path} exceeds maximumEffectDepth`);
  }
  switch (effect.kind) {
    case 'deal_damage':
      assertPositiveInteger(effect.power, 'combat.v2.invalid_damage_power', `${path}.power`);
      return 1;
    case 'restore_health':
    case 'add_barrier':
      assertPositiveInteger(effect.amount, 'combat.v2.invalid_positive_amount', `${path}.amount`);
      return 1;
    case 'modify_energy':
      if (!Number.isInteger(effect.amount) || effect.amount === 0) {
        fail('combat.v2.invalid_energy_amount', `${path}.amount must be a non-zero integer`);
      }
      return 1;
    case 'apply_status':
      if (!statuses.has(effect.statusKey)) {
        fail('combat.v2.unknown_status', `${path} references unknown status ${effect.statusKey}`);
      }
      assertBasisPoints(effect.chanceBasisPoints, `${path}.chanceBasisPoints`);
      return 1;
    case 'remove_status':
      assertPositiveInteger(
        effect.maximumStatuses,
        'combat.v2.invalid_cleanse_limit',
        `${path}.maximumStatuses`,
      );
      return 1;
    case 'modify_stat':
      if (!/^modifier\.[a-z0-9_.-]+$/.test(effect.modifierKey)) {
        fail('combat.v2.invalid_modifier_key', `${path}.modifierKey is invalid`);
      }
      if (!Number.isInteger(effect.amount) || effect.amount === 0) {
        fail('combat.v2.invalid_modifier_amount', `${path}.amount must be a non-zero integer`);
      }
      assertPositiveInteger(
        effect.durationRounds,
        'combat.v2.invalid_modifier_duration',
        `${path}.durationRounds`,
      );
      assertPositiveInteger(
        effect.maximumStacks,
        'combat.v2.invalid_modifier_stacks',
        `${path}.maximumStacks`,
      );
      return 1;
    case 'set_field':
      if (!/^field\.[a-z0-9_.-]+$/.test(effect.fieldKey)) {
        fail('combat.v2.invalid_field_key', `${path}.fieldKey is invalid`);
      }
      assertPositiveInteger(
        effect.durationRounds,
        'combat.v2.invalid_field_duration',
        `${path}.durationRounds`,
      );
      return 1;
    case 'conditional': {
      validateCondition(effect.condition, `${path}.condition`);
      if (effect.effects.length === 0) {
        fail('combat.v2.empty_conditional', `${path}.effects must not be empty`);
      }
      return (
        1 +
        effect.effects.reduce(
          (total, child, index) =>
            total + validateEffect(child, `${path}.${index}`, rules, statuses, depth + 1),
          0,
        )
      );
    }
  }
}

function validateStatus(
  status: RichCombatStatusDefinition,
  rules: RichCombatRules,
  statuses: ReadonlyMap<string, RichCombatStatusDefinition>,
): void {
  if (!/^status\.[a-z0-9_.-]+$/.test(status.key)) {
    fail('combat.v2.invalid_status_key', `Invalid status key: ${status.key}`);
  }
  assertPositiveInteger(
    status.durationRounds,
    'combat.v2.invalid_status_duration',
    `${status.key}.durationRounds`,
  );
  assertPositiveInteger(
    status.maximumStacks,
    'combat.v2.invalid_status_stacks',
    `${status.key}.maximumStacks`,
  );
  for (const [label, value] of [
    ['attackDelta', status.attackDelta],
    ['defenceDelta', status.defenceDelta],
    ['speedDelta', status.speedDelta],
  ] as const) {
    if (!Number.isInteger(value)) {
      fail('combat.v2.invalid_status_modifier', `${status.key}.${label} must be an integer`);
    }
  }
  for (const [index, effect] of status.periodicEffects.entries()) {
    if (effect.kind === 'modify_energy') {
      if (!Number.isInteger(effect.amount) || effect.amount === 0) {
        fail(
          'combat.v2.invalid_periodic_amount',
          `${status.key}.periodicEffects.${index}.amount must be a non-zero integer`,
        );
      }
    } else {
      assertPositiveInteger(
        effect.amount,
        'combat.v2.invalid_periodic_amount',
        `${status.key}.periodicEffects.${index}.amount`,
      );
    }
    assertBasisPoints(
      effect.chanceBasisPoints,
      `${status.key}.periodicEffects.${index}.chanceBasisPoints`,
    );
  }
  for (const [reactionIndex, reaction] of status.contactReactions.entries()) {
    assertBasisPoints(
      reaction.chanceBasisPoints,
      `${status.key}.contactReactions.${reactionIndex}.chanceBasisPoints`,
    );
    if (reaction.effects.length === 0) {
      fail(
        'combat.v2.empty_reaction',
        `${status.key}.contactReactions.${reactionIndex}.effects must not be empty`,
      );
    }
    const effectCount = reaction.effects.reduce(
      (total, effect, effectIndex) =>
        total +
        validateEffect(
          effect,
          `${status.key}.contactReactions.${reactionIndex}.${effectIndex}`,
          rules,
          statuses,
          1,
        ),
      0,
    );
    if (effectCount > rules.maximumEffectsPerAction) {
      fail(
        'combat.v2.reaction_effect_limit_exceeded',
        `${status.key}.contactReactions.${reactionIndex} exceeds maximumEffectsPerAction`,
      );
    }
  }
}

function validateTechnique(
  technique: RichCombatTechniqueDefinition,
  rules: RichCombatRules,
  statuses: ReadonlyMap<string, RichCombatStatusDefinition>,
): void {
  if (!/^technique\.[a-z0-9_.-]+$/.test(technique.key)) {
    fail('combat.v2.invalid_technique_key', `Invalid technique key: ${technique.key}`);
  }
  assertNonNegativeInteger(
    technique.energyCost,
    'combat.v2.invalid_energy_cost',
    `${technique.key}.energyCost`,
  );
  assertNonNegativeInteger(
    technique.cooldownRounds,
    'combat.v2.invalid_cooldown',
    `${technique.key}.cooldownRounds`,
  );
  if (!Number.isInteger(technique.priority)) {
    fail('combat.v2.invalid_priority', `${technique.key}.priority must be an integer`);
  }
  assertBasisPoints(technique.accuracyBasisPoints, `${technique.key}.accuracyBasisPoints`);
  if (technique.effects.length === 0) {
    fail('combat.v2.empty_technique', `${technique.key}.effects must not be empty`);
  }
  const effectCount = technique.effects.reduce(
    (total, effect, index) =>
      total + validateEffect(effect, `${technique.key}.${index}`, rules, statuses, 1),
    0,
  );
  if (effectCount > rules.maximumEffectsPerAction) {
    fail(
      'combat.v2.action_effect_limit_exceeded',
      `${technique.key} exceeds maximumEffectsPerAction`,
    );
  }
}

function statusDefinitionMap(
  definitions: readonly RichCombatStatusDefinition[],
  rules: RichCombatRules,
): ReadonlyMap<string, RichCombatStatusDefinition> {
  const statuses = new Map<string, RichCombatStatusDefinition>();
  for (const status of definitions) {
    if (statuses.has(status.key)) {
      fail('combat.v2.duplicate_status', `Duplicate status key: ${status.key}`);
    }
    statuses.set(status.key, status);
  }
  for (const status of definitions) validateStatus(status, rules, statuses);
  return statuses;
}

function validateCombatant(
  combatant: RichCombatantState,
  rules: RichCombatRules,
  statuses: ReadonlyMap<string, RichCombatStatusDefinition>,
): void {
  if (!combatant.combatantId.trim()) {
    fail('combat.v2.invalid_combatant_id', 'combatantId must not be empty');
  }
  assertPositiveInteger(
    combatant.maximumHealth,
    'combat.v2.invalid_health',
    `${combatant.combatantId}.maximumHealth`,
  );
  for (const [label, value] of [
    ['health', combatant.health],
    ['energy', combatant.energy],
    ['barrier', combatant.barrier],
    ['attack', combatant.attack],
    ['defence', combatant.defence],
    ['speed', combatant.speed],
  ] as const) {
    assertNonNegativeInteger(
      value,
      'combat.v2.invalid_combatant_value',
      `${combatant.combatantId}.${label}`,
    );
  }
  if (combatant.health > combatant.maximumHealth) {
    fail('combat.v2.invalid_health', `${combatant.combatantId}.health exceeds maximumHealth`);
  }
  if (combatant.energy > rules.maximumEnergy) {
    fail('combat.v2.invalid_energy', `${combatant.combatantId}.energy exceeds maximumEnergy`);
  }
  if (combatant.barrier > rules.maximumBarrier) {
    fail('combat.v2.invalid_barrier', `${combatant.combatantId}.barrier exceeds maximumBarrier`);
  }
  if (combatant.statuses.length > rules.maximumStatusesPerCombatant) {
    fail('combat.v2.status_limit_exceeded', `${combatant.combatantId} has too many statuses`);
  }
  if (combatant.modifiers.length > rules.maximumModifiersPerCombatant) {
    fail('combat.v2.modifier_limit_exceeded', `${combatant.combatantId} has too many modifiers`);
  }
  if (
    new Set(combatant.statuses.map((status) => status.statusKey)).size !== combatant.statuses.length
  ) {
    fail('combat.v2.duplicate_active_status', `${combatant.combatantId} has duplicate statuses`);
  }
  if (
    new Set(combatant.modifiers.map((modifier) => modifier.modifierKey)).size !==
    combatant.modifiers.length
  ) {
    fail('combat.v2.duplicate_active_modifier', `${combatant.combatantId} has duplicate modifiers`);
  }
  for (const active of combatant.statuses) {
    const definition = statuses.get(active.statusKey);
    if (!definition) {
      fail(
        'combat.v2.unknown_active_status',
        `${combatant.combatantId} has unknown status ${active.statusKey}`,
      );
    }
    assertPositiveInteger(
      active.remainingRounds,
      'combat.v2.invalid_active_status_duration',
      `${combatant.combatantId}.${active.statusKey}.remainingRounds`,
    );
    if (
      !Number.isInteger(active.stacks) ||
      active.stacks <= 0 ||
      active.stacks > definition.maximumStacks
    ) {
      fail(
        'combat.v2.invalid_active_status_stacks',
        `${combatant.combatantId}.${active.statusKey}.stacks is invalid`,
      );
    }
  }
  for (const modifier of combatant.modifiers) {
    if (!/^modifier\.[a-z0-9_.-]+$/.test(modifier.modifierKey)) {
      fail('combat.v2.invalid_modifier_key', `${modifier.modifierKey} is invalid`);
    }
    if (!Number.isInteger(modifier.amount) || modifier.amount === 0) {
      fail('combat.v2.invalid_modifier_amount', `${modifier.modifierKey}.amount is invalid`);
    }
    assertPositiveInteger(
      modifier.remainingRounds,
      'combat.v2.invalid_modifier_duration',
      `${modifier.modifierKey}.remainingRounds`,
    );
    if (
      !Number.isInteger(modifier.stacks) ||
      modifier.stacks <= 0 ||
      modifier.stacks > modifier.maximumStacks
    ) {
      fail('combat.v2.invalid_modifier_stacks', `${modifier.modifierKey}.stacks is invalid`);
    }
  }
}

function makeMutable(combatant: RichCombatantState): MutableRichCombatant {
  return {
    combatantId: combatant.combatantId,
    maximumHealth: combatant.maximumHealth,
    health: combatant.health,
    energy: combatant.energy,
    barrier: combatant.barrier,
    attack: combatant.attack,
    defence: combatant.defence,
    speed: combatant.speed,
    accuracyBonusBasisPoints: combatant.accuracyBonusBasisPoints ?? 0,
    statusChanceBonusBasisPoints: combatant.statusChanceBonusBasisPoints ?? 0,
    statusResistanceBasisPoints: combatant.statusResistanceBasisPoints ?? 0,
    statuses: new Map(combatant.statuses.map((status) => [status.statusKey, { ...status }])),
    modifiers: new Map(
      combatant.modifiers.map((modifier) => [modifier.modifierKey, { ...modifier }]),
    ),
    availableRoundByTechnique: new Map(),
  };
}

function validateActiveField(field: RichActiveField | null | undefined): void {
  if (!field) return;
  if (!/^field\.[a-z0-9_.-]+$/.test(field.fieldKey)) {
    fail('combat.v2.invalid_field_key', `${field.fieldKey} is invalid`);
  }
  assertPositiveInteger(
    field.remainingRounds,
    'combat.v2.invalid_field_duration',
    `${field.fieldKey}.remainingRounds`,
  );
  if (!/^technique\.[a-z0-9_.-]+$/.test(field.sourceTechniqueKey)) {
    fail('combat.v2.invalid_field_source', `${field.fieldKey}.sourceTechniqueKey is invalid`);
  }
}

function freezeCombatant(combatant: MutableRichCombatant): RichCombatantState {
  return Object.freeze({
    combatantId: combatant.combatantId,
    maximumHealth: combatant.maximumHealth,
    health: combatant.health,
    energy: combatant.energy,
    barrier: combatant.barrier,
    attack: combatant.attack,
    defence: combatant.defence,
    speed: combatant.speed,
    accuracyBonusBasisPoints: combatant.accuracyBonusBasisPoints,
    statusChanceBonusBasisPoints: combatant.statusChanceBonusBasisPoints,
    statusResistanceBasisPoints: combatant.statusResistanceBasisPoints,
    statuses: Object.freeze(
      [...combatant.statuses.values()]
        .map((status) => Object.freeze({ ...status }))
        .sort((left, right) => left.statusKey.localeCompare(right.statusKey)),
    ),
    modifiers: Object.freeze(
      [...combatant.modifiers.values()]
        .map((modifier) => Object.freeze({ ...modifier }))
        .sort((left, right) => left.modifierKey.localeCompare(right.modifierKey)),
    ),
  });
}

function emit(context: ResolutionContext, event: EventPayload): void {
  context.events.push({ sequence: context.sequence, ...event } as RichCombatEvent);
  context.sequence += 1;
}

function roll(
  context: ResolutionContext,
  actor: MutableRichCombatant,
  opponent: MutableRichCombatant,
  source: RichEffectSource,
  effectPath: string,
  chanceBasisPoints: number,
): boolean {
  const result = context.random.nextInteger(context.rules.accuracyScale);
  context.rollsConsumed += 1;
  const succeeded = result < chanceBasisPoints;
  emit(context, {
    kind: 'effect_roll',
    round: context.round,
    actorId: actor.combatantId,
    targetId: opponent.combatantId,
    source,
    effectPath,
    chanceBasisPoints,
    roll: result,
    succeeded,
  });
  return succeeded;
}

function effectTargetsOpponent(effect: RichCombatEffect): boolean {
  if (effect.kind === 'deal_damage') return true;
  if (effect.kind === 'conditional') return effect.effects.some(effectTargetsOpponent);
  if (effect.kind === 'set_field') return false;
  return effect.target === 'opponent';
}

function techniqueTargetId(
  technique: RichCombatTechniqueDefinition,
  actor: MutableRichCombatant,
  opponent: MutableRichCombatant,
): string {
  return technique.effects.some(effectTargetsOpponent) ? opponent.combatantId : actor.combatantId;
}

function targetFor(
  target: RichCombatTarget,
  actor: MutableRichCombatant,
  opponent: MutableRichCombatant,
): MutableRichCombatant {
  return target === 'self' ? actor : opponent;
}

function effectiveStat(
  combatant: MutableRichCombatant,
  statKey: RichCombatStatKey,
  definitions: ReadonlyMap<string, RichCombatStatusDefinition>,
): number {
  const base = combatant[statKey];
  const statusDelta = [...combatant.statuses.values()].reduce((total, active) => {
    const definition = definitions.get(active.statusKey)!;
    const delta =
      statKey === 'attack'
        ? definition.attackDelta
        : statKey === 'defence'
          ? definition.defenceDelta
          : definition.speedDelta;
    return total + delta * active.stacks;
  }, 0);
  const modifierDelta = [...combatant.modifiers.values()]
    .filter((modifier) => modifier.statKey === statKey)
    .reduce((total, modifier) => total + modifier.amount * modifier.stacks, 0);
  return Math.max(0, base + statusDelta + modifierDelta);
}

function conditionMatches(
  condition: RichCombatCondition,
  actor: MutableRichCombatant,
  opponent: MutableRichCombatant,
  definitions: ReadonlyMap<string, RichCombatStatusDefinition>,
): boolean {
  if (condition.kind === 'always') return true;
  const recipient = targetFor(condition.target, actor, opponent);
  if (condition.kind === 'health_below') {
    return recipient.health * 10_000 < recipient.maximumHealth * condition.thresholdBasisPoints;
  }
  if (condition.kind === 'has_status') return recipient.statuses.has(condition.statusKey);
  const count = [...recipient.statuses.values()].filter(
    (active) => definitions.get(active.statusKey)!.classification === condition.classification,
  ).length;
  return count >= condition.minimumCount;
}

function applyBarrier(
  context: ResolutionContext,
  recipient: MutableRichCombatant,
  amount: number,
  source: RichEffectSource,
  effectPath: string,
): void {
  const before = recipient.barrier;
  const scaledAmount = context.balance
    ? scaleCombatRecoveryV2(amount, context.round, context.balance)
    : amount;
  const maximumBarrier = context.balance
    ? combatBarrierCapV2(recipient.maximumHealth, context.rules.maximumBarrier, context.balance)
    : context.rules.maximumBarrier;
  recipient.barrier = Math.min(maximumBarrier, before + scaledAmount);
  if (recipient.barrier === before) return;
  emit(context, {
    kind: 'barrier_changed',
    round: context.round,
    combatantId: recipient.combatantId,
    source,
    effectPath,
    before,
    after: recipient.barrier,
  });
}

function applyHealth(
  context: ResolutionContext,
  recipient: MutableRichCombatant,
  amount: number,
  source: RichEffectSource,
  effectPath: string,
): void {
  const before = recipient.health;
  const scaledAmount = context.balance
    ? scaleCombatRecoveryV2(amount, context.round, context.balance)
    : amount;
  recipient.health = Math.min(recipient.maximumHealth, before + scaledAmount);
  if (recipient.health === before) return;
  emit(context, {
    kind: 'health_changed',
    round: context.round,
    combatantId: recipient.combatantId,
    source,
    effectPath,
    before,
    after: recipient.health,
  });
}

function applyEnergy(
  context: ResolutionContext,
  recipient: MutableRichCombatant,
  amount: number,
  source: RichEffectSource,
  effectPath: string,
): void {
  const before = recipient.energy;
  recipient.energy = Math.max(0, Math.min(context.rules.maximumEnergy, before + amount));
  if (recipient.energy === before) return;
  emit(context, {
    kind: 'energy_changed',
    round: context.round,
    combatantId: recipient.combatantId,
    source,
    effectPath,
    before,
    after: recipient.energy,
  });
}

function triggerContactReactions(
  context: ResolutionContext,
  reactor: MutableRichCombatant,
  triggeringCombatant: MutableRichCombatant,
  reactionDepth: number,
): void {
  const activeStatuses = [...reactor.statuses.values()].sort((left, right) =>
    left.statusKey.localeCompare(right.statusKey),
  );
  for (const active of activeStatuses) {
    const definition = context.statusDefinitions.get(active.statusKey)!;
    for (const [reactionIndex, reaction] of definition.contactReactions.entries()) {
      if (reactionDepth >= context.rules.maximumReactionDepth) {
        emit(context, {
          kind: 'reaction_suppressed',
          round: context.round,
          reactorId: reactor.combatantId,
          triggeringCombatantId: triggeringCombatant.combatantId,
          statusKey: active.statusKey,
          reactionIndex,
          reactionDepth,
        });
        continue;
      }
      const source: RichEffectSource = { kind: 'reaction', sourceKey: active.statusKey };
      const effectPath = `reaction.${active.statusKey}.${reactionIndex}`;
      if (
        !roll(
          context,
          reactor,
          triggeringCombatant,
          source,
          `${effectPath}.chance`,
          reaction.chanceBasisPoints,
        )
      ) {
        continue;
      }
      emit(context, {
        kind: 'reaction_triggered',
        round: context.round,
        reactorId: reactor.combatantId,
        triggeringCombatantId: triggeringCombatant.combatantId,
        statusKey: active.statusKey,
        reactionIndex,
        reactionDepth,
      });
      applyEffects(
        context,
        reaction.effects,
        reactor,
        triggeringCombatant,
        source,
        effectPath,
        1,
        reactionDepth + 1,
      );
    }
  }
}

function applyEffects(
  context: ResolutionContext,
  effects: readonly RichCombatEffect[],
  actor: MutableRichCombatant,
  opponent: MutableRichCombatant,
  source: RichEffectSource,
  pathPrefix: string,
  depth: number,
  reactionDepth: number,
): void {
  if (depth > context.rules.maximumEffectDepth) {
    fail('combat.v2.effect_depth_exceeded', `${pathPrefix} exceeds maximumEffectDepth`);
  }
  for (const [index, effect] of effects.entries()) {
    context.triggeredEffects += 1;
    if (context.triggeredEffects > context.rules.maximumTriggeredEffects) {
      fail(
        'combat.v2.triggered_effect_limit_exceeded',
        'The action exceeded maximumTriggeredEffects',
      );
    }
    const effectPath = `${pathPrefix}.${index}`;
    if (effect.kind === 'conditional') {
      const matched = conditionMatches(
        effect.condition,
        actor,
        opponent,
        context.statusDefinitions,
      );
      emit(context, {
        kind: 'conditional_checked',
        round: context.round,
        actorId: actor.combatantId,
        targetId: opponent.combatantId,
        source,
        effectPath,
        conditionKind: effect.condition.kind,
        matched,
      });
      if (matched) {
        applyEffects(
          context,
          effect.effects,
          actor,
          opponent,
          source,
          `${effectPath}.effects`,
          depth + 1,
          reactionDepth,
        );
      }
      continue;
    }
    if (effect.kind === 'deal_damage') {
      const rawDamage = Math.floor(
        (effectiveStat(actor, 'attack', context.statusDefinitions) * effect.power) /
          context.rules.statScale,
      );
      const targetDefence = effectiveStat(opponent, 'defence', context.statusDefinitions);
      const mitigatedDamage = context.balance
        ? mitigateCombatDamageV2(rawDamage, targetDefence, context.round, context.balance)
        : Math.max(1, rawDamage - targetDefence);
      const barrierAbsorbed = Math.min(opponent.barrier, mitigatedDamage);
      const healthBefore = opponent.health;
      opponent.barrier -= barrierAbsorbed;
      opponent.health = Math.max(0, opponent.health - (mitigatedDamage - barrierAbsorbed));
      emit(context, {
        kind: 'damage_applied',
        round: context.round,
        sourceCombatantId: actor.combatantId,
        targetCombatantId: opponent.combatantId,
        source,
        effectPath,
        rawDamage,
        mitigatedDamage,
        barrierAbsorbed,
        healthBefore,
        healthAfter: opponent.health,
        contact: effect.contact,
      });
      if (effect.contact && mitigatedDamage > 0) {
        triggerContactReactions(context, opponent, actor, reactionDepth);
      }
      continue;
    }
    if (effect.kind === 'set_field') {
      const previous = context.activeField;
      const sourceTechniqueKey =
        source.kind === 'technique' ? source.sourceKey : previous?.sourceTechniqueKey;
      if (!sourceTechniqueKey) {
        fail('combat.v2.invalid_field_source', `${effectPath} requires a technique source`);
      }
      const change = !previous
        ? 'set'
        : previous.fieldKey === effect.fieldKey
          ? 'refreshed'
          : 'replaced';
      context.activeField = Object.freeze({
        fieldKey: effect.fieldKey,
        remainingRounds: effect.durationRounds,
        sourceTechniqueKey,
      });
      emit(context, {
        kind: 'field_changed',
        round: context.round,
        source,
        effectPath,
        change,
        previousFieldKey: previous?.fieldKey ?? null,
        fieldKey: effect.fieldKey,
        remainingRounds: effect.durationRounds,
      });
      continue;
    }
    const recipient = targetFor(effect.target, actor, opponent);
    if (effect.kind === 'restore_health') {
      applyHealth(context, recipient, effect.amount, source, effectPath);
    } else if (effect.kind === 'add_barrier') {
      applyBarrier(context, recipient, effect.amount, source, effectPath);
    } else if (effect.kind === 'modify_energy') {
      applyEnergy(context, recipient, effect.amount, source, effectPath);
    } else if (effect.kind === 'apply_status') {
      const statusChanceBasisPoints = context.balance
        ? Math.max(
            0,
            Math.min(
              context.rules.accuracyScale,
              effect.chanceBasisPoints +
                actor.statusChanceBonusBasisPoints -
                recipient.statusResistanceBasisPoints,
            ),
          )
        : effect.chanceBasisPoints;
      if (
        !roll(context, actor, recipient, source, `${effectPath}.chance`, statusChanceBasisPoints)
      ) {
        continue;
      }
      const definition = context.statusDefinitions.get(effect.statusKey)!;
      const active = recipient.statuses.get(effect.statusKey);
      if (!active && recipient.statuses.size >= context.rules.maximumStatusesPerCombatant) {
        fail(
          'combat.v2.status_limit_exceeded',
          `${recipient.combatantId} exceeded its status limit`,
        );
      }
      let change: Extract<RichCombatEvent, { kind: 'status_changed' }>['change'];
      let next: RichActiveStatus;
      if (!active) {
        change = 'applied';
        next = {
          statusKey: effect.statusKey,
          remainingRounds: definition.durationRounds,
          stacks: 1,
        };
      } else {
        const stacks =
          definition.stackingMode === 'stack'
            ? Math.min(definition.maximumStacks, active.stacks + 1)
            : active.stacks;
        change = stacks > active.stacks ? 'stacked' : 'refreshed';
        next = {
          statusKey: effect.statusKey,
          remainingRounds: definition.durationRounds,
          stacks,
        };
      }
      recipient.statuses.set(effect.statusKey, next);
      emit(context, {
        kind: 'status_changed',
        round: context.round,
        combatantId: recipient.combatantId,
        source,
        effectPath,
        statusKey: effect.statusKey,
        change,
        remainingRounds: next.remainingRounds,
        stacks: next.stacks,
      });
    } else if (effect.kind === 'remove_status') {
      const removals = [...recipient.statuses.values()]
        .filter(
          (active) =>
            context.statusDefinitions.get(active.statusKey)!.classification ===
            effect.classification,
        )
        .sort((left, right) => left.statusKey.localeCompare(right.statusKey))
        .slice(0, effect.maximumStatuses);
      for (const active of removals) {
        recipient.statuses.delete(active.statusKey);
        emit(context, {
          kind: 'status_changed',
          round: context.round,
          combatantId: recipient.combatantId,
          source,
          effectPath,
          statusKey: active.statusKey,
          change: 'removed',
          remainingRounds: 0,
          stacks: active.stacks,
        });
      }
    } else {
      const active = recipient.modifiers.get(effect.modifierKey);
      if (!active && recipient.modifiers.size >= context.rules.maximumModifiersPerCombatant) {
        fail(
          'combat.v2.modifier_limit_exceeded',
          `${recipient.combatantId} exceeded its modifier limit`,
        );
      }
      const stacks = active ? Math.min(effect.maximumStacks, active.stacks + 1) : 1;
      const change = !active ? 'applied' : stacks > active.stacks ? 'stacked' : 'refreshed';
      const next: RichActiveModifier = {
        modifierKey: effect.modifierKey,
        classification: effect.classification,
        statKey: effect.statKey,
        amount: effect.amount,
        remainingRounds: effect.durationRounds,
        stacks,
        maximumStacks: effect.maximumStacks,
      };
      recipient.modifiers.set(effect.modifierKey, next);
      emit(context, {
        kind: 'modifier_changed',
        round: context.round,
        combatantId: recipient.combatantId,
        source,
        effectPath,
        modifierKey: effect.modifierKey,
        change,
        remainingRounds: next.remainingRounds,
        stacks: next.stacks,
      });
    }
  }
}

function makeContext(
  seed: number,
  round: number,
  rules: RichCombatRules,
  statusDefinitions: ReadonlyMap<string, RichCombatStatusDefinition>,
  balance?: CombatBalanceV2Rules,
  activeField?: RichActiveField | null,
): ResolutionContext {
  assertPositiveInteger(round, 'combat.v2.invalid_round', 'round');
  validateActiveField(activeField);
  return {
    round,
    rules,
    statusDefinitions,
    balance,
    random: createSeededRandomSource(seed),
    events: [],
    sequence: 0,
    rollsConsumed: 0,
    triggeredEffects: 0,
    activeField: activeField ? Object.freeze({ ...activeField }) : null,
  };
}

function freezeResolution(
  first: MutableRichCombatant,
  second: MutableRichCombatant,
  context: ResolutionContext,
): RichCombatResolution {
  return Object.freeze({
    combatants: Object.freeze([freezeCombatant(first), freezeCombatant(second)]) as readonly [
      RichCombatantState,
      RichCombatantState,
    ],
    activeField: context.activeField ? Object.freeze({ ...context.activeField }) : null,
    events: Object.freeze(context.events.map((event) => Object.freeze(event))),
    randomRollsConsumed: context.rollsConsumed,
  });
}

export function resolveRichTechnique(input: ResolveRichTechniqueInput): RichCombatResolution {
  validateRules(input.rules);
  const statuses = statusDefinitionMap(input.statuses, input.rules);
  validateTechnique(input.technique, input.rules, statuses);
  validateCombatant(input.actor, input.rules, statuses);
  validateCombatant(input.opponent, input.rules, statuses);
  if (input.actor.combatantId === input.opponent.combatantId) {
    fail('combat.v2.duplicate_combatant', 'Combatant IDs must be unique');
  }
  const actor = makeMutable(input.actor);
  const opponent = makeMutable(input.opponent);
  const context = makeContext(
    input.seed,
    input.round,
    input.rules,
    statuses,
    undefined,
    input.activeField,
  );
  if (actor.energy < input.technique.energyCost) {
    fail(
      'combat.v2.insufficient_energy',
      `${actor.combatantId} cannot afford ${input.technique.key}`,
    );
  }
  const energyBefore = actor.energy;
  actor.energy -= input.technique.energyCost;
  const accuracyRoll = context.random.nextInteger(input.rules.accuracyScale);
  context.rollsConsumed += 1;
  const hit = accuracyRoll < input.technique.accuracyBasisPoints;
  emit(context, {
    kind: 'technique_used',
    round: input.round,
    actorId: actor.combatantId,
    targetId: techniqueTargetId(input.technique, actor, opponent),
    techniqueKey: input.technique.key,
    energyBefore,
    energyAfter: actor.energy,
    accuracyRoll,
    hit,
  });
  if (hit) {
    applyEffects(
      context,
      input.technique.effects,
      actor,
      opponent,
      { kind: 'technique', sourceKey: input.technique.key },
      'effect',
      1,
      0,
    );
  }
  return freezeResolution(actor, opponent, context);
}

function applyPeriodicDamage(
  context: ResolutionContext,
  recipient: MutableRichCombatant,
  amount: number,
  source: RichEffectSource,
  effectPath: string,
): void {
  const resolvedAmount = context.balance
    ? mitigateCombatDamageV2(amount, 0, context.round, context.balance)
    : amount;
  const barrierAbsorbed = Math.min(recipient.barrier, resolvedAmount);
  const healthBefore = recipient.health;
  recipient.barrier -= barrierAbsorbed;
  recipient.health = Math.max(0, recipient.health - (resolvedAmount - barrierAbsorbed));
  emit(context, {
    kind: 'damage_applied',
    round: context.round,
    sourceCombatantId: recipient.combatantId,
    targetCombatantId: recipient.combatantId,
    source,
    effectPath,
    rawDamage: amount,
    mitigatedDamage: resolvedAmount,
    barrierAbsorbed,
    healthBefore,
    healthAfter: recipient.health,
    contact: false,
  });
}

function processRoundEndFor(
  context: ResolutionContext,
  recipient: MutableRichCombatant,
  opponent: MutableRichCombatant,
): void {
  const activeStatuses = [...recipient.statuses.values()].sort((left, right) =>
    left.statusKey.localeCompare(right.statusKey),
  );
  for (const active of activeStatuses) {
    const definition = context.statusDefinitions.get(active.statusKey)!;
    const source: RichEffectSource = { kind: 'periodic', sourceKey: active.statusKey };
    for (const [index, effect] of definition.periodicEffects.entries()) {
      context.triggeredEffects += 1;
      if (context.triggeredEffects > context.rules.maximumTriggeredEffects) {
        fail(
          'combat.v2.triggered_effect_limit_exceeded',
          'Round-end processing exceeded maximumTriggeredEffects',
        );
      }
      const effectPath = `periodic.${active.statusKey}.${index}`;
      if (
        !roll(
          context,
          recipient,
          opponent,
          source,
          `${effectPath}.chance`,
          effect.chanceBasisPoints,
        )
      ) {
        continue;
      }
      const amount = effect.amount * active.stacks;
      if (effect.kind === 'damage') {
        applyPeriodicDamage(context, recipient, amount, source, effectPath);
      } else if (effect.kind === 'restore_health') {
        applyHealth(context, recipient, amount, source, effectPath);
      } else {
        applyEnergy(context, recipient, amount, source, effectPath);
      }
    }
    const current = recipient.statuses.get(active.statusKey);
    if (!current) continue;
    const remainingRounds = current.remainingRounds - 1;
    if (remainingRounds <= 0) {
      recipient.statuses.delete(active.statusKey);
      emit(context, {
        kind: 'status_changed',
        round: context.round,
        combatantId: recipient.combatantId,
        source,
        effectPath: `periodic.${active.statusKey}.expiry`,
        statusKey: active.statusKey,
        change: 'expired',
        remainingRounds: 0,
        stacks: current.stacks,
      });
    } else {
      recipient.statuses.set(active.statusKey, { ...current, remainingRounds });
    }
  }

  for (const modifier of [...recipient.modifiers.values()].sort((left, right) =>
    left.modifierKey.localeCompare(right.modifierKey),
  )) {
    const remainingRounds = modifier.remainingRounds - 1;
    if (remainingRounds <= 0) {
      recipient.modifiers.delete(modifier.modifierKey);
      emit(context, {
        kind: 'modifier_changed',
        round: context.round,
        combatantId: recipient.combatantId,
        source: { kind: 'periodic', sourceKey: modifier.modifierKey },
        effectPath: `modifier.${modifier.modifierKey}.expiry`,
        modifierKey: modifier.modifierKey,
        change: 'expired',
        remainingRounds: 0,
        stacks: modifier.stacks,
      });
    } else {
      recipient.modifiers.set(modifier.modifierKey, { ...modifier, remainingRounds });
    }
  }

  if (context.balance && recipient.barrier > 0) {
    const before = recipient.barrier;
    recipient.barrier = decayCombatBarrierV2(before, context.balance);
    if (recipient.barrier !== before) {
      emit(context, {
        kind: 'barrier_changed',
        round: context.round,
        combatantId: recipient.combatantId,
        source: { kind: 'system', sourceKey: 'barrier_decay' },
        effectPath: `round.${context.round}.barrier_decay`,
        before,
        after: recipient.barrier,
      });
    }
  }
}

function processFieldRoundEnd(context: ResolutionContext): void {
  const current = context.activeField;
  if (!current) return;
  const remainingRounds = current.remainingRounds - 1;
  if (remainingRounds <= 0) {
    context.activeField = null;
    emit(context, {
      kind: 'field_changed',
      round: context.round,
      source: { kind: 'system', sourceKey: 'field_duration' },
      effectPath: `field.${current.fieldKey}.expiry`,
      change: 'expired',
      previousFieldKey: current.fieldKey,
      fieldKey: null,
      remainingRounds: 0,
    });
    return;
  }
  context.activeField = Object.freeze({ ...current, remainingRounds });
  emit(context, {
    kind: 'field_changed',
    round: context.round,
    source: { kind: 'system', sourceKey: 'field_duration' },
    effectPath: `field.${current.fieldKey}.duration`,
    change: 'advanced',
    previousFieldKey: current.fieldKey,
    fieldKey: current.fieldKey,
    remainingRounds,
  });
}

export function resolveRichRoundEnd(input: ResolveRichRoundEndInput): RichCombatResolution {
  validateRules(input.rules);
  const statuses = statusDefinitionMap(input.statuses, input.rules);
  const [firstInput, secondInput] = input.combatants;
  validateCombatant(firstInput, input.rules, statuses);
  validateCombatant(secondInput, input.rules, statuses);
  if (firstInput.combatantId === secondInput.combatantId) {
    fail('combat.v2.duplicate_combatant', 'Combatant IDs must be unique');
  }
  const first = makeMutable(firstInput);
  const second = makeMutable(secondInput);
  const context = makeContext(
    input.seed,
    input.round,
    input.rules,
    statuses,
    undefined,
    input.activeField,
  );
  const ordered = [first, second].sort((left, right) =>
    left.combatantId.localeCompare(right.combatantId),
  );
  for (const recipient of ordered) {
    const opponent = recipient === first ? second : first;
    processRoundEndFor(context, recipient, opponent);
  }
  processFieldRoundEnd(context);
  return freezeResolution(first, second, context);
}

function validateBattleCombatant(
  combatant: RichBattleCombatantState,
  expectedSide: 'player' | 'opponent',
  rules: RichCombatRules,
  statuses: ReadonlyMap<string, RichCombatStatusDefinition>,
  techniques: ReadonlyMap<string, RichCombatTechniqueDefinition>,
): void {
  validateCombatant(combatant, rules, statuses);
  if (combatant.side !== expectedSide) {
    fail('combat.v2.invalid_side', `${combatant.combatantId} must use side ${expectedSide}`);
  }
  if (combatant.techniqueKeys.length === 0) {
    fail('combat.v2.empty_loadout', `${combatant.combatantId} must have at least one technique`);
  }
  if (new Set(combatant.techniqueKeys).size !== combatant.techniqueKeys.length) {
    fail(
      'combat.v2.duplicate_loadout_technique',
      `${combatant.combatantId} has duplicate techniques`,
    );
  }
  if (
    new Set(combatant.strategyTechniqueKeys).size !== combatant.strategyTechniqueKeys.length ||
    combatant.strategyTechniqueKeys.length !== combatant.techniqueKeys.length
  ) {
    fail(
      'combat.v2.invalid_strategy',
      `${combatant.combatantId} strategy must contain every loadout technique exactly once`,
    );
  }
  const loadout = new Set(combatant.techniqueKeys);
  for (const techniqueKey of combatant.techniqueKeys) {
    if (!techniques.has(techniqueKey)) {
      fail(
        'combat.v2.unknown_loadout_technique',
        `${combatant.combatantId} references unknown technique ${techniqueKey}`,
      );
    }
  }
  for (const techniqueKey of combatant.strategyTechniqueKeys) {
    if (!loadout.has(techniqueKey)) {
      fail(
        'combat.v2.invalid_strategy',
        `${combatant.combatantId} strategy references non-loadout technique ${techniqueKey}`,
      );
    }
  }
}

function selectRichTechnique(
  combatant: RichBattleCombatantState,
  state: MutableRichCombatant,
  round: number,
  techniques: ReadonlyMap<string, RichCombatTechniqueDefinition>,
): RichCombatTechniqueDefinition | null {
  for (const techniqueKey of combatant.strategyTechniqueKeys) {
    const technique = techniques.get(techniqueKey)!;
    const availableRound = state.availableRoundByTechnique.get(techniqueKey) ?? 1;
    if (round >= availableRound && state.energy >= technique.energyCost) return technique;
  }
  return null;
}

function battleWinner(
  player: MutableRichCombatant,
  opponent: MutableRichCombatant,
): 'player' | 'opponent' | null | undefined {
  if (player.health > 0 && opponent.health > 0) return undefined;
  if (player.health <= 0 && opponent.health <= 0) return null;
  return player.health > 0 ? 'player' : 'opponent';
}

function performRichBattleAction(
  context: ResolutionContext,
  round: number,
  actorInput: RichBattleCombatantState,
  actor: MutableRichCombatant,
  opponent: MutableRichCombatant,
  technique: RichCombatTechniqueDefinition | null,
): void {
  if (actor.health <= 0 || opponent.health <= 0) return;
  if (!technique) {
    emit(context, {
      kind: 'combatant_waited',
      round,
      combatantId: actor.combatantId,
      reason: 'no_legal_technique',
    });
    return;
  }
  const energyBefore = actor.energy;
  actor.energy -= technique.energyCost;
  actor.availableRoundByTechnique.set(technique.key, round + technique.cooldownRounds + 1);
  const accuracyRoll = context.random.nextInteger(context.rules.accuracyScale);
  context.rollsConsumed += 1;
  const accuracyBasisPoints = context.balance
    ? Math.max(
        3500,
        Math.min(
          context.rules.accuracyScale,
          technique.accuracyBasisPoints + actor.accuracyBonusBasisPoints,
        ),
      )
    : technique.accuracyBasisPoints;
  const hit = accuracyRoll < accuracyBasisPoints;
  emit(context, {
    kind: 'technique_used',
    round,
    actorId: actor.combatantId,
    targetId: techniqueTargetId(technique, actor, opponent),
    techniqueKey: technique.key,
    energyBefore,
    energyAfter: actor.energy,
    accuracyRoll,
    hit,
  });
  if (!hit) return;
  context.triggeredEffects = 0;
  applyEffects(
    context,
    technique.effects,
    actor,
    opponent,
    { kind: 'technique', sourceKey: technique.key },
    `action.${actorInput.side}.${technique.key}`,
    1,
    0,
  );
}

export function resolveRichDeterministicBattle(input: ResolveRichBattleInput): RichBattleResult {
  validateRules(input.rules);
  if (input.balance) validateCombatBalanceV2Rules(input.balance);
  if (!input.battleId.trim()) fail('combat.v2.invalid_battle_id', 'battleId must not be empty');
  if (!input.rulesetVersion.trim()) {
    fail('combat.v2.invalid_ruleset_version', 'rulesetVersion must not be empty');
  }
  assertPositiveInteger(input.maximumRounds, 'combat.v2.invalid_maximum_rounds', 'maximumRounds');
  assertNonNegativeInteger(
    input.energyPerRound,
    'combat.v2.invalid_energy_regeneration',
    'energyPerRound',
  );
  const statuses = statusDefinitionMap(input.statuses, input.rules);
  const techniqueMap = new Map(input.techniques.map((technique) => [technique.key, technique]));
  if (techniqueMap.size !== input.techniques.length) {
    fail('combat.v2.duplicate_technique', 'Technique definitions must use unique keys');
  }
  for (const technique of input.techniques) validateTechnique(technique, input.rules, statuses);
  validateBattleCombatant(input.player, 'player', input.rules, statuses, techniqueMap);
  validateBattleCombatant(input.opponent, 'opponent', input.rules, statuses, techniqueMap);
  if (input.player.combatantId === input.opponent.combatantId) {
    fail('combat.v2.duplicate_combatant', 'Combatant IDs must be unique');
  }

  const player = makeMutable(input.player);
  const opponent = makeMutable(input.opponent);
  const context = makeContext(input.seed, 1, input.rules, statuses, input.balance, null);
  emit(context, {
    kind: 'battle_started',
    battleId: input.battleId,
    seed: input.seed,
    rulesetVersion: input.rulesetVersion,
  });

  let winnerSide: 'player' | 'opponent' | null | undefined;
  let reason: RichBattleResult['reason'] = 'maximum_rounds';
  let roundsCompleted = 0;
  for (let round = 1; round <= input.maximumRounds; round += 1) {
    context.round = round;
    roundsCompleted = round;
    if (round > 1 && input.energyPerRound > 0) {
      applyEnergy(
        context,
        player,
        input.energyPerRound,
        { kind: 'system', sourceKey: 'round_regeneration' },
        `round.${round}.energy`,
      );
      applyEnergy(
        context,
        opponent,
        input.energyPerRound,
        { kind: 'system', sourceKey: 'round_regeneration' },
        `round.${round}.energy`,
      );
    }

    const playerTechnique = selectRichTechnique(input.player, player, round, techniqueMap);
    const opponentTechnique = selectRichTechnique(input.opponent, opponent, round, techniqueMap);
    const playerInitiative =
      effectiveStat(player, 'speed', statuses) + (playerTechnique?.priority ?? -1000);
    const opponentInitiative =
      effectiveStat(opponent, 'speed', statuses) + (opponentTechnique?.priority ?? -1000);
    const playerFirst =
      playerInitiative > opponentInitiative ||
      (playerInitiative === opponentInitiative &&
        player.combatantId.localeCompare(opponent.combatantId) <= 0);
    emit(context, {
      kind: 'round_started',
      round,
      firstActorId: playerFirst ? player.combatantId : opponent.combatantId,
    });

    if (playerFirst) {
      performRichBattleAction(context, round, input.player, player, opponent, playerTechnique);
      performRichBattleAction(context, round, input.opponent, opponent, player, opponentTechnique);
    } else {
      performRichBattleAction(context, round, input.opponent, opponent, player, opponentTechnique);
      performRichBattleAction(context, round, input.player, player, opponent, playerTechnique);
    }
    winnerSide = battleWinner(player, opponent);
    if (winnerSide !== undefined) {
      reason = 'combatant_defeated';
      break;
    }

    context.triggeredEffects = 0;
    const roundEndOrder = [player, opponent].sort((left, right) =>
      left.combatantId.localeCompare(right.combatantId),
    );
    for (const recipient of roundEndOrder) {
      processRoundEndFor(context, recipient, recipient === player ? opponent : player);
    }
    processFieldRoundEnd(context);
    winnerSide = battleWinner(player, opponent);
    if (winnerSide !== undefined) {
      reason = 'combatant_defeated';
      break;
    }
  }
  if (winnerSide === undefined) winnerSide = null;
  if (winnerSide === null && input.balance) {
    const decision = decideDuelByRemainingHealth(player, opponent);
    if (decision !== null) {
      winnerSide = decision === 'left' ? input.player.side : input.opponent.side;
    } else if (player.energy !== opponent.energy) {
      winnerSide = player.energy > opponent.energy ? input.player.side : input.opponent.side;
    } else if (player.speed !== opponent.speed) {
      winnerSide = player.speed > opponent.speed ? input.player.side : input.opponent.side;
    } else {
      winnerSide = input.seed % 2 === 0 ? input.player.side : input.opponent.side;
    }
    reason = 'decision';
  }
  emit(context, {
    kind: 'battle_finished',
    round: roundsCompleted,
    winnerSide,
    reason,
  });

  return Object.freeze({
    battleId: input.battleId,
    seed: input.seed,
    rulesetVersion: input.rulesetVersion,
    winnerSide,
    reason,
    roundsCompleted,
    combatants: Object.freeze([freezeCombatant(player), freezeCombatant(opponent)]) as readonly [
      RichCombatantState,
      RichCombatantState,
    ],
    activeField: context.activeField ? Object.freeze({ ...context.activeField }) : null,
    events: Object.freeze(context.events.map((event) => Object.freeze(event))),
    randomRollsConsumed: context.rollsConsumed,
  });
}
