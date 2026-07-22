import { describe, expect, it } from 'vitest';

import { summarizeCareEvidence, type CareEvidenceEvent } from './care-evidence.js';

describe('care evidence summary', () => {
  const events: readonly CareEvidenceEvent[] = [
    {
      id: 'event-1',
      formSequence: 0,
      kind: 'feed',
      actionKey: 'food.balanced_meal',
      occurredAt: 100,
    },
    {
      id: 'event-2',
      formSequence: 1,
      kind: 'train',
      actionKey: 'training.pulse_focus',
      occurredAt: 200,
    },
    {
      id: 'event-3',
      formSequence: 1,
      kind: 'clean',
      actionKey: null,
      occurredAt: 300,
    },
    {
      id: 'event-4',
      formSequence: 1,
      kind: 'train',
      actionKey: 'training.pulse_focus',
      occurredAt: 250,
    },
  ];

  it('separates lifetime evidence from the current form', () => {
    expect(summarizeCareEvidence(events, 1)).toEqual({
      lifetimeActionCount: 4,
      currentFormActionCount: 3,
      currentFormFeedCount: 0,
      currentFormTrainingCount: 2,
      currentFormCleaningCount: 1,
      currentFormSleepCount: 0,
      currentFormWakeCount: 0,
      currentFormDistinctActionCount: 2,
      lastActionKind: 'clean',
      lastActionKey: null,
      lastActionAt: 300,
    });
  });

  it('returns a stable empty summary', () => {
    expect(summarizeCareEvidence([], 0)).toEqual({
      lifetimeActionCount: 0,
      currentFormActionCount: 0,
      currentFormFeedCount: 0,
      currentFormTrainingCount: 0,
      currentFormCleaningCount: 0,
      currentFormSleepCount: 0,
      currentFormWakeCount: 0,
      currentFormDistinctActionCount: 0,
      lastActionKind: null,
      lastActionKey: null,
      lastActionAt: null,
    });
  });
});
