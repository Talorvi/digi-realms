import type {
  MySpeciesJournalEntry,
  MyTechniqueJournalEntry,
  SharedTechniqueSchool,
} from '@digital-realms/contracts';

export type JournalTab = 'species' | 'techniques' | 'partners' | 'player';
export type JournalFamilyKey = 'pulseglass' | 'underbloom';

export interface JournalFamilyDefinition {
  readonly key: JournalFamilyKey;
  readonly displayName: string;
  readonly eyebrow: string;
  readonly summary: string;
  readonly motif: string;
}

export interface JournalCreatureEntry extends MySpeciesJournalEntry {
  readonly family: JournalFamilyKey;
}

export interface JournalTechniqueEntry extends MyTechniqueJournalEntry {
  readonly school: SharedTechniqueSchool;
}

export const journalFamilies: readonly JournalFamilyDefinition[] = Object.freeze([
  {
    key: 'pulseglass',
    displayName: 'Pulseglass Family',
    eyebrow: 'First field archive',
    summary:
      'A family shaped by warmth, pressure, protection, adaptation, and the way a partner answers its surroundings.',
    motif: 'Broken ring · three-beat rhythm',
  },
  {
    key: 'underbloom',
    displayName: 'Underbloom Covenant',
    eyebrow: 'Fungal field archive',
    summary:
      'Forest-floor organisms that turn decay, shelter, exchange, and patient observation into new forms of life.',
    motif: 'Hyphae · layered caps · renewal',
  },
]);

export const journalStageOrder = Object.freeze([
  'Egg',
  'Fresh',
  'In-Training',
  'Rookie',
  'Champion',
  'Ultimate',
  'Mega',
] as const);

export const evolutionTreeStageOrder = Object.freeze(
  journalStageOrder.filter((stage) => stage !== 'Egg'),
);

const underbloomPreviewKeys = new Set([
  'species.sporeling',
  'species.mosscap',
  'species.lichenback',
  'species.rotward',
  'species.bracketusk',
  'species.mycoforger',
]);

export function familyForSpecies(speciesKey: string): JournalFamilyKey {
  return underbloomPreviewKeys.has(speciesKey) ? 'underbloom' : 'pulseglass';
}

export function toJournalCreature(entry: MySpeciesJournalEntry): JournalCreatureEntry {
  return Object.freeze({
    ...entry,
    family: familyForSpecies(entry.speciesKey),
  });
}

export function schoolForTechnique(techniqueKey: string): SharedTechniqueSchool {
  const schools: readonly SharedTechniqueSchool[] = [
    'body',
    'ember',
    'current',
    'gale',
    'stone',
    'bloom',
    'venom',
    'resonance',
  ];

  return schools.find((school) => techniqueKey.includes(`.${school}.`)) ?? 'body';
}

export function toJournalTechnique(entry: MyTechniqueJournalEntry): JournalTechniqueEntry {
  return Object.freeze({ ...entry, school: schoolForTechnique(entry.techniqueKey) });
}

export function formatKey(value: string | null): string {
  if (!value) return 'No route recorded';
  const tail = value.split('.').at(-1) ?? value;
  return tail
    .replaceAll('_', ' ')
    .replaceAll('-', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function stageIndex(stage: string): number {
  const index = journalStageOrder.findIndex((candidate) => candidate === stage);
  return index === -1 ? journalStageOrder.length : index;
}

export const techniqueSchoolCopy: Readonly<
  Record<SharedTechniqueSchool, { readonly label: string; readonly summary: string }>
> = Object.freeze({
  body: {
    label: 'Body',
    summary: 'Direct contact, physical pressure, challenge, and decisive momentum.',
  },
  ember: {
    label: 'Ember',
    summary: 'Heat, burning pressure, explosive openings, and reactive protection.',
  },
  current: {
    label: 'Current',
    summary: 'Flow, pressure, recovery, slowing control, and resource movement.',
  },
  gale: {
    label: 'Gale',
    summary: 'Priority, mobility, accuracy control, and rapid team repositioning.',
  },
  stone: {
    label: 'Stone',
    summary: 'Armour, impact, terrain stability, stagger, and structural control.',
  },
  bloom: {
    label: 'Bloom',
    summary: 'Growth, roots, spores, restoration, and persistent battlefield pressure.',
  },
  venom: {
    label: 'Venom',
    summary: 'Corrosion, toxins, anti-healing, cleansing, and chemical denial.',
  },
  resonance: {
    label: 'Resonance',
    summary: 'Energy disruption, vibration, barriers, and dangerous shared effects.',
  },
});
