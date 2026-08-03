import { computed, onBeforeUnmount, ref, watch, type ComputedRef } from 'vue';

import type { BattleReplaySpeed } from '../types';

interface PlaybackBeat {
  readonly id: string;
  readonly durationMs: number;
}

export function useBattlePlayback<TBeat extends PlaybackBeat>(
  beats: ComputedRef<readonly TBeat[]>,
) {
  const currentIndex = ref(0);
  const playing = ref(true);
  const speed = ref<BattleReplaySpeed>(1);
  let timer: ReturnType<typeof setTimeout> | null = null;

  const currentBeat = computed(() => beats.value[currentIndex.value] ?? null);
  const finished = computed(
    () => beats.value.length > 0 && currentIndex.value >= beats.value.length - 1,
  );
  const progress = computed(() =>
    beats.value.length <= 1 ? 1 : currentIndex.value / (beats.value.length - 1),
  );

  function clearTimer(): void {
    if (timer) clearTimeout(timer);
    timer = null;
  }

  function schedule(): void {
    clearTimer();
    if (!playing.value || finished.value || !currentBeat.value) return;
    timer = setTimeout(
      () => {
        currentIndex.value = Math.min(currentIndex.value + 1, beats.value.length - 1);
      },
      Math.max(240, currentBeat.value.durationMs / speed.value),
    );
  }

  function toggle(): void {
    if (finished.value) currentIndex.value = 0;
    playing.value = !playing.value;
  }

  function next(): void {
    playing.value = false;
    currentIndex.value = Math.min(currentIndex.value + 1, beats.value.length - 1);
  }

  function previous(): void {
    playing.value = false;
    currentIndex.value = Math.max(0, currentIndex.value - 1);
  }

  function skip(): void {
    playing.value = false;
    currentIndex.value = Math.max(0, beats.value.length - 1);
  }

  function restart(): void {
    currentIndex.value = 0;
    playing.value = true;
  }

  function setSpeed(nextSpeed: BattleReplaySpeed): void {
    speed.value = nextSpeed;
  }

  watch([currentIndex, playing, speed, () => beats.value.length], schedule, { immediate: true });
  watch(
    () => beats.value.map((beat) => beat.id).join('|'),
    (next, previousIds) => {
      if (next === previousIds) return;
      currentIndex.value = 0;
      playing.value = beats.value.length > 0;
    },
  );
  watch(finished, (isFinished) => {
    if (isFinished) playing.value = false;
  });
  onBeforeUnmount(clearTimer);

  return {
    currentIndex,
    currentBeat,
    playing,
    speed,
    finished,
    progress,
    toggle,
    next,
    previous,
    skip,
    restart,
    setSpeed,
  };
}
