import { describe, expect, it } from 'vitest';

import {
  buildPartnerArchive,
  buildSpeciesJournal,
  buildTechniqueJournal,
  type CollectionFormObservation,
  type CollectionPetSnapshot,
  type CollectionTechniqueObservation,
} from './index.js';

const forms: readonly CollectionFormObservation[] = [
  {
    id: 'pet-1:0',
    petId: 'pet-1',
    sequence: 0,
    speciesKey: 'species.blinkseed',
    stage: 'Baby',
    enteredAt: 10,
    exitedAt: 20,
    enteredViaRouteKey: null,
  },
  {
    id: 'pet-1:1',
    petId: 'pet-1',
    sequence: 1,
    speciesKey: 'species.pollen',
    stage: 'In-Training',
    enteredAt: 20,
    exitedAt: 30,
    enteredViaRouteKey: 'route.blinkseed.pollen',
  },
  {
    id: 'pet-1:2',
    petId: 'pet-1',
    sequence: 2,
    speciesKey: 'species.cinderlyn',
    stage: 'Rookie',
    enteredAt: 30,
    exitedAt: null,
    enteredViaRouteKey: 'route.pollen.cinderlyn',
  },
];

const pets: readonly CollectionPetSnapshot[] = [
  {
    petId: 'pet-1',
    nickname: null,
    speciesKey: 'species.cinderlyn',
    stage: 'Rookie',
    status: 'active',
    bornAt: 10,
    active: true,
  },
];

const techniques: readonly CollectionTechniqueObservation[] = [
  {
    id: 'pet-1:ember',
    petId: 'pet-1',
    techniqueKey: 'technique.cinderlyn.ember_packet',
    source: 'evolution',
    unlockLevel: null,
    learnedAt: 30,
  },
  {
    id: 'pet-1:pounce',
    petId: 'pet-1',
    techniqueKey: 'technique.cinderlyn.relay_pounce',
    source: 'level_unlock',
    unlockLevel: 3,
    learnedAt: 40,
  },
];

describe('collection journal projections', () => {
  it('builds discovered species without inventing hidden entries', () => {
    expect(buildSpeciesJournal(forms, pets)).toEqual([
      expect.objectContaining({
        speciesKey: 'species.blinkseed',
        discoveryState: 'hatched',
        raisedPartnerCount: 1,
        currentPartnerCount: 0,
      }),
      expect.objectContaining({
        speciesKey: 'species.pollen',
        discoveryState: 'evolved',
        discoveredRouteKeys: ['route.blinkseed.pollen'],
      }),
      expect.objectContaining({
        speciesKey: 'species.cinderlyn',
        discoveryState: 'evolved',
        currentPartnerCount: 1,
      }),
    ]);
  });

  it('aggregates only learned techniques and preserves their source', () => {
    expect(buildTechniqueJournal(techniques, 'pet-1')).toEqual([
      expect.objectContaining({
        techniqueKey: 'technique.cinderlyn.ember_packet',
        activePartnerKnows: true,
        learnedViaEvolution: true,
        earliestUnlockLevel: null,
      }),
      expect.objectContaining({
        techniqueKey: 'technique.cinderlyn.relay_pounce',
        learnedViaLevel: true,
        earliestUnlockLevel: 3,
      }),
    ]);
  });

  it('builds a private partner archive from authoritative histories', () => {
    expect(
      buildPartnerArchive({
        pets,
        forms,
        techniques,
        progression: [{ petId: 'pet-1', experience: 300, level: 3 }],
        battles: [{ id: 'battle-1', petId: 'pet-1' }],
      }),
    ).toEqual([
      expect.objectContaining({
        petId: 'pet-1',
        speciesKey: 'species.cinderlyn',
        formCount: 3,
        discoveredRouteCount: 2,
        knownTechniqueCount: 2,
        practiceBattleCount: 1,
        experience: 300,
        level: 3,
      }),
    ]);
  });
});
