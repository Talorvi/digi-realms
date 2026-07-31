import { describe, expect, it } from 'vitest';

import {
  assessPartnerLibraryStorageEligibility,
  assertCanActivatePartner,
  assertPartnerCanEnterLibrary,
  beginPartnerFreeze,
  endPartnerFreeze,
  resolveLibraryCapacity,
} from './index.js';

const rules = {
  baseRaisingSlots: 1,
  baseLibrarySlots: 4,
  maximumRaisingSlots: 4,
  maximumLibrarySlots: 16,
  milestones: [
    { key: 'tutorial', raisingSlotsDelta: 1, librarySlotsDelta: 4 },
    { key: 'mega', raisingSlotsDelta: 1, librarySlotsDelta: 4 },
    { key: 'campaign', raisingSlotsDelta: 1, librarySlotsDelta: 4 },
  ],
} as const;

describe('partner library capacity', () => {
  it('resolves the 1→2→3→4 and 4→8→12→16 progression', () => {
    expect(resolveLibraryCapacity(rules, [])).toMatchObject({ raisingSlots: 1, librarySlots: 4 });
    expect(resolveLibraryCapacity(rules, ['tutorial'])).toMatchObject({
      raisingSlots: 2,
      librarySlots: 8,
    });
    expect(resolveLibraryCapacity(rules, ['tutorial', 'mega', 'campaign'])).toMatchObject({
      raisingSlots: 4,
      librarySlots: 16,
    });
  });

  it('rejects activating a partner when all raising slots are occupied', () => {
    expect(() => assertCanActivatePartner(2, 2)).toThrowError(/No raising slot/);
  });

  it('freezes and resumes the partner clock without double-counting', () => {
    const frozen = beginPartnerFreeze({ frozenAt: null, accumulatedFrozenMilliseconds: 50 }, 1000);
    const resumed = endPartnerFreeze(frozen, 1600);
    expect(resumed).toEqual({
      frozenDurationMilliseconds: 600,
      snapshot: { frozenAt: null, accumulatedFrozenMilliseconds: 650 },
    });
  });

  it('allows every healthy non-Egg raising partner to enter storage', () => {
    expect(
      assessPartnerLibraryStorageEligibility({
        stage: 'Fresh',
        partnerStatus: 'active',
        healthStatus: 'healthy',
        injuryStatus: 'healthy',
        mortalityStatus: 'stable',
      }),
    ).toEqual({ eligible: true, blockedReason: null });
  });

  it.each([
    ['Egg', 'active', 'healthy', 'healthy', 'stable', 'egg'],
    ['Rookie', 'active', 'condition', 'healthy', 'stable', 'health_condition'],
    ['Champion', 'active', 'healthy', 'recovering', 'stable', 'injury'],
    ['Ultimate', 'active', 'healthy', 'healthy', 'critical', 'mortality_restriction'],
  ] as const)(
    'blocks storage for %s with reason %s',
    (stage, partnerStatus, healthStatus, injuryStatus, mortalityStatus, blockedReason) => {
      expect(
        assessPartnerLibraryStorageEligibility({
          stage,
          partnerStatus,
          healthStatus,
          injuryStatus,
          mortalityStatus,
        }),
      ).toEqual({ eligible: false, blockedReason });
    },
  );

  it('reports an actionable invariant for active injuries', () => {
    expect(() =>
      assertPartnerCanEnterLibrary({
        stage: 'Rookie',
        partnerStatus: 'active',
        healthStatus: 'healthy',
        injuryStatus: 'untreated',
        mortalityStatus: 'stable',
      }),
    ).toThrowError(/Resolve the active injury/);
  });
});
