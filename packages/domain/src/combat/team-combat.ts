import { DomainInvariantError } from '../common/errors.js';
import { createSeededRandomSource } from '../common/random.js';
import {
  combatBarrierCapV2,
  decayCombatBarrierV2,
  mitigateCombatDamageV2,
  scaleCombatRecoveryV2,
  validateCombatBalanceV2Rules,
  type CombatBalanceV2Rules,
} from './balance-v2.js';

export type TeamSide = 'alpha' | 'beta';
export type TeamBattleMode = 'pvp' | 'pve';
export type TeamController = 'player' | 'computer';
export type TeamTargetPattern =
  'self' | 'single_enemy' | 'single_ally' | 'all_enemies' | 'all_allies';
export type TeamTargetPreference = 'lowest_health' | 'highest_health' | 'lowest_id';

export const TEAM_BATTLE_HARD_LIMITS = Object.freeze({
  maximumPlayerCombatantsPerTeam: 4,
  maximumComputerCombatantsPerTeam: 16,
  maximumTotalCombatants: 20,
});

export interface TeamCombatRules {
  readonly statScale: 1000;
  readonly accuracyScale: 10000;
  readonly maximumEnergy: number;
  readonly maximumBarrier: number;
  readonly maximumRounds: number;
  readonly energyPerRound: number;
  readonly maximumPlayerCombatantsPerTeam: number;
  readonly maximumComputerCombatantsPerTeam: number;
  readonly maximumTotalCombatants: number;
}

export interface TeamDescriptorInput {
  readonly side: TeamSide;
  readonly controller: TeamController;
  readonly ownerId: string;
}

export type TeamTechniqueEffect =
  | {
      readonly kind: 'deal_damage';
      readonly targetPattern: TeamTargetPattern;
      readonly power: number;
    }
  | {
      readonly kind: 'heal';
      readonly targetPattern: TeamTargetPattern;
      readonly amount: number;
    }
  | {
      readonly kind: 'add_barrier';
      readonly targetPattern: TeamTargetPattern;
      readonly amount: number;
    }
  | {
      readonly kind: 'apply_status';
      readonly targetPattern: TeamTargetPattern;
      readonly statusKey: string;
      readonly chanceBasisPoints: number;
    }
  | {
      readonly kind: 'remove_status';
      readonly targetPattern: TeamTargetPattern;
      readonly statusKey: string;
    };

export interface TeamTechniqueDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly energyCost: number;
  readonly accuracyBasisPoints: number;
  readonly cooldownRounds: number;
  readonly priority: number;
  readonly targetPattern: TeamTargetPattern;
  readonly effects: readonly TeamTechniqueEffect[];
}

export interface TeamStatusDefinition {
  readonly key: string;
  readonly displayName: string;
  readonly durationRounds: number;
  readonly maximumStacks: number;
  readonly stackingMode: 'refresh' | 'stack';
  readonly attackDelta: number;
  readonly defenceDelta: number;
  readonly speedDelta: number;
  readonly accuracyDeltaBasisPoints: number;
  readonly periodicDamage: number;
  readonly periodicHealing: number;
}

export interface TeamActiveStatus {
  readonly statusKey: string;
  readonly remainingRounds: number;
  readonly stacks: number;
}

export interface TeamStrategyEntry {
  readonly techniqueKey: string;
  readonly targetPreference: TeamTargetPreference;
}

export interface TeamCombatantInput {
  readonly combatantId: string;
  readonly side: TeamSide;
  readonly displayName: string;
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
  readonly statuses: readonly TeamActiveStatus[];
  readonly techniqueKeys: readonly string[];
  readonly strategy: readonly TeamStrategyEntry[];
}

export type TeamBattleEvent =
  | {
      readonly sequence: number;
      readonly kind: 'battle_started';
      readonly battleId: string;
      readonly seed: number;
      readonly rulesetVersion: string;
      readonly mode: TeamBattleMode;
      readonly alphaController: TeamController;
      readonly alphaOwnerId: string;
      readonly betaController: TeamController;
      readonly betaOwnerId: string;
      readonly alphaCombatantIds: readonly string[];
      readonly betaCombatantIds: readonly string[];
    }
  | {
      readonly sequence: number;
      readonly kind: 'round_started';
      readonly round: number;
      readonly actionOrder: readonly string[];
    }
  | {
      readonly sequence: number;
      readonly kind: 'energy_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly before: number;
      readonly after: number;
      readonly source: 'round_regeneration';
    }
  | {
      readonly sequence: number;
      readonly kind: 'combatant_waited';
      readonly round: number;
      readonly combatantId: string;
      readonly reason: 'no_legal_technique' | 'defeated';
    }
  | {
      readonly sequence: number;
      readonly kind: 'technique_used';
      readonly round: number;
      readonly actorId: string;
      readonly techniqueKey: string;
      readonly targetIds: readonly string[];
      readonly energyBefore: number;
      readonly energyAfter: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'target_roll';
      readonly round: number;
      readonly actorId: string;
      readonly targetId: string;
      readonly techniqueKey: string;
      readonly accuracyBasisPoints: number;
      readonly roll: number;
      readonly hit: boolean;
    }
  | {
      readonly sequence: number;
      readonly kind: 'status_roll';
      readonly round: number;
      readonly actorId: string;
      readonly targetId: string;
      readonly techniqueKey: string;
      readonly statusKey: string;
      readonly chanceBasisPoints: number;
      readonly roll: number;
      readonly applied: boolean;
    }
  | {
      readonly sequence: number;
      readonly kind: 'damage_applied';
      readonly round: number;
      readonly sourceCombatantId: string;
      readonly targetCombatantId: string;
      readonly techniqueKey: string | null;
      readonly statusKey: string | null;
      readonly rawDamage: number;
      readonly mitigatedDamage: number;
      readonly barrierAbsorbed: number;
      readonly healthBefore: number;
      readonly healthAfter: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'health_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly techniqueKey: string | null;
      readonly statusKey: string | null;
      readonly before: number;
      readonly after: number;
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
      readonly kind: 'status_changed';
      readonly round: number;
      readonly combatantId: string;
      readonly techniqueKey: string | null;
      readonly statusKey: string;
      readonly change: 'applied' | 'refreshed' | 'stacked' | 'removed' | 'expired';
      readonly remainingRounds: number;
      readonly stacks: number;
    }
  | {
      readonly sequence: number;
      readonly kind: 'combatant_defeated';
      readonly round: number;
      readonly combatantId: string;
      readonly side: TeamSide;
    }
  | {
      readonly sequence: number;
      readonly kind: 'battle_finished';
      readonly round: number;
      readonly winnerSide: TeamSide | null;
      readonly reason: 'team_defeated' | 'decision' | 'maximum_rounds';
    };

export interface ResolveTeamBattleInput {
  readonly battleId: string;
  readonly seed: number;
  readonly rulesetVersion: string;
  readonly mode: TeamBattleMode;
  readonly teams: readonly TeamDescriptorInput[];
  readonly rules: TeamCombatRules;
  readonly techniques: readonly TeamTechniqueDefinition[];
  readonly statuses: readonly TeamStatusDefinition[];
  readonly combatants: readonly TeamCombatantInput[];
  readonly balance?: CombatBalanceV2Rules;
}

export interface TeamCombatantResult {
  readonly combatantId: string;
  readonly side: TeamSide;
  readonly displayName: string;
  readonly maximumHealth: number;
  readonly health: number;
  readonly energy: number;
  readonly barrier: number;
  readonly defeated: boolean;
  readonly statuses: readonly TeamActiveStatus[];
}

export interface TeamBattleResult {
  readonly battleId: string;
  readonly seed: number;
  readonly rulesetVersion: string;
  readonly mode: TeamBattleMode;
  readonly teams: readonly TeamDescriptorInput[];
  readonly winnerSide: TeamSide | null;
  readonly reason: 'team_defeated' | 'decision' | 'maximum_rounds';
  readonly roundsCompleted: number;
  readonly randomRollsConsumed: number;
  readonly combatants: readonly TeamCombatantResult[];
  readonly events: readonly TeamBattleEvent[];
}

export interface TeamSharedTechniqueEffectSource {
  readonly kind: string;
  readonly targetPattern: string;
  readonly power?: number;
  readonly amount?: number;
  readonly statusKey?: string;
  readonly chanceBasisPoints?: number;
}

export interface TeamSharedTechniqueSource {
  readonly key: string;
  readonly displayName: string;
  readonly targetPattern: string;
  readonly energyCost: number;
  readonly accuracyBasisPoints: number;
  readonly cooldownRounds: number;
  readonly priority: number;
  readonly effects: readonly TeamSharedTechniqueEffectSource[];
}

export interface TeamStatusSource {
  readonly key: string;
  readonly displayName: string;
  readonly durationRounds: number;
  readonly maximumStacks: number;
  readonly stackingMode: 'refresh' | 'stack';
  readonly attackDelta: number;
  readonly defenceDelta: number;
  readonly speedDelta: number;
  readonly accuracyDeltaBasisPoints: number;
  readonly periodicDamage: number;
  readonly periodicHealing: number;
}

export interface CompileTeamTechniqueSliceInput {
  readonly rules: TeamCombatRules;
  readonly techniques: readonly TeamSharedTechniqueSource[];
  readonly activatedTechniqueKeys: readonly string[];
  readonly statuses: readonly TeamStatusSource[];
}

export interface CompiledTeamTechniqueSlice {
  readonly rules: TeamCombatRules;
  readonly techniques: readonly TeamTechniqueDefinition[];
  readonly statuses: readonly TeamStatusDefinition[];
}

interface MutableTeamCombatant {
  readonly combatantId: string;
  readonly side: TeamSide;
  readonly displayName: string;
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
  readonly statuses: Map<string, TeamActiveStatus>;
  readonly techniqueKeys: readonly string[];
  readonly strategy: readonly TeamStrategyEntry[];
  readonly availableRoundByTechnique: Map<string, number>;
  defeatedEventRecorded: boolean;
}

type EventPayload = TeamBattleEvent extends infer Event
  ? Event extends { readonly sequence: number }
    ? Omit<Event, 'sequence'>
    : never
  : never;

function fail(code: string, message: string): never {
  throw new DomainInvariantError(code, message);
}

function assertPositiveInteger(value: number, code: string, label: string): void {
  if (!Number.isInteger(value) || value <= 0) fail(code, `${label} must be a positive integer`);
}

function assertNonNegativeInteger(value: number, code: string, label: string): void {
  if (!Number.isInteger(value) || value < 0) fail(code, `${label} must be a non-negative integer`);
}

function assertBasisPoints(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0 || value > 10_000) {
    fail('combat.team.invalid_basis_points', `${label} must be between 0 and 10000`);
  }
}

function compileTargetPattern(value: string, path: string): TeamTargetPattern {
  if (
    value === 'self' ||
    value === 'single_enemy' ||
    value === 'single_ally' ||
    value === 'all_enemies' ||
    value === 'all_allies'
  ) {
    return value;
  }
  fail('combat.team.unsupported_target', `${path} uses unsupported target ${value}`);
}

function compileTeamEffect(
  effect: TeamSharedTechniqueEffectSource,
  path: string,
): TeamTechniqueEffect {
  const targetPattern = compileTargetPattern(effect.targetPattern, path);
  if (effect.kind === 'deal_damage') {
    if (effect.power === undefined) {
      fail('combat.team.invalid_content_effect', `${path} requires damage power`);
    }
    return { kind: 'deal_damage', targetPattern, power: effect.power };
  }
  if (effect.kind === 'heal') {
    if (effect.amount === undefined) {
      fail('combat.team.invalid_content_effect', `${path} requires healing amount`);
    }
    return { kind: 'heal', targetPattern, amount: effect.amount };
  }
  if (effect.kind === 'add_barrier') {
    if (effect.amount === undefined) {
      fail('combat.team.invalid_content_effect', `${path} requires barrier amount`);
    }
    return { kind: 'add_barrier', targetPattern, amount: effect.amount };
  }
  if (effect.kind === 'apply_status') {
    if (!effect.statusKey) {
      fail('combat.team.invalid_content_effect', `${path} requires statusKey`);
    }
    return {
      kind: 'apply_status',
      targetPattern,
      statusKey: effect.statusKey,
      chanceBasisPoints: effect.chanceBasisPoints ?? 10000,
    };
  }
  if (effect.kind === 'remove_status') {
    if (!effect.statusKey) {
      fail('combat.team.invalid_content_effect', `${path} requires statusKey`);
    }
    return { kind: 'remove_status', targetPattern, statusKey: effect.statusKey };
  }
  fail('combat.team.unsupported_content_effect', `${path} uses unsupported effect ${effect.kind}`);
}

export function compileTeamTechniqueSlice(
  input: CompileTeamTechniqueSliceInput,
): CompiledTeamTechniqueSlice {
  validateRules(input.rules);
  const techniqueByKey = new Map(input.techniques.map((technique) => [technique.key, technique]));
  if (techniqueByKey.size !== input.techniques.length) {
    fail('combat.team.duplicate_content_technique', 'Technique content contains duplicate keys');
  }
  if (new Set(input.activatedTechniqueKeys).size !== input.activatedTechniqueKeys.length) {
    fail('combat.team.duplicate_activation', 'Activated team technique keys must be unique');
  }
  const statuses = input.statuses.map((status): TeamStatusDefinition =>
    Object.freeze({ ...status }),
  );
  const statusMap = new Map(statuses.map((status) => [status.key, status]));
  if (statusMap.size !== statuses.length) {
    fail('combat.team.duplicate_content_status', 'Team status content contains duplicate keys');
  }
  for (const status of statuses) validateStatus(status);

  const techniques = input.activatedTechniqueKeys.map((techniqueKey) => {
    const source = techniqueByKey.get(techniqueKey);
    if (!source) {
      fail(
        'combat.team.unknown_activation',
        `Activated team technique is missing: ${techniqueKey}`,
      );
    }
    const targetPattern = compileTargetPattern(source.targetPattern, source.key);
    const effects = source.effects.map((effect, index) =>
      Object.freeze(compileTeamEffect(effect, `${source.key}.effects[${index}]`)),
    );
    const technique: TeamTechniqueDefinition = Object.freeze({
      key: source.key,
      displayName: source.displayName,
      targetPattern,
      energyCost: source.energyCost,
      accuracyBasisPoints: source.accuracyBasisPoints,
      cooldownRounds: source.cooldownRounds,
      priority: source.priority,
      effects: Object.freeze(effects),
    });
    validateTechnique(technique, statusMap);
    return technique;
  });

  return Object.freeze({
    rules: Object.freeze({ ...input.rules }),
    techniques: Object.freeze(techniques),
    statuses: Object.freeze(statuses),
  });
}

function validateRules(rules: TeamCombatRules): void {
  if (rules.statScale !== 1000) fail('combat.team.invalid_stat_scale', 'statScale must equal 1000');
  if (rules.accuracyScale !== 10000) {
    fail('combat.team.invalid_accuracy_scale', 'accuracyScale must equal 10000');
  }
  for (const [label, value] of [
    ['maximumEnergy', rules.maximumEnergy],
    ['maximumBarrier', rules.maximumBarrier],
    ['maximumRounds', rules.maximumRounds],
    ['maximumPlayerCombatantsPerTeam', rules.maximumPlayerCombatantsPerTeam],
    ['maximumComputerCombatantsPerTeam', rules.maximumComputerCombatantsPerTeam],
    ['maximumTotalCombatants', rules.maximumTotalCombatants],
  ] as const) {
    assertPositiveInteger(value, 'combat.team.invalid_rule', label);
  }
  if (
    rules.maximumPlayerCombatantsPerTeam > TEAM_BATTLE_HARD_LIMITS.maximumPlayerCombatantsPerTeam
  ) {
    fail(
      'combat.team.player_roster_limit_exceeded',
      `Player teams cannot exceed ${TEAM_BATTLE_HARD_LIMITS.maximumPlayerCombatantsPerTeam} combatants`,
    );
  }
  if (
    rules.maximumComputerCombatantsPerTeam >
    TEAM_BATTLE_HARD_LIMITS.maximumComputerCombatantsPerTeam
  ) {
    fail(
      'combat.team.computer_roster_limit_exceeded',
      `Computer teams cannot exceed ${TEAM_BATTLE_HARD_LIMITS.maximumComputerCombatantsPerTeam} combatants`,
    );
  }
  if (rules.maximumTotalCombatants > TEAM_BATTLE_HARD_LIMITS.maximumTotalCombatants) {
    fail(
      'combat.team.total_roster_limit_exceeded',
      `Battles cannot exceed ${TEAM_BATTLE_HARD_LIMITS.maximumTotalCombatants} combatants`,
    );
  }
  if (
    rules.maximumPlayerCombatantsPerTeam > rules.maximumTotalCombatants ||
    rules.maximumComputerCombatantsPerTeam > rules.maximumTotalCombatants
  ) {
    fail(
      'combat.team.invalid_roster_limits',
      'Per-team roster limits cannot exceed the total battle limit',
    );
  }
  assertNonNegativeInteger(
    rules.energyPerRound,
    'combat.team.invalid_energy_regeneration',
    'energyPerRound',
  );
}

function validateTechnique(
  technique: TeamTechniqueDefinition,
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
): void {
  if (!/^technique\.[a-z0-9_.-]+$/.test(technique.key)) {
    fail('combat.team.invalid_technique_key', `Invalid technique key: ${technique.key}`);
  }
  assertNonNegativeInteger(
    technique.energyCost,
    'combat.team.invalid_energy_cost',
    `${technique.key}.energyCost`,
  );
  assertBasisPoints(technique.accuracyBasisPoints, `${technique.key}.accuracyBasisPoints`);
  assertNonNegativeInteger(
    technique.cooldownRounds,
    'combat.team.invalid_cooldown',
    `${technique.key}.cooldownRounds`,
  );
  if (!Number.isInteger(technique.priority)) {
    fail('combat.team.invalid_priority', `${technique.key}.priority must be an integer`);
  }
  if (technique.effects.length === 0) {
    fail('combat.team.empty_technique', `${technique.key} must contain at least one effect`);
  }
  for (const [index, effect] of technique.effects.entries()) {
    if (effect.targetPattern !== technique.targetPattern) {
      fail(
        'combat.team.target_mismatch',
        `${technique.key}.effects[${index}] target must match the technique target`,
      );
    }
    if (effect.kind === 'deal_damage') {
      assertPositiveInteger(
        effect.power,
        'combat.team.invalid_damage_power',
        `${technique.key}.effects[${index}].power`,
      );
    } else if (effect.kind === 'heal' || effect.kind === 'add_barrier') {
      assertPositiveInteger(
        effect.amount,
        'combat.team.invalid_effect_amount',
        `${technique.key}.effects[${index}].amount`,
      );
    } else {
      if (!statuses.has(effect.statusKey)) {
        fail(
          'combat.team.unknown_status',
          `${technique.key}.effects[${index}] references ${effect.statusKey}`,
        );
      }
      if (effect.kind === 'apply_status') {
        assertBasisPoints(
          effect.chanceBasisPoints,
          `${technique.key}.effects[${index}].chanceBasisPoints`,
        );
      }
    }
  }
}

function validateStatus(status: TeamStatusDefinition): void {
  if (!/^status\.[a-z0-9_.-]+$/.test(status.key)) {
    fail('combat.team.invalid_status_key', `Invalid status key: ${status.key}`);
  }
  assertPositiveInteger(
    status.durationRounds,
    'combat.team.invalid_status_duration',
    `${status.key}.durationRounds`,
  );
  assertPositiveInteger(
    status.maximumStacks,
    'combat.team.invalid_status_stacks',
    `${status.key}.maximumStacks`,
  );
  for (const [label, value] of [
    ['attackDelta', status.attackDelta],
    ['defenceDelta', status.defenceDelta],
    ['speedDelta', status.speedDelta],
    ['accuracyDeltaBasisPoints', status.accuracyDeltaBasisPoints],
  ] as const) {
    if (!Number.isInteger(value)) {
      fail('combat.team.invalid_status_modifier', `${status.key}.${label} must be an integer`);
    }
  }
  assertNonNegativeInteger(
    status.periodicDamage,
    'combat.team.invalid_periodic_damage',
    `${status.key}.periodicDamage`,
  );
  assertNonNegativeInteger(
    status.periodicHealing,
    'combat.team.invalid_periodic_healing',
    `${status.key}.periodicHealing`,
  );
}

function validateCombatant(
  combatant: TeamCombatantInput,
  rules: TeamCombatRules,
  techniques: ReadonlyMap<string, TeamTechniqueDefinition>,
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
): void {
  if (!combatant.combatantId.trim()) {
    fail('combat.team.invalid_combatant_id', 'combatantId must not be empty');
  }
  assertPositiveInteger(
    combatant.maximumHealth,
    'combat.team.invalid_health',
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
      'combat.team.invalid_combatant_value',
      `${combatant.combatantId}.${label}`,
    );
  }
  if (combatant.health > combatant.maximumHealth) {
    fail('combat.team.invalid_health', `${combatant.combatantId}.health exceeds maximumHealth`);
  }
  if (combatant.energy > rules.maximumEnergy || combatant.barrier > rules.maximumBarrier) {
    fail('combat.team.invalid_resource', `${combatant.combatantId} exceeds a resource cap`);
  }
  if (combatant.techniqueKeys.length === 0) {
    fail('combat.team.empty_loadout', `${combatant.combatantId} must have a technique`);
  }
  if (
    new Set(combatant.techniqueKeys).size !== combatant.techniqueKeys.length ||
    new Set(combatant.strategy.map((entry) => entry.techniqueKey)).size !==
      combatant.strategy.length ||
    combatant.strategy.length !== combatant.techniqueKeys.length
  ) {
    fail('combat.team.invalid_strategy', `${combatant.combatantId} strategy is invalid`);
  }
  const loadout = new Set(combatant.techniqueKeys);
  for (const key of combatant.techniqueKeys) {
    if (!techniques.has(key)) {
      fail('combat.team.unknown_technique', `${combatant.combatantId} references ${key}`);
    }
  }
  for (const entry of combatant.strategy) {
    if (!loadout.has(entry.techniqueKey)) {
      fail('combat.team.invalid_strategy', `${entry.techniqueKey} is outside the loadout`);
    }
  }
  if (
    new Set(combatant.statuses.map((status) => status.statusKey)).size !== combatant.statuses.length
  ) {
    fail('combat.team.duplicate_status', `${combatant.combatantId} has duplicate statuses`);
  }
  for (const active of combatant.statuses) {
    const definition = statuses.get(active.statusKey);
    if (!definition) {
      fail('combat.team.unknown_active_status', `${combatant.combatantId} has ${active.statusKey}`);
    }
    assertPositiveInteger(
      active.remainingRounds,
      'combat.team.invalid_active_status_duration',
      `${combatant.combatantId}.${active.statusKey}.remainingRounds`,
    );
    if (
      !Number.isInteger(active.stacks) ||
      active.stacks <= 0 ||
      active.stacks > definition.maximumStacks
    ) {
      fail(
        'combat.team.invalid_active_status_stacks',
        `${combatant.combatantId}.${active.statusKey}.stacks is invalid`,
      );
    }
  }
}

function validateTeamConfiguration(input: ResolveTeamBattleInput): readonly TeamDescriptorInput[] {
  if (input.teams.length !== 2) {
    fail('combat.team.invalid_team_count', 'A battle requires exactly two team descriptors');
  }
  const teams = [...input.teams].sort((left, right) => left.side.localeCompare(right.side));
  if (teams[0]?.side !== 'alpha' || teams[1]?.side !== 'beta') {
    fail(
      'combat.team.invalid_team_sides',
      'Team descriptors must define alpha and beta exactly once',
    );
  }
  for (const team of teams) {
    if (!team.ownerId.trim()) {
      fail('combat.team.invalid_team_owner', `${team.side} ownerId must not be empty`);
    }
  }

  if (input.mode === 'pvp') {
    if (teams.some((team) => team.controller !== 'player')) {
      fail('combat.team.invalid_pvp_controllers', 'PvP requires two player-controlled teams');
    }
    if (teams[0]!.ownerId === teams[1]!.ownerId) {
      fail('combat.team.invalid_pvp_owners', 'PvP teams require distinct player owners');
    }
  } else if (input.mode === 'pve') {
    const controllers = teams.map((team) => team.controller).sort();
    if (controllers[0] !== 'computer' || controllers[1] !== 'player') {
      fail(
        'combat.team.invalid_pve_controllers',
        'PvE requires one player-controlled team and one computer-controlled team',
      );
    }
  } else {
    fail('combat.team.invalid_mode', `Unsupported battle mode: ${String(input.mode)}`);
  }

  if (input.combatants.length > input.rules.maximumTotalCombatants) {
    fail(
      'combat.team.invalid_total_roster',
      `Battle roster exceeds ${input.rules.maximumTotalCombatants} combatants`,
    );
  }
  for (const team of teams) {
    const count = input.combatants.filter((combatant) => combatant.side === team.side).length;
    const maximum =
      team.controller === 'player'
        ? input.rules.maximumPlayerCombatantsPerTeam
        : input.rules.maximumComputerCombatantsPerTeam;
    if (count === 0 || count > maximum) {
      fail(
        'combat.team.invalid_roster',
        `${team.side} requires between 1 and ${maximum} combatants for ${team.controller} control`,
      );
    }
  }
  return Object.freeze(teams.map((team) => Object.freeze({ ...team })));
}

function makeMutable(combatant: TeamCombatantInput): MutableTeamCombatant {
  return {
    ...combatant,
    accuracyBonusBasisPoints: combatant.accuracyBonusBasisPoints ?? 0,
    statusChanceBonusBasisPoints: combatant.statusChanceBonusBasisPoints ?? 0,
    statusResistanceBasisPoints: combatant.statusResistanceBasisPoints ?? 0,
    statuses: new Map(combatant.statuses.map((status) => [status.statusKey, { ...status }])),
    availableRoundByTechnique: new Map(),
    defeatedEventRecorded: combatant.health <= 0,
  };
}

function effectiveStat(
  combatant: MutableTeamCombatant,
  stat: 'attack' | 'defence' | 'speed',
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
): number {
  const delta = [...combatant.statuses.values()].reduce((total, active) => {
    const definition = statuses.get(active.statusKey)!;
    const value =
      stat === 'attack'
        ? definition.attackDelta
        : stat === 'defence'
          ? definition.defenceDelta
          : definition.speedDelta;
    return total + value * active.stacks;
  }, 0);
  return Math.max(0, combatant[stat] + delta);
}

function effectiveAccuracy(
  combatant: MutableTeamCombatant,
  technique: TeamTechniqueDefinition,
  statuses: ReadonlyMap<string, TeamStatusDefinition>,
): number {
  const delta = [...combatant.statuses.values()].reduce(
    (total, active) =>
      total + statuses.get(active.statusKey)!.accuracyDeltaBasisPoints * active.stacks,
    0,
  );
  return Math.max(
    3500,
    Math.min(10_000, technique.accuracyBasisPoints + combatant.accuracyBonusBasisPoints + delta),
  );
}

function stableAlive(
  combatants: readonly MutableTeamCombatant[],
  side: TeamSide,
): MutableTeamCombatant[] {
  return combatants
    .filter((combatant) => combatant.side === side && combatant.health > 0)
    .sort((left, right) => left.combatantId.localeCompare(right.combatantId));
}

function preferenceOrder(
  combatants: readonly MutableTeamCombatant[],
  preference: TeamTargetPreference,
): MutableTeamCombatant[] {
  return [...combatants].sort((left, right) => {
    if (preference === 'lowest_health') {
      const leftRatio = left.health / left.maximumHealth;
      const rightRatio = right.health / right.maximumHealth;
      if (leftRatio !== rightRatio) return leftRatio - rightRatio;
    } else if (preference === 'highest_health') {
      const leftRatio = left.health / left.maximumHealth;
      const rightRatio = right.health / right.maximumHealth;
      if (leftRatio !== rightRatio) return rightRatio - leftRatio;
    }
    return left.combatantId.localeCompare(right.combatantId);
  });
}

export function resolveTeamTargets(
  actorId: string,
  pattern: TeamTargetPattern,
  preference: TeamTargetPreference,
  combatants: readonly TeamCombatantInput[],
): readonly string[] {
  const actor = combatants.find((combatant) => combatant.combatantId === actorId);
  if (!actor) fail('combat.team.actor_missing', `Unknown actor ${actorId}`);
  const alive = combatants.filter((combatant) => combatant.health > 0);
  const allies = alive
    .filter((combatant) => combatant.side === actor.side)
    .sort((left, right) => left.combatantId.localeCompare(right.combatantId));
  const enemies = alive
    .filter((combatant) => combatant.side !== actor.side)
    .sort((left, right) => left.combatantId.localeCompare(right.combatantId));
  if (pattern === 'self') return Object.freeze([actorId]);
  if (pattern === 'all_allies') return Object.freeze(allies.map((target) => target.combatantId));
  if (pattern === 'all_enemies') return Object.freeze(enemies.map((target) => target.combatantId));
  const candidates = pattern === 'single_ally' ? allies : enemies;
  return Object.freeze(
    preferenceOrder(
      candidates.map((candidate) => makeMutable(candidate)),
      preference,
    )
      .slice(0, 1)
      .map((target) => target.combatantId),
  );
}

function selectTargets(
  actor: MutableTeamCombatant,
  pattern: TeamTargetPattern,
  preference: TeamTargetPreference,
  combatants: readonly MutableTeamCombatant[],
): MutableTeamCombatant[] {
  if (pattern === 'self') return actor.health > 0 ? [actor] : [];
  const allies = stableAlive(combatants, actor.side);
  const enemies = stableAlive(combatants, actor.side === 'alpha' ? 'beta' : 'alpha');
  if (pattern === 'all_allies') return allies;
  if (pattern === 'all_enemies') return enemies;
  return preferenceOrder(pattern === 'single_ally' ? allies : enemies, preference).slice(0, 1);
}

function snapshot(combatant: MutableTeamCombatant): TeamCombatantResult {
  return Object.freeze({
    combatantId: combatant.combatantId,
    side: combatant.side,
    displayName: combatant.displayName,
    maximumHealth: combatant.maximumHealth,
    health: combatant.health,
    energy: combatant.energy,
    barrier: combatant.barrier,
    defeated: combatant.health <= 0,
    statuses: Object.freeze(
      [...combatant.statuses.values()]
        .sort((left, right) => left.statusKey.localeCompare(right.statusKey))
        .map((status) => Object.freeze({ ...status })),
    ),
  });
}

export function resolveDeterministicTeamBattle(input: ResolveTeamBattleInput): TeamBattleResult {
  validateRules(input.rules);
  if (input.balance) validateCombatBalanceV2Rules(input.balance);
  if (!input.battleId.trim() || !input.rulesetVersion.trim()) {
    fail('combat.team.invalid_identity', 'battleId and rulesetVersion must not be empty');
  }
  const statusMap = new Map(input.statuses.map((status) => [status.key, status]));
  if (statusMap.size !== input.statuses.length) {
    fail('combat.team.duplicate_status_definition', 'Status definitions must use unique keys');
  }
  for (const status of input.statuses) validateStatus(status);
  const techniqueMap = new Map(input.techniques.map((technique) => [technique.key, technique]));
  if (techniqueMap.size !== input.techniques.length) {
    fail(
      'combat.team.duplicate_technique_definition',
      'Technique definitions must use unique keys',
    );
  }
  for (const technique of input.techniques) validateTechnique(technique, statusMap);
  const combatantIds = input.combatants.map((combatant) => combatant.combatantId);
  if (new Set(combatantIds).size !== combatantIds.length) {
    fail('combat.team.duplicate_combatant', 'Combatants must use unique stable IDs');
  }
  const teams = validateTeamConfiguration(input);
  for (const combatant of input.combatants) {
    validateCombatant(combatant, input.rules, techniqueMap, statusMap);
  }

  const combatants = input.combatants.map(makeMutable);
  const random = createSeededRandomSource(input.seed);
  const events: TeamBattleEvent[] = [];
  let sequence = 0;
  let randomRollsConsumed = 0;
  const emit = (payload: EventPayload): void => {
    events.push({ sequence, ...payload } as TeamBattleEvent);
    sequence += 1;
  };
  const recordDefeated = (round: number, combatant: MutableTeamCombatant): void => {
    if (combatant.health > 0 || combatant.defeatedEventRecorded) return;
    combatant.defeatedEventRecorded = true;
    emit({
      kind: 'combatant_defeated',
      round,
      combatantId: combatant.combatantId,
      side: combatant.side,
    });
  };
  const teamDefeated = (side: TeamSide): boolean =>
    combatants
      .filter((combatant) => combatant.side === side)
      .every((combatant) => combatant.health <= 0);

  emit({
    kind: 'battle_started',
    battleId: input.battleId,
    seed: input.seed,
    rulesetVersion: input.rulesetVersion,
    mode: input.mode,
    alphaController: teams[0]!.controller,
    alphaOwnerId: teams[0]!.ownerId,
    betaController: teams[1]!.controller,
    betaOwnerId: teams[1]!.ownerId,
    alphaCombatantIds: Object.freeze(
      combatants
        .filter((combatant) => combatant.side === 'alpha')
        .map((combatant) => combatant.combatantId)
        .sort(),
    ),
    betaCombatantIds: Object.freeze(
      combatants
        .filter((combatant) => combatant.side === 'beta')
        .map((combatant) => combatant.combatantId)
        .sort(),
    ),
  });

  let winnerSide: TeamSide | null = null;
  let reason: TeamBattleResult['reason'] = 'maximum_rounds';
  let roundsCompleted = 0;
  for (let round = 1; round <= input.rules.maximumRounds; round += 1) {
    roundsCompleted = round;
    if (round > 1 && input.rules.energyPerRound > 0) {
      for (const combatant of [...combatants].sort((left, right) =>
        left.combatantId.localeCompare(right.combatantId),
      )) {
        if (combatant.health <= 0) continue;
        const before = combatant.energy;
        combatant.energy = Math.min(input.rules.maximumEnergy, before + input.rules.energyPerRound);
        if (combatant.energy !== before) {
          emit({
            kind: 'energy_changed',
            round,
            combatantId: combatant.combatantId,
            before,
            after: combatant.energy,
            source: 'round_regeneration',
          });
        }
      }
    }

    const selected = new Map<
      string,
      { technique: TeamTechniqueDefinition | null; preference: TeamTargetPreference }
    >();
    for (const combatant of combatants) {
      let chosen: TeamTechniqueDefinition | null = null;
      let preference: TeamTargetPreference = 'lowest_id';
      if (combatant.health > 0) {
        for (const entry of combatant.strategy) {
          const candidate = techniqueMap.get(entry.techniqueKey)!;
          const availableRound = combatant.availableRoundByTechnique.get(candidate.key) ?? 1;
          if (round >= availableRound && combatant.energy >= candidate.energyCost) {
            chosen = candidate;
            preference = entry.targetPreference;
            break;
          }
        }
      }
      selected.set(combatant.combatantId, { technique: chosen, preference });
    }

    const order = [...combatants].sort((left, right) => {
      const leftTechnique = selected.get(left.combatantId)!.technique;
      const rightTechnique = selected.get(right.combatantId)!.technique;
      const leftInitiative =
        effectiveStat(left, 'speed', statusMap) + (leftTechnique?.priority ?? -1000);
      const rightInitiative =
        effectiveStat(right, 'speed', statusMap) + (rightTechnique?.priority ?? -1000);
      return rightInitiative - leftInitiative || left.combatantId.localeCompare(right.combatantId);
    });
    emit({
      kind: 'round_started',
      round,
      actionOrder: Object.freeze(order.map((combatant) => combatant.combatantId)),
    });

    for (const actor of order) {
      if (actor.health <= 0) {
        emit({
          kind: 'combatant_waited',
          round,
          combatantId: actor.combatantId,
          reason: 'defeated',
        });
        continue;
      }
      const selection = selected.get(actor.combatantId)!;
      const technique = selection.technique;
      if (!technique) {
        emit({
          kind: 'combatant_waited',
          round,
          combatantId: actor.combatantId,
          reason: 'no_legal_technique',
        });
        continue;
      }
      const targets = selectTargets(
        actor,
        technique.targetPattern,
        selection.preference,
        combatants,
      );
      if (targets.length === 0) {
        emit({
          kind: 'combatant_waited',
          round,
          combatantId: actor.combatantId,
          reason: 'no_legal_technique',
        });
        continue;
      }
      const energyBefore = actor.energy;
      actor.energy -= technique.energyCost;
      actor.availableRoundByTechnique.set(technique.key, round + technique.cooldownRounds + 1);
      emit({
        kind: 'technique_used',
        round,
        actorId: actor.combatantId,
        techniqueKey: technique.key,
        targetIds: Object.freeze(targets.map((target) => target.combatantId)),
        energyBefore,
        energyAfter: actor.energy,
      });

      const hitTargets: MutableTeamCombatant[] = [];
      const accuracy = effectiveAccuracy(actor, technique, statusMap);
      for (const target of targets) {
        const roll = random.nextInteger(input.rules.accuracyScale);
        randomRollsConsumed += 1;
        const hit = roll < accuracy;
        emit({
          kind: 'target_roll',
          round,
          actorId: actor.combatantId,
          targetId: target.combatantId,
          techniqueKey: technique.key,
          accuracyBasisPoints: accuracy,
          roll,
          hit,
        });
        if (hit) hitTargets.push(target);
      }

      for (const effect of technique.effects) {
        for (const target of hitTargets) {
          if (target.health <= 0 && effect.kind !== 'heal') continue;
          if (effect.kind === 'deal_damage') {
            const rawDamage = Math.floor(
              (effectiveStat(actor, 'attack', statusMap) * effect.power) / input.rules.statScale,
            );
            const targetDefence = effectiveStat(target, 'defence', statusMap);
            const mitigatedDamage = input.balance
              ? mitigateCombatDamageV2(rawDamage, targetDefence, round, input.balance)
              : Math.max(1, rawDamage - targetDefence);
            const barrierAbsorbed = Math.min(target.barrier, mitigatedDamage);
            const healthBefore = target.health;
            target.barrier -= barrierAbsorbed;
            target.health = Math.max(0, target.health - (mitigatedDamage - barrierAbsorbed));
            emit({
              kind: 'damage_applied',
              round,
              sourceCombatantId: actor.combatantId,
              targetCombatantId: target.combatantId,
              techniqueKey: technique.key,
              statusKey: null,
              rawDamage,
              mitigatedDamage,
              barrierAbsorbed,
              healthBefore,
              healthAfter: target.health,
            });
            recordDefeated(round, target);
          } else if (effect.kind === 'heal') {
            if (target.health <= 0) continue;
            const before = target.health;
            const amount = input.balance
              ? scaleCombatRecoveryV2(effect.amount, round, input.balance)
              : effect.amount;
            target.health = Math.min(target.maximumHealth, before + amount);
            if (target.health !== before) {
              emit({
                kind: 'health_changed',
                round,
                combatantId: target.combatantId,
                techniqueKey: technique.key,
                statusKey: null,
                before,
                after: target.health,
              });
            }
          } else if (effect.kind === 'add_barrier') {
            const before = target.barrier;
            const amount = input.balance
              ? scaleCombatRecoveryV2(effect.amount, round, input.balance)
              : effect.amount;
            const maximumBarrier = input.balance
              ? combatBarrierCapV2(target.maximumHealth, input.rules.maximumBarrier, input.balance)
              : input.rules.maximumBarrier;
            target.barrier = Math.min(maximumBarrier, before + amount);
            if (target.barrier !== before) {
              emit({
                kind: 'barrier_changed',
                round,
                combatantId: target.combatantId,
                techniqueKey: technique.key,
                before,
                after: target.barrier,
              });
            }
          } else if (effect.kind === 'remove_status') {
            const active = target.statuses.get(effect.statusKey);
            if (!active) continue;
            target.statuses.delete(effect.statusKey);
            emit({
              kind: 'status_changed',
              round,
              combatantId: target.combatantId,
              techniqueKey: technique.key,
              statusKey: effect.statusKey,
              change: 'removed',
              remainingRounds: 0,
              stacks: active.stacks,
            });
          } else {
            const statusChanceBasisPoints = input.balance
              ? Math.max(
                  0,
                  Math.min(
                    input.rules.accuracyScale,
                    effect.chanceBasisPoints +
                      actor.statusChanceBonusBasisPoints -
                      target.statusResistanceBasisPoints,
                  ),
                )
              : effect.chanceBasisPoints;
            const roll = random.nextInteger(input.rules.accuracyScale);
            randomRollsConsumed += 1;
            const applied = roll < statusChanceBasisPoints;
            emit({
              kind: 'status_roll',
              round,
              actorId: actor.combatantId,
              targetId: target.combatantId,
              techniqueKey: technique.key,
              statusKey: effect.statusKey,
              chanceBasisPoints: statusChanceBasisPoints,
              roll,
              applied,
            });
            if (!applied) continue;
            const definition = statusMap.get(effect.statusKey)!;
            const active = target.statuses.get(effect.statusKey);
            const stacks = active
              ? definition.stackingMode === 'stack'
                ? Math.min(definition.maximumStacks, active.stacks + 1)
                : active.stacks
              : 1;
            const change = !active ? 'applied' : stacks > active.stacks ? 'stacked' : 'refreshed';
            const next: TeamActiveStatus = {
              statusKey: effect.statusKey,
              remainingRounds: definition.durationRounds,
              stacks,
            };
            target.statuses.set(effect.statusKey, next);
            emit({
              kind: 'status_changed',
              round,
              combatantId: target.combatantId,
              techniqueKey: technique.key,
              statusKey: effect.statusKey,
              change,
              remainingRounds: next.remainingRounds,
              stacks: next.stacks,
            });
          }
        }
      }
      if (teamDefeated('alpha') || teamDefeated('beta')) break;
    }

    if (teamDefeated('alpha') || teamDefeated('beta')) {
      winnerSide =
        teamDefeated('alpha') && teamDefeated('beta')
          ? null
          : teamDefeated('alpha')
            ? 'beta'
            : 'alpha';
      reason = 'team_defeated';
      break;
    }

    for (const combatant of [...combatants].sort((left, right) =>
      left.combatantId.localeCompare(right.combatantId),
    )) {
      if (combatant.health <= 0) continue;
      for (const active of [...combatant.statuses.values()].sort((left, right) =>
        left.statusKey.localeCompare(right.statusKey),
      )) {
        const definition = statusMap.get(active.statusKey)!;
        if (definition.periodicDamage > 0) {
          const rawAmount = definition.periodicDamage * active.stacks;
          const amount = input.balance
            ? mitigateCombatDamageV2(rawAmount, 0, round, input.balance)
            : rawAmount;
          const barrierAbsorbed = Math.min(combatant.barrier, amount);
          const healthBefore = combatant.health;
          combatant.barrier -= barrierAbsorbed;
          combatant.health = Math.max(0, combatant.health - (amount - barrierAbsorbed));
          emit({
            kind: 'damage_applied',
            round,
            sourceCombatantId: combatant.combatantId,
            targetCombatantId: combatant.combatantId,
            techniqueKey: null,
            statusKey: active.statusKey,
            rawDamage: rawAmount,
            mitigatedDamage: amount,
            barrierAbsorbed,
            healthBefore,
            healthAfter: combatant.health,
          });
          recordDefeated(round, combatant);
        }
        if (combatant.health > 0 && definition.periodicHealing > 0) {
          const before = combatant.health;
          const amount = input.balance
            ? scaleCombatRecoveryV2(
                definition.periodicHealing * active.stacks,
                round,
                input.balance,
              )
            : definition.periodicHealing * active.stacks;
          combatant.health = Math.min(combatant.maximumHealth, before + amount);
          if (combatant.health !== before) {
            emit({
              kind: 'health_changed',
              round,
              combatantId: combatant.combatantId,
              techniqueKey: null,
              statusKey: active.statusKey,
              before,
              after: combatant.health,
            });
          }
        }
        const current = combatant.statuses.get(active.statusKey);
        if (!current) continue;
        const remainingRounds = current.remainingRounds - 1;
        if (remainingRounds <= 0) {
          combatant.statuses.delete(active.statusKey);
          emit({
            kind: 'status_changed',
            round,
            combatantId: combatant.combatantId,
            techniqueKey: null,
            statusKey: active.statusKey,
            change: 'expired',
            remainingRounds: 0,
            stacks: current.stacks,
          });
        } else {
          combatant.statuses.set(active.statusKey, { ...current, remainingRounds });
        }
      }
      if (input.balance && combatant.barrier > 0) {
        const before = combatant.barrier;
        combatant.barrier = decayCombatBarrierV2(before, input.balance);
        if (combatant.barrier !== before) {
          emit({
            kind: 'barrier_changed',
            round,
            combatantId: combatant.combatantId,
            techniqueKey: 'system.barrier_decay',
            before,
            after: combatant.barrier,
          });
        }
      }
    }
    if (teamDefeated('alpha') || teamDefeated('beta')) {
      winnerSide =
        teamDefeated('alpha') && teamDefeated('beta')
          ? null
          : teamDefeated('alpha')
            ? 'beta'
            : 'alpha';
      reason = 'team_defeated';
      break;
    }
  }

  if (winnerSide === null && input.balance) {
    const alpha = combatants.filter((combatant) => combatant.side === 'alpha');
    const beta = combatants.filter((combatant) => combatant.side === 'beta');
    const alphaAlive = alpha.filter((combatant) => combatant.health > 0).length;
    const betaAlive = beta.filter((combatant) => combatant.health > 0).length;
    if (alphaAlive !== betaAlive) {
      winnerSide = alphaAlive > betaAlive ? 'alpha' : 'beta';
    } else {
      const alphaHealth = alpha.reduce((total, combatant) => total + combatant.health, 0);
      const alphaMaximumHealth = alpha.reduce(
        (total, combatant) => total + combatant.maximumHealth,
        0,
      );
      const betaHealth = beta.reduce((total, combatant) => total + combatant.health, 0);
      const betaMaximumHealth = beta.reduce(
        (total, combatant) => total + combatant.maximumHealth,
        0,
      );
      const alphaWeightedHealth = alphaHealth * betaMaximumHealth;
      const betaWeightedHealth = betaHealth * alphaMaximumHealth;
      if (alphaWeightedHealth !== betaWeightedHealth) {
        winnerSide = alphaWeightedHealth > betaWeightedHealth ? 'alpha' : 'beta';
      } else {
        const alphaEnergy = alpha.reduce((total, combatant) => total + combatant.energy, 0);
        const betaEnergy = beta.reduce((total, combatant) => total + combatant.energy, 0);
        winnerSide =
          alphaEnergy === betaEnergy
            ? input.seed % 2 === 0
              ? 'alpha'
              : 'beta'
            : alphaEnergy > betaEnergy
              ? 'alpha'
              : 'beta';
      }
    }
    if (winnerSide !== null) reason = 'decision';
  }

  emit({
    kind: 'battle_finished',
    round: roundsCompleted,
    winnerSide,
    reason,
  });
  return Object.freeze({
    battleId: input.battleId,
    seed: input.seed,
    rulesetVersion: input.rulesetVersion,
    mode: input.mode,
    teams,
    winnerSide,
    reason,
    roundsCompleted,
    randomRollsConsumed,
    combatants: Object.freeze(
      combatants
        .sort((left, right) => left.combatantId.localeCompare(right.combatantId))
        .map(snapshot),
    ),
    events: Object.freeze(events.map((event) => Object.freeze(event))),
  });
}
