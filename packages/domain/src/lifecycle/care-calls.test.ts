import { describe, expect, it } from 'vitest';

import {
  createCareCallLifecycle,
  reconcileCareCallLifecycle,
  resolveOldestCareCall,
  summarizeCareCalls,
  type CareCallScheduleDefinition,
} from './care-calls.js';

const firstCall: CareCallScheduleDefinition = {
  key: 'care_call.pollen.first_reply',
  displayName: 'First reply',
  summary: 'Pollen listens.',
  availableAfterSeconds: 0,
  graceSeconds: 300,
  resolutionKinds: ['train', 'feed'],
  bondEventKey: 'bond.care_call.timely_response',
  canGenerateCareMistake: false,
};

const followupCall: CareCallScheduleDefinition = {
  ...firstCall,
  key: 'care_call.pollen.followup_reply',
  displayName: 'Follow-up reply',
  availableAfterSeconds: 300,
};

describe('care-call lifecycle', () => {
  it('creates deterministic offered and scheduled calls from form entry', () => {
    const first = createCareCallLifecycle(firstCall, 1, 1_000);
    const followup = createCareCallLifecycle(followupCall, 1, 1_000);

    expect(first).toMatchObject({
      status: 'offered',
      availableAt: 1_000,
      graceDeadline: 301_000,
      resolvedAt: null,
    });
    expect(followup).toMatchObject({
      status: 'scheduled',
      availableAt: 301_000,
      graceDeadline: 601_000,
    });
  });

  it('promotes scheduled calls and expires them only after the grace deadline', () => {
    const scheduled = createCareCallLifecycle(followupCall, 1, 1_000);

    expect(reconcileCareCallLifecycle(scheduled, 300_999).status).toBe('scheduled');
    expect(reconcileCareCallLifecycle(scheduled, 301_000).status).toBe('offered');
    expect(reconcileCareCallLifecycle(scheduled, 601_000).status).toBe('offered');
    expect(reconcileCareCallLifecycle(scheduled, 601_001).status).toBe('expired');
  });

  it('resolves only the oldest due compatible call for one action', () => {
    const calls = [
      createCareCallLifecycle(firstCall, 1, 1_000),
      createCareCallLifecycle({ ...followupCall, availableAfterSeconds: 0 }, 1, 1_000),
    ];
    const result = resolveOldestCareCall(calls, {
      now: 2_000,
      commandId: 'COMMAND-1',
      kind: 'train',
      actionKey: 'training.signal_chase',
    });

    expect(result.resolvedCall?.callKey).toBe('care_call.pollen.first_reply');
    expect(result.resolvedCall).toMatchObject({
      status: 'resolved',
      resolutionCommandId: 'command-1',
      resolutionKind: 'train',
      resolutionActionKey: 'training.signal_chase',
    });
    expect(result.calls.filter((call) => call.status === 'resolved')).toHaveLength(1);
  });

  it('prioritizes a care-mistake call over older informational calls', () => {
    const calls = [
      createCareCallLifecycle(firstCall, 1, 1_000),
      createCareCallLifecycle(
        {
          ...firstCall,
          key: 'care_call.universal.hunger',
          canGenerateCareMistake: true,
          mistakeKind: 'hunger',
        },
        1,
        2_000,
      ),
    ];
    const result = resolveOldestCareCall(calls, {
      now: 3_000,
      commandId: 'command-urgent',
      kind: 'feed',
      actionKey: 'food.balanced_meal',
    });

    expect(result.resolvedCall?.callKey).toBe('care_call.universal.hunger');
  });

  it('requires a configured restorative action for exhaustion calls', () => {
    const exhaustion = createCareCallLifecycle(
      {
        ...firstCall,
        key: 'care_call.universal.strength',
        canGenerateCareMistake: true,
        mistakeKind: 'exhaustion',
        resolutionKinds: ['feed', 'sleep'],
        resolutionActionKeys: ['food.balanced_meal', 'routine.prepare_for_sleep'],
        repeatPolicy: 'while_need_unresolved',
        repeatAfterSeconds: 3_600,
        maximumMistakesPerActiveWindow: 3,
      },
      1,
      1_000,
    );
    const weakFood = resolveOldestCareCall([exhaustion], {
      now: 2_000,
      commandId: 'command-treat',
      kind: 'feed',
      actionKey: 'food.comfort_treat',
    });
    const restorativeFood = resolveOldestCareCall([exhaustion], {
      now: 2_000,
      commandId: 'command-meal',
      kind: 'feed',
      actionKey: 'food.balanced_meal',
    });

    expect(weakFood.resolvedCall).toBeNull();
    expect(restorativeFood.resolvedCall?.mistakeKind).toBe('exhaustion');
    expect(restorativeFood.resolvedCall?.repeatPolicy).toBe('while_need_unresolved');
  });

  it('does not resolve a late or incompatible call', () => {
    const offered = createCareCallLifecycle(firstCall, 1, 1_000);
    const incompatible = resolveOldestCareCall([offered], {
      now: 2_000,
      commandId: 'command-1',
      kind: 'clean',
      actionKey: null,
    });
    const late = resolveOldestCareCall([offered], {
      now: 301_001,
      commandId: 'command-2',
      kind: 'train',
      actionKey: 'training.signal_chase',
    });

    expect(incompatible.resolvedCall).toBeNull();
    expect(incompatible.calls[0]?.status).toBe('offered');
    expect(late.resolvedCall).toBeNull();
    expect(late.calls[0]?.status).toBe('expired');
  });

  it('summarizes bounded response consistency without care-mistake penalties', () => {
    const first = createCareCallLifecycle(firstCall, 1, 1_000);
    const second = createCareCallLifecycle(followupCall, 1, 1_000);
    const resolved = resolveOldestCareCall([first, second], {
      now: 2_000,
      commandId: 'command-1',
      kind: 'feed',
      actionKey: 'food.balanced_meal',
    });

    expect(summarizeCareCalls(resolved.calls)).toEqual({
      totalCount: 2,
      scheduledCount: 1,
      offeredCount: 0,
      resolvedCount: 1,
      expiredCount: 0,
      unresolvedCount: 1,
      responseConsistency: 0.5,
    });
    expect(resolved.resolvedCall?.canGenerateCareMistake).toBe(false);
  });
});
