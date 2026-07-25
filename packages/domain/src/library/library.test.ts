import { describe, expect, it } from 'vitest';

import {
  assertCanActivatePartner,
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
});
