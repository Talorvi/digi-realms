import { describe, expect, it } from 'vitest';

import {
  deploymentPoint,
  movementGeometry,
  movementPoint,
  spatialTechniqueProfile,
  spatialTechniqueProfileFromEvent,
  techniqueGeometry,
} from './spatial-battlefield';

describe('spatial team battlefield presentation', () => {
  it('places a four-creature roster across a two-rank deployment zone', () => {
    const positions = [0, 1, 2, 3].map((ordinal) => deploymentPoint('alpha', ordinal, 4));
    expect(positions[0]?.x).toBe(3);
    expect(positions[1]?.x).toBe(3);
    expect(positions[2]?.x).toBe(1.45);
    expect(positions[3]?.x).toBe(1.45);
    expect(new Set(positions.map((position) => position.y)).size).toBe(2);
  });

  it('keeps asymmetric sixteen-unit rosters visible in deterministic ranks', () => {
    const positions = Array.from({ length: 16 }, (_, ordinal) =>
      deploymentPoint('beta', ordinal, 16),
    );
    expect(positions).toHaveLength(16);
    expect(new Set(positions.map((position) => `${position.x}:${position.y}`)).size).toBe(16);
    expect(positions.every((position) => position.x >= 8 && position.x < 12)).toBe(true);
  });

  it('separates dense horde ranks by at least one visual tile', () => {
    const battlefield = { profileKey: 'battlefield.horde', width: 16, height: 13 };
    const positions = Array.from({ length: 16 }, (_, ordinal) =>
      deploymentPoint('beta', ordinal, 16, battlefield),
    );
    const rankCoordinates = [...new Set(positions.map((position) => position.x))].sort(
      (left, right) => left - right,
    );

    expect(rankCoordinates).toHaveLength(4);
    expect(
      rankCoordinates
        .slice(1)
        .every((position, index) => position - rankCoordinates[index]! >= 1.2),
    ).toBe(true);
  });

  it('moves contact attackers into range while support techniques hold position', () => {
    const actor = { x: 1, y: 2 };
    const target = { x: 9, y: 2 };
    const contact = spatialTechniqueProfile('technique.shared.body.quick_claw');
    const support = spatialTechniqueProfile('technique.shared.current.cooling_mist', 4);
    const contactPosition = movementPoint(actor, [target], contact);
    expect(contactPosition.x).toBeGreaterThan(7);
    expect(movementPoint(actor, [target], support)).toEqual(actor);
  });

  it('describes bounded area techniques instead of treating them as unlimited global hits', () => {
    const profile = spatialTechniqueProfile('technique.shared.ember.cinder_fan', 8);
    expect(profile.shape).toBe('cone');
    expect(profile.maximumTargets).toBe(4);
    expect(profile.maximumRange).toBe(4);
    const geometry = techniqueGeometry(profile, { x: 3, y: 4 }, [{ x: 7, y: 4 }]);
    expect(geometry.width).toBe(4);
    expect(geometry.height).toBe(3.4);
    expect(geometry.origin).toEqual({ x: 3, y: 4 });
    expect(geometry.end).toEqual({ x: 7, y: 4 });
  });

  it('keeps line telegraphs anchored to the actor when authored range clips the aim point', () => {
    const profile = spatialTechniqueProfileFromEvent(
      {
        targeting: 'direction',
        shape: 'line',
        minimumRangeMilliTiles: 0,
        maximumRangeMilliTiles: 4000,
        radiusMilliTiles: 0,
        widthMilliTiles: 1800,
        maximumTargets: 5,
        movement: 'engage',
        castTicks: 6,
        recoveryTicks: 10,
        requiresLineOfSight: true,
        friendlyFire: false,
      },
      'spatial.test.line',
      'technique.test.line',
      1,
    );
    const geometry = techniqueGeometry(profile, { x: 2, y: 3 }, [{ x: 10, y: 3 }]);

    expect(geometry.origin).toEqual({ x: 2, y: 3 });
    expect(geometry.end).toEqual({ x: 6, y: 3 });
    expect(geometry.center).toEqual({ x: 4, y: 3 });
    expect(geometry.width).toBe(4);
  });

  it('prefers authoritative event metadata over the legacy technique-name fallback', () => {
    const profile = spatialTechniqueProfileFromEvent(
      {
        targeting: 'direction',
        shape: 'line',
        minimumRangeMilliTiles: 700,
        maximumRangeMilliTiles: 6000,
        radiusMilliTiles: 0,
        widthMilliTiles: 2400,
        maximumTargets: 5,
        movement: 'engage',
        castTicks: 8,
        recoveryTicks: 13,
        requiresLineOfSight: true,
        friendlyFire: false,
      },
      'spatial.line_barrage',
      'technique.private.server_key',
      12,
    );

    expect(profile).toMatchObject({
      profileKey: 'spatial.line_barrage',
      shape: 'line',
      maximumRange: 6,
      width: 2.4,
      maximumTargets: 5,
      castTicks: 8,
      recoveryTicks: 13,
    });
  });

  it('centers ground geometry on the authoritative aim instead of the target centroid', () => {
    const profile = spatialTechniqueProfileFromEvent(
      {
        targeting: 'ground',
        shape: 'circle',
        minimumRangeMilliTiles: 0,
        maximumRangeMilliTiles: 6000,
        radiusMilliTiles: 2200,
        widthMilliTiles: 4400,
        maximumTargets: 5,
        movement: 'hold',
        castTicks: 3,
        recoveryTicks: 5,
        requiresLineOfSight: false,
        friendlyFire: false,
      },
      'spatial.test.circle',
      'technique.test.circle',
      2,
    );
    const geometry = techniqueGeometry(
      profile,
      { x: 3, y: 3.35 },
      [
        { x: 8, y: 1.2 },
        { x: 8, y: 5.65 },
      ],
      { x: 8, y: 1.2 },
    );
    expect(geometry.center).toEqual({ x: 8, y: 1.2 });
  });

  it('produces a movement trail only when a combatant changes position', () => {
    expect(movementGeometry({ x: 1, y: 1 }, { x: 1, y: 1 })).toBeNull();
    expect(movementGeometry({ x: 1, y: 1 }, { x: 4, y: 1 })).toMatchObject({
      length: 3,
      rotationDegrees: 0,
    });
  });
});
