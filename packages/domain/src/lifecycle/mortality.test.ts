import { describe, expect, it } from 'vitest';

import {
  acknowledgeCriticalNotice,
  addRescuePoints,
  advancePartnerBiologicalAge,
  captureFrailCareMistakeBaseline,
  createPartnerMortalitySnapshot,
  enterCriticalMortalityState,
  evaluateMortalityTrigger,
  legacyEggEligible,
  reconcileMortalityDeadline,
  recordConditionEpisode,
  recordInjuryEpisode,
  type MortalityRules,
} from './mortality.js';

const rules: MortalityRules = Object.freeze({
  matureAgeSeconds: 10,
  seniorAgeSeconds: 20,
  frailAgeSeconds: 30,
  naturalDeathAgeSeconds: 40,
  careMistakeThreshold: 20,
  frailCareMistakeThreshold: 5,
  conditionEpisodeThreshold: 20,
  injuryEpisodeThreshold: 20,
  untreatedConditionSeconds: 21_600,
  rescueNoticeMaximumSeconds: 86_400,
  rescueWindowSeconds: 120,
  rescueRequiredPoints: 100,
  rescueExtensionSeconds: 172_800,
  legacyMinimumFinalFormSeconds: 172_800,
});
describe('partner mortality', () => {
  it('advances biological age exactly across changing milli rates', () => {
    const initial = createPartnerMortalitySnapshot(1_000, rules);
    const first = advancePartnerBiologicalAge(initial, 2_001, 500, rules);
    expect(first.biologicalAgeMilliseconds).toBe(500);
    expect(first.biologicalAgeRemainder).toBe(500);
    const second = advancePartnerBiologicalAge(first, 3_002, 1_500, rules);
    expect(second.biologicalAgeMilliseconds).toBe(2_002);
    expect(second.biologicalAgeRemainder).toBe(0);
  });

  it('enters frail and counts only later care mistakes toward the frail threshold', () => {
    const frail = advancePartnerBiologicalAge(
      createPartnerMortalitySnapshot(0, rules),
      30_000,
      1_000,
      rules,
    );
    const captured = captureFrailCareMistakeBaseline(frail, 12);
    expect(
      evaluateMortalityTrigger({
        snapshot: captured,
        rules,
        careMistakes: 16,
        untreatedConditionStartedAt: null,
        now: 31_000,
      }),
    ).toBeNull();
    expect(
      evaluateMortalityTrigger({
        snapshot: captured,
        rules,
        careMistakes: 17,
        untreatedConditionStartedAt: null,
        now: 31_000,
      }),
    ).toBe('mortality.frail_care_mistakes');
  });

  it('recognizes repeated condition and injury episodes', () => {
    let snapshot = createPartnerMortalitySnapshot(0, rules);
    for (let index = 0; index < 20; index += 1) snapshot = recordConditionEpisode(snapshot);
    expect(
      evaluateMortalityTrigger({
        snapshot,
        rules,
        careMistakes: 0,
        untreatedConditionStartedAt: null,
        now: 1_000,
      }),
    ).toBe('mortality.condition_episodes');

    let injuries = createPartnerMortalitySnapshot(0, rules);
    for (let index = 0; index < 20; index += 1) injuries = recordInjuryEpisode(injuries);
    expect(
      evaluateMortalityTrigger({
        snapshot: injuries,
        rules,
        careMistakes: 0,
        untreatedConditionStartedAt: null,
        now: 1_000,
      }),
    ).toBe('mortality.injury_episodes');
  });

  it('prioritizes an untreated condition and opens a reconnect-safe rescue window', () => {
    const initial = createPartnerMortalitySnapshot(0, rules);
    const cause = evaluateMortalityTrigger({
      snapshot: initial,
      rules,
      careMistakes: 20,
      untreatedConditionStartedAt: 1_000,
      now: 1_000 + 21_600_000,
    });
    expect(cause).toBe('mortality.untreated_condition');
    const pending = enterCriticalMortalityState(initial, cause!, 30_000_000, rules);
    expect(pending.mortalityStatus).toBe('critical_pending_notice');
    const critical = acknowledgeCriticalNotice(pending, 30_001_000, rules);
    expect(critical.rescueDeadlineAt).toBe(30_121_000);
    const partial = addRescuePoints(critical, 20, 30_002_000, rules);
    expect(partial.snapshot.rescuePoints).toBe(20);
    expect(partial.rescued).toBe(false);
  });

  it('rescues at one hundred points and extends natural life', () => {
    const pending = enterCriticalMortalityState(
      createPartnerMortalitySnapshot(0, rules),
      'mortality.care_mistakes',
      1_000,
      rules,
    );
    let snapshot = acknowledgeCriticalNotice(pending, 2_000, rules);
    for (let index = 0; index < 4; index += 1) {
      snapshot = addRescuePoints(snapshot, 20, 3_000 + index, rules).snapshot;
    }
    const final = addRescuePoints(snapshot, 20, 4_000, rules);
    expect(final.rescued).toBe(true);
    expect(final.snapshot.mortalityStatus).toBe('stable');
    expect(final.snapshot.rescueCount).toBe(1);
    expect(final.snapshot.naturalDeathExtensionSeconds).toBe(172_800);
  });

  it('finalizes death after the notice or rescue deadline', () => {
    const pending = enterCriticalMortalityState(
      createPartnerMortalitySnapshot(0, rules),
      'mortality.natural_age',
      1_000,
      rules,
    );
    expect(reconcileMortalityDeadline(pending, 86_401_000).mortalityStatus).toBe('deceased');
    const critical = acknowledgeCriticalNotice(pending, 2_000, rules);
    expect(reconcileMortalityDeadline(critical, 122_000).mortalityStatus).toBe('deceased');
  });

  it('grants legacy eligibility only after the final-form minimum', () => {
    expect(
      legacyEggEligible({
        finalFormEnteredAt: 1_000,
        diedAt: 172_801_000,
        minimumFinalFormSeconds: 172_800,
      }),
    ).toBe(true);
    expect(
      legacyEggEligible({
        finalFormEnteredAt: 1_000,
        diedAt: 172_800_000,
        minimumFinalFormSeconds: 172_800,
      }),
    ).toBe(false);
  });
});
