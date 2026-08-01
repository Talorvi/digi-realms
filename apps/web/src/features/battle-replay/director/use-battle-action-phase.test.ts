import { computed, effectScope, nextTick, ref } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BattleReplayBeat } from '../types';
import { useBattleActionPhase } from './use-battle-action-phase';

function actionBeat(id: string): BattleReplayBeat {
  return {
    id,
    kind: 'action',
    round: 1,
    durationMs: 1000,
    narration: 'Action',
    pressureLevel: 0,
    importance: 'routine',
    cameraCue: 'tracking_contact',
    stateBefore: {} as BattleReplayBeat['stateBefore'],
    stateAfter: {} as BattleReplayBeat['stateAfter'],
    rawEvents: [],
    action: {} as NonNullable<BattleReplayBeat['action']>,
  };
}

afterEach(() => vi.useRealTimers());

describe('battle action phases', () => {
  it('advances autoplay through anticipation, travel and impact', async () => {
    vi.useFakeTimers();
    const source = ref<BattleReplayBeat | null>(actionBeat('action:1'));
    const playing = ref(true);
    const speed = ref<1 | 1.5 | 2>(1);
    const reducedMotion = ref(false);
    const scope = effectScope();
    const result = scope.run(() =>
      useBattleActionPhase(
        computed(() => source.value),
        playing,
        speed,
        reducedMotion,
      ),
    )!;

    expect(result.phase.value).toBe('anticipation');
    await vi.advanceTimersByTimeAsync(180);
    expect(result.phase.value).toBe('travel');
    await vi.advanceTimersByTimeAsync(340);
    expect(result.phase.value).toBe('impact');

    scope.stop();
  });

  it('opens manually stepped actions on a readable impact frame', async () => {
    vi.useFakeTimers();
    const source = ref<BattleReplayBeat | null>(actionBeat('action:1'));
    const playing = ref(false);
    const speed = ref<1 | 1.5 | 2>(1);
    const reducedMotion = ref(false);
    const scope = effectScope();
    const result = scope.run(() =>
      useBattleActionPhase(
        computed(() => source.value),
        playing,
        speed,
        reducedMotion,
      ),
    )!;

    expect(result.phase.value).toBe('impact');
    source.value = actionBeat('action:2');
    await nextTick();
    expect(result.phase.value).toBe('impact');

    reducedMotion.value = true;
    await nextTick();
    expect(result.phase.value).toBe('settled');

    scope.stop();
  });
});
