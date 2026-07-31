import { readFile } from 'node:fs/promises';

import { describe, expect, it } from 'vitest';

import {
  applyCombatTrainingToProfile,
  deriveCombatTrainingStats,
  resolveDeterministicBattle,
  type CombatRulesetDefinition,
  type CombatantSnapshot,
} from '../../packages/domain/src/combat/index.js';

interface ContentCombatProfile {
  readonly key: string;
  readonly speciesKey: string | null;
  readonly displayName: string;
  readonly maximumHealth: number;
  readonly attack: number;
  readonly defence: number;
  readonly speed: number;
  readonly techniqueKeys: readonly string[];
  readonly strategyTechniqueKeys: readonly string[];
}

interface ContentCombatRuleset extends CombatRulesetDefinition {
  readonly combatantProfiles: readonly ContentCombatProfile[];
}

interface MatrixScenario {
  readonly name: string;
  readonly leftSpeciesKey: string;
  readonly rightSpeciesKey: string;
  readonly leftTraining: 'weak' | 'trained';
  readonly rightTraining: 'weak' | 'trained';
  readonly expectedLeftWinRate: readonly [number, number];
  readonly expectedMedianRounds: readonly [number, number];
}

interface ScenarioResult {
  readonly name: string;
  readonly battles: number;
  readonly leftWinRate: number;
  readonly rightWinRate: number;
  readonly drawRate: number;
  readonly decisionRate: number;
  readonly medianRounds: number;
  readonly p90Rounds: number;
}

const simulationsPerScenario = 2_000;

const trainedProgress = Object.freeze([
  Object.freeze({ drillKey: 'training.controlled_impact', progressUnits: 18 }),
  Object.freeze({ drillKey: 'training.overclock_sprint', progressUnits: 14 }),
  Object.freeze({ drillKey: 'training.threat_identification', progressUnits: 10 }),
  Object.freeze({ drillKey: 'training.pressure_endurance', progressUnits: 8 }),
]);

const scenarios: readonly MatrixScenario[] = Object.freeze([
  Object.freeze({
    name: 'trained Cinderlyn vs weak Rampartusk',
    leftSpeciesKey: 'species.cinderlyn',
    rightSpeciesKey: 'species.rampartusk',
    leftTraining: 'trained',
    rightTraining: 'weak',
    expectedLeftWinRate: [0.5, 0.72],
    expectedMedianRounds: [7, 12],
  }),
  Object.freeze({
    name: 'trained Mirebit vs weak Tidecoil',
    leftSpeciesKey: 'species.mirebit',
    rightSpeciesKey: 'species.tidecoil',
    leftTraining: 'trained',
    rightTraining: 'weak',
    expectedLeftWinRate: [0.45, 0.7],
    expectedMedianRounds: [12, 18],
  }),
  Object.freeze({
    name: 'weak Cinderlyn vs weak Kilnkin',
    leftSpeciesKey: 'species.cinderlyn',
    rightSpeciesKey: 'species.kilnkin',
    leftTraining: 'weak',
    rightTraining: 'weak',
    expectedLeftWinRate: [0.2, 0.48],
    expectedMedianRounds: [5, 10],
  }),
  Object.freeze({
    name: 'trained Cinderlyn vs trained Kilnkin',
    leftSpeciesKey: 'species.cinderlyn',
    rightSpeciesKey: 'species.kilnkin',
    leftTraining: 'trained',
    rightTraining: 'trained',
    expectedLeftWinRate: [0.2, 0.48],
    expectedMedianRounds: [3, 8],
  }),
  Object.freeze({
    name: 'weak Rampartusk vs weak Tidecoil',
    leftSpeciesKey: 'species.rampartusk',
    rightSpeciesKey: 'species.tidecoil',
    leftTraining: 'weak',
    rightTraining: 'weak',
    expectedLeftWinRate: [0.25, 0.7],
    expectedMedianRounds: [12, 18],
  }),
]);

function percentile(sorted: readonly number[], fraction: number): number {
  const index = Math.min(sorted.length - 1, Math.floor(sorted.length * fraction));
  return sorted[index] ?? 0;
}

function profileFor(ruleset: ContentCombatRuleset, speciesKey: string): ContentCombatProfile {
  const profile = ruleset.combatantProfiles.find(
    (candidate) => candidate.speciesKey === speciesKey,
  );
  if (!profile) throw new Error(`Missing combat profile for ${speciesKey}`);
  return profile;
}

function snapshot(
  profile: ContentCombatProfile,
  side: 'player' | 'opponent',
  training: MatrixScenario['leftTraining'],
): CombatantSnapshot {
  const trained = applyCombatTrainingToProfile(
    profile,
    deriveCombatTrainingStats(training === 'trained' ? trainedProgress : []),
  );
  return Object.freeze({
    combatantId: `${side}:${profile.speciesKey}`,
    side,
    speciesKey: profile.speciesKey ?? profile.key,
    displayName: profile.displayName,
    maximumHealth: trained.maximumHealth,
    attack: trained.attack,
    defence: trained.defence,
    speed: trained.speed,
    accuracyBonusBasisPoints: trained.accuracyBonusBasisPoints,
    techniqueKeys: profile.techniqueKeys,
    strategyTechniqueKeys: profile.strategyTechniqueKeys,
  });
}

function runScenario(ruleset: ContentCombatRuleset, scenario: MatrixScenario): ScenarioResult {
  const left = snapshot(
    profileFor(ruleset, scenario.leftSpeciesKey),
    'player',
    scenario.leftTraining,
  );
  const right = snapshot(
    profileFor(ruleset, scenario.rightSpeciesKey),
    'opponent',
    scenario.rightTraining,
  );
  let leftWins = 0;
  let rightWins = 0;
  let draws = 0;
  let decisions = 0;
  const rounds: number[] = [];
  for (let seed = 1; seed <= simulationsPerScenario; seed += 1) {
    const result = resolveDeterministicBattle({
      battleId: `balance:${scenario.name}:${seed}`,
      seed,
      ruleset,
      techniques: ruleset.techniques,
      statuses: ruleset.statuses,
      player: left,
      opponent: right,
    });
    if (result.winnerSide === 'player') leftWins += 1;
    else if (result.winnerSide === 'opponent') rightWins += 1;
    else draws += 1;
    if (result.reason === 'decision') decisions += 1;
    rounds.push(result.roundsCompleted);
  }
  rounds.sort((leftRound, rightRound) => leftRound - rightRound);
  return Object.freeze({
    name: scenario.name,
    battles: simulationsPerScenario,
    leftWinRate: leftWins / simulationsPerScenario,
    rightWinRate: rightWins / simulationsPerScenario,
    drawRate: draws / simulationsPerScenario,
    decisionRate: decisions / simulationsPerScenario,
    medianRounds: percentile(rounds, 0.5),
    p90Rounds: percentile(rounds, 0.9),
  });
}

describe('Combat Balance V2 matrix', () => {
  it('keeps battles watchable while allowing training to cross one evolution stage', async () => {
    const ruleset = JSON.parse(
      await readFile('content/combat/pulseglass-foundation-1.json', 'utf8'),
    ) as ContentCombatRuleset;
    const results = scenarios.map((scenario) => runScenario(ruleset, scenario));
    console.table(
      results.map((result) => ({
        matchup: result.name,
        leftWin: `${(result.leftWinRate * 100).toFixed(1)}%`,
        draw: `${(result.drawRate * 100).toFixed(2)}%`,
        decision: `${(result.decisionRate * 100).toFixed(1)}%`,
        medianRounds: result.medianRounds,
        p90Rounds: result.p90Rounds,
      })),
    );

    for (const [index, result] of results.entries()) {
      const scenario = scenarios[index]!;
      expect(result.leftWinRate, scenario.name).toBeGreaterThanOrEqual(
        scenario.expectedLeftWinRate[0],
      );
      expect(result.leftWinRate, scenario.name).toBeLessThanOrEqual(
        scenario.expectedLeftWinRate[1],
      );
      expect(result.drawRate, scenario.name).toBeLessThanOrEqual(0.005);
      expect(result.medianRounds, scenario.name).toBeGreaterThanOrEqual(
        scenario.expectedMedianRounds[0],
      );
      expect(result.medianRounds, scenario.name).toBeLessThanOrEqual(
        scenario.expectedMedianRounds[1],
      );
      expect(result.p90Rounds, scenario.name).toBeLessThanOrEqual(18);
    }
  });

  it('keeps the complete current species matrix below the draw threshold', async () => {
    const ruleset = JSON.parse(
      await readFile('content/combat/pulseglass-foundation-1.json', 'utf8'),
    ) as ContentCombatRuleset;
    const profiles = ruleset.combatantProfiles.filter((profile) => profile.speciesKey !== null);
    const summaries: {
      matchup: string;
      drawRate: number;
      decisionRate: number;
      medianRounds: number;
    }[] = [];
    for (const leftProfile of profiles) {
      for (const rightProfile of profiles) {
        const left = snapshot(leftProfile, 'player', 'weak');
        const right = snapshot(rightProfile, 'opponent', 'weak');
        const rounds: number[] = [];
        let draws = 0;
        let decisions = 0;
        const samples = 200;
        for (let seed = 1; seed <= samples; seed += 1) {
          const result = resolveDeterministicBattle({
            battleId: `matrix:${leftProfile.key}:${rightProfile.key}:${seed}`,
            seed,
            ruleset,
            techniques: ruleset.techniques,
            statuses: ruleset.statuses,
            player: left,
            opponent: right,
          });
          if (result.winnerSide === null) draws += 1;
          if (result.reason === 'decision') decisions += 1;
          rounds.push(result.roundsCompleted);
        }
        rounds.sort((leftRound, rightRound) => leftRound - rightRound);
        summaries.push({
          matchup: `${leftProfile.displayName} vs ${rightProfile.displayName}`,
          drawRate: draws / samples,
          decisionRate: decisions / samples,
          medianRounds: percentile(rounds, 0.5),
        });
      }
    }
    const worst = summaries
      .sort(
        (left, right) =>
          right.drawRate - left.drawRate ||
          right.decisionRate - left.decisionRate ||
          right.medianRounds - left.medianRounds,
      )
      .slice(0, 10);
    console.table(
      worst.map((entry) => ({
        matchup: entry.matchup,
        draw: `${(entry.drawRate * 100).toFixed(1)}%`,
        decision: `${(entry.decisionRate * 100).toFixed(1)}%`,
        medianRounds: entry.medianRounds,
      })),
    );
    expect(Math.max(...summaries.map((entry) => entry.drawRate))).toBeLessThanOrEqual(0.005);
  });
});
