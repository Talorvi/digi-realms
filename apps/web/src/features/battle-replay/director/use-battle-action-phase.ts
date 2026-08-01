import { onScopeDispose, ref, watch, type ComputedRef, type Ref } from 'vue';

import type { BattleReplayActionPhase, BattleReplayBeat, BattleReplaySpeed } from '../types';

const actionPhases = Object.freeze([
  'anticipation',
  'travel',
  'impact',
  'reaction',
  'recovery',
] as const);

const phaseRatios: Readonly<Record<(typeof actionPhases)[number], number>> = Object.freeze({
  anticipation: 0.18,
  travel: 0.34,
  impact: 0.16,
  reaction: 0.18,
  recovery: 0.14,
});

export function useBattleActionPhase(
  beat: ComputedRef<BattleReplayBeat | null>,
  playing: Ref<boolean>,
  speed: Ref<BattleReplaySpeed>,
  reducedMotion: Ref<boolean>,
) {
  const phase = ref<BattleReplayActionPhase>('settled');
  let timer: ReturnType<typeof setTimeout> | null = null;
  let activeBeatId = '';

  function clearTimer(): void {
    if (timer) clearTimeout(timer);
    timer = null;
  }

  function scheduleCurrentPhase(): void {
    clearTimer();
    const currentBeat = beat.value;
    if (
      !currentBeat?.action ||
      !playing.value ||
      reducedMotion.value ||
      phase.value === 'settled'
    ) {
      return;
    }

    const currentIndex = actionPhases.indexOf(phase.value as (typeof actionPhases)[number]);
    if (currentIndex < 0 || currentIndex >= actionPhases.length - 1) return;

    const ratio = phaseRatios[actionPhases[currentIndex]!];
    timer = setTimeout(
      () => {
        phase.value = actionPhases[currentIndex + 1]!;
        scheduleCurrentPhase();
      },
      Math.max(90, (currentBeat.durationMs * ratio) / speed.value),
    );
  }

  watch(
    [() => beat.value?.id ?? '', playing, speed, reducedMotion],
    ([beatId, isPlaying, , isReduced]) => {
      clearTimer();
      const currentBeat = beat.value;
      const changedBeat = beatId !== activeBeatId;
      if (changedBeat) activeBeatId = beatId;

      if (!currentBeat?.action || isReduced) {
        phase.value = 'settled';
        return;
      }

      if (changedBeat) {
        phase.value = isPlaying ? 'anticipation' : 'impact';
      }
      if (isPlaying) scheduleCurrentPhase();
    },
    { immediate: true },
  );

  onScopeDispose(clearTimer);

  return { phase };
}
