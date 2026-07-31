import bracketuskSheet from '../../../../../../content/evolution-lines/underbloom-covenant/assets/bracketusk/bracketusk__spritesheet-preview__core-animation-set__v01.png?url';
import lichenbackSheet from '../../../../../../content/evolution-lines/underbloom-covenant/assets/lichenback/lichenback__spritesheet-preview__core-animation-set__v01.png?url';
import mosscapSheet from '../../../../../../content/evolution-lines/underbloom-covenant/assets/mosscap/mosscap__spritesheet-preview__core-animation-set__v01.png?url';
import mycoforgerSheet from '../../../../../../content/evolution-lines/underbloom-covenant/assets/mycoforger/mycoforger__spritesheet-preview__core-animation-set__v01.png?url';
import rotwardSheet from '../../../../../../content/evolution-lines/underbloom-covenant/assets/rotward/rotward__spritesheet-preview__core-animation-set__v01.png?url';
import sporelingSheet from '../../../../../../content/evolution-lines/underbloom-covenant/assets/sporeling/sporeling__spritesheet-preview__core-animation-set__v01.png?url';

import type { BattleReplaySide } from '../types';

export interface BattleSpritePresentation {
  readonly key: string;
  readonly sheetUrl: string;
  readonly label: string;
  readonly scale: number;
  readonly groundOffset: number;
}

const spriteCatalog = Object.freeze([
  Object.freeze({
    key: 'sporeling',
    sheetUrl: sporelingSheet,
    label: 'Sporeling',
    scale: 2.8,
    groundOffset: 8,
  }),
  Object.freeze({
    key: 'mosscap',
    sheetUrl: mosscapSheet,
    label: 'Mosscap',
    scale: 3,
    groundOffset: 6,
  }),
  Object.freeze({
    key: 'lichenback',
    sheetUrl: lichenbackSheet,
    label: 'Lichenback',
    scale: 3.1,
    groundOffset: 4,
  }),
  Object.freeze({
    key: 'rotward',
    sheetUrl: rotwardSheet,
    label: 'Rotward',
    scale: 3.2,
    groundOffset: 2,
  }),
  Object.freeze({
    key: 'bracketusk',
    sheetUrl: bracketuskSheet,
    label: 'Bracketusk',
    scale: 3.15,
    groundOffset: 1,
  }),
  Object.freeze({
    key: 'mycoforger',
    sheetUrl: mycoforgerSheet,
    label: 'Mycoforger',
    scale: 3.2,
    groundOffset: 0,
  }),
] satisfies readonly BattleSpritePresentation[]);

const speciesSpriteKey: Readonly<Record<string, string>> = Object.freeze({
  'species.cinderlyn': 'mosscap',
  'species.mirebit': 'sporeling',
  'species.rampartusk': 'bracketusk',
  'species.patchmire': 'lichenback',
  'species.tidecoil': 'sporeling',
  'species.veilwing': 'mosscap',
  'species.kilnkin': 'rotward',
  'species.gravemaw': 'bracketusk',
  'species.skyribbon': 'lichenback',
  'species.bastiora': 'mycoforger',
  'species.kernox': 'rotward',
  'species.hearthloom': 'mycoforger',
  'species.auralith_sovereign': 'bracketusk',
  'species.kinetarch': 'rotward',
  'species.havenwake': 'mycoforger',
});

function stableHash(value: string): number {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function battleSpriteFor(
  speciesKey: string,
  displayName: string,
  side: BattleReplaySide,
): BattleSpritePresentation {
  const mappedKey = speciesSpriteKey[speciesKey];
  if (mappedKey) return spriteCatalog.find((sprite) => sprite.key === mappedKey)!;
  const offset = side === 'player' ? 0 : 2;
  return spriteCatalog[(stableHash(`${displayName}:${side}`) + offset) % spriteCatalog.length]!;
}
