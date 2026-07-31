import { describe, expect, it } from 'vitest';

import {
  applyDigestion,
  clearSanitationPressure,
  createPartnerDigestiveSnapshot,
  deriveSanitationSnapshot,
  deriveSanitationSnapshotFromFreshness,
  resolveWasteSpawn,
  wasteFreshness,
  wasteSpawnDelaySeconds,
  type WasteRules,
} from './waste.js';

const rules: WasteRules = {
  digestionThresholdUnits: 250,
  maximumVisibleWasteItems: 3,
  spawnDelayMinimumSeconds: 3600,
  spawnDelayMaximumSeconds: 10_800,
  staleAfterSeconds: 14_400,
  decomposingAfterSeconds: 43_200,
  hygieneDecayMultiplierMilli: { clean: 1000, watch: 1000, dirty: 1250, hazardous: 1500 },
  moodDecayPerHour: { clean: 0, watch: 0, dirty: -250, hazardous: -750 },
};

describe('terrarium waste and sanitation', () => {
  it('turns digestion units into bounded pending waste', () => {
    const result = applyDigestion(createPartnerDigestiveSnapshot(), 640, rules);
    expect(result.newlyPendingWasteCount).toBe(2);
    expect(result.snapshot).toMatchObject({
      digestionUnits: 140,
      pendingWasteCount: 2,
      revision: 1,
    });
  });

  it('spawns visible waste until the terrarium limit and then records overflow pressure', () => {
    const digested = applyDigestion(createPartnerDigestiveSnapshot(), 500, rules).snapshot;
    const visible = resolveWasteSpawn(digested, 2, rules);
    const overflow = resolveWasteSpawn(visible.snapshot, 3, rules);
    expect(visible).toMatchObject({ spawned: true, overflowed: false, sequence: 1 });
    expect(overflow).toMatchObject({ spawned: false, overflowed: true, sequence: null });
    expect(clearSanitationPressure(overflow.snapshot).overflowPressure).toBe(0);
  });

  it('ages waste and derives increasingly severe sanitation states offline', () => {
    expect(wasteFreshness(0, 14_400_000, rules)).toBe('stale');
    expect(wasteFreshness(0, 43_200_000, rules)).toBe('decomposing');
    expect(deriveSanitationSnapshot([{ spawnedAt: 0 }], 0, 1_000, rules).state).toBe('watch');
    expect(
      deriveSanitationSnapshot([{ spawnedAt: 0 }, { spawnedAt: 1_000 }], 0, 20_000_000, rules),
    ).toMatchObject({ state: 'dirty', hygieneDecayMultiplierMilli: 1250 });
    expect(deriveSanitationSnapshot([{ spawnedAt: 0 }], 0, 50_000_000, rules)).toMatchObject({
      state: 'hazardous',
      decomposingWasteCount: 1,
      moodDecayPerHour: -750,
    });
    expect(deriveSanitationSnapshotFromFreshness(['fresh', 'stale'], 0, rules)).toMatchObject({
      state: 'dirty',
      activeWasteCount: 2,
      staleWasteCount: 1,
    });
  });

  it('maps an authoritative permille roll into the configured delay', () => {
    expect(wasteSpawnDelaySeconds(0, rules)).toBe(3600);
    expect(wasteSpawnDelaySeconds(999, rules)).toBe(10_800);
  });
});
