export * from './battle-record.js';
export * from './balance-v2.js';

import { DomainInvariantError } from '../common/errors.js';
import { createSeededRandomSource } from '../common/random.js';
import {
  combatBarrierCapV2,
  decayCombatBarrierV2,
  decideDuelByRemainingHealth,
  mitigateCombatDamageV2,
  scaleCombatRecoveryV2,
  validateCombatBalanceV2Rules,
  type CombatBalanceV2Rules,
} from './balance-v2.js';

export * from './shared-techniques.js';
export * from './rich-effects.js';
export * from './team-combat.js';

export type CombatSide = 'player' | 'opponent';
export type CombatTechniqueCategory = 'attack' | 'defence' | 'support' | 'control';
export type CombatEffectTarget = 'self' | 'opponent';
export type CombatStatusClassification = 'beneficial' | 'harmful' | 'neutral';

export interface CombatStatusDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly classification: CombatStatusClassification;
  readonly durationRounds: number;
  readonly maximumStacks: number;
  readonly stackingMode: 'refresh';
  readonly attackDelta: number;
  readonly defenceDelta: number;
  readonly speedDelta: number;
}

export type CombatEffectDefinition =
  | {
      readonly kind: 'deal_damage';
      readonly target: 'opponent';
      readonly power: number;
    }
  | {
      readonly kind: 'add_barrier';
      readonly target: CombatEffectTarget;
      readonly amount: number;
    }
  | {
      readonly kind: 'modify_energy';
      readonly target: CombatEffectTarget;
      readonly amount: number;
    }
  | {
      readonly kind: 'restore_health';
      readonly target: CombatEffectTarget;
      readonly amount: number;
    }
  | {
      readonly kind: 'cleanse_to_barrier';
      readonly target: CombatEffectTarget;
      readonly classification: CombatStatusClassification;
      readonly maximumStatuses: number;
      readonly barrierPerStatus: number;
    }
  | {
      readonly kind: 'apply_status';
      readonly target: CombatEffectTarget;
      readonly statusKey: string;
    };

export interface CombatTechniqueDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly category: CombatTechniqueCategory;
  readonly energyCost: number;
  readonly cooldownRounds: number;
  readonly priority: number;
  readonly accuracyBasisPoints: number;
  readonly effects: readonly CombatEffectDefinition[];
}

export interface CombatRulesetDefinition {
  readonly rulesetVersion: string;
  readonly statScale: 1000;
  readonly accuracyScale: 10000;
  readonly maximumEnergy: number;
  readonly initialEnergy: number;
  readonly energyPerRound: number;
  readonly maximumBarrier: number;
  readonly maximumRounds: number;
  readonly maximumEffectsPerTechnique: number;
  readonly maximumStatusesPerCombatant: number;
  readonly balance?: CombatBalanceV2Rules;
}

export interface CombatantSnapshot {
  readonly combatantId: string;
  readonly side: CombatSide;
  readonly speciesKey: string;
  readonly displayName: string;
  readonly maximumHealth: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
  readonly accuracyBonusBasisPoints?: number;
  readonly techniqueKeys: readonly string[];
  readonly strategyTechniqueKeys: readonly string[];
}

export interface ResolveBattleInput {
  readonly battleId: string;
  readonly seed: number;
  readonly ruleset: CombatRulesetDefinition;
  readonly techniques: readonly CombatTechniqueDefinition[];
  readonly statuses: readonly CombatStatusDefinition[];
  readonly player: CombatantSnapshot;
  readonly opponent: CombatantSnapshot;
}

export interface CombatantResultSnapshot {
  readonly combatantId: string;
  readonly side: CombatSide;
  readonly health: number;
  readonly energy: number;
  readonly barrier: number;
  readonly defeated: boolean;
  readonly statuses: readonly {
    readonly statusKey: string;
    readonly remainingRounds: number;
    readonly stacks: number;
  }[];
}

export type BattleEvent =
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
      readonly kind: 'energy_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly source: 'round_regeneration' | 'technique_effect';
      readonly before: number;
      readonly after: number;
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
      readonly kind: 'damage_applied';
      readonly round: number;
      readonly sourceCombatantId: string;
      readonly targetCombatantId: string;
      readonly techniqueKey: string;
      readonly rawDamage: number;
      readonly mitigatedDamage: number;
      readonly barrierAbsorbed: number;
      readonly healthBefore: number;
      readonly healthAfter: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'barrier_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly techniqueKey: string;
      readonly before: number;
      readonly after: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'health_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly sourceCombatantId: string;
      readonly techniqueKey: string;
      readonly before: number;
      readonly after: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'status_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly sourceCombatantId: string | null;
      readonly techniqueKey: string | null;
      readonly statusKey: string;
      readonly change: 'applied' | 'refreshed' | 'removed' | 'expired';
      readonly remainingRounds: number;
      readonly stacks: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'battle_finished';
      readonly round: number;
      readonly winnerSide: CombatSide | null;
      readonly reason: 'combatant_defeated' | 'decision' | 'maximum_rounds';
    };

type BattleEventPayload = BattleEvent extends infer Event
  ? Event extends { readonly sequence: number }
    ? Omit<Event, 'sequence'>
    : never
  : never;

export interface BattleResult {
  readonly battleId: string;
  readonly seed: number;
  readonly rulesetVersion: string;
  readonly winnerSide: CombatSide | null;
  readonly reason: 'combatant_defeated' | 'decision' | 'maximum_rounds';
  readonly roundsCompleted: number;
  readonly combatants: readonly CombatantResultSnapshot[];
  readonly events: readonly BattleEvent[];
}

export interface ValidateCombatLoadoutInput {
  readonly equippedTechniqueKeys: readonly string[];
  readonly strategyTechniqueKeys: readonly string[];
  readonly knownTechniqueKeys: ReadonlySet<string>;
  readonly eligibleTechniqueKeys: ReadonlySet<string>;
  readonly maximumSlots: number;
}

export interface ValidatedCombatLoadout {
  readonly equippedTechniqueKeys: readonly string[];
  readonly strategyTechniqueKeys: readonly string[];
}

interface MutableCombatantState {
  readonly snapshot: CombatantSnapshot;
  health: number;
  energy: number;
  barrier: number;
  readonly availableRoundByTechnique: Map<string, number>;
  readonly statuses: Map<
    string,
    {
      readonly definition: CombatStatusDefinition;
      remainingRounds: number;
      stacks: number;
    }
  >;
}

function fail(code: string, message: string): never {
  throw new DomainInvariantError(code, message);
}

export function validateCombatLoadout(input: ValidateCombatLoadoutInput): ValidatedCombatLoadout {
  assertPositiveInteger(input.maximumSlots, 'combat.loadout.invalid_slot_limit', 'maximumSlots');
  const equipped = [...input.equippedTechniqueKeys];
  const strategy = [...input.strategyTechniqueKeys];
  if (equipped.length === 0 || equipped.length > input.maximumSlots) {
    fail(
      'combat.loadout.invalid_size',
      `A combat loadout requires between one and ${input.maximumSlots} slots`,
    );
  }
  if (new Set(equipped).size !== equipped.length) {
    fail('combat.loadout.duplicate_technique', 'Equipped technique slots must be unique');
  }
  if (
    strategy.length !== equipped.length ||
    new Set(strategy).size !== strategy.length ||
    strategy.some((techniqueKey) => !equipped.includes(techniqueKey))
  ) {
    fail(
      'combat.strategy.invalid_order',
      'Strategy must contain every equipped technique exactly once',
    );
  }
  for (const techniqueKey of equipped) {
    if (!input.knownTechniqueKeys.has(techniqueKey)) {
      fail('combat.loadout.technique_unknown', 'The partner has not learned this technique');
    }
    if (!input.eligibleTechniqueKeys.has(techniqueKey)) {
      fail('combat.loadout.technique_ineligible', 'The technique is not eligible for this partner');
    }
  }
  return Object.freeze({
    equippedTechniqueKeys: Object.freeze(equipped),
    strategyTechniqueKeys: Object.freeze(strategy),
  });
}

function assertPositiveInteger(value: number, code: string, label: string): void {
  if (!Number.isInteger(value) || value <= 0) fail(code, `${label} must be a positive integer`);
}

function assertNonNegativeInteger(value: number, code: string, label: string): void {
  if (!Number.isInteger(value) || value < 0) fail(code, `${label} must be a non-negative integer`);
}

function validateRuleset(ruleset: CombatRulesetDefinition): void {
  if (ruleset.statScale !== 1000) fail('combat.ruleset.invalid_scale', 'statScale must equal 1000');
  if (ruleset.accuracyScale !== 10000) {
    fail('combat.ruleset.invalid_accuracy_scale', 'accuracyScale must equal 10000');
  }
  assertPositiveInteger(ruleset.maximumEnergy, 'combat.ruleset.invalid_energy', 'maximumEnergy');
  assertNonNegativeInteger(ruleset.initialEnergy, 'combat.ruleset.invalid_energy', 'initialEnergy');
  assertNonNegativeInteger(
    ruleset.energyPerRound,
    'combat.ruleset.invalid_energy',
    'energyPerRound',
  );
  assertPositiveInteger(ruleset.maximumBarrier, 'combat.ruleset.invalid_barrier', 'maximumBarrier');
  assertPositiveInteger(ruleset.maximumRounds, 'combat.ruleset.invalid_rounds', 'maximumRounds');
  assertPositiveInteger(
    ruleset.maximumEffectsPerTechnique,
    'combat.ruleset.invalid_effect_limit',
    'maximumEffectsPerTechnique',
  );
  assertPositiveInteger(
    ruleset.maximumStatusesPerCombatant,
    'combat.ruleset.invalid_status_limit',
    'maximumStatusesPerCombatant',
  );
  if (ruleset.initialEnergy > ruleset.maximumEnergy) {
    fail('combat.ruleset.invalid_energy', 'initialEnergy cannot exceed maximumEnergy');
  }
  if (ruleset.balance) validateCombatBalanceV2Rules(ruleset.balance);
}

function validateTechnique(
  technique: CombatTechniqueDefinition,
  ruleset: CombatRulesetDefinition,
  statuses: ReadonlyMap<string, CombatStatusDefinition>,
): void {
  if (!/^technique\.[a-z0-9_.-]+$/.test(technique.key)) {
    fail('combat.technique.invalid_key', `Invalid technique key: ${technique.key}`);
  }
  assertNonNegativeInteger(
    technique.energyCost,
    'combat.technique.invalid_energy_cost',
    `${technique.key}.energyCost`,
  );
  assertNonNegativeInteger(
    technique.cooldownRounds,
    'combat.technique.invalid_cooldown',
    `${technique.key}.cooldownRounds`,
  );
  if (
    !Number.isInteger(technique.accuracyBasisPoints) ||
    technique.accuracyBasisPoints < 0 ||
    technique.accuracyBasisPoints > ruleset.accuracyScale
  ) {
    fail(
      'combat.technique.invalid_accuracy',
      `${technique.key}.accuracyBasisPoints must be between 0 and ${ruleset.accuracyScale}`,
    );
  }
  if (
    technique.effects.length === 0 ||
    technique.effects.length > ruleset.maximumEffectsPerTechnique
  ) {
    fail(
      'combat.technique.invalid_effect_count',
      `${technique.key} must contain between 1 and ${ruleset.maximumEffectsPerTechnique} effects`,
    );
  }
  for (const effect of technique.effects) {
    switch (effect.kind) {
      case 'deal_damage':
        assertPositiveInteger(
          effect.power,
          'combat.effect.invalid_damage_power',
          `${technique.key}.power`,
        );
        break;
      case 'add_barrier':
        assertPositiveInteger(
          effect.amount,
          'combat.effect.invalid_barrier_amount',
          `${technique.key}.amount`,
        );
        break;
      case 'modify_energy':
        if (!Number.isInteger(effect.amount) || effect.amount === 0) {
          fail(
            'combat.effect.invalid_energy_amount',
            `${technique.key}.amount must be a non-zero integer`,
          );
        }
        break;
      case 'restore_health':
        assertPositiveInteger(
          effect.amount,
          'combat.effect.invalid_health_amount',
          `${technique.key}.amount`,
        );
        break;
      case 'cleanse_to_barrier':
        assertPositiveInteger(
          effect.maximumStatuses,
          'combat.effect.invalid_cleanse_limit',
          `${technique.key}.maximumStatuses`,
        );
        assertPositiveInteger(
          effect.barrierPerStatus,
          'combat.effect.invalid_cleanse_barrier',
          `${technique.key}.barrierPerStatus`,
        );
        break;
      case 'apply_status':
        if (!statuses.has(effect.statusKey)) {
          fail(
            'combat.effect.unknown_status',
            `${technique.key} references unknown status ${effect.statusKey}`,
          );
        }
        break;
    }
  }
}

function validateStatus(status: CombatStatusDefinition): void {
  if (!/^status\.[a-z0-9_.-]+$/.test(status.key)) {
    fail('combat.status.invalid_key', `Invalid status key: ${status.key}`);
  }
  assertPositiveInteger(
    status.durationRounds,
    'combat.status.invalid_duration',
    `${status.key}.durationRounds`,
  );
  assertPositiveInteger(
    status.maximumStacks,
    'combat.status.invalid_stacks',
    `${status.key}.maximumStacks`,
  );
  for (const [label, value] of [
    ['attackDelta', status.attackDelta],
    ['defenceDelta', status.defenceDelta],
    ['speedDelta', status.speedDelta],
  ] as const) {
    if (!Number.isInteger(value)) {
      fail('combat.status.invalid_modifier', `${status.key}.${label} must be an integer`);
    }
  }
}

function validateCombatant(
  combatant: CombatantSnapshot,
  expectedSide: CombatSide,
  techniques: ReadonlyMap<string, CombatTechniqueDefinition>,
): void {
  if (combatant.side !== expectedSide) {
    fail('combat.combatant.invalid_side', `${combatant.combatantId} must use side ${expectedSide}`);
  }
  assertPositiveInteger(
    combatant.maximumHealth,
    'combat.combatant.invalid_health',
    `${combatant.combatantId}.maximumHealth`,
  );
  assertPositiveInteger(
    combatant.attack,
    'combat.combatant.invalid_attack',
    `${combatant.combatantId}.attack`,
  );
  assertNonNegativeInteger(
    combatant.defence,
    'combat.combatant.invalid_defence',
    `${combatant.combatantId}.defence`,
  );
  assertNonNegativeInteger(
    combatant.speed,
    'combat.combatant.invalid_speed',
    `${combatant.combatantId}.speed`,
  );
  if (combatant.techniqueKeys.length === 0) {
    fail('combat.combatant.missing_techniques', `${combatant.combatantId} has no techniques`);
  }
  if (new Set(combatant.techniqueKeys).size !== combatant.techniqueKeys.length) {
    fail(
      'combat.combatant.duplicate_technique',
      `${combatant.combatantId} has duplicate techniques`,
    );
  }
  for (const techniqueKey of combatant.techniqueKeys) {
    if (!techniques.has(techniqueKey)) {
      fail(
        'combat.combatant.unknown_technique',
        `${combatant.combatantId} references unknown technique ${techniqueKey}`,
      );
    }
  }
  for (const techniqueKey of combatant.strategyTechniqueKeys) {
    if (!combatant.techniqueKeys.includes(techniqueKey)) {
      fail(
        'combat.combatant.invalid_strategy',
        `${combatant.combatantId} strategy references unequipped technique ${techniqueKey}`,
      );
    }
  }
}

function makeState(
  snapshot: CombatantSnapshot,
  ruleset: CombatRulesetDefinition,
): MutableCombatantState {
  return {
    snapshot,
    health: snapshot.maximumHealth,
    energy: ruleset.initialEnergy,
    barrier: 0,
    availableRoundByTechnique: new Map(),
    statuses: new Map(),
  };
}

function effectiveStat(
  state: MutableCombatantState,
  baseValue: number,
  modifier: (status: CombatStatusDefinition) => number,
): number {
  const delta = [...state.statuses.values()].reduce(
    (total, active) => total + modifier(active.definition) * active.stacks,
    0,
  );
  return Math.max(0, baseValue + delta);
}

function chooseTechnique(
  state: MutableCombatantState,
  round: number,
  techniques: ReadonlyMap<string, CombatTechniqueDefinition>,
): CombatTechniqueDefinition | null {
  const legal = (techniqueKey: string): CombatTechniqueDefinition | null => {
    const technique = techniques.get(techniqueKey);
    if (!technique) return null;
    if (state.energy < technique.energyCost) return null;
    if (round < (state.availableRoundByTechnique.get(technique.key) ?? 1)) return null;
    return technique;
  };

  for (const techniqueKey of state.snapshot.strategyTechniqueKeys) {
    const technique = legal(techniqueKey);
    if (technique) return technique;
  }

  return (
    state.snapshot.techniqueKeys
      .map(legal)
      .filter((technique): technique is CombatTechniqueDefinition => technique !== null)
      .sort(
        (left, right) => right.priority - left.priority || left.key.localeCompare(right.key),
      )[0] ?? null
  );
}

function targetFor(
  target: CombatEffectTarget,
  actor: MutableCombatantState,
  opponent: MutableCombatantState,
): MutableCombatantState {
  return target === 'self' ? actor : opponent;
}

export function resolveDeterministicBattle(input: ResolveBattleInput): BattleResult {
  validateRuleset(input.ruleset);
  if (!input.battleId.trim()) fail('combat.battle.invalid_id', 'battleId must not be empty');
  if (input.player.combatantId === input.opponent.combatantId) {
    fail('combat.battle.duplicate_combatant', 'Combatant IDs must be unique');
  }

  const statuses = new Map<string, CombatStatusDefinition>();
  for (const status of input.statuses) {
    validateStatus(status);
    if (statuses.has(status.key)) {
      fail('combat.status.duplicate_key', `Duplicate status key: ${status.key}`);
    }
    statuses.set(status.key, status);
  }

  const techniques = new Map<string, CombatTechniqueDefinition>();
  for (const technique of input.techniques) {
    validateTechnique(technique, input.ruleset, statuses);
    if (techniques.has(technique.key)) {
      fail('combat.technique.duplicate_key', `Duplicate technique key: ${technique.key}`);
    }
    techniques.set(technique.key, technique);
  }
  validateCombatant(input.player, 'player', techniques);
  validateCombatant(input.opponent, 'opponent', techniques);

  const player = makeState(input.player, input.ruleset);
  const opponent = makeState(input.opponent, input.ruleset);
  const random = createSeededRandomSource(input.seed);
  const events: BattleEvent[] = [];
  let sequence = 0;
  const emit = (event: BattleEventPayload): void => {
    events.push({ sequence, ...event } as unknown as BattleEvent);
    sequence += 1;
  };

  emit({
    kind: 'battle_started',
    battleId: input.battleId,
    seed: input.seed,
    rulesetVersion: input.ruleset.rulesetVersion,
  });

  let winnerSide: CombatSide | null = null;
  let reason: BattleResult['reason'] = 'maximum_rounds';
  let roundsCompleted = 0;

  for (let round = 1; round <= input.ruleset.maximumRounds; round += 1) {
    roundsCompleted = round;
    if (round > 1) {
      for (const state of [player, opponent]) {
        const before = state.energy;
        state.energy = Math.min(
          input.ruleset.maximumEnergy,
          state.energy + input.ruleset.energyPerRound,
        );
        if (state.energy !== before) {
          emit({
            kind: 'energy_changed',
            round,
            combatantId: state.snapshot.combatantId,
            source: 'round_regeneration',
            before,
            after: state.energy,
          });
        }
      }
    }

    const order = [player, opponent].sort(
      (left, right) =>
        effectiveStat(right, right.snapshot.speed, (status) => status.speedDelta) -
          effectiveStat(left, left.snapshot.speed, (status) => status.speedDelta) ||
        left.snapshot.combatantId.localeCompare(right.snapshot.combatantId),
    );
    emit({
      kind: 'round_started',
      round,
      firstActorId: order[0]!.snapshot.combatantId,
    });

    for (const actor of order) {
      const target = actor === player ? opponent : player;
      if (actor.health <= 0 || target.health <= 0) continue;
      const technique = chooseTechnique(actor, round, techniques);
      if (!technique) {
        emit({
          kind: 'combatant_waited',
          round,
          combatantId: actor.snapshot.combatantId,
          reason: 'no_legal_technique',
        });
        continue;
      }

      const energyBefore = actor.energy;
      actor.energy -= technique.energyCost;
      actor.availableRoundByTechnique.set(technique.key, round + technique.cooldownRounds + 1);
      const accuracyRoll = random.nextInteger(input.ruleset.accuracyScale);
      const accuracyBasisPoints = input.ruleset.balance
        ? Math.max(
            3500,
            Math.min(
              input.ruleset.accuracyScale,
              technique.accuracyBasisPoints + (actor.snapshot.accuracyBonusBasisPoints ?? 0),
            ),
          )
        : technique.accuracyBasisPoints;
      const hit = accuracyRoll < accuracyBasisPoints;
      emit({
        kind: 'technique_used',
        round,
        actorId: actor.snapshot.combatantId,
        targetId: target.snapshot.combatantId,
        techniqueKey: technique.key,
        energyBefore,
        energyAfter: actor.energy,
        accuracyRoll,
        hit,
      });
      if (!hit) continue;

      for (const effect of technique.effects) {
        if (effect.kind === 'deal_damage') {
          const rawDamage = Math.floor(
            (effectiveStat(actor, actor.snapshot.attack, (status) => status.attackDelta) *
              effect.power) /
              input.ruleset.statScale,
          );
          const targetDefence = effectiveStat(
            target,
            target.snapshot.defence,
            (status) => status.defenceDelta,
          );
          const mitigatedDamage = input.ruleset.balance
            ? mitigateCombatDamageV2(rawDamage, targetDefence, round, input.ruleset.balance)
            : Math.max(1, rawDamage - targetDefence);
          const barrierAbsorbed = Math.min(target.barrier, mitigatedDamage);
          const healthDamage = mitigatedDamage - barrierAbsorbed;
          const healthBefore = target.health;
          target.barrier -= barrierAbsorbed;
          target.health = Math.max(0, target.health - healthDamage);
          emit({
            kind: 'damage_applied',
            round,
            sourceCombatantId: actor.snapshot.combatantId,
            targetCombatantId: target.snapshot.combatantId,
            techniqueKey: technique.key,
            rawDamage,
            mitigatedDamage,
            barrierAbsorbed,
            healthBefore,
            healthAfter: target.health,
          });
        } else if (effect.kind === 'add_barrier') {
          const recipient = targetFor(effect.target, actor, target);
          const before = recipient.barrier;
          const amount = input.ruleset.balance
            ? scaleCombatRecoveryV2(effect.amount, round, input.ruleset.balance)
            : effect.amount;
          const maximumBarrier = input.ruleset.balance
            ? combatBarrierCapV2(
                recipient.snapshot.maximumHealth,
                input.ruleset.maximumBarrier,
                input.ruleset.balance,
              )
            : input.ruleset.maximumBarrier;
          recipient.barrier = Math.min(maximumBarrier, before + amount);
          emit({
            kind: 'barrier_changed',
            round,
            combatantId: recipient.snapshot.combatantId,
            techniqueKey: technique.key,
            before,
            after: recipient.barrier,
          });
        } else if (effect.kind === 'modify_energy') {
          const recipient = targetFor(effect.target, actor, target);
          const before = recipient.energy;
          recipient.energy = Math.max(
            0,
            Math.min(input.ruleset.maximumEnergy, before + effect.amount),
          );
          if (recipient.energy !== before) {
            emit({
              kind: 'energy_changed',
              round,
              combatantId: recipient.snapshot.combatantId,
              source: 'technique_effect',
              before,
              after: recipient.energy,
            });
          }
        } else if (effect.kind === 'restore_health') {
          const recipient = targetFor(effect.target, actor, target);
          const before = recipient.health;
          const amount = input.ruleset.balance
            ? scaleCombatRecoveryV2(effect.amount, round, input.ruleset.balance)
            : effect.amount;
          recipient.health = Math.min(recipient.snapshot.maximumHealth, before + amount);
          if (recipient.health !== before) {
            emit({
              kind: 'health_changed',
              round,
              combatantId: recipient.snapshot.combatantId,
              sourceCombatantId: actor.snapshot.combatantId,
              techniqueKey: technique.key,
              before,
              after: recipient.health,
            });
          }
        } else if (effect.kind === 'cleanse_to_barrier') {
          const recipient = targetFor(effect.target, actor, target);
          const removed = [...recipient.statuses.entries()]
            .filter(([, active]) => active.definition.classification === effect.classification)
            .sort(([left], [right]) => left.localeCompare(right))
            .slice(0, effect.maximumStatuses);
          for (const [statusKey, active] of removed) {
            recipient.statuses.delete(statusKey);
            emit({
              kind: 'status_changed',
              round,
              combatantId: recipient.snapshot.combatantId,
              sourceCombatantId: actor.snapshot.combatantId,
              techniqueKey: technique.key,
              statusKey,
              change: 'removed',
              remainingRounds: 0,
              stacks: active.stacks,
            });
          }
          if (removed.length > 0) {
            const before = recipient.barrier;
            const amount = input.ruleset.balance
              ? scaleCombatRecoveryV2(
                  removed.length * effect.barrierPerStatus,
                  round,
                  input.ruleset.balance,
                )
              : removed.length * effect.barrierPerStatus;
            const maximumBarrier = input.ruleset.balance
              ? combatBarrierCapV2(
                  recipient.snapshot.maximumHealth,
                  input.ruleset.maximumBarrier,
                  input.ruleset.balance,
                )
              : input.ruleset.maximumBarrier;
            recipient.barrier = Math.min(maximumBarrier, before + amount);
            if (recipient.barrier !== before) {
              emit({
                kind: 'barrier_changed',
                round,
                combatantId: recipient.snapshot.combatantId,
                techniqueKey: technique.key,
                before,
                after: recipient.barrier,
              });
            }
          }
        } else {
          const recipient = targetFor(effect.target, actor, target);
          const definition = statuses.get(effect.statusKey)!;
          const active = recipient.statuses.get(effect.statusKey);
          if (!active && recipient.statuses.size >= input.ruleset.maximumStatusesPerCombatant) {
            fail(
              'combat.status.limit_exceeded',
              `${recipient.snapshot.combatantId} exceeded maximumStatusesPerCombatant`,
            );
          }
          const change = active ? 'refreshed' : 'applied';
          const next = active ?? {
            definition,
            remainingRounds: definition.durationRounds,
            stacks: 1,
          };
          next.remainingRounds = definition.durationRounds;
          next.stacks = Math.min(definition.maximumStacks, next.stacks);
          recipient.statuses.set(effect.statusKey, next);
          emit({
            kind: 'status_changed',
            round,
            combatantId: recipient.snapshot.combatantId,
            sourceCombatantId: actor.snapshot.combatantId,
            techniqueKey: technique.key,
            statusKey: effect.statusKey,
            change,
            remainingRounds: next.remainingRounds,
            stacks: next.stacks,
          });
        }
      }

      if (target.health === 0) {
        winnerSide = actor.snapshot.side;
        reason = 'combatant_defeated';
        break;
      }
    }

    if (winnerSide !== null) break;

    for (const state of [player, opponent]) {
      for (const [statusKey, active] of [...state.statuses.entries()]) {
        active.remainingRounds -= 1;
        if (active.remainingRounds > 0) continue;
        state.statuses.delete(statusKey);
        emit({
          kind: 'status_changed',
          round,
          combatantId: state.snapshot.combatantId,
          sourceCombatantId: null,
          techniqueKey: null,
          statusKey,
          change: 'expired',
          remainingRounds: 0,
          stacks: active.stacks,
        });
      }
      if (input.ruleset.balance && state.barrier > 0) {
        const before = state.barrier;
        state.barrier = decayCombatBarrierV2(before, input.ruleset.balance);
        if (state.barrier !== before) {
          emit({
            kind: 'barrier_changed',
            round,
            combatantId: state.snapshot.combatantId,
            techniqueKey: 'system.barrier_decay',
            before,
            after: state.barrier,
          });
        }
      }
    }
  }

  if (winnerSide === null && input.ruleset.balance) {
    const decision = decideDuelByRemainingHealth(
      { health: player.health, maximumHealth: player.snapshot.maximumHealth },
      { health: opponent.health, maximumHealth: opponent.snapshot.maximumHealth },
    );
    if (decision !== null) {
      winnerSide = decision === 'left' ? player.snapshot.side : opponent.snapshot.side;
    } else if (player.energy !== opponent.energy) {
      winnerSide = player.energy > opponent.energy ? player.snapshot.side : opponent.snapshot.side;
    } else if (player.snapshot.speed !== opponent.snapshot.speed) {
      winnerSide =
        player.snapshot.speed > opponent.snapshot.speed
          ? player.snapshot.side
          : opponent.snapshot.side;
    } else {
      winnerSide = input.seed % 2 === 0 ? player.snapshot.side : opponent.snapshot.side;
    }
    reason = 'decision';
  }

  emit({
    kind: 'battle_finished',
    round: roundsCompleted,
    winnerSide,
    reason,
  });

  const combatants = [player, opponent].map((state) =>
    Object.freeze({
      combatantId: state.snapshot.combatantId,
      side: state.snapshot.side,
      health: state.health,
      energy: state.energy,
      barrier: state.barrier,
      defeated: state.health === 0,
      statuses: Object.freeze(
        [...state.statuses.entries()]
          .map(([statusKey, active]) =>
            Object.freeze({
              statusKey,
              remainingRounds: active.remainingRounds,
              stacks: active.stacks,
            }),
          )
          .sort((left, right) => left.statusKey.localeCompare(right.statusKey)),
      ),
    }),
  );

  return Object.freeze({
    battleId: input.battleId,
    seed: input.seed,
    rulesetVersion: input.ruleset.rulesetVersion,
    winnerSide,
    reason,
    roundsCompleted,
    combatants: Object.freeze(combatants),
    events: Object.freeze(events.map((event) => Object.freeze(event))),
  });
}
