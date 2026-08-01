import { describe, expect, it } from 'vitest';

import { battleSpriteDescriptorFor, loadBattleSprite, spriteAnimationFor } from './sprite-catalog';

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

  it('describes pose-specific frame counts, timing, and loop behaviour', () => {
    const descriptor = battleSpriteDescriptorFor('species.cinderlyn', 'Cinderlyn', 'player');

    expect(spriteAnimationFor({ ...descriptor, sheetUrl: null }, 'idle')).toEqual({
      row: 0,
      frameCount: 8,
      durationMs: 880,
      loop: true,
    });
    expect(spriteAnimationFor({ ...descriptor, sheetUrl: null }, 'hit')).toMatchObject({
      row: 6,
      loop: false,
    });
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
