export const careEvidenceKinds = ['feed', 'train', 'clean', 'sleep', 'wake'] as const;

export type CareEvidenceKind = (typeof careEvidenceKinds)[number];

export interface CareEvidenceEvent {
  readonly id: string;
  readonly formSequence: number;
  readonly kind: CareEvidenceKind;
  readonly actionKey: string | null;
  readonly occurredAt: number;
}

export interface CareEvidenceSummary {
  readonly lifetimeActionCount: number;
  readonly currentFormActionCount: number;
  readonly currentFormFeedCount: number;
  readonly currentFormTrainingCount: number;
  readonly currentFormCleaningCount: number;
  readonly currentFormSleepCount: number;
  readonly currentFormWakeCount: number;
  readonly currentFormDistinctActionCount: number;
  readonly lastActionKind: CareEvidenceKind | null;
  readonly lastActionKey: string | null;
  readonly lastActionAt: number | null;
}

export function summarizeCareEvidence(
  events: readonly CareEvidenceEvent[],
  currentFormSequence: number,
): CareEvidenceSummary {
  const currentFormEvents = events.filter((event) => event.formSequence === currentFormSequence);
  const distinctActions = new Set(
    currentFormEvents.map((event) => event.actionKey ?? `care.${event.kind}`),
  );
  const lastEvent = events.reduce<CareEvidenceEvent | null>((latest, event) => {
    if (!latest || event.occurredAt > latest.occurredAt) return event;
    if (event.occurredAt === latest.occurredAt && event.id > latest.id) return event;
    return latest;
  }, null);

  return Object.freeze({
    lifetimeActionCount: events.length,
    currentFormActionCount: currentFormEvents.length,
    currentFormFeedCount: currentFormEvents.filter((event) => event.kind === 'feed').length,
    currentFormTrainingCount: currentFormEvents.filter((event) => event.kind === 'train').length,
    currentFormCleaningCount: currentFormEvents.filter((event) => event.kind === 'clean').length,
    currentFormSleepCount: currentFormEvents.filter((event) => event.kind === 'sleep').length,
    currentFormWakeCount: currentFormEvents.filter((event) => event.kind === 'wake').length,
    currentFormDistinctActionCount: distinctActions.size,
    lastActionKind: lastEvent?.kind ?? null,
    lastActionKey: lastEvent?.actionKey ?? null,
    lastActionAt: lastEvent?.occurredAt ?? null,
  });
}
