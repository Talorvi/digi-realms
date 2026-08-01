import { describe, expect, it } from 'vitest';

import { buildBattleReplayTimeline } from './battle-director';
import type { BattleReplayStoredEvent, BattleReplaySummary } from '../types';

const summary: BattleReplaySummary = {
  id: 'battle:test',
  kind: 'practice',
  playerSpeciesKey: 'species.cinderlyn',
  playerDisplayName: 'Cinderlyn',
  opponentDisplayName: 'Signal Droid',
  winnerSide: 'player',
  reason: 'combatant_defeated',
  roundsCompleted: 1,
  eventCount: 7,
  playerMaximumHealth: 1800,
  playerFinalHealth: 1800,
  playerFinalEnergy: 360,
  playerFinalBarrier: 0,
  opponentMaximumHealth: 1600,
  opponentFinalHealth: 1200,
  opponentFinalEnergy: 500,
  opponentFinalBarrier: 0,
};

function stored(sequence: number, event: Record<string, unknown>): BattleReplayStoredEvent {
  return {
    id: `event:${sequence}`,
    sequence,
    kind: String(event.kind),
    round: typeof event.round === 'number' ? event.round : null,
    eventJson: JSON.stringify({ sequence, ...event }),
  };
}

const events = [
  stored(0, { kind: 'battle_started', battleId: summary.id }),
  stored(1, { kind: 'round_started', round: 1, firstActorId: 'pet:1' }),
  stored(2, {
    kind: 'technique_used',
    round: 1,
    actorId: 'pet:1',
    targetId: 'encounter:droid',
    techniqueKey: 'technique.shared.ember.cinder_spit',
    energyBefore: 500,
    energyAfter: 360,
    hit: true,
  }),
  stored(3, {
    kind: 'damage_applied',
    round: 1,
    sourceCombatantId: 'pet:1',
    targetCombatantId: 'encounter:droid',
    techniqueKey: 'technique.shared.ember.cinder_spit',
    mitigatedDamage: 400,
    barrierAbsorbed: 0,
    healthBefore: 1600,
    healthAfter: 1200,
  }),
  stored(4, {
    kind: 'status_changed',
    round: 1,
    combatantId: 'encounter:droid',
    statusKey: 'status.burning',
    change: 'applied',
    remainingRounds: 3,
    stacks: 1,
  }),
  stored(5, { kind: 'combatant_waited', round: 1, combatantId: 'encounter:droid' }),
  stored(6, {
    kind: 'battle_finished',
    round: 1,
    winnerSide: 'player',
    reason: 'combatant_defeated',
  }),
];

describe('battle replay director', () => {
  it('groups one authoritative technique and all of its effects into one visual beat', () => {
    const timeline = buildBattleReplayTimeline(summary, events);
    const action = timeline.beats.find((beat) => beat.kind === 'action');

    expect(timeline.playerCombatantId).toBe('pet:1');
    expect(action?.rawEvents).toHaveLength(3);
    expect(action?.action).toMatchObject({
      techniqueName: 'Cinder Spit',
      school: 'ember',
      archetype: 'projectile',
      damage: 400,
      hit: true,
      occurrence: 1,
    });
    expect(action).toMatchObject({
      importance: 'notable',
      cameraCue: 'tracking_projectile',
    });
    expect(action?.stateAfter.opponent).toMatchObject({
      health: 1200,
      statuses: [{ key: 'status.burning', remainingRounds: 3, stacks: 1 }],
    });
  });

  it('produces intro, round, wait and finish beats without changing the server result', () => {
    const timeline = buildBattleReplayTimeline(summary, events);

    expect(timeline.beats.map((beat) => beat.kind)).toEqual([
      'intro',
      'round',
      'action',
      'wait',
      'finish',
    ]);
    expect(timeline.beats.at(-1)?.narration).toContain('wins');
    expect(timeline.insights).toEqual(
      expect.arrayContaining([expect.objectContaining({ label: 'Largest impact', value: '400' })]),
    );
  });

  it('compresses routine repetitions while preserving their authoritative state changes', () => {
    const repeatedSummary: BattleReplaySummary = {
      ...summary,
      id: 'battle:repeated',
      roundsCompleted: 3,
      eventCount: 11,
      opponentFinalHealth: 1300,
    };
    const repeatedEvents = [
      stored(0, { kind: 'battle_started', battleId: repeatedSummary.id }),
      ...[1, 2, 3].flatMap((round, index) => [
        stored(index * 3 + 1, { kind: 'round_started', round, firstActorId: 'pet:1' }),
        stored(index * 3 + 2, {
          kind: 'technique_used',
          round,
          actorId: 'pet:1',
          targetId: 'encounter:droid',
          techniqueKey: 'technique.shared.body.quick_claw',
          energyBefore: 500,
          energyAfter: 400,
          hit: true,
        }),
        stored(index * 3 + 3, {
          kind: 'damage_applied',
          round,
          sourceCombatantId: 'pet:1',
          targetCombatantId: 'encounter:droid',
          techniqueKey: 'technique.shared.body.quick_claw',
          mitigatedDamage: 100,
          barrierAbsorbed: 0,
          healthBefore: 1600 - index * 100,
          healthAfter: 1500 - index * 100,
        }),
      ]),
      stored(10, {
        kind: 'battle_finished',
        round: 3,
        winnerSide: 'player',
        reason: 'decision',
      }),
    ];

    const actions = buildBattleReplayTimeline(repeatedSummary, repeatedEvents).beats.filter(
      (beat) => beat.kind === 'action',
    );

    expect(actions.map((beat) => beat.action?.occurrence)).toEqual([1, 2, 3]);
    expect(actions[2]!.durationMs).toBeLessThan(actions[0]!.durationMs);
    expect(actions[2]!.stateAfter.opponent.health).toBe(1300);
  });

  it('marks a defeating action as an uncompressed finisher', () => {
    const finisherSummary: BattleReplaySummary = {
      ...summary,
      id: 'battle:finisher',
      opponentFinalHealth: 0,
    };
    const finisherEvents = [
      stored(0, { kind: 'battle_started', battleId: finisherSummary.id }),
      stored(1, { kind: 'round_started', round: 1, firstActorId: 'pet:1' }),
      stored(2, {
        kind: 'technique_used',
        round: 1,
        actorId: 'pet:1',
        targetId: 'encounter:droid',
        techniqueKey: 'technique.shared.body.crushing_bite',
        energyBefore: 500,
        energyAfter: 280,
        hit: true,
      }),
      stored(3, {
        kind: 'damage_applied',
        round: 1,
        sourceCombatantId: 'pet:1',
        targetCombatantId: 'encounter:droid',
        techniqueKey: 'technique.shared.body.crushing_bite',
        mitigatedDamage: 1600,
        barrierAbsorbed: 0,
        healthBefore: 1600,
        healthAfter: 0,
      }),
      stored(4, {
        kind: 'battle_finished',
        round: 1,
        winnerSide: 'player',
        reason: 'combatant_defeated',
      }),
    ];

    const action = buildBattleReplayTimeline(finisherSummary, finisherEvents).beats.find(
      (beat) => beat.kind === 'action',
    );

    expect(action).toMatchObject({
      importance: 'finisher',
      cameraCue: 'finisher',
      durationMs: 2400,
    });
  });
});
