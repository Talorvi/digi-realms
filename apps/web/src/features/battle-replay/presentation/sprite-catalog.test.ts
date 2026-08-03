import { describe, expect, it } from 'vitest';

import {
  battleSpriteDescriptorFor,
  loadBattleSprite,
  spriteAnimationFor,
  spriteClipForPose,
} from './sprite-catalog';

describe('battle sprite runtime catalog', () => {
  it('maps canonical species to stable runtime profiles with anchors', () => {
    const cinderlyn = battleSpriteDescriptorFor('species.cinderlyn', 'Cinderlyn', 'player');
    const mirebit = battleSpriteDescriptorFor('species.mirebit', 'Mirebit', 'player');

    expect(cinderlyn).toMatchObject({
      key: 'mosscap',
      sourceKind: 'preview_atlas',
      frameWidth: 64,
      frameHeight: 64,
      anchors: {
        hit: { x: 0.5, y: 0.46 },
        projectileOrigin: { x: 0.7, y: 0.38 },
      },
    });
    expect(mirebit.key).toBe('sporeling');
  });

  it('resolves every replay pose through at most idle and action atlas clips', () => {
    const descriptor = battleSpriteDescriptorFor('species.cinderlyn', 'Cinderlyn', 'player');
    const sprite = { ...descriptor, sheetUrl: null };

    expect(Object.keys(descriptor.animations).sort()).toEqual(['action', 'idle']);
    expect(spriteClipForPose(sprite, 'idle')).toBe('idle');
    expect(spriteClipForPose(sprite, 'moving')).toBe('idle');
    expect(spriteClipForPose(sprite, 'defending')).toBe('idle');
    expect(spriteClipForPose(sprite, 'hit')).toBe('idle');
    expect(spriteClipForPose(sprite, 'dodge')).toBe('idle');
    expect(spriteClipForPose(sprite, 'victory')).toBe('idle');
    expect(spriteClipForPose(sprite, 'defeat')).toBe('idle');
    expect(spriteClipForPose(sprite, 'acting')).toBe('action');
    expect(spriteAnimationFor(sprite, 'idle')).toEqual({
      row: 0,
      frameCount: 8,
      durationMs: 880,
      loop: true,
    });
    expect(spriteAnimationFor(sprite, 'acting')).toMatchObject({
      row: 4,
      loop: false,
    });
    expect(spriteAnimationFor(sprite, 'hit')).toMatchObject({ row: 0, loop: true });
  });

  it('allows an idle-only battle sheet and falls back for action poses', () => {
    const descriptor = battleSpriteDescriptorFor('species.cinderlyn', 'Cinderlyn', 'player');
    const idleOnly = {
      ...descriptor,
      sheetUrl: null,
      animations: Object.freeze({ idle: descriptor.animations.idle }),
    };

    expect(spriteClipForPose(idleOnly, 'acting')).toBe('idle');
    expect(spriteAnimationFor(idleOnly, 'acting')).toBe(descriptor.animations.idle);
  });

  it('lazy-loads and caches only the selected atlas profile', async () => {
    const first = loadBattleSprite('species.cinderlyn', 'Cinderlyn', 'player');
    const second = loadBattleSprite('species.cinderlyn', 'Cinderlyn', 'player');
    const [loadedFirst, loadedSecond] = await Promise.all([first, second]);

    expect(loadedFirst).toBe(loadedSecond);
    expect(loadedFirst.sheetUrl).toMatch(/mosscap.*\.png/);
    expect(loadedFirst.sourceKind).toBe('preview_atlas');
  });

  it('selects an unknown opponent fallback deterministically', () => {
    const first = battleSpriteDescriptorFor('species.unknown', 'Signal Droid', 'opponent');
    const second = battleSpriteDescriptorFor('species.unknown', 'Signal Droid', 'opponent');

    expect(first.key).toBe(second.key);
  });
});
