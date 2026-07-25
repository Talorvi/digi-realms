import { DomainInvariantError } from '../common/errors.js';

export interface CollectionFormObservation {
  readonly id: string;
  readonly petId: string;
  readonly sequence: number;
  readonly speciesKey: string;
  readonly stage: string;
  readonly enteredAt: number;
  readonly exitedAt: number | null;
  readonly enteredViaRouteKey: string | null;
}

export interface CollectionTechniqueObservation {
  readonly id: string;
  readonly petId: string;
  readonly techniqueKey: string;
  readonly source: 'evolution' | 'level_unlock' | 'migration_backfill';
  readonly unlockLevel: number | null;
  readonly learnedAt: number;
}

export interface CollectionPetSnapshot {
  readonly petId: string;
  readonly nickname: string | null;
  readonly speciesKey: string;
  readonly stage: string;
  readonly status: string;
  readonly bornAt: number;
  readonly active: boolean;
}

export interface CollectionProgressionSnapshot {
  readonly petId: string;
  readonly experience: number;
  readonly level: number;
}

export interface CollectionBattleObservation {
  readonly id: string;
  readonly petId: string;
}

export interface SpeciesJournalEntry {
  readonly speciesKey: string;
  readonly stage: string;
  readonly discoveryState: 'hatched' | 'evolved';
  readonly firstDiscoveredAt: number;
  readonly lastDiscoveredAt: number;
  readonly formVisitCount: number;
  readonly raisedPartnerCount: number;
  readonly currentPartnerCount: number;
  readonly discoveredRouteKeys: readonly string[];
}

export interface TechniqueJournalEntry {
  readonly techniqueKey: string;
  readonly firstLearnedAt: number;
  readonly lastLearnedAt: number;
  readonly knownPartnerCount: number;
  readonly activePartnerKnows: boolean;
  readonly learnedViaEvolution: boolean;
  readonly learnedViaLevel: boolean;
  readonly learnedViaBackfill: boolean;
  readonly earliestUnlockLevel: number | null;
}

export interface PartnerArchiveEntry {
  readonly petId: string;
  readonly nickname: string | null;
  readonly speciesKey: string;
  readonly stage: string;
  readonly status: string;
  readonly bornAt: number;
  readonly active: boolean;
  readonly firstFormAt: number;
  readonly lastFormAt: number;
  readonly formCount: number;
  readonly discoveredRouteCount: number;
  readonly knownTechniqueCount: number;
  readonly practiceBattleCount: number;
  readonly experience: number;
  readonly level: number;
}

function assertNonNegativeInteger(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new DomainInvariantError('collection.invalid_number', `${label} must be non-negative`);
  }
}

export function buildSpeciesJournal(
  forms: readonly CollectionFormObservation[],
  pets: readonly CollectionPetSnapshot[],
): readonly SpeciesJournalEntry[] {
  const currentSpeciesByPet = new Map(pets.map((pet) => [pet.petId, pet.speciesKey]));
  const groups = new Map<string, CollectionFormObservation[]>();
  for (const form of forms) {
    assertNonNegativeInteger(form.sequence, `${form.id}.sequence`);
    const group = groups.get(form.speciesKey) ?? [];
    group.push(form);
    groups.set(form.speciesKey, group);
  }

  return Object.freeze(
    [...groups.entries()]
      .map(([speciesKey, observations]) => {
        const sorted = [...observations].sort(
          (left, right) => left.enteredAt - right.enteredAt || left.id.localeCompare(right.id),
        );
        const first = sorted[0];
        const last = sorted.at(-1);
        if (!first || !last) {
          throw new DomainInvariantError(
            'collection.empty_species_group',
            `Species group ${speciesKey} is empty`,
          );
        }
        const petIds = new Set(sorted.map((form) => form.petId));
        const routeKeys = [
          ...new Set(
            sorted.flatMap((form) => (form.enteredViaRouteKey ? [form.enteredViaRouteKey] : [])),
          ),
        ].sort();
        return Object.freeze({
          speciesKey,
          stage: first.stage,
          discoveryState: sorted.some((form) => form.sequence > 0) ? 'evolved' : 'hatched',
          firstDiscoveredAt: first.enteredAt,
          lastDiscoveredAt: last.enteredAt,
          formVisitCount: sorted.length,
          raisedPartnerCount: petIds.size,
          currentPartnerCount: [...petIds].filter(
            (petId) => currentSpeciesByPet.get(petId) === speciesKey,
          ).length,
          discoveredRouteKeys: Object.freeze(routeKeys),
        });
      })
      .sort(
        (left, right) =>
          left.firstDiscoveredAt - right.firstDiscoveredAt ||
          left.speciesKey.localeCompare(right.speciesKey),
      ),
  );
}

export function buildTechniqueJournal(
  observations: readonly CollectionTechniqueObservation[],
  activePetId: string | null,
): readonly TechniqueJournalEntry[] {
  const groups = new Map<string, CollectionTechniqueObservation[]>();
  for (const observation of observations) {
    const group = groups.get(observation.techniqueKey) ?? [];
    group.push(observation);
    groups.set(observation.techniqueKey, group);
  }

  return Object.freeze(
    [...groups.entries()]
      .map(([techniqueKey, entries]) => {
        const sorted = [...entries].sort(
          (left, right) => left.learnedAt - right.learnedAt || left.id.localeCompare(right.id),
        );
        const first = sorted[0];
        const last = sorted.at(-1);
        if (!first || !last) {
          throw new DomainInvariantError(
            'collection.empty_technique_group',
            `Technique group ${techniqueKey} is empty`,
          );
        }
        const unlockLevels = sorted.flatMap((entry) =>
          entry.unlockLevel === null ? [] : [entry.unlockLevel],
        );
        return Object.freeze({
          techniqueKey,
          firstLearnedAt: first.learnedAt,
          lastLearnedAt: last.learnedAt,
          knownPartnerCount: new Set(sorted.map((entry) => entry.petId)).size,
          activePartnerKnows:
            activePetId !== null && sorted.some((entry) => entry.petId === activePetId),
          learnedViaEvolution: sorted.some((entry) => entry.source === 'evolution'),
          learnedViaLevel: sorted.some((entry) => entry.source === 'level_unlock'),
          learnedViaBackfill: sorted.some((entry) => entry.source === 'migration_backfill'),
          earliestUnlockLevel: unlockLevels.length > 0 ? Math.min(...unlockLevels) : null,
        });
      })
      .sort(
        (left, right) =>
          left.firstLearnedAt - right.firstLearnedAt ||
          left.techniqueKey.localeCompare(right.techniqueKey),
      ),
  );
}

export function buildPartnerArchive(input: {
  readonly pets: readonly CollectionPetSnapshot[];
  readonly forms: readonly CollectionFormObservation[];
  readonly techniques: readonly CollectionTechniqueObservation[];
  readonly progression: readonly CollectionProgressionSnapshot[];
  readonly battles: readonly CollectionBattleObservation[];
}): readonly PartnerArchiveEntry[] {
  const progressionByPet = new Map(input.progression.map((entry) => [entry.petId, entry]));
  return Object.freeze(
    input.pets
      .map((pet) => {
        const forms = input.forms
          .filter((form) => form.petId === pet.petId)
          .sort((left, right) => left.sequence - right.sequence);
        const firstForm = forms[0];
        const lastForm = forms.at(-1);
        if (!firstForm || !lastForm) {
          throw new DomainInvariantError(
            'collection.partner_without_form',
            `Partner ${pet.petId} has no form history`,
          );
        }
        const progress = progressionByPet.get(pet.petId);
        return Object.freeze({
          petId: pet.petId,
          nickname: pet.nickname,
          speciesKey: pet.speciesKey,
          stage: pet.stage,
          status: pet.status,
          bornAt: pet.bornAt,
          active: pet.active,
          firstFormAt: firstForm.enteredAt,
          lastFormAt: lastForm.enteredAt,
          formCount: forms.length,
          discoveredRouteCount: new Set(
            forms.flatMap((form) => (form.enteredViaRouteKey ? [form.enteredViaRouteKey] : [])),
          ).size,
          knownTechniqueCount: input.techniques.filter((entry) => entry.petId === pet.petId).length,
          practiceBattleCount: input.battles.filter((entry) => entry.petId === pet.petId).length,
          experience: progress?.experience ?? 0,
          level: progress?.level ?? 1,
        });
      })
      .sort(
        (left, right) =>
          Number(right.active) - Number(left.active) ||
          left.bornAt - right.bornAt ||
          left.petId.localeCompare(right.petId),
      ),
  );
}
