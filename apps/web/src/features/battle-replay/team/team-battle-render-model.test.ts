import { describe, expect, it } from 'vitest';

import {
  battlefieldPointToViewport,
  fitBattlefield,
  techniqueBoundsToViewport,
} from './team-battle-render-model';

describe('team battle render scale', () => {
  it('fits every battlefield in one centered tile coordinate system', () => {
    const compact = fitBattlefield(
      { profileKey: 'battlefield.compact', width: 9, height: 7 },
      { width: 1000, height: 700 },
      20,
    );
    const large = fitBattlefield(
      { profileKey: 'battlefield.large', width: 14, height: 11 },
      { width: 1000, height: 700 },
      20,
    );

    expect(compact.width / compact.tileSize).toBeCloseTo(9);
    expect(compact.height / compact.tileSize).toBeCloseTo(7);
    expect(large.width / large.tileSize).toBeCloseTo(14);
    expect(large.height / large.tileSize).toBeCloseTo(11);
    expect(compact.tileSize).toBeGreaterThan(large.tileSize);
    expect(compact.unitDiameter / compact.tileSize).toBeCloseTo(
      large.unitDiameter / large.tileSize,
    );
  });

  it('maps unit positions and AoE bounds with the same scale', () => {
    const metrics = fitBattlefield(
      { profileKey: 'battlefield.large', width: 14, height: 11 },
      { width: 1200, height: 800 },
      24,
    );
    const point = battlefieldPointToViewport({ x: 7, y: 5.5 }, metrics);
    const effect = techniqueBoundsToViewport(
      {
        shape: 'circle',
        center: { x: 7, y: 5.5 },
        width: 4,
        height: 4,
        rotationDegrees: 0,
      },
      metrics,
    );

    expect(point.x).toBeCloseTo(metrics.x + metrics.width / 2);
    expect(point.y).toBeCloseTo(metrics.y + metrics.height / 2);
    expect(effect.width / metrics.width).toBeCloseTo(4 / 14);
    expect(effect.height / metrics.height).toBeCloseTo(4 / 11);
    expect(effect.x).toBe(point.x);
    expect(effect.y).toBe(point.y);
  });

  it('never distorts tiles when the viewport aspect ratio changes', () => {
    const wide = fitBattlefield(
      { profileKey: 'battlefield.standard', width: 12, height: 9 },
      { width: 1440, height: 640 },
    );
    const tall = fitBattlefield(
      { profileKey: 'battlefield.standard', width: 12, height: 9 },
      { width: 540, height: 900 },
    );

    expect(wide.width / 12).toBeCloseTo(wide.height / 9);
    expect(tall.width / 12).toBeCloseTo(tall.height / 9);
    expect(wide.unitDiameter).toBeCloseTo(wide.tileSize * 1.32);
    expect(tall.unitDiameter).toBeCloseTo(tall.tileSize * 1.32);
  });
});
