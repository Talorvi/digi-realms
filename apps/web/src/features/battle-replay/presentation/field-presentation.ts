import type { BattleReplayFieldStyle } from '../types';

const fieldStyleByKey: Readonly<Record<string, BattleReplayFieldStyle>> = Object.freeze({
  'field.wildfire': 'wildfire',
  'field.high_tide': 'high_tide',
  'field.stormfront': 'stormfront',
  'field.unstable_ground': 'unstable_ground',
  'field.overgrowth': 'overgrowth',
  'field.miasma': 'miasma',
});

export function resolveBattleFieldStyle(fieldKey: string): BattleReplayFieldStyle {
  return fieldStyleByKey[fieldKey] ?? 'miasma';
}

export function battleFieldDisplayName(fieldKey: string): string {
  return fieldKey
    .split('.')
    .at(-1)!
    .split('_')
    .map((part) => `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`)
    .join(' ');
}
