import { computed, onBeforeUnmount, ref, watch, type ComputedRef } from 'vue';

import { BATTLE_REPLAY_BASE_SLOWDOWN, type BattleReplaySpeed } from '../types';

interface PlaybackBeat {
  readonly id: string;
  readonly durationMs: number;
  readonly tick?: number;
}

export interface PlaybackSegment {
  readonly startTick: number;
  readonly endTick: number;
  readonly durationMs: number;
}

const TICK_RATE_PER_SECOND = 10 / BATTLE_REPLAY_BASE_SLOWDOWN;
const INTRO_DURATION_MS = 650 * BATTLE_REPLAY_BASE_SLOWDOWN;
const SAME_TICK_DURATION_MS = 180 * BATTLE_REPLAY_BASE_SLOWDOWN;
const MINIMUM_TICK_SEGMENT_MS = 120 * BATTLE_REPLAY_BASE_SLOWDOWN;

function authoredTick(beat: PlaybackBeat): number | null {
  return typeof beat.tick === 'number' && Number.isFinite(beat.tick)
    ? Math.max(0, beat.tick)
    : null;
}

export function playbackTickAtIndex(beats: readonly PlaybackBeat[], index: number): number {
  let tick = 0;
  for (let cursor = 0; cursor <= Math.min(index, beats.length - 1); cursor += 1) {
    tick = Math.max(tick, authoredTick(beats[cursor]!) ?? tick);
  }
  return tick;
}

export function playbackSegmentAt(beats: readonly PlaybackBeat[], index: number): PlaybackSegment {
  const beat = beats[index];
  if (!beat) return Object.freeze({ startTick: 0, endTick: 0, durationMs: 0 });
  const endTick = playbackTickAtIndex(beats, index);
  const startTick = index <= 0 ? 0 : playbackTickAtIndex(beats, index - 1);
  const tickDelta = Math.max(0, endTick - startTick);
  const durationMs =
    index === 0
      ? Math.min(
          INTRO_DURATION_MS,
          Math.max(SAME_TICK_DURATION_MS, beat.durationMs * BATTLE_REPLAY_BASE_SLOWDOWN),
        )
      : authoredTick(beat) === null
        ? Math.max(240, beat.durationMs) * BATTLE_REPLAY_BASE_SLOWDOWN
        : tickDelta === 0
          ? SAME_TICK_DURATION_MS
          : Math.max(MINIMUM_TICK_SEGMENT_MS, (tickDelta * 1000) / TICK_RATE_PER_SECOND);
  return Object.freeze({ startTick, endTick, durationMs });
}

export function interpolatePlaybackTick(segment: PlaybackSegment, progress: number): number {
  const ratio = Math.max(0, Math.min(1, progress));
  return segment.startTick + (segment.endTick - segment.startTick) * ratio;
}

export function useBattlePlayback<TBeat extends PlaybackBeat>(
  beats: ComputedRef<readonly TBeat[]>,
) {
  const currentIndex = ref(0);
  const playing = ref(true);
  const speed = ref<BattleReplaySpeed>(1);
  const segmentProgress = ref(0);
  let frameRequest: number | null = null;
  let previousFrameTime: number | null = null;

  const currentBeat = computed(() => beats.value[currentIndex.value] ?? null);
  const currentSegment = computed(() => playbackSegmentAt(beats.value, currentIndex.value));
  const currentTick = computed(() =>
    interpolatePlaybackTick(currentSegment.value, segmentProgress.value),
  );
  const finished = computed(
    () =>
      beats.value.length > 0 &&
      currentIndex.value >= beats.value.length - 1 &&
      segmentProgress.value >= 1,
  );
  const segmentDurations = computed(() =>
    beats.value.map((_, index) => playbackSegmentAt(beats.value, index).durationMs),
  );
  const elapsedMs = computed(
    () =>
      segmentDurations.value
        .slice(0, currentIndex.value)
        .reduce((total, duration) => total + duration, 0) +
      currentSegment.value.durationMs * segmentProgress.value,
  );
  const totalDurationMs = computed(() =>
    segmentDurations.value.reduce((total, duration) => total + duration, 0),
  );
  const progress = computed(() =>
    totalDurationMs.value <= 0 ? 1 : Math.min(1, elapsedMs.value / totalDurationMs.value),
  );

  function cancelFrame(): void {
    if (frameRequest !== null) cancelAnimationFrame(frameRequest);
    frameRequest = null;
    previousFrameTime = null;
  }

  function advance(deltaMs: number): void {
    let remainingMs = Math.max(0, deltaMs) * speed.value;
    while (remainingMs > 0 && currentBeat.value) {
      const segment = currentSegment.value;
      const availableMs = Math.max(0, (1 - segmentProgress.value) * segment.durationMs);
      if (remainingMs < availableMs || currentIndex.value >= beats.value.length - 1) {
        segmentProgress.value = Math.min(
          1,
          segmentProgress.value + remainingMs / Math.max(1, segment.durationMs),
        );
        remainingMs = 0;
      } else {
        remainingMs -= availableMs;
        currentIndex.value += 1;
        segmentProgress.value = 0;
      }
    }
    if (finished.value) playing.value = false;
  }

  function animate(now: number): void {
    frameRequest = null;
    if (!playing.value || finished.value || !currentBeat.value) return;
    if (previousFrameTime !== null) advance(Math.min(250, now - previousFrameTime));
    previousFrameTime = now;
    if (playing.value && !finished.value) frameRequest = requestAnimationFrame(animate);
  }

  function startFrame(): void {
    cancelFrame();
    if (!playing.value || finished.value || !currentBeat.value) return;
    frameRequest = requestAnimationFrame(animate);
  }

  function toggle(): void {
    if (finished.value) {
      currentIndex.value = 0;
      segmentProgress.value = 0;
      playing.value = true;
      return;
    }
    playing.value = !playing.value;
  }

  function next(): void {
    playing.value = false;
    currentIndex.value = Math.min(currentIndex.value + 1, beats.value.length - 1);
    segmentProgress.value = 1;
  }

  function previous(): void {
    playing.value = false;
    currentIndex.value = Math.max(0, currentIndex.value - 1);
    segmentProgress.value = 1;
  }

  function skip(): void {
    playing.value = false;
    currentIndex.value = Math.max(0, beats.value.length - 1);
    segmentProgress.value = 1;
  }

  function restart(): void {
    currentIndex.value = 0;
    segmentProgress.value = 0;
    playing.value = true;
  }

  function seek(index: number): void {
    playing.value = false;
    currentIndex.value = Math.max(0, Math.min(index, beats.value.length - 1));
    segmentProgress.value = 1;
  }

  function setSpeed(nextSpeed: BattleReplaySpeed): void {
    speed.value = nextSpeed;
  }

  watch([playing, speed, () => beats.value.length], startFrame, { immediate: true });
  watch(
    () => beats.value.map((beat) => beat.id).join('|'),
    (next, previousIds) => {
      if (next === previousIds) return;
      currentIndex.value = 0;
      segmentProgress.value = 0;
      playing.value = beats.value.length > 0;
    },
  );
  onBeforeUnmount(cancelFrame);

  return {
    currentIndex,
    currentBeat,
    currentTick,
    currentSegment,
    segmentProgress,
    elapsedMs,
    totalDurationMs,
    playing,
    speed,
    finished,
    progress,
    toggle,
    next,
    previous,
    skip,
    restart,
    seek,
    setSpeed,
  };
}
