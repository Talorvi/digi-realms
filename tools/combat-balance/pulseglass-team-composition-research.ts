import type {
  TeamBattleResult,
  TeamSide,
  TeamTacticKey,
} from '../../packages/domain/src/combat/index.js';

import {
  pulseglassUtilitySpecies,
  runUtilityBattle,
  summarizeUtilityBattle,
  techniqueActionCategories,
  utilitySpecies,
  utilityTechnique,
  type UtilityActionCategory,
} from './pulseglass-team-utility.js';

export type ChampionResearchTeamSize = 2 | 4;

export interface ChampionCompositionScore {
  readonly rosterKey: string;
  readonly speciesKeys: readonly string[];
  readonly displayName: string;
  readonly battles: number;
  readonly wins: number;
  readonly losses: number;
  readonly draws: number;
  readonly scoreRate: number;
  readonly eliminationWinRate: number;
  readonly averageSurvivors: number;
  readonly averageHealthShare: number;
  readonly averageBarrierShare: number;
  readonly averageTicks: number;
  readonly actionCategoryShares: Readonly<Record<UtilityActionCategory, number>>;
}

export interface ChampionSpeciesInclusionScore {
  readonly speciesKey: string;
  readonly displayName: string;
  readonly compositionCount: number;
  readonly averageScoreRate: number;
  readonly topQuartileAppearances: number;
  readonly topQuartileShare: number;
}

export interface ChampionCompositionResearchResult {
  readonly teamSize: ChampionResearchTeamSize;
  readonly samplesPerMatchup: number;
  readonly totalBattles: number;
  readonly alphaWins: number;
  readonly betaWins: number;
  readonly draws: number;
  readonly sideWinBiasRate: number;
  readonly actions: number;
  readonly noLegalTechniqueWaits: number;
  readonly unexpectedLegalWaits: number;
  readonly unexpectedLegalWaitRate: number;
  readonly compositions: readonly ChampionCompositionScore[];
  readonly speciesInclusion: readonly ChampionSpeciesInclusionScore[];
}

interface MutableCompositionScore {
  readonly rosterKey: string;
  readonly speciesKeys: readonly string[];
  readonly displayName: string;
  battles: number;
  wins: number;
  losses: number;
  draws: number;
  eliminationWins: number;
  survivors: number;
  healthShare: number;
  barrierShare: number;
  ticks: number;
  readonly actionCategories: Record<UtilityActionCategory, number>;
  actions: number;
}

const tacticSchedule: readonly Readonly<{
  left: TeamTacticKey;
  right: TeamTacticKey;
}>[] = Object.freeze([
  Object.freeze({ left: 'balanced', right: 'balanced' }),
  Object.freeze({ left: 'focus_fire', right: 'break_frontline' }),
  Object.freeze({ left: 'break_frontline', right: 'focus_fire' }),
  Object.freeze({ left: 'controlled_advance', right: 'balanced' }),
  Object.freeze({ left: 'balanced', right: 'controlled_advance' }),
]);

export const pulseglassChampionSpeciesKeys = Object.freeze(
  pulseglassUtilitySpecies
    .filter((species) => species.stage === 'Champion')
    .map((species) => species.speciesKey)
    .sort(),
);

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
  return Object.freeze(result.map((entry) => Object.freeze(entry)));
}

function rosterKey(speciesKeys: readonly string[]): string {
  return speciesKeys.join('+');
}

function displayName(speciesKeys: readonly string[]): string {
  return speciesKeys.map((speciesKey) => utilitySpecies(speciesKey).displayName).join(' + ');
}

function mutableScore(speciesKeys: readonly string[]): MutableCompositionScore {
  return {
    rosterKey: rosterKey(speciesKeys),
    speciesKeys,
    displayName: displayName(speciesKeys),
    battles: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    eliminationWins: 0,
    survivors: 0,
    healthShare: 0,
    barrierShare: 0,
    ticks: 0,
    actionCategories: { offense: 0, support: 0, control: 0, terrain: 0 },
    actions: 0,
  };
}

function sideCombatants(result: TeamBattleResult, side: TeamSide) {
  return result.combatants.filter((combatant) => combatant.side === side);
}

function recordSide(
  score: MutableCompositionScore,
  result: TeamBattleResult,
  side: TeamSide,
): void {
  const won = result.winnerSide === side;
  const lost = result.winnerSide !== null && result.winnerSide !== side;
  score.battles += 1;
  if (won) score.wins += 1;
  else if (lost) score.losses += 1;
  else score.draws += 1;
  if (won && result.reason === 'team_defeated') score.eliminationWins += 1;
  const combatants = sideCombatants(result, side);
  score.survivors += combatants.filter(
    (combatant) => !combatant.defeated && combatant.health > 0,
  ).length;
  const maximumHealth = combatants.reduce((total, combatant) => total + combatant.maximumHealth, 0);
  score.healthShare +=
    combatants.reduce((total, combatant) => total + combatant.health, 0) /
    Math.max(1, maximumHealth);
  score.barrierShare +=
    combatants.reduce((total, combatant) => total + combatant.barrier, 0) /
    Math.max(1, maximumHealth);
  score.ticks += result.ticksCompleted;

  for (const event of result.events) {
    if (event.kind !== 'technique_used') continue;
    const actor = result.combatants.find((combatant) => combatant.combatantId === event.actorId);
    if (actor?.side !== side) continue;
    score.actions += 1;
    for (const category of techniqueActionCategories(utilityTechnique(event.techniqueKey))) {
      score.actionCategories[category] += 1;
    }
  }
}

function freezeScore(score: MutableCompositionScore): ChampionCompositionScore {
  const scorePoints = score.wins + score.draws * 0.5;
  return Object.freeze({
    rosterKey: score.rosterKey,
    speciesKeys: score.speciesKeys,
    displayName: score.displayName,
    battles: score.battles,
    wins: score.wins,
    losses: score.losses,
    draws: score.draws,
    scoreRate: scorePoints / Math.max(1, score.battles),
    eliminationWinRate: score.eliminationWins / Math.max(1, score.wins),
    averageSurvivors: score.survivors / Math.max(1, score.battles),
    averageHealthShare: score.healthShare / Math.max(1, score.battles),
    averageBarrierShare: score.barrierShare / Math.max(1, score.battles),
    averageTicks: score.ticks / Math.max(1, score.battles),
    actionCategoryShares: Object.freeze({
      offense: score.actionCategories.offense / Math.max(1, score.actions),
      support: score.actionCategories.support / Math.max(1, score.actions),
      control: score.actionCategories.control / Math.max(1, score.actions),
      terrain: score.actionCategories.terrain / Math.max(1, score.actions),
    }),
  });
}

function compareScores(left: ChampionCompositionScore, right: ChampionCompositionScore): number {
  return (
    right.scoreRate - left.scoreRate ||
    right.averageHealthShare - left.averageHealthShare ||
    right.eliminationWinRate - left.eliminationWinRate ||
    right.averageSurvivors - left.averageSurvivors ||
    left.rosterKey.localeCompare(right.rosterKey)
  );
}

function inclusionScores(
  compositions: readonly ChampionCompositionScore[],
): readonly ChampionSpeciesInclusionScore[] {
  const topQuartileCount = Math.max(1, Math.ceil(compositions.length / 4));
  const topKeys = new Set(
    compositions.slice(0, topQuartileCount).map((composition) => composition.rosterKey),
  );
  return Object.freeze(
    pulseglassChampionSpeciesKeys
      .map((speciesKey) => {
        const containing = compositions.filter((composition) =>
          composition.speciesKeys.includes(speciesKey),
        );
        const topQuartileAppearances = containing.filter((composition) =>
          topKeys.has(composition.rosterKey),
        ).length;
        return Object.freeze({
          speciesKey,
          displayName: utilitySpecies(speciesKey).displayName,
          compositionCount: containing.length,
          averageScoreRate:
            containing.reduce((total, composition) => total + composition.scoreRate, 0) /
            Math.max(1, containing.length),
          topQuartileAppearances,
          topQuartileShare: topQuartileAppearances / Math.max(1, containing.length),
        });
      })
      .sort(
        (left, right) =>
          right.averageScoreRate - left.averageScoreRate ||
          right.topQuartileShare - left.topQuartileShare ||
          left.speciesKey.localeCompare(right.speciesKey),
      ),
  );
}

export function runChampionCompositionResearch(input: {
  readonly teamSize: ChampionResearchTeamSize;
  readonly samplesPerMatchup: number;
}): ChampionCompositionResearchResult {
  const samplesPerMatchup = Math.max(1, Math.trunc(input.samplesPerMatchup));
  const rosters = combinations(pulseglassChampionSpeciesKeys, input.teamSize);
  const scores = new Map(rosters.map((roster) => [rosterKey(roster), mutableScore(roster)]));
  let totalBattles = 0;
  let alphaWins = 0;
  let betaWins = 0;
  let draws = 0;
  let actions = 0;
  let noLegalTechniqueWaits = 0;
  let unexpectedLegalWaits = 0;

  const run = (
    alphaRoster: readonly string[],
    betaRoster: readonly string[],
    seed: number,
    alphaTacticKey: TeamTacticKey,
    betaTacticKey: TeamTacticKey,
    reverseAlphaLoadout: boolean,
    reverseBetaLoadout: boolean,
    battleId: string,
  ): void => {
    const result = runUtilityBattle({
      battleId,
      seed,
      alphaSpeciesKeys: alphaRoster,
      betaSpeciesKeys: betaRoster,
      alphaTacticKey,
      betaTacticKey,
      reverseAlphaLoadout,
      reverseBetaLoadout,
      timelineMode: 'continuous',
    });
    totalBattles += 1;
    if (result.winnerSide === 'alpha') alphaWins += 1;
    else if (result.winnerSide === 'beta') betaWins += 1;
    else draws += 1;
    const summary = summarizeUtilityBattle(result);
    actions += summary.actions;
    noLegalTechniqueWaits += summary.noLegalTechniqueWaits;
    unexpectedLegalWaits += summary.unexpectedLegalWaits;
    recordSide(scores.get(rosterKey(alphaRoster))!, result, 'alpha');
    recordSide(scores.get(rosterKey(betaRoster))!, result, 'beta');
  };

  for (let leftIndex = 0; leftIndex < rosters.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < rosters.length; rightIndex += 1) {
      const left = rosters[leftIndex]!;
      const right = rosters[rightIndex]!;
      for (let sample = 1; sample <= samplesPerMatchup; sample += 1) {
        const tactics = tacticSchedule[(sample - 1) % tacticSchedule.length]!;
        const reverseLeft = sample % 2 === 0;
        const reverseRight = sample % 3 === 0;
        const seed = input.teamSize * 100_000 + leftIndex * 10_000 + rightIndex * 100 + sample;
        run(
          left,
          right,
          seed,
          tactics.left,
          tactics.right,
          reverseLeft,
          reverseRight,
          `composition:${input.teamSize}v${input.teamSize}:${leftIndex}:${rightIndex}:${sample}:left`,
        );
        run(
          right,
          left,
          seed,
          tactics.right,
          tactics.left,
          reverseRight,
          reverseLeft,
          `composition:${input.teamSize}v${input.teamSize}:${leftIndex}:${rightIndex}:${sample}:right`,
        );
      }
    }
  }

  const compositions = Object.freeze([...scores.values()].map(freezeScore).sort(compareScores));
  return Object.freeze({
    teamSize: input.teamSize,
    samplesPerMatchup,
    totalBattles,
    alphaWins,
    betaWins,
    draws,
    sideWinBiasRate: Math.abs(alphaWins - betaWins) / Math.max(1, totalBattles),
    actions,
    noLegalTechniqueWaits,
    unexpectedLegalWaits,
    unexpectedLegalWaitRate: unexpectedLegalWaits / Math.max(1, actions + noLegalTechniqueWaits),
    compositions,
    speciesInclusion: inclusionScores(compositions),
  });
}

export function compositionResearchRows(
  result: ChampionCompositionResearchResult,
  limit = 10,
): readonly Readonly<Record<string, string | number>>[] {
  return Object.freeze(
    result.compositions.slice(0, limit).map((composition, index) =>
      Object.freeze({
        rank: index + 1,
        roster: composition.displayName,
        score: `${(composition.scoreRate * 100).toFixed(1)}%`,
        elimination: `${(composition.eliminationWinRate * 100).toFixed(1)}%`,
        survivors: composition.averageSurvivors.toFixed(2),
        health: `${(composition.averageHealthShare * 100).toFixed(1)}%`,
        ticks: composition.averageTicks.toFixed(1),
        offense: `${(composition.actionCategoryShares.offense * 100).toFixed(1)}%`,
        support: `${(composition.actionCategoryShares.support * 100).toFixed(1)}%`,
        control: `${(composition.actionCategoryShares.control * 100).toFixed(1)}%`,
      }),
    ),
  );
}

export function speciesInclusionRows(
  result: ChampionCompositionResearchResult,
): readonly Readonly<Record<string, string | number>>[] {
  return Object.freeze(
    result.speciesInclusion.map((entry) =>
      Object.freeze({
        species: entry.displayName,
        compositions: entry.compositionCount,
        averageScore: `${(entry.averageScoreRate * 100).toFixed(1)}%`,
        topQuartile: `${entry.topQuartileAppearances}/${entry.compositionCount}`,
      }),
    ),
  );
}
