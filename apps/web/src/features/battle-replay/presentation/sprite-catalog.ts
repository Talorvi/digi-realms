import type { BattleReplaySide } from '../types';

export type BattleSpritePose =
  'idle' | 'acting' | 'moving' | 'defending' | 'hit' | 'dodge' | 'victory' | 'defeat';

export interface BattleSpriteAnimationDefinition {
  readonly row: number;
  readonly frameCount: number;
  readonly durationMs: number;
  readonly loop: boolean;
}

export interface BattleSpriteAnchor {
  readonly x: number;
  readonly y: number;
}

export interface BattleSpriteAnchors {
  readonly ground: BattleSpriteAnchor;
  readonly hit: BattleSpriteAnchor;
  readonly projectileOrigin: BattleSpriteAnchor;
}

export interface BattleSpritePresentation {
  readonly key: string;
  readonly sheetUrl: string | null;
  readonly label: string;
  readonly sourceKind: 'preview_atlas' | 'runtime_atlas' | 'fallback_silhouette';
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly scale: number;
  readonly groundOffset: number;
  readonly shadowScale: number;
  readonly animations: Readonly<Record<BattleSpritePose, BattleSpriteAnimationDefinition>>;
  readonly anchors: BattleSpriteAnchors;
}

type SheetModule = { readonly default: string };
type SheetLoader = () => Promise<SheetModule>;

interface BattleSpriteProfile extends Omit<BattleSpritePresentation, 'sheetUrl'> {
  readonly loadSheet: SheetLoader;
}

const previewAnimations = Object.freeze({
  idle: Object.freeze({ row: 0, frameCount: 8, durationMs: 880, loop: true }),
  moving: Object.freeze({ row: 1, frameCount: 8, durationMs: 720, loop: true }),
  defeat: Object.freeze({ row: 2, frameCount: 8, durationMs: 900, loop: false }),
  defending: Object.freeze({ row: 3, frameCount: 8, durationMs: 920, loop: true }),
  acting: Object.freeze({ row: 4, frameCount: 8, durationMs: 760, loop: false }),
  victory: Object.freeze({ row: 5, frameCount: 8, durationMs: 980, loop: true }),
  hit: Object.freeze({ row: 6, frameCount: 8, durationMs: 620, loop: false }),
  dodge: Object.freeze({ row: 1, frameCount: 8, durationMs: 720, loop: false }),
} satisfies Readonly<Record<BattleSpritePose, BattleSpriteAnimationDefinition>>);

function previewProfile(input: {
  readonly key: string;
  readonly label: string;
  readonly scale: number;
  readonly groundOffset: number;
  readonly shadowScale: number;
  readonly anchors: BattleSpriteAnchors;
  readonly loadSheet: SheetLoader;
}): BattleSpriteProfile {
  return Object.freeze({
    ...input,
    sourceKind: 'preview_atlas',
    frameWidth: 64,
    frameHeight: 64,
    animations: previewAnimations,
  });
}

const spriteProfiles = Object.freeze([
  previewProfile({
    key: 'sporeling',
    label: 'Sporeling',
    scale: 2.8,
    groundOffset: 8,
    shadowScale: 0.78,
    anchors: Object.freeze({
      ground: Object.freeze({ x: 0.5, y: 0.86 }),
      hit: Object.freeze({ x: 0.53, y: 0.48 }),
      projectileOrigin: Object.freeze({ x: 0.68, y: 0.4 }),
    }),
    loadSheet: () =>
      import('../../../../../../content/evolution-lines/underbloom-covenant/assets/sporeling/sporeling__spritesheet-preview__core-animation-set__v01.png?url'),
  }),
  previewProfile({
    key: 'mosscap',
    label: 'Mosscap',
    scale: 3,
    groundOffset: 6,
    shadowScale: 0.84,
    anchors: Object.freeze({
      ground: Object.freeze({ x: 0.5, y: 0.87 }),
      hit: Object.freeze({ x: 0.5, y: 0.46 }),
      projectileOrigin: Object.freeze({ x: 0.7, y: 0.38 }),
    }),
    loadSheet: () =>
      import('../../../../../../content/evolution-lines/underbloom-covenant/assets/mosscap/mosscap__spritesheet-preview__core-animation-set__v01.png?url'),
  }),
  previewProfile({
    key: 'lichenback',
    label: 'Lichenback',
    scale: 3.1,
    groundOffset: 4,
    shadowScale: 0.95,
    anchors: Object.freeze({
      ground: Object.freeze({ x: 0.5, y: 0.9 }),
      hit: Object.freeze({ x: 0.5, y: 0.52 }),
      projectileOrigin: Object.freeze({ x: 0.68, y: 0.42 }),
    }),
    loadSheet: () =>
      import('../../../../../../content/evolution-lines/underbloom-covenant/assets/lichenback/lichenback__spritesheet-preview__core-animation-set__v01.png?url'),
  }),
  previewProfile({
    key: 'rotward',
    label: 'Rotward',
    scale: 3.2,
    groundOffset: 2,
    shadowScale: 0.88,
    anchors: Object.freeze({
      ground: Object.freeze({ x: 0.5, y: 0.92 }),
      hit: Object.freeze({ x: 0.48, y: 0.44 }),
      projectileOrigin: Object.freeze({ x: 0.72, y: 0.34 }),
    }),
    loadSheet: () =>
      import('../../../../../../content/evolution-lines/underbloom-covenant/assets/rotward/rotward__spritesheet-preview__core-animation-set__v01.png?url'),
  }),
  previewProfile({
    key: 'bracketusk',
    label: 'Bracketusk',
    scale: 3.15,
    groundOffset: 1,
    shadowScale: 1.05,
    anchors: Object.freeze({
      ground: Object.freeze({ x: 0.5, y: 0.93 }),
      hit: Object.freeze({ x: 0.48, y: 0.5 }),
      projectileOrigin: Object.freeze({ x: 0.67, y: 0.4 }),
    }),
    loadSheet: () =>
      import('../../../../../../content/evolution-lines/underbloom-covenant/assets/bracketusk/bracketusk__spritesheet-preview__core-animation-set__v01.png?url'),
  }),
  previewProfile({
    key: 'mycoforger',
    label: 'Mycoforger',
    scale: 3.2,
    groundOffset: 0,
    shadowScale: 1,
    anchors: Object.freeze({
      ground: Object.freeze({ x: 0.5, y: 0.94 }),
      hit: Object.freeze({ x: 0.5, y: 0.43 }),
      projectileOrigin: Object.freeze({ x: 0.7, y: 0.32 }),
    }),
    loadSheet: () =>
      import('../../../../../../content/evolution-lines/underbloom-covenant/assets/mycoforger/mycoforger__spritesheet-preview__core-animation-set__v01.png?url'),
  }),
] satisfies readonly BattleSpriteProfile[]);

const spriteProfileByKey = new Map(spriteProfiles.map((profile) => [profile.key, profile]));
const spriteLoadCache = new Map<string, Promise<BattleSpritePresentation>>();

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

function profileFor(
  speciesKey: string,
  displayName: string,
  side: BattleReplaySide,
): BattleSpriteProfile {
  const mappedKey = speciesSpriteKey[speciesKey];
  if (mappedKey) return spriteProfileByKey.get(mappedKey)!;
  const offset = side === 'player' ? 0 : 2;
  return spriteProfiles[(stableHash(`${displayName}:${side}`) + offset) % spriteProfiles.length]!;
}

function fallbackPresentation(profile: BattleSpriteProfile): BattleSpritePresentation {
  const { loadSheet, ...presentation } = profile;
  void loadSheet;
  return Object.freeze({
    ...presentation,
    sheetUrl: null,
    sourceKind: 'fallback_silhouette',
  });
}

export function battleSpriteDescriptorFor(
  speciesKey: string,
  displayName: string,
  side: BattleReplaySide,
): Omit<BattleSpritePresentation, 'sheetUrl'> {
  const { loadSheet, ...presentation } = profileFor(speciesKey, displayName, side);
  void loadSheet;
  return Object.freeze({ ...presentation });
}

export function battleSpriteFor(
  speciesKey: string,
  displayName: string,
  side: BattleReplaySide,
): BattleSpritePresentation {
  return Object.freeze({
    ...battleSpriteDescriptorFor(speciesKey, displayName, side),
    sheetUrl: null,
  });
}

export async function loadBattleSpriteByKey(key: string): Promise<BattleSpritePresentation> {
  const profile = spriteProfileByKey.get(key);
  if (!profile) {
    throw new Error(`Unknown battle sprite profile: ${key}`);
  }
  const cached = spriteLoadCache.get(profile.key);
  if (cached) return cached;

  const loading = profile
    .loadSheet()
    .then((module) => {
      const { loadSheet, ...presentation } = profile;
      void loadSheet;
      return Object.freeze({ ...presentation, sheetUrl: module.default });
    })
    .catch(() => fallbackPresentation(profile));
  spriteLoadCache.set(profile.key, loading);
  return loading;
}

export async function loadBattleSprite(
  speciesKey: string,
  displayName: string,
  side: BattleReplaySide,
): Promise<BattleSpritePresentation> {
  const profile = profileFor(speciesKey, displayName, side);
  return loadBattleSpriteByKey(profile.key);
}

export function spriteAnimationFor(
  sprite: BattleSpritePresentation,
  pose: BattleSpritePose,
): BattleSpriteAnimationDefinition {
  return sprite.animations[pose] ?? sprite.animations.idle;
}
