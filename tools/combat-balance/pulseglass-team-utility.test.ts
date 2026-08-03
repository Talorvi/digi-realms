import { describe, expect, it } from 'vitest';

import {
  pulseglassUtilitySpecies,
  runUtilityBattle,
  runUtilityDuelAggregate,
  summarizeUtilityBattle,
  techniqueActionCategories,
  utilitySpecies,
  utilityTechnique,
} from './pulseglass-team-utility.js';

const duelSamples = 400;
const teamMirrorSamples = 400;

function rate(value: number, total: number): number {
  return value / Math.max(1, total);
}

describe('Pulseglass team utility balance matrix', () => {
  it('keeps same-stage duels bounded while loadout order alternates', () => {
    const stages = ['Rookie', 'Champion', 'Ultimate', 'Mega'] as const;
    const results = stages.flatMap((stage) => {
      const species = pulseglassUtilitySpecies.filter((candidate) => candidate.stage === stage);
      return species.flatMap((left, leftIndex) =>
        species.slice(leftIndex).map((right) =>
          runUtilityDuelAggregate({
            leftSpeciesKey: left.speciesKey,
            rightSpeciesKey: right.speciesKey,
            samples: duelSamples,
            reverseLoadoutEveryOtherSeed: true,
          }),
        ),
      );
    });

    console.table(
      results.map((result) => ({
        matchup: `${utilitySpecies(result.leftSpeciesKey).displayName} vs ${utilitySpecies(result.rightSpeciesKey).displayName}`,
        leftWin: `${(rate(result.leftWins, result.battles) * 100).toFixed(1)}%`,
        draw: `${(rate(result.draws, result.battles) * 100).toFixed(1)}%`,
        decision: `${(rate(result.decisions, result.battles) * 100).toFixed(1)}%`,
        median: result.medianRounds,
        p90: result.p90Rounds,
        staleCast: `${(result.noLongerUsefulRate * 100).toFixed(2)}%`,
        resourceWait: `${(result.resourceWaitRate * 100).toFixed(2)}%`,
        intentionalIdle: `${(result.notUsefulWaitRate * 100).toFixed(2)}%`,
        invalidWait: `${(result.unexpectedLegalWaitRate * 100).toFixed(2)}%`,
      })),
    );

    for (const result of results) {
      const isMirror = result.leftSpeciesKey === result.rightSpeciesKey;
      const leftWinRate = rate(result.leftWins, result.battles);
      expect(rate(result.draws, result.battles)).toBeLessThanOrEqual(0.005);
      expect(result.noLongerUsefulRate).toBeLessThanOrEqual(0.03);
      expect(result.notUsefulWaitRate).toBeLessThanOrEqual(0.08);
      expect(result.unexpectedLegalWaitRate).toBe(0);
      expect(result.p90Rounds).toBeLessThanOrEqual(18);
      if (isMirror) {
        expect(leftWinRate).toBeGreaterThanOrEqual(0.4);
        expect(leftWinRate).toBeLessThanOrEqual(0.6);
      }
    }
  });

  it('keeps role behavior visible in representative two-creature squads', () => {
    const squads = [
      {
        name: 'guardian-support',
        alpha: ['species.rampartusk', 'species.skyribbon'],
        beta: ['species.gravemaw', 'species.kilnkin'],
      },
      {
        name: 'controller-skirmisher',
        alpha: ['species.patchmire', 'species.veilwing'],
        beta: ['species.rampartusk', 'species.tidecoil'],
      },
      {
        name: 'ultimate-protection',
        alpha: ['species.bastiora', 'species.hearthloom'],
        beta: ['species.kernox', 'species.bastiora'],
      },
      {
        name: 'mega-balance',
        alpha: ['species.auralith_sovereign', 'species.kinetarch'],
        beta: ['species.kinetarch', 'species.auralith_sovereign'],
      },
    ] as const;
    const rows: {
      squad: string;
      alphaWin: string;
      supportShare: string;
      controlShare: string;
      offenseShare: string;
      staleCast: string;
    }[] = [];
    const profileActions = new Map<string, number>();
    const profileCategories = new Map<
      string,
      { offense: number; support: number; control: number; terrain: number }
    >();

    for (const squad of squads) {
      let alphaWins = 0;
      let actions = 0;
      let casts = 0;
      let staleCasts = 0;
      const categories = { offense: 0, support: 0, control: 0, terrain: 0 };
      for (let seed = 1; seed <= 100; seed += 1) {
        const result = runUtilityBattle({
          battleId: `utility-squad:${squad.name}:${seed}`,
          seed,
          alphaSpeciesKeys: squad.alpha,
          betaSpeciesKeys: squad.beta,
          alphaTacticKey: seed % 2 === 0 ? 'focus_fire' : 'balanced',
          betaTacticKey: seed % 2 === 0 ? 'balanced' : 'break_frontline',
          reverseAlphaLoadout: seed % 3 === 0,
          reverseBetaLoadout: seed % 5 === 0,
        });
        const summary = summarizeUtilityBattle(result);
        if (summary.winnerSide === 'alpha') alphaWins += 1;
        actions += summary.actions;
        casts += summary.casts;
        staleCasts += summary.noLongerUsefulInterruptions;
        for (const category of Object.keys(categories) as (keyof typeof categories)[]) {
          categories[category] += summary.actionCategoryCounts[category];
        }
        for (const [speciesKey, speciesActions] of Object.entries(summary.actionCountsBySpecies)) {
          const profile = utilitySpecies(speciesKey).behaviorProfileKey;
          profileActions.set(profile, (profileActions.get(profile) ?? 0) + speciesActions);
          const profileCategory = profileCategories.get(profile) ?? {
            offense: 0,
            support: 0,
            control: 0,
            terrain: 0,
          };
          const speciesCategories = summary.actionCategoryCountsBySpecies[speciesKey];
          if (speciesCategories) {
            for (const category of Object.keys(
              profileCategory,
            ) as (keyof typeof profileCategory)[]) {
              profileCategory[category] += speciesCategories[category];
            }
          }
          profileCategories.set(profile, profileCategory);
        }
      }
      rows.push({
        squad: squad.name,
        alphaWin: `${alphaWins}%`,
        supportShare: `${(rate(categories.support, actions) * 100).toFixed(1)}%`,
        controlShare: `${(rate(categories.control, actions) * 100).toFixed(1)}%`,
        offenseShare: `${(rate(categories.offense, actions) * 100).toFixed(1)}%`,
        staleCast: `${(rate(staleCasts, casts) * 100).toFixed(2)}%`,
      });
      expect(rate(staleCasts, casts), squad.name).toBeLessThanOrEqual(0.03);
      expect(actions, squad.name).toBeGreaterThan(0);
    }
    console.table(rows);

    const profileRows = [...profileActions.entries()].map(([profile, actions]) => {
      const categories = profileCategories.get(profile)!;
      return {
        profile,
        actions,
        offense: `${(rate(categories.offense, actions) * 100).toFixed(1)}%`,
        support: `${(rate(categories.support, actions) * 100).toFixed(1)}%`,
        control: `${(rate(categories.control, actions) * 100).toFixed(1)}%`,
        terrain: `${(rate(categories.terrain, actions) * 100).toFixed(1)}%`,
      };
    });
    console.table(profileRows);

    const share = (profile: string, category: 'offense' | 'support' | 'control' | 'terrain') =>
      rate(profileCategories.get(profile)?.[category] ?? 0, profileActions.get(profile) ?? 0);
    expect(share('support', 'support')).toBeGreaterThanOrEqual(0.25);
    expect(share('striker', 'offense')).toBeGreaterThanOrEqual(0.9);
    expect(share('controller', 'control')).toBeGreaterThanOrEqual(0.7);
    expect(share('skirmisher', 'offense')).toBeGreaterThanOrEqual(0.5);
    expect(share('skirmisher', 'support')).toBeLessThanOrEqual(0.5);
    expect(share('bruiser', 'offense')).toBeGreaterThanOrEqual(0.7);
    expect(share('setup_striker', 'offense')).toBeGreaterThanOrEqual(0.7);
    expect(
      share('guardian', 'support') + share('guardian', 'control') + share('guardian', 'terrain'),
    ).toBeGreaterThanOrEqual(0.45);
  });

  it('keeps symmetric team compositions neutral across deterministic seeds', () => {
    const rosters = [
      ['species.cinderlyn', 'species.mirebit'],
      ['species.rampartusk', 'species.skyribbon'],
      ['species.bastiora', 'species.hearthloom'],
      ['species.auralith_sovereign', 'species.kinetarch'],
    ] as const;
    const rows: {
      roster: string;
      canonicalAlphaWin: string;
      reversedAlphaWin: string;
      draw: string;
    }[] = [];
    for (const roster of rosters) {
      let canonicalAlphaWins = 0;
      let reversedAlphaWins = 0;
      let draws = 0;
      for (let seed = 1; seed <= teamMirrorSamples; seed += 1) {
        const canonical = runUtilityBattle({
          battleId: `utility-team-mirror:${roster.join('+')}:${seed}`,
          seed,
          alphaSpeciesKeys: roster,
          betaSpeciesKeys: roster,
        });
        const reversed = runUtilityBattle({
          battleId: `utility-team-mirror-reversed:${roster.join('+')}:${seed}`,
          seed,
          alphaSpeciesKeys: roster,
          betaSpeciesKeys: roster,
          reverseAlphaLoadout: true,
          reverseBetaLoadout: true,
        });
        if (canonical.winnerSide === 'alpha') canonicalAlphaWins += 1;
        if (reversed.winnerSide === 'alpha') reversedAlphaWins += 1;
        if (canonical.winnerSide === null) draws += 1;
        if (reversed.winnerSide === null) draws += 1;
      }
      rows.push({
        roster: roster.map((speciesKey) => utilitySpecies(speciesKey).displayName).join(' + '),
        canonicalAlphaWin: `${(rate(canonicalAlphaWins, teamMirrorSamples) * 100).toFixed(1)}%`,
        reversedAlphaWin: `${(rate(reversedAlphaWins, teamMirrorSamples) * 100).toFixed(1)}%`,
        draw: `${(rate(draws, teamMirrorSamples * 2) * 100).toFixed(1)}%`,
      });
      expect(rate(canonicalAlphaWins, teamMirrorSamples), roster.join('+')).toBeGreaterThanOrEqual(
        0.35,
      );
      expect(rate(canonicalAlphaWins, teamMirrorSamples), roster.join('+')).toBeLessThanOrEqual(
        0.65,
      );
      expect(rate(reversedAlphaWins, teamMirrorSamples), roster.join('+')).toBeGreaterThanOrEqual(
        0.35,
      );
      expect(rate(reversedAlphaWins, teamMirrorSamples), roster.join('+')).toBeLessThanOrEqual(
        0.65,
      );
      expect(draws, roster.join('+')).toBe(0);
    }
    console.table(rows);
  });

  it('gives every canonical profile a loadout matching at least one role category', () => {
    console.table(
      pulseglassUtilitySpecies.map((species) => ({
        species: species.displayName,
        profile: species.behaviorProfileKey,
        loadout: species.techniqueKeys.map((key) => key.split('.').at(-1)).join(', '),
      })),
    );
    for (const species of pulseglassUtilitySpecies) {
      const categories = new Set(
        species.techniqueKeys.flatMap((techniqueKey) => [
          ...techniqueActionCategories(utilityTechnique(techniqueKey)),
        ]),
      );
      expect(species.techniqueKeys.length, species.speciesKey).toBeGreaterThan(0);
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
      if (species.behaviorProfileKey === 'striker') {
        expect(categories.has('offense'), species.speciesKey).toBe(true);
      }
    }
  });
});
