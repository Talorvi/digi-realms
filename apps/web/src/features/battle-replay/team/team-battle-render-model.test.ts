import { describe, expect, it } from 'vitest';

import {
  battlefieldPointToViewport,
  buildTeamBattleRenderFrame,
  fitBattlefield,
  techniqueBoundsToViewport,
} from './team-battle-render-model';
import type { TeamReplayBeat, TeamReplayState } from './team-battle-types';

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
        origin: null,
        end: null,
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

  it('anchors telegraphs to pre-resolution positions and emits readable combat feedback', () => {
    const state = (
      actorX: number,
      targetX: number,
      targetHealth: number,
      targetBarrier: number,
    ): TeamReplayState =>
      Object.freeze({
        round: 1,
        obstacles: Object.freeze([]),
        combatants: Object.freeze([
          Object.freeze({
            combatantId: 'alpha:actor',
            side: 'alpha' as const,
            speciesKey: 'species.actor',
            displayName: 'Actor',
            ordinal: 0,
            maximumHealth: 1000,
            health: 1000,
            energy: 400,
            barrier: 0,
            defeated: false,
            statuses: Object.freeze([]),
            presentationPosition: Object.freeze({ x: actorX, y: 2 }),
          }),
          Object.freeze({
            combatantId: 'beta:target',
            side: 'beta' as const,
            speciesKey: 'species.target',
            displayName: 'Target',
            ordinal: 0,
            maximumHealth: 1200,
            health: targetHealth,
            energy: 300,
            barrier: targetBarrier,
            defeated: false,
            statuses: Object.freeze([]),
            presentationPosition: Object.freeze({ x: targetX, y: 2 }),
          }),
        ]),
      });
    const before = state(2, 9, 1200, 180);
    const after = state(4, 8, 900, 30);
    const beat: TeamReplayBeat = Object.freeze({
      id: 'beat:feedback',
      kind: 'action',
      round: 1,
      tick: 12,
      durationMs: 1000,
      narration: 'Actor resolves a line attack.',
      actorId: 'alpha:actor',
      targetIds: Object.freeze(['beta:target']),
      action: Object.freeze({
        actionId: 'action:feedback',
        actorId: 'alpha:actor',
        actorSide: 'alpha',
        techniqueKey: 'technique.test.line',
        techniqueName: 'Line Test',
        behaviorProfileKey: 'striker',
        utilityScore: 1000,
        spatialProfile: Object.freeze({
          profileKey: 'spatial.test.line',
          targeting: 'direction',
          shape: 'line',
          minimumRange: 0,
          maximumRange: 5,
          radius: 0,
          width: 1.8,
          maximumTargets: 1,
          movement: 'engage',
          castTicks: 5,
          recoveryTicks: 8,
          requiresLineOfSight: true,
          friendlyFire: false,
        }),
        primaryTargetId: 'beta:target',
        aimPosition: Object.freeze({ x: 9, y: 2 }),
        castStartedAtTick: 7,
        launchTick: 10,
        impactTick: 12,
        recoveryCompletedAtTick: 18,
        targetIds: Object.freeze(['beta:target']),
        outcomes: Object.freeze([]),
        totalDamage: 300,
        totalBarrierAbsorbed: 150,
      }),
      stateBefore: before,
      stateAfter: after,
      rawEvents: Object.freeze([
        Object.freeze({
          kind: 'damage_applied',
          targetCombatantId: 'beta:target',
          healthBefore: 1200,
          healthAfter: 900,
          barrierAbsorbed: 150,
        }),
      ]),
    });
    const frame = buildTeamBattleRenderFrame({
      beat,
      battlefield: { profileKey: 'battlefield.standard', width: 12, height: 9 },
      viewport: { width: 1200, height: 800 },
      obstacles: Object.freeze([]),
    });
    const expectedOrigin = battlefieldPointToViewport({ x: 2, y: 2 }, frame.metrics);

    expect(frame.effects[0]?.origin).toEqual(expectedOrigin);
    expect(frame.effects[0]?.end).toEqual(
      battlefieldPointToViewport({ x: 7, y: 2 }, frame.metrics),
    );
    expect(frame.feedback).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ combatantId: 'beta:target', kind: 'damage', text: '-300' }),
        expect.objectContaining({
          combatantId: 'beta:target',
          kind: 'barrier_loss',
          text: '-150 shield',
        }),
      ]),
    );
  });
});
