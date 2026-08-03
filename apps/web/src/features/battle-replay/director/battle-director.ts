import type {
  BattleReplayAction,
  BattleReplayArchetype,
  BattleReplayBeat,
  BattleReplayCameraCue,
  BattleReplayCombatantState,
  BattleReplayFieldChange,
  BattleReplayFieldState,
  BattleReplayImportance,
  BattleReplayInsight,
  BattleReplaySchool,
  BattleReplaySide,
  BattleReplayState,
  BattleReplayStatusChange,
  BattleReplayStoredEvent,
  BattleReplaySummary,
  BattleReplayTimeline,
} from '../types';
import { buildPostBattleAnalysis } from '../analysis/post-battle-analysis';
import { resolveBattleFieldStyle } from '../presentation/field-presentation';
import { resolveTechniquePresentation } from '../presentation/technique-presentation';

type RawEvent = Readonly<Record<string, unknown>>;

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function stringValue(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function numberValue(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function booleanValue(value: unknown): boolean | null {
  return typeof value === 'boolean' ? value : null;
}

function eventKind(event: RawEvent): string {
  return stringValue(event.kind) ?? 'unknown';
}

function parseEvents(events: readonly BattleReplayStoredEvent[]): readonly RawEvent[] {
  return Object.freeze(
    [...events]
      .sort((left, right) => left.sequence - right.sequence)
      .map((stored) => {
        try {
          const parsed = asRecord(JSON.parse(stored.eventJson));
          return Object.freeze(
            parsed ?? {
              kind: stored.kind,
              round: stored.round,
              sequence: stored.sequence,
              invalidPayload: true,
            },
          );
        } catch {
          return Object.freeze({
            kind: stored.kind,
            round: stored.round,
            sequence: stored.sequence,
            invalidPayload: true,
          });
        }
      }),
  );
}

function collectCombatantIds(events: readonly RawEvent[]): readonly string[] {
  const keys = [
    'actorId',
    'targetId',
    'combatantId',
    'sourceCombatantId',
    'targetCombatantId',
    'firstActorId',
    'reactorId',
    'triggeringCombatantId',
  ] as const;
  const ids = new Set<string>();
  for (const event of events) {
    for (const key of keys) {
      const value = stringValue(event[key]);
      if (value) ids.add(value);
    }
  }
  return Object.freeze([...ids]);
}

function inferCombatantIds(events: readonly RawEvent[]): readonly [string, string] {
  const ids = collectCombatantIds(events);
  const player =
    ids.find((id) => id.startsWith('pet:')) ??
    ids.find((id) => /(^|[:._-])player([:._-]|$)/i.test(id)) ??
    ids[0] ??
    'replay:player';
  const opponent = ids.find((id) => id !== player) ?? 'replay:opponent';
  return [player, opponent];
}

function sideForId(combatantId: string | null, playerCombatantId: string): BattleReplaySide {
  return combatantId === playerCombatantId ? 'player' : 'opponent';
}

function firstEnergy(events: readonly RawEvent[], combatantId: string): number {
  for (const event of events) {
    if (eventKind(event) === 'technique_used' && stringValue(event.actorId) === combatantId) {
      return numberValue(event.energyBefore) ?? 500;
    }
    if (eventKind(event) === 'energy_changed' && stringValue(event.combatantId) === combatantId) {
      return numberValue(event.before) ?? 500;
    }
  }
  return 500;
}

function firstBarrier(events: readonly RawEvent[], combatantId: string): number {
  const event = events.find(
    (candidate) =>
      eventKind(candidate) === 'barrier_changed' &&
      stringValue(candidate.combatantId) === combatantId,
  );
  return event ? (numberValue(event.before) ?? 0) : 0;
}

function cloneCombatant(state: BattleReplayCombatantState): BattleReplayCombatantState {
  return Object.freeze({
    ...state,
    statuses: Object.freeze(state.statuses.map((status) => Object.freeze({ ...status }))),
  });
}

function cloneState(state: BattleReplayState): BattleReplayState {
  return Object.freeze({
    round: state.round,
    field: state.field ? Object.freeze({ ...state.field }) : null,
    player: cloneCombatant(state.player),
    opponent: cloneCombatant(state.opponent),
  });
}

interface MutableStatusState {
  key: string;
  remainingRounds: number;
  stacks: number;
}

interface MutableCombatantState {
  combatantId: string;
  displayName: string;
  speciesKey: string;
  maximumHealth: number;
  health: number;
  energy: number;
  barrier: number;
  barrierStyle: BattleReplayCombatantState['barrierStyle'];
  statuses: MutableStatusState[];
}

interface MutableReplayState {
  round: number;
  field: BattleReplayFieldState | null;
  player: MutableCombatantState;
  opponent: MutableCombatantState;
}

function freezeMutableState(state: MutableReplayState): BattleReplayState {
  const freezeCombatant = (combatant: MutableCombatantState): BattleReplayCombatantState =>
    Object.freeze({
      ...combatant,
      statuses: Object.freeze(
        combatant.statuses
          .map((status) => Object.freeze({ ...status }))
          .sort((left, right) => left.key.localeCompare(right.key)),
      ),
    });
  return Object.freeze({
    round: state.round,
    field: state.field ? Object.freeze({ ...state.field }) : null,
    player: freezeCombatant(state.player),
    opponent: freezeCombatant(state.opponent),
  });
}

function mutableCombatantFor(
  state: MutableReplayState,
  combatantId: string | null,
): MutableCombatantState {
  return combatantId === state.player.combatantId ? state.player : state.opponent;
}

function applyStatusChange(combatant: MutableCombatantState, event: RawEvent): void {
  const statusKey = stringValue(event.statusKey);
  if (!statusKey) return;
  const change = stringValue(event.change) ?? 'applied';
  const existingIndex = combatant.statuses.findIndex((status) => status.key === statusKey);
  if (change === 'removed' || change === 'expired') {
    if (existingIndex >= 0) combatant.statuses.splice(existingIndex, 1);
    return;
  }
  const next: MutableStatusState = {
    key: statusKey,
    remainingRounds: numberValue(event.remainingRounds) ?? 1,
    stacks: numberValue(event.stacks) ?? 1,
  };
  if (existingIndex >= 0) combatant.statuses[existingIndex] = next;
  else combatant.statuses.push(next);
}

function applyEvent(state: MutableReplayState, event: RawEvent): void {
  const kind = eventKind(event);
  const round = numberValue(event.round);
  if (round !== null) state.round = round;

  if (kind === 'technique_used') {
    const actor = mutableCombatantFor(state, stringValue(event.actorId));
    actor.energy = numberValue(event.energyAfter) ?? actor.energy;
    return;
  }
  if (kind === 'energy_changed') {
    const combatant = mutableCombatantFor(state, stringValue(event.combatantId));
    combatant.energy = numberValue(event.after) ?? combatant.energy;
    return;
  }
  if (kind === 'damage_applied') {
    const target = mutableCombatantFor(state, stringValue(event.targetCombatantId));
    const absorbed = Math.max(0, numberValue(event.barrierAbsorbed) ?? 0);
    target.barrier = Math.max(0, target.barrier - absorbed);
    if (target.barrier === 0) target.barrierStyle = null;
    target.health = numberValue(event.healthAfter) ?? target.health;
    return;
  }
  if (kind === 'health_changed') {
    const combatant = mutableCombatantFor(state, stringValue(event.combatantId));
    combatant.health = numberValue(event.after) ?? combatant.health;
    return;
  }
  if (kind === 'barrier_changed') {
    const combatant = mutableCombatantFor(state, stringValue(event.combatantId));
    const before = numberValue(event.before) ?? combatant.barrier;
    const after = numberValue(event.after) ?? combatant.barrier;
    combatant.barrier = after;
    if (after <= 0) {
      combatant.barrierStyle = null;
    } else if (after > before) {
      const source = asRecord(event.source);
      const sourceKey = stringValue(event.techniqueKey) ?? stringValue(source?.sourceKey);
      combatant.barrierStyle = sourceKey
        ? resolveTechniquePresentation(sourceKey).barrierStyle
        : (combatant.barrierStyle ?? 'neutral');
    }
    return;
  }
  if (kind === 'status_changed') {
    applyStatusChange(mutableCombatantFor(state, stringValue(event.combatantId)), event);
    return;
  }
  if (kind === 'field_changed') {
    const fieldKey = stringValue(event.fieldKey);
    if (!fieldKey) {
      state.field = null;
      return;
    }
    const source = asRecord(event.source);
    const previousSource = state.field?.sourceTechniqueKey ?? 'technique.unknown_field';
    const sourceTechniqueKey =
      source?.kind === 'technique'
        ? (stringValue(source.sourceKey) ?? previousSource)
        : previousSource;
    state.field = Object.freeze({
      key: fieldKey,
      style: resolveBattleFieldStyle(fieldKey),
      remainingRounds: Math.max(0, numberValue(event.remainingRounds) ?? 0),
      sourceTechniqueKey,
    });
  }
}

export function techniqueDisplayName(techniqueKey: string): string {
  return techniqueKey
    .split('.')
    .at(-1)!
    .split('_')
    .filter(Boolean)
    .map((part) => `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`)
    .join(' ');
}

export function techniqueSchool(techniqueKey: string): BattleReplaySchool {
  return resolveTechniquePresentation(techniqueKey).school;
}

export function techniqueArchetype(techniqueKey: string): BattleReplayArchetype {
  return resolveTechniquePresentation(techniqueKey).archetype;
}

function statusChangesFor(
  events: readonly RawEvent[],
  playerCombatantId: string,
): readonly BattleReplayStatusChange[] {
  return Object.freeze(
    events
      .filter((event) => eventKind(event) === 'status_changed')
      .map((event) =>
        Object.freeze({
          side: sideForId(stringValue(event.combatantId), playerCombatantId),
          statusKey: stringValue(event.statusKey) ?? 'status.unknown',
          change: stringValue(event.change) ?? 'applied',
          remainingRounds: numberValue(event.remainingRounds) ?? 0,
          stacks: numberValue(event.stacks) ?? 1,
        }),
      ),
  );
}

function fieldChangeFor(events: readonly RawEvent[]): BattleReplayFieldChange | null {
  const event = [...events].reverse().find((candidate) => {
    if (eventKind(candidate) !== 'field_changed') return false;
    const source = asRecord(candidate.source);
    return source?.kind === 'technique';
  });
  if (!event) return null;
  return Object.freeze({
    change: stringValue(event.change) ?? 'set',
    previousFieldKey: stringValue(event.previousFieldKey),
    fieldKey: stringValue(event.fieldKey),
    remainingRounds: Math.max(0, numberValue(event.remainingRounds) ?? 0),
  });
}

function actionFromEvents(
  events: readonly RawEvent[],
  playerCombatantId: string,
  occurrence: number,
): BattleReplayAction {
  const used = events[0]!;
  const actorId = stringValue(used.actorId);
  const actorSide = sideForId(actorId, playerCombatantId);
  const targetSide = sideForId(stringValue(used.targetId), playerCombatantId);
  const techniqueKey = stringValue(used.techniqueKey) ?? 'technique.unknown';
  const techniquePresentation = resolveTechniquePresentation(techniqueKey);
  const damageEvents = events.filter((event) => eventKind(event) === 'damage_applied');
  const healthEvents = events.filter((event) => eventKind(event) === 'health_changed');
  const barrierEvents = events.filter((event) => eventKind(event) === 'barrier_changed');
  return Object.freeze({
    actorSide,
    targetSide,
    techniqueKey,
    techniqueName: techniqueDisplayName(techniqueKey),
    hit: booleanValue(used.hit) ?? true,
    damage: damageEvents.reduce((total, event) => {
      const healthBefore = numberValue(event.healthBefore);
      const healthAfter = numberValue(event.healthAfter);
      if (healthBefore !== null && healthAfter !== null) {
        return total + Math.max(0, healthBefore - healthAfter);
      }
      const mitigatedDamage = Math.max(0, numberValue(event.mitigatedDamage) ?? 0);
      const barrierAbsorbed = Math.max(0, numberValue(event.barrierAbsorbed) ?? 0);
      return total + Math.max(0, mitigatedDamage - barrierAbsorbed);
    }, 0),
    barrierAbsorbed: damageEvents.reduce(
      (total, event) => total + Math.max(0, numberValue(event.barrierAbsorbed) ?? 0),
      0,
    ),
    healing: healthEvents.reduce((total, event) => {
      const before = numberValue(event.before) ?? 0;
      const after = numberValue(event.after) ?? before;
      return total + Math.max(0, after - before);
    }, 0),
    barrierGain: barrierEvents.reduce((total, event) => {
      const source = asRecord(event.source);
      if (
        stringValue(event.techniqueKey) === 'system.barrier_decay' ||
        stringValue(source?.sourceKey) === 'barrier_decay'
      ) {
        return total;
      }
      const before = numberValue(event.before) ?? 0;
      const after = numberValue(event.after) ?? before;
      return total + Math.max(0, after - before);
    }, 0),
    statusChanges: statusChangesFor(events, playerCombatantId),
    fieldChange: fieldChangeFor(events),
    reactionTriggered: events.some((event) => eventKind(event) === 'reaction_triggered'),
    school: techniquePresentation.school,
    archetype: techniquePresentation.archetype,
    motion: techniquePresentation.motion,
    trajectory: techniquePresentation.trajectory,
    impactStyle: techniquePresentation.impactStyle,
    barrierStyle: techniquePresentation.barrierStyle,
    durationClass: techniquePresentation.durationClass,
    screenShake: techniquePresentation.screenShake,
    preferredCameraCue: techniquePresentation.cameraCue,
    occurrence,
  });
}

function healthRatio(state: BattleReplayCombatantState): number {
  return state.maximumHealth <= 0 ? 0 : state.health / state.maximumHealth;
}

function crossedThreshold(
  before: BattleReplayCombatantState,
  after: BattleReplayCombatantState,
  threshold: number,
): boolean {
  return healthRatio(before) > threshold && healthRatio(after) <= threshold;
}

function actionImportance(
  action: BattleReplayAction,
  before: BattleReplayState,
  after: BattleReplayState,
): BattleReplayImportance {
  const targetBefore = before[action.targetSide];
  const targetAfter = after[action.targetSide];
  const actorBefore = before[action.actorSide];
  const actorAfter = after[action.actorSide];
  const barrierBroken =
    targetBefore.barrier > 0 && targetAfter.barrier === 0 && action.barrierAbsorbed > 0;
  const criticalRecovery = healthRatio(actorBefore) <= 0.25 && healthRatio(actorAfter) > 0.25;

  if (targetBefore.health > 0 && targetAfter.health === 0) return 'finisher';
  if (
    crossedThreshold(targetBefore, targetAfter, 0.25) ||
    criticalRecovery ||
    action.reactionTriggered ||
    action.damage >= targetBefore.maximumHealth * 0.35
  ) {
    return 'critical';
  }
  if (
    action.fieldChange !== null ||
    barrierBroken ||
    crossedThreshold(targetBefore, targetAfter, 0.5) ||
    action.statusChanges.some((status) =>
      ['applied', 'refreshed', 'stacked'].includes(status.change),
    ) ||
    action.damage >= targetBefore.maximumHealth * 0.2 ||
    action.healing >= actorBefore.maximumHealth * 0.2
  ) {
    return 'notable';
  }
  return 'routine';
}

function cameraCueFor(
  action: BattleReplayAction,
  importance: BattleReplayImportance,
): BattleReplayCameraCue {
  if (importance === 'finisher') return 'finisher';
  if (importance === 'critical') return 'critical_closeup';
  return action.preferredCameraCue;
}

function actionDuration(action: BattleReplayAction, importance: BattleReplayImportance): number {
  const baseDurationByClass = {
    quick: 1200,
    standard: 1550,
    heavy: 1950,
    field: 2200,
  } as const;
  let duration: number = baseDurationByClass[action.durationClass];
  if (!action.hit) duration = Math.min(duration, 1050);

  if (importance === 'finisher') return Math.max(duration, 2400);
  if (importance === 'critical') return Math.max(duration, 2050);
  if (action.occurrence === 2) return Math.max(950, Math.round(duration * 0.86));
  if (action.occurrence >= 3) return Math.max(760, Math.round(duration * 0.68));
  return duration;
}

function actionNarration(action: BattleReplayAction, state: BattleReplayState): string {
  const actor = state[action.actorSide].displayName;
  const target = state[action.targetSide].displayName;
  if (!action.hit) return `${actor} uses ${action.techniqueName}, but ${target} evades the attack.`;
  const clauses = [`${actor} uses ${action.techniqueName}.`];
  if (action.damage > 0) {
    clauses.push(`${target} takes ${action.damage} damage.`);
  }
  if (action.barrierAbsorbed > 0) {
    clauses.push(`A barrier absorbs ${action.barrierAbsorbed}.`);
  }
  if (action.healing > 0) clauses.push(`${actor} recovers ${action.healing} health.`);
  if (action.barrierGain > 0)
    clauses.push(`${actor} raises a ${action.barrierGain}-point barrier.`);
  if (action.fieldChange?.fieldKey) {
    clauses.push(`${techniqueDisplayName(action.fieldChange.fieldKey)} reshapes the battlefield.`);
  }
  const appliedStatuses = action.statusChanges.filter((status) =>
    ['applied', 'refreshed', 'stacked'].includes(status.change),
  );
  if (appliedStatuses.length > 0) {
    clauses.push(
      appliedStatuses.map((status) => techniqueDisplayName(status.statusKey)).join(' and ') +
        ' takes hold.',
    );
  }
  if (action.reactionTriggered) clauses.push('A contact reaction answers the strike.');
  return clauses.join(' ');
}

function makeInsights(
  beats: readonly BattleReplayBeat[],
  summary: BattleReplaySummary,
): readonly BattleReplayInsight[] {
  const actions = beats.flatMap((beat) => (beat.action ? [beat.action] : []));
  const biggest = [...actions].sort((left, right) => right.damage - left.damage)[0];
  const playerActions = actions.filter((action) => action.actorSide === 'player');
  const playerHits = playerActions.filter((action) => action.hit).length;
  const totalBarrierAbsorbed = actions.reduce((total, action) => total + action.barrierAbsorbed, 0);
  const statusesApplied = actions.reduce(
    (total, action) =>
      total +
      action.statusChanges.filter((status) =>
        ['applied', 'refreshed', 'stacked'].includes(status.change),
      ).length,
    0,
  );
  const insights: BattleReplayInsight[] = [];
  if (biggest && biggest.damage > 0) {
    insights.push(
      Object.freeze({
        label: 'Largest impact',
        value: `${biggest.damage}`,
        detail: `${biggest.techniqueName} delivered the battle's strongest single action.`,
      }),
    );
  }
  insights.push(
    Object.freeze({
      label: 'Partner accuracy',
      value:
        playerActions.length === 0
          ? '—'
          : `${Math.round((playerHits / playerActions.length) * 100)}%`,
      detail: `${playerHits} of ${playerActions.length} partner actions connected.`,
    }),
  );
  insights.push(
    Object.freeze({
      label: 'Barrier pressure',
      value: `${totalBarrierAbsorbed}`,
      detail: 'Total damage intercepted by barriers on both sides.',
    }),
  );
  insights.push(
    Object.freeze({
      label: 'Status shifts',
      value: `${statusesApplied}`,
      detail: `${summary.roundsCompleted} rounds created ${statusesApplied} successful status changes.`,
    }),
  );
  return Object.freeze(insights);
}

function isBeatBoundary(event: RawEvent): boolean {
  const kind = eventKind(event);
  if (['round_started', 'technique_used', 'combatant_waited', 'battle_finished'].includes(kind)) {
    return true;
  }
  if (kind !== 'field_changed') return false;
  const source = asRecord(event.source);
  return source?.kind === 'system';
}

export function buildBattleReplayTimeline(
  summary: BattleReplaySummary,
  storedEvents: readonly BattleReplayStoredEvent[],
): BattleReplayTimeline {
  const events = parseEvents(storedEvents);
  const [playerCombatantId, opponentCombatantId] = inferCombatantIds(events);
  const playerInitialBarrier = firstBarrier(events, playerCombatantId);
  const opponentInitialBarrier = firstBarrier(events, opponentCombatantId);
  const mutable: MutableReplayState = {
    round: 0,
    field: null,
    player: {
      combatantId: playerCombatantId,
      displayName: summary.playerDisplayName,
      speciesKey: summary.playerSpeciesKey,
      maximumHealth: summary.playerMaximumHealth,
      health: summary.playerMaximumHealth,
      energy: firstEnergy(events, playerCombatantId),
      barrier: playerInitialBarrier,
      barrierStyle: playerInitialBarrier > 0 ? 'neutral' : null,
      statuses: [],
    },
    opponent: {
      combatantId: opponentCombatantId,
      displayName: summary.opponentDisplayName,
      speciesKey: 'species.replay_opponent',
      maximumHealth: summary.opponentMaximumHealth,
      health: summary.opponentMaximumHealth,
      energy: firstEnergy(events, opponentCombatantId),
      barrier: opponentInitialBarrier,
      barrierStyle: opponentInitialBarrier > 0 ? 'neutral' : null,
      statuses: [],
    },
  };
  const beats: BattleReplayBeat[] = [];
  const initial = freezeMutableState(mutable);
  beats.push(
    Object.freeze({
      id: `${summary.id}:intro`,
      kind: 'intro',
      round: 0,
      durationMs: 2800,
      narration: `${summary.playerDisplayName} faces ${summary.opponentDisplayName}.`,
      pressureLevel: 0,
      importance: 'notable',
      cameraCue: 'wide',
      stateBefore: initial,
      stateAfter: cloneState(initial),
      action: null,
      rawEvents: Object.freeze(events.filter((event) => eventKind(event) === 'battle_started')),
    }),
  );

  let index = 0;
  const actionOccurrences = new Map<string, number>();
  while (index < events.length) {
    const event = events[index]!;
    const kind = eventKind(event);
    if (kind === 'battle_started') {
      index += 1;
      continue;
    }
    if (kind === 'energy_changed') {
      applyEvent(mutable, event);
      index += 1;
      continue;
    }
    if (kind === 'round_started') {
      const before = freezeMutableState(mutable);
      applyEvent(mutable, event);
      const after = freezeMutableState(mutable);
      const round = numberValue(event.round) ?? mutable.round;
      beats.push(
        Object.freeze({
          id: `${summary.id}:round:${round}`,
          kind: 'round',
          round,
          durationMs: round >= 11 ? 850 : 650,
          narration:
            round === 11
              ? 'Battle Pressure rises. Every remaining opening matters.'
              : `Round ${round} begins.`,
          pressureLevel: Math.max(0, round - 10),
          importance: round === 11 ? 'critical' : 'routine',
          cameraCue: 'wide',
          stateBefore: before,
          stateAfter: after,
          action: null,
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'technique_used') {
      const grouped: RawEvent[] = [event];
      index += 1;
      while (index < events.length && !isBeatBoundary(events[index]!)) {
        grouped.push(events[index]!);
        index += 1;
      }
      const before = freezeMutableState(mutable);
      for (const groupedEvent of grouped) applyEvent(mutable, groupedEvent);
      const after = freezeMutableState(mutable);
      const actorSide = sideForId(stringValue(event.actorId), playerCombatantId);
      const techniqueKey = stringValue(event.techniqueKey) ?? 'technique.unknown';
      const occurrenceKey = `${actorSide}:${techniqueKey}`;
      const occurrence = (actionOccurrences.get(occurrenceKey) ?? 0) + 1;
      actionOccurrences.set(occurrenceKey, occurrence);
      const action = actionFromEvents(grouped, playerCombatantId, occurrence);
      const importance = actionImportance(action, before, after);
      beats.push(
        Object.freeze({
          id: `${summary.id}:action:${beats.length}`,
          kind: 'action',
          round: mutable.round,
          durationMs: actionDuration(action, importance),
          narration: actionNarration(action, before),
          pressureLevel: Math.max(0, mutable.round - 10),
          importance,
          cameraCue: cameraCueFor(action, importance),
          stateBefore: before,
          stateAfter: after,
          action,
          rawEvents: Object.freeze(grouped),
        }),
      );
      continue;
    }
    if (kind === 'combatant_waited') {
      const before = freezeMutableState(mutable);
      applyEvent(mutable, event);
      const side = sideForId(stringValue(event.combatantId), playerCombatantId);
      beats.push(
        Object.freeze({
          id: `${summary.id}:wait:${beats.length}`,
          kind: 'wait',
          round: mutable.round,
          durationMs: 900,
          narration: `${before[side].displayName} waits for enough energy or a legal technique.`,
          pressureLevel: Math.max(0, mutable.round - 10),
          importance: 'routine',
          cameraCue: 'actor_focus',
          stateBefore: before,
          stateAfter: freezeMutableState(mutable),
          action: null,
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    if (kind === 'battle_finished') {
      const before = freezeMutableState(mutable);
      applyEvent(mutable, event);
      const winnerName = summary.winnerSide
        ? before[summary.winnerSide].displayName
        : 'Neither side';
      beats.push(
        Object.freeze({
          id: `${summary.id}:finish`,
          kind: 'finish',
          round: mutable.round,
          durationMs: 3200,
          narration:
            summary.reason === 'decision'
              ? `${winnerName} wins by decision after ${summary.roundsCompleted} rounds.`
              : `${winnerName} wins the battle.`,
          pressureLevel: Math.max(0, mutable.round - 10),
          importance: 'finisher',
          cameraCue: 'finisher',
          stateBefore: before,
          stateAfter: freezeMutableState(mutable),
          action: null,
          rawEvents: Object.freeze([event]),
        }),
      );
      index += 1;
      continue;
    }
    applyEvent(mutable, event);
    index += 1;
  }

  if (!beats.some((beat) => beat.kind === 'finish')) {
    mutable.player.health = summary.playerFinalHealth;
    mutable.player.energy = summary.playerFinalEnergy;
    mutable.player.barrier = summary.playerFinalBarrier;
    mutable.opponent.health = summary.opponentFinalHealth;
    mutable.opponent.energy = summary.opponentFinalEnergy;
    mutable.opponent.barrier = summary.opponentFinalBarrier;
    mutable.round = summary.roundsCompleted;
    const finalState = freezeMutableState(mutable);
    beats.push(
      Object.freeze({
        id: `${summary.id}:finish:fallback`,
        kind: 'finish',
        round: summary.roundsCompleted,
        durationMs: 3200,
        narration: 'The immutable battle result is complete.',
        pressureLevel: Math.max(0, summary.roundsCompleted - 10),
        importance: 'finisher',
        cameraCue: 'finisher',
        stateBefore: finalState,
        stateAfter: finalState,
        action: null,
        rawEvents: Object.freeze([]),
      }),
    );
  }

  return Object.freeze({
    battleId: summary.id,
    playerCombatantId,
    opponentCombatantId,
    beats: Object.freeze(beats),
    insights: makeInsights(beats, summary),
    analysis: buildPostBattleAnalysis(beats, summary),
  });
}
