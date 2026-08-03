import { describe, expect, it } from 'vitest';

import { pulseglassUtilityTeamSlice, runUtilityBattle } from './pulseglass-team-utility.js';
import {
  compositionResearchRows,
  pulseglassChampionSpeciesKeys,
  runChampionCompositionResearch,
  speciesInclusionRows,
} from './pulseglass-team-composition-research.js';

const twoVersusTwoSamples = 6;
const fourVersusFourSamples = 3;

function combinations<T>(values: readonly T[], size: number): readonly (readonly T[])[] {
  const result: T[][] = [];
  const visit = (start: number, selected: T[]): void => {
    if (selected.length === size) {
      result.push([...selected]);
      return;
    }
    for (let index = start; index < values.length; index += 1) {
      selected.push(values[index]!);
      visit(index + 1, selected);
      selected.pop();
    }
  };
  visit(0, []);
  return result;
}

describe('Pulseglass Champion composition research', () => {
  it('ranks every unique 2v2 and 4v4 roster without mutating canonical techniques', () => {
    const techniquesBefore = JSON.stringify(pulseglassUtilityTeamSlice.techniques);
    const twoVersusTwo = runChampionCompositionResearch({
      teamSize: 2,
      samplesPerMatchup: twoVersusTwoSamples,
    });
    const fourVersusFour = runChampionCompositionResearch({
      teamSize: 4,
      samplesPerMatchup: fourVersusFourSamples,
    });

    console.log('\nPulseglass Champion 2v2 composition ranking');
    console.table(compositionResearchRows(twoVersusTwo));
    console.table(speciesInclusionRows(twoVersusTwo));
    console.log(
      `2v2 unexpected legal waits: ${twoVersusTwo.unexpectedLegalWaits}/${twoVersusTwo.actions + twoVersusTwo.noLegalTechniqueWaits} (${(twoVersusTwo.unexpectedLegalWaitRate * 100).toFixed(3)}%)`,
    );
    console.log(
      `2v2 side wins: alpha ${twoVersusTwo.alphaWins}, beta ${twoVersusTwo.betaWins}, draws ${twoVersusTwo.draws}; bias ${(twoVersusTwo.sideWinBiasRate * 100).toFixed(2)}%`,
    );
    console.log('\nPulseglass Champion 4v4 composition ranking');
    console.table(compositionResearchRows(fourVersusFour));
    console.table(speciesInclusionRows(fourVersusFour));
    console.log(
      `4v4 unexpected legal waits: ${fourVersusFour.unexpectedLegalWaits}/${fourVersusFour.actions + fourVersusFour.noLegalTechniqueWaits} (${(fourVersusFour.unexpectedLegalWaitRate * 100).toFixed(3)}%)`,
    );
    console.log(
      `4v4 side wins: alpha ${fourVersusFour.alphaWins}, beta ${fourVersusFour.betaWins}, draws ${fourVersusFour.draws}; bias ${(fourVersusFour.sideWinBiasRate * 100).toFixed(2)}%`,
    );

    expect(pulseglassChampionSpeciesKeys).toHaveLength(7);
    expect(twoVersusTwo.compositions).toHaveLength(21);
    expect(fourVersusFour.compositions).toHaveLength(35);
    expect(twoVersusTwo.totalBattles).toBe(21 * 20 * twoVersusTwoSamples);
    expect(fourVersusFour.totalBattles).toBe(35 * 34 * fourVersusFourSamples);
    expect(
      twoVersusTwo.compositions.every(
        (composition) => composition.battles === 20 * twoVersusTwoSamples * 2,
      ),
    ).toBe(true);
    expect(
      fourVersusFour.compositions.every(
        (composition) => composition.battles === 34 * fourVersusFourSamples * 2,
      ),
    ).toBe(true);
    expect(twoVersusTwo.unexpectedLegalWaits).toBe(0);
    expect(fourVersusFour.unexpectedLegalWaitRate).toBeLessThanOrEqual(0.005);
    expect(twoVersusTwo.sideWinBiasRate).toBeLessThanOrEqual(0.03);
    expect(fourVersusFour.sideWinBiasRate).toBeLessThanOrEqual(0.03);
    expect(twoVersusTwo.compositions[0]!.scoreRate).toBeGreaterThan(
      twoVersusTwo.compositions.at(-1)!.scoreRate,
    );
    expect(fourVersusFour.compositions[0]!.scoreRate).toBeGreaterThan(
      fourVersusFour.compositions.at(-1)!.scoreRate,
    );
    expect(JSON.stringify(pulseglassUtilityTeamSlice.techniques)).toBe(techniquesBefore);

    for (const research of [twoVersusTwo, fourVersusFour]) {
      const leader = research.compositions[0]!;
      const challenger = research.compositions[1]!;
      const input = {
        battleId: `composition-showcase:${research.teamSize}v${research.teamSize}`,
        seed: 20260803 + research.teamSize,
        alphaSpeciesKeys: leader.speciesKeys,
        betaSpeciesKeys: challenger.speciesKeys,
        alphaTacticKey: 'balanced' as const,
        betaTacticKey: 'focus_fire' as const,
        timelineMode: 'continuous' as const,
      };
      const first = runUtilityBattle(input);
      const replay = runUtilityBattle(input);
      const started = first.events.find((event) => event.kind === 'battle_started');

      console.log(
        `${research.teamSize}v${research.teamSize} showcase: ${leader.displayName} vs ${challenger.displayName} -> ${first.winnerSide ?? 'draw'} in ${first.ticksCompleted} ticks`,
      );
      expect(first).toEqual(replay);
      expect(started).toMatchObject({
        kind: 'battle_started',
        timelineMode: 'continuous',
      });
      expect(first.events.some((event) => event.kind === 'technique_used')).toBe(true);
      expect(first.combatants).toHaveLength(research.teamSize * 2);
    }
  });

  it('keeps exact four-creature mirrors side-neutral across deterministic seeds', () => {
    const rosters = combinations(pulseglassChampionSpeciesKeys, 4);
    let alphaWins = 0;
    let betaWins = 0;
    let draws = 0;
    let alphaFirstWindows = 0;
    let betaFirstWindows = 0;

    for (const [rosterIndex, roster] of rosters.entries()) {
      for (let sample = 1; sample <= 20; sample += 1) {
        const result = runUtilityBattle({
          battleId: `composition-side-mirror:4v4:${rosterIndex}:${sample}`,
          seed: 9_000_000 + rosterIndex * 100 + sample,
          alphaSpeciesKeys: roster,
          betaSpeciesKeys: roster,
          alphaTacticKey: 'balanced',
          betaTacticKey: 'balanced',
          reverseAlphaLoadout: sample % 2 === 0,
          reverseBetaLoadout: sample % 2 === 0,
          timelineMode: 'continuous',
        });
        if (result.winnerSide === 'alpha') alphaWins += 1;
        else if (result.winnerSide === 'beta') betaWins += 1;
        else draws += 1;
        for (const event of result.events) {
          if (event.kind !== 'round_started' || event.round !== 1) continue;
          const first = event.actionOrder[0];
          if (first?.startsWith('alpha:')) alphaFirstWindows += 1;
          if (first?.startsWith('beta:')) betaFirstWindows += 1;
        }
      }
    }

    const totalBattles = alphaWins + betaWins + draws;
    const winBias = Math.abs(alphaWins - betaWins) / Math.max(1, totalBattles);
    const totalWindows = alphaFirstWindows + betaFirstWindows;
    const firstActionBias =
      Math.abs(alphaFirstWindows - betaFirstWindows) / Math.max(1, totalWindows);
    console.log(
      `4v4 exact mirrors: alpha ${alphaWins}, beta ${betaWins}, draws ${draws}; win bias ${(winBias * 100).toFixed(2)}%`,
    );
    console.log(
      `4v4 exact mirror first windows: alpha ${alphaFirstWindows}, beta ${betaFirstWindows}; bias ${(firstActionBias * 100).toFixed(2)}%`,
    );

    expect(draws).toBe(0);
    expect(firstActionBias).toBeLessThanOrEqual(0.03);
    expect(winBias).toBeLessThanOrEqual(0.05);
  });
});
