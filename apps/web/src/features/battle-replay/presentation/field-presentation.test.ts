import { describe, expect, it } from 'vitest';

import { battleFieldDisplayName, resolveBattleFieldStyle } from './field-presentation';

describe('battlefield presentation', () => {
  it.each([
    ['field.wildfire', 'wildfire'],
    ['field.high_tide', 'high_tide'],
    ['field.stormfront', 'stormfront'],
    ['field.unstable_ground', 'unstable_ground'],
    ['field.overgrowth', 'overgrowth'],
    ['field.miasma', 'miasma'],
  ] as const)('maps %s to %s', (fieldKey, style) => {
    expect(resolveBattleFieldStyle(fieldKey)).toBe(style);
  });

  it('formats stable field keys for the arena label', () => {
    expect(battleFieldDisplayName('field.high_tide')).toBe('High Tide');
  });
});
