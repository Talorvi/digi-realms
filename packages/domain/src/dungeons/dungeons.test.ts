import { describe, expect, it } from 'vitest';

import {
  DUNGEON_DEFINITIONS,
  dungeonFormatLabel,
  requireDungeonDefinition,
  resolveDungeonAttemptAfterFloor,
} from './index.js';

describe('First Reach dungeon definitions', () => {
  it('keeps every floor inside the production team-combat limits', () => {
    expect(DUNGEON_DEFINITIONS).toHaveLength(7);
    for (const dungeon of DUNGEON_DEFINITIONS) {
      expect(dungeon.floors.length).toBeGreaterThan(0);
      dungeon.floors.forEach((floor, index) => {
        expect(floor.ordinal).toBe(index + 1);
        expect([1, 2, 4]).toContain(floor.playerCombatantCount);
        expect(floor.enemies.length).toBeGreaterThanOrEqual(1);
        expect(floor.enemies.length).toBeLessThanOrEqual(16);
        expect(floor.playerCombatantCount + floor.enemies.length).toBeLessThanOrEqual(20);
      });
    }
  });

  it('keeps the tutorial short and exposes the maximum 4v16 format only in the capstone', () => {
    const tutorial = requireDungeonDefinition('dungeon.nova_nest.underlodge_trial');
    expect(tutorial.floors).toHaveLength(3);
    expect(tutorial.floors.every((floor) => floor.playerCombatantCount === 1)).toBe(true);

    const capstone = requireDungeonDefinition('dungeon.windscar.stormsplit_crown');
    expect(dungeonFormatLabel(capstone.floors.at(-1)!)).toBe('4v16');
  });

  it('saves the next floor after victory and resets the whole attempt after defeat', () => {
    const dungeon = requireDungeonDefinition('dungeon.nova_nest.underlodge_trial');
    const floorOneWin = resolveDungeonAttemptAfterFloor(
      dungeon,
      {
        attemptNumber: 1,
        nextFloorOrdinal: 1,
        highestFloorCompleted: 0,
        clearCount: 0,
        firstClearCompleted: false,
      },
      1,
      true,
    );
    expect(floorOneWin).toMatchObject({
      completed: false,
      nextFloorOrdinal: 2,
      highestFloorCompleted: 1,
      attemptNumber: 1,
    });

    const loss = resolveDungeonAttemptAfterFloor(dungeon, floorOneWin, 2, false);
    expect(loss).toMatchObject({
      reset: true,
      nextFloorOrdinal: 1,
      highestFloorCompleted: 0,
      attemptNumber: 2,
      clearCount: 0,
    });
  });

  it('marks a complete clear and preserves repeat-clear state', () => {
    const dungeon = requireDungeonDefinition('dungeon.nova_nest.underlodge_trial');
    const completed = resolveDungeonAttemptAfterFloor(
      dungeon,
      {
        attemptNumber: 4,
        nextFloorOrdinal: 3,
        highestFloorCompleted: 2,
        clearCount: 1,
        firstClearCompleted: true,
      },
      3,
      true,
    );
    expect(completed).toMatchObject({
      completed: true,
      nextFloorOrdinal: 1,
      highestFloorCompleted: 3,
      clearCount: 2,
      firstClearCompleted: true,
      attemptNumber: 4,
    });
  });
});
