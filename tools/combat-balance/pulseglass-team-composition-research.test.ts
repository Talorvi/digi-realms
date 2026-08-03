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
    expect(twoVersusTwo.sideWinBiasRate).toBeLessThanOrEqual(0.15);
    expect(fourVersusFour.sideWinBiasRate).toBeLessThanOrEqual(0.15);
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
});
