import { describe, expect, it } from 'vitest';

import {
  crossEggMatchups,
  crossEggSpecies,
  crossEggSpeciesFor,
  crossEggTechniqueActionCategories,
  crossEggTechniqueSlice,
  openEggRosterMatchups,
  runCrossEggMatchupAggregate,
  runOpenEggRosterAggregate,
  type CrossEggActionCategory,
  type CrossEggFamily,
  type CrossEggMode,
} from './cross-egg-balance.js';
import {
  underbloomAiPreferenceBySpecies,
  underbloomCombatStats,
  underbloomSignatureKeyBySpecies,
  underbloomSignatureSources,
} from './underbloom-runtime.js';

const samplesByMode: Readonly<Record<CrossEggMode, number>> = Object.freeze({
  '1v1': 80,
  '2v2': 60,
  '4v4': 80,
});
const openRosterSamplesByMode: Readonly<Record<CrossEggMode, number>> = Object.freeze({
  '1v1': 24,
  '2v2': 18,
  '4v4': 18,
});
function rate(value: number, total: number): number {
  return value / Math.max(1, total);
}

function categoryShare(
  family: CrossEggFamily,
  category: CrossEggActionCategory,
  counts: Readonly<Record<CrossEggFamily, Readonly<Record<CrossEggActionCategory, number>>>>,
): number {
  const familyCounts = counts[family];
  const actions = Object.values(familyCounts).reduce((total, value) => total + value, 0);
  return rate(familyCounts[category], actions);
}

describe('Pulseglass versus Underbloom normalized balance matrix', () => {
  it.each(['1v1', '2v2', '4v4'] as const)(
    'keeps %s family results bounded across mirrored sides',
    (mode) => {
      const results = crossEggMatchups[mode].map((matchup) =>
        runCrossEggMatchupAggregate({ matchup, samples: samplesByMode[mode] }),
      );
      console.table(
        results.map((result) => ({
          mode: result.mode,
          stage: result.stage,
          matchup: result.matchupKey,
          pulseglass: `${(rate(result.pulseglassWins, result.battles) * 100).toFixed(1)}%`,
          underbloom: `${(rate(result.underbloomWins, result.battles) * 100).toFixed(1)}%`,
          draw: `${(rate(result.draws, result.battles) * 100).toFixed(1)}%`,
          sideBias: `${(rate(Math.abs(result.alphaWins - result.betaWins), result.battles) * 100).toFixed(1)}%`,
          medianTicks: result.medianTicks,
          p90Ticks: result.p90Ticks,
          staleCast: `${(rate(result.noLongerUsefulInterruptions, result.actions) * 100).toFixed(2)}%`,
          invalidWait: `${(
            rate(result.unexpectedLegalWaits, result.actions + result.unexpectedLegalWaits) * 100
          ).toFixed(3)}%`,
        })),
      );

      const totalBattles = results.reduce((total, result) => total + result.battles, 0);
      const underbloomWins = results.reduce((total, result) => total + result.underbloomWins, 0);
      const draws = results.reduce((total, result) => total + result.draws, 0);
      const sideBias = results.reduce(
        (total, result) => total + Math.abs(result.alphaWins - result.betaWins),
        0,
      );
      const actions = results.reduce((total, result) => total + result.actions, 0);
      const staleCasts = results.reduce(
        (total, result) => total + result.noLongerUsefulInterruptions,
        0,
      );

      expect(rate(underbloomWins, totalBattles), mode).toBeGreaterThanOrEqual(0.25);
      expect(rate(underbloomWins, totalBattles), mode).toBeLessThanOrEqual(0.75);
      expect(rate(draws, totalBattles), mode).toBeLessThanOrEqual(0.02);
      expect(rate(sideBias, totalBattles), mode).toBeLessThanOrEqual(0.12);
      expect(rate(staleCasts, actions), mode).toBeLessThanOrEqual(0.04);
      const unexpectedLegalWaits = results.reduce(
        (total, result) => total + result.unexpectedLegalWaits,
        0,
      );
      expect(rate(unexpectedLegalWaits, actions + unexpectedLegalWaits), mode).toBeLessThanOrEqual(
        0.001,
      );
      expect(Math.max(...results.map((result) => result.p90Ticks)), mode).toBeLessThanOrEqual(3600);
    },
  );

  it('keeps role actions visible for both families in 2v2 and 4v4', () => {
    const results = (['2v2', '4v4'] as const).flatMap((mode) =>
      crossEggMatchups[mode].map((matchup) =>
        runCrossEggMatchupAggregate({ matchup, samples: Math.min(30, samplesByMode[mode]) }),
      ),
    );
    const counts = {
      pulseglass: { offense: 0, support: 0, control: 0, terrain: 0 },
      underbloom: { offense: 0, support: 0, control: 0, terrain: 0 },
    } satisfies Record<CrossEggFamily, Record<CrossEggActionCategory, number>>;
    for (const result of results) {
      for (const family of ['pulseglass', 'underbloom'] as const) {
        for (const category of ['offense', 'support', 'control', 'terrain'] as const) {
          counts[family][category] += result.actionCategoryCountsByFamily[family][category];
        }
      }
    }
    console.table(
      (['pulseglass', 'underbloom'] as const).map((family) => ({
        family,
        offense: `${(categoryShare(family, 'offense', counts) * 100).toFixed(1)}%`,
        support: `${(categoryShare(family, 'support', counts) * 100).toFixed(1)}%`,
        control: `${(categoryShare(family, 'control', counts) * 100).toFixed(1)}%`,
        terrain: `${(categoryShare(family, 'terrain', counts) * 100).toFixed(1)}%`,
      })),
    );

    for (const family of ['pulseglass', 'underbloom'] as const) {
      expect(categoryShare(family, 'offense', counts), family).toBeGreaterThanOrEqual(0.15);
      expect(categoryShare(family, 'support', counts), family).toBeGreaterThanOrEqual(0.08);
      expect(categoryShare(family, 'control', counts), family).toBeGreaterThanOrEqual(0.08);
    }
    expect(categoryShare('underbloom', 'terrain', counts)).toBeGreaterThanOrEqual(0.1);
  });

  it('keeps canonical roles and AI behavior profiles complete for Underbloom', () => {
    const underbloom = crossEggSpecies.filter((species) => species.family === 'underbloom');
    console.table(
      underbloom.map((species) => ({
        species: species.displayName,
        stage: species.stage,
        primaryRole: species.primaryRole,
        secondaryRoles: species.secondaryRoles.join(', '),
        aiProfile: species.behaviorProfileKey,
        loadout: species.techniqueKeys.map((key) => key.split('.').at(-1)).join(', '),
      })),
    );

    expect(underbloom).toHaveLength(26);
    expect(underbloomSignatureSources).toHaveLength(26);
    for (const species of underbloom) {
      expect(species.primaryRole.length, species.speciesKey).toBeGreaterThan(0);
      expect(species.behaviorProfileKey.length, species.speciesKey).toBeGreaterThan(0);
      expect(species.techniqueKeys.length, species.speciesKey).toBeGreaterThanOrEqual(2);
      expect(species.techniqueKeys[0], species.speciesKey).toBe(
        underbloomSignatureKeyBySpecies[species.speciesKey],
      );
      expect(species.techniqueKeys[0], species.speciesKey).not.toMatch(
        /^technique\.balance\.role\./,
      );
      expect(species.routeTechniqueKeys.length, species.speciesKey).toBeGreaterThan(0);
      expect(species.techniqueKeys.length + 1, species.speciesKey).toBe(4);
      expect(underbloomCombatStats[species.speciesKey], species.speciesKey).toEqual(species.stats);
      expect(underbloomAiPreferenceBySpecies[species.speciesKey], species.speciesKey).toBeDefined();
      const categories = new Set(
        species.techniqueKeys.flatMap((techniqueKey) => {
          const technique = crossEggTechniqueSlice.techniques.find(
            (candidate) => candidate.key === techniqueKey,
          );
          if (!technique) throw new Error(`Missing technique ${techniqueKey}`);
          return [...crossEggTechniqueActionCategories(technique)];
        }),
      );
      expect(categories.size, species.speciesKey).toBeGreaterThan(0);
      if (species.behaviorProfileKey === 'support') {
        expect(categories.has('support'), species.speciesKey).toBe(true);
      }
      if (species.behaviorProfileKey === 'guardian') {
        expect(
          categories.has('support') || categories.has('control') || categories.has('terrain'),
          species.speciesKey,
        ).toBe(true);
      }
      if (species.behaviorProfileKey === 'controller') {
        expect(categories.has('control') || categories.has('terrain'), species.speciesKey).toBe(
          true,
        );
      }
      if (species.behaviorProfileKey === 'skirmisher') {
        expect(categories.has('offense'), species.speciesKey).toBe(true);
      }
    }

    expect(crossEggSpeciesFor('species.mosscap')).toMatchObject({
      primaryRole: 'Sustainer',
      behaviorProfileKey: 'support',
    });
    expect(crossEggSpeciesFor('species.bracketusk')).toMatchObject({
      primaryRole: 'Defender',
      behaviorProfileKey: 'guardian',
    });
    expect(crossEggSpeciesFor('species.spore_tempest')).toMatchObject({
      primaryRole: 'Controller',
      behaviorProfileKey: 'artillery',
    });
  });
});

describe('open Egg roster balance matrix', () => {
  it.each(['1v1', '2v2', '4v4'] as const)('builds valid %s open-roster matchups', (mode) => {
    const expectedSize = Number(mode[0]);
    expect(openEggRosterMatchups[mode].length, mode).toBeGreaterThan(0);
    for (const matchup of openEggRosterMatchups[mode]) {
      expect(matchup.rosterA, `${matchup.key}:a`).toHaveLength(expectedSize);
      expect(matchup.rosterB, `${matchup.key}:b`).toHaveLength(expectedSize);
      for (const speciesKey of [...matchup.rosterA, ...matchup.rosterB]) {
        expect(crossEggSpeciesFor(speciesKey).stage, speciesKey).toBe(matchup.stage);
      }
      if (mode === '1v1') continue;
      for (const [label, roster] of [
        ['a', matchup.rosterA],
        ['b', matchup.rosterB],
      ] as const) {
        expect(
          new Set(roster.map((speciesKey) => crossEggSpeciesFor(speciesKey).family)),
          `${matchup.key}:${label}`,
        ).toEqual(new Set(['pulseglass', 'underbloom']));
      }
    }
  });

  it.each(['1v1', '2v2', '4v4'] as const)(
    'keeps %s mixed/open roster simulations bounded across mirrored sides and slot rotations',
    (mode) => {
      const results = openEggRosterMatchups[mode].map((matchup) =>
        runOpenEggRosterAggregate({ matchup, samples: openRosterSamplesByMode[mode] }),
      );
      console.table(
        results.map((result) => ({
          mode: result.mode,
          stage: result.stage,
          matchup: result.matchupKey,
          rosterA: `${(rate(result.rosterAWins, result.battles) * 100).toFixed(1)}%`,
          rosterB: `${(rate(result.rosterBWins, result.battles) * 100).toFixed(1)}%`,
          draw: `${(rate(result.draws, result.battles) * 100).toFixed(1)}%`,
          sideBias: `${(
            rate(Math.abs(result.alphaWins - result.betaWins), result.battles) * 100
          ).toFixed(1)}%`,
          medianTicks: result.medianTicks,
          p90Ticks: result.p90Ticks,
        })),
      );

      const totalBattles = results.reduce((total, result) => total + result.battles, 0);
      const rosterAWins = results.reduce((total, result) => total + result.rosterAWins, 0);
      const draws = results.reduce((total, result) => total + result.draws, 0);
      const sideBias = results.reduce(
        (total, result) => total + Math.abs(result.alphaWins - result.betaWins),
        0,
      );
      const actions = results.reduce((total, result) => total + result.actions, 0);
      const staleCasts = results.reduce(
        (total, result) => total + result.noLongerUsefulInterruptions,
        0,
      );
      const unexpectedLegalWaits = results.reduce(
        (total, result) => total + result.unexpectedLegalWaits,
        0,
      );

      expect(rate(rosterAWins, totalBattles), mode).toBeGreaterThanOrEqual(0.1);
      expect(rate(rosterAWins, totalBattles), mode).toBeLessThanOrEqual(0.9);
      expect(rate(draws, totalBattles), mode).toBeLessThanOrEqual(0.02);
      expect(rate(sideBias, totalBattles), mode).toBeLessThanOrEqual(0.12);
      expect(rate(staleCasts, actions), mode).toBeLessThanOrEqual(0.04);
      expect(rate(unexpectedLegalWaits, actions + unexpectedLegalWaits), mode).toBeLessThanOrEqual(
        0.001,
      );
      expect(Math.max(...results.map((result) => result.p90Ticks)), mode).toBeLessThanOrEqual(3600);
    },
  );

  it('keeps both Egg families active inside mixed 2v2 and 4v4 teams', () => {
    const results = (['2v2', '4v4'] as const).flatMap((mode) =>
      openEggRosterMatchups[mode].map((matchup) =>
        runOpenEggRosterAggregate({ matchup, samples: 8 }),
      ),
    );
    const counts = {
      pulseglass: { offense: 0, support: 0, control: 0, terrain: 0 },
      underbloom: { offense: 0, support: 0, control: 0, terrain: 0 },
    } satisfies Record<CrossEggFamily, Record<CrossEggActionCategory, number>>;
    for (const result of results) {
      for (const family of ['pulseglass', 'underbloom'] as const) {
        for (const category of ['offense', 'support', 'control', 'terrain'] as const) {
          counts[family][category] += result.actionCategoryCountsByFamily[family][category];
        }
      }
    }

    for (const family of ['pulseglass', 'underbloom'] as const) {
      expect(
        Object.values(counts[family]).reduce((total, value) => total + value, 0),
        family,
      ).toBeGreaterThan(0);
      expect(counts[family].offense, `${family}:offense`).toBeGreaterThan(0);
      expect(counts[family].support, `${family}:support`).toBeGreaterThan(0);
      expect(counts[family].control, `${family}:control`).toBeGreaterThan(0);
    }
    expect(counts.underbloom.terrain).toBeGreaterThan(0);
  });
});
