import { describe, expect, it } from 'vitest';

import {
  interpolatePlaybackTick,
  playbackSegmentAt,
  playbackTickAtIndex,
} from './use-battle-playback';

const beats = [
  { id: 'intro', durationMs: 2400, tick: 0 },
  { id: 'move', durationMs: 1200, tick: 7 },
  { id: 'cast-authored-before-move-completes', durationMs: 800, tick: 5 },
  { id: 'impact', durationMs: 1000, tick: 14 },
  { id: 'same-tick-feedback', durationMs: 900, tick: 14 },
] as const;

describe('continuous battle playback clock', () => {
  it('keeps the visible clock monotonic when stored beats overlap in event order', () => {
    expect(beats.map((_, index) => playbackTickAtIndex(beats, index))).toEqual([0, 7, 7, 14, 14]);
    expect(playbackSegmentAt(beats, 0)).toEqual({
      startTick: 0,
      endTick: 0,
      durationMs: 2600,
    });
    expect(playbackSegmentAt(beats, 1)).toEqual({
      startTick: 0,
      endTick: 7,
      durationMs: 2800,
    });
    expect(playbackSegmentAt(beats, 2)).toEqual({
      startTick: 7,
      endTick: 7,
      durationMs: 720,
    });
  });

  it('interpolates fractional ticks inside a live segment', () => {
    const segment = playbackSegmentAt(beats, 3);

    expect(interpolatePlaybackTick(segment, 0)).toBe(7);
    expect(interpolatePlaybackTick(segment, 0.5)).toBe(10.5);
    expect(interpolatePlaybackTick(segment, 1)).toBe(14);
  });
});
