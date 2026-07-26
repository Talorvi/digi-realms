import { describe, expect, it } from 'vitest';

import {
  resolveSharedTechniqueAvailability,
  validateSharedTechniqueGrant,
} from './shared-techniques.js';

describe('shared technique availability', () => {
  it('grants account ownership and materializes compatible knowledge without equipping', () => {
    expect(
      resolveSharedTechniqueAvailability({
        definitionReleased: true,
        accountUnlocked: false,
        partnerKnows: false,
        compatible: true,
        equipped: false,
        formatAllowed: true,
        grantRequested: true,
      }),
    ).toEqual({
      state: 'known',
      shouldGrantAccountUnlock: true,
      shouldMaterializeKnowledge: true,
      canEquip: true,
    });
  });

  it('does not grant ownership while only resolving a public view', () => {
    expect(
      resolveSharedTechniqueAvailability({
        definitionReleased: true,
        accountUnlocked: false,
        partnerKnows: false,
        compatible: true,
        equipped: false,
        formatAllowed: true,
      }),
    ).toEqual({
      state: 'locked',
      shouldGrantAccountUnlock: false,
      shouldMaterializeKnowledge: false,
      canEquip: false,
    });
  });

  it('preserves known knowledge as dormant after compatibility changes', () => {
    expect(
      resolveSharedTechniqueAvailability({
        definitionReleased: true,
        accountUnlocked: true,
        partnerKnows: true,
        compatible: false,
        equipped: false,
        formatAllowed: true,
      }),
    ).toMatchObject({ state: 'dormant', canEquip: false });
  });

  it('validates released compatibility before a grant', () => {
    const key = 'technique.shared.gale.wind_slice';
    expect(() =>
      validateSharedTechniqueGrant({
        techniqueKey: key,
        compatibleTechniqueKeys: new Set([key]),
        releasedTechniqueKeys: new Set([key]),
      }),
    ).not.toThrow();
    expect(() =>
      validateSharedTechniqueGrant({
        techniqueKey: key,
        compatibleTechniqueKeys: new Set(),
        releasedTechniqueKeys: new Set([key]),
      }),
    ).toThrow('combat.shared_technique.incompatible');
  });
});
