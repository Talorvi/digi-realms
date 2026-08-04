import type {
  MyPartnerArchiveEntry,
  MySpeciesJournalEntry,
  MyTechniqueJournalEntry,
  SharedTechniqueSchool,
} from '@digital-realms/contracts';

export type JournalTab = 'species' | 'techniques' | 'partners' | 'player';
export type JournalFamilyKey = 'pulseglass' | 'underbloom';
export type JournalResearchState = 'recognized' | 'observed' | 'researched' | 'mastered';

export interface JournalFamilyDefinition {
  readonly key: JournalFamilyKey;
  readonly displayName: string;
  readonly eyebrow: string;
  readonly summary: string;
  readonly motif: string;
}

export interface JournalCreatureEntry extends MySpeciesJournalEntry {
  readonly family: JournalFamilyKey;
  readonly researchState: JournalResearchState;
}

export interface JournalTechniqueEntry extends MyTechniqueJournalEntry {
  readonly school: SharedTechniqueSchool;
}

export interface JournalAchievement {
  readonly key: string;
  readonly title: string;
  readonly description: string;
  readonly category: string;
  readonly progress: number;
  readonly target: number;
  readonly icon: string;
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

export function researchStateFor(entry: MySpeciesJournalEntry): JournalResearchState {
  if (entry.formVisitCount >= 3 && entry.discoveredRouteCount >= 2) return 'mastered';
  if (entry.formVisitCount >= 2 && entry.discoveredRouteCount >= 1) return 'researched';
  if (entry.raisedPartnerCount > 0 || entry.currentPartnerCount > 0) return 'observed';
  return 'recognized';
}

export function toJournalCreature(entry: MySpeciesJournalEntry): JournalCreatureEntry {
  return Object.freeze({
    ...entry,
    family: familyForSpecies(entry.speciesKey),
    researchState: researchStateFor(entry),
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

export function journalAchievements(input: {
  readonly species: readonly JournalCreatureEntry[];
  readonly techniques: readonly JournalTechniqueEntry[];
  readonly partners: readonly MyPartnerArchiveEntry[];
}): readonly JournalAchievement[] {
  const masteredSpecies = input.species.filter(
    (entry) => entry.researchState === 'mastered',
  ).length;
  const routes = input.species.reduce((total, entry) => total + entry.discoveredRouteCount, 0);
  const equipped = input.techniques.filter((entry) => entry.currentlyEquipped).length;
  const battles = input.partners.reduce((total, entry) => total + entry.practiceBattleCount, 0);
  const highestLevel = input.partners.reduce((highest, entry) => Math.max(highest, entry.level), 0);

  return Object.freeze([
    {
      key: 'first-observation',
      title: 'First Observation',
      description: 'Register the first creature in the field journal.',
      category: 'Research',
      progress: Math.min(input.species.length, 1),
      target: 1,
      icon: '◌',
    },
    {
      key: 'branch-reader',
      title: 'Branch Reader',
      description: 'Document five evolution routes across your partners.',
      category: 'Evolution',
      progress: Math.min(routes, 5),
      target: 5,
      icon: '⌁',
    },
    {
      key: 'field-master',
      title: 'Field Master',
      description: 'Raise one species to the mastered research state.',
      category: 'Research',
      progress: Math.min(masteredSpecies, 1),
      target: 1,
      icon: '✦',
    },
    {
      key: 'prepared-partner',
      title: 'Prepared Partner',
      description: 'Equip a complete set of four techniques.',
      category: 'Techniques',
      progress: Math.min(equipped, 4),
      target: 4,
      icon: '◇',
    },
    {
      key: 'practice-notes',
      title: 'Practice Notes',
      description: 'Record ten practice battles in companion histories.',
      category: 'Combat',
      progress: Math.min(battles, 10),
      target: 10,
      icon: '⚔',
    },
    {
      key: 'seasoned-companion',
      title: 'Seasoned Companion',
      description: 'Raise a companion to level five.',
      category: 'Companions',
      progress: Math.min(highestLevel, 5),
      target: 5,
      icon: '▲',
    },
  ]);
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
