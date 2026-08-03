import type {
  BattleReplayAnalysisImpact,
  BattleReplayAnalysisReason,
  BattleReplayBeat,
  BattleReplayPostBattleAnalysis,
  BattleReplaySide,
  BattleReplaySummary,
} from '../types';

interface SideMetrics {
  actions: number;
  hits: number;
  damage: number;
  barrierProtection: number;
  statusesInflicted: number;
  waits: number;
}

interface Factor {
  readonly key: string;
  readonly title: string;
  readonly playerValue: number;
  readonly opponentValue: number;
  readonly higherIsBetter: boolean;
  readonly evidence: string;
  readonly winningDetail: string;
  readonly losingDetail: string;
  readonly nextStep: string;
}

function percentage(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function emptyMetrics(): SideMetrics {
  return {
    actions: 0,
    hits: 0,
    damage: 0,
    barrierProtection: 0,
    statusesInflicted: 0,
    waits: 0,
  };
}

function metricsFor(beats: readonly BattleReplayBeat[]): Record<BattleReplaySide, SideMetrics> {
  const metrics: Record<BattleReplaySide, SideMetrics> = {
    player: emptyMetrics(),
    opponent: emptyMetrics(),
  };
  for (const beat of beats) {
    const action = beat.action;
    if (action) {
      const actor = metrics[action.actorSide];
      const target = metrics[action.targetSide];
      actor.actions += 1;
      if (action.hit) actor.hits += 1;
      actor.damage += action.damage;
      target.barrierProtection += action.barrierAbsorbed;
      actor.statusesInflicted += action.statusChanges.filter(
        (status) =>
          status.side === action.targetSide &&
          ['applied', 'refreshed', 'stacked'].includes(status.change),
      ).length;
    }
    if (beat.kind === 'wait') {
      const combatantId = beat.rawEvents[0]?.combatantId;
      if (combatantId === beat.stateBefore.player.combatantId) metrics.player.waits += 1;
      else metrics.opponent.waits += 1;
    }
  }
  return metrics;
}

function healthRatio(finalHealth: number, maximumHealth: number): number {
  return maximumHealth <= 0 ? 0 : finalHealth / maximumHealth;
}

function signedAdvantage(factor: Factor): number {
  const scale = Math.max(1, Math.abs(factor.playerValue), Math.abs(factor.opponentValue));
  const difference = (factor.playerValue - factor.opponentValue) / scale;
  return factor.higherIsBetter ? difference : -difference;
}

function impactFor(advantage: number): BattleReplayAnalysisImpact {
  if (advantage > 0.08) return 'advantage';
  if (advantage < -0.08) return 'disadvantage';
  return 'neutral';
}

function reasonFor(factor: Factor): BattleReplayAnalysisReason {
  const advantage = signedAdvantage(factor);
  const impact = impactFor(advantage);
  return Object.freeze({
    key: factor.key,
    title: factor.title,
    detail:
      impact === 'advantage'
        ? factor.winningDetail
        : impact === 'disadvantage'
          ? factor.losingDetail
          : 'Both sides were nearly even in this part of the battle.',
    evidence: factor.evidence,
    impact,
    weight: Math.abs(advantage),
  });
}

export function buildPostBattleAnalysis(
  beats: readonly BattleReplayBeat[],
  summary: BattleReplaySummary,
): BattleReplayPostBattleAnalysis {
  const metrics = metricsFor(beats);
  const playerAccuracy =
    metrics.player.actions === 0 ? 0 : metrics.player.hits / metrics.player.actions;
  const opponentAccuracy =
    metrics.opponent.actions === 0 ? 0 : metrics.opponent.hits / metrics.opponent.actions;
  const playerHealth = healthRatio(summary.playerFinalHealth, summary.playerMaximumHealth);
  const opponentHealth = healthRatio(summary.opponentFinalHealth, summary.opponentMaximumHealth);
  const factors: readonly Factor[] = [
    {
      key: 'damage',
      title: 'Damage race',
      playerValue: metrics.player.damage,
      opponentValue: metrics.opponent.damage,
      higherIsBetter: true,
      evidence: `${metrics.player.damage} dealt vs ${metrics.opponent.damage} received`,
      winningDetail: 'Your partner created more health pressure across the replay.',
      losingDetail: 'The opponent won the damage exchange before your plan could stabilize.',
      nextStep: 'Prioritize a reliable damage technique earlier in the strategy order.',
    },
    {
      key: 'accuracy',
      title: 'Action reliability',
      playerValue: playerAccuracy,
      opponentValue: opponentAccuracy,
      higherIsBetter: true,
      evidence: `${percentage(playerAccuracy)} accuracy vs ${percentage(opponentAccuracy)}`,
      winningDetail: 'More of your committed actions produced their intended result.',
      losingDetail: 'Missed actions gave the opponent uncontested turns and better energy value.',
      nextStep: 'Move a higher-accuracy technique ahead of riskier finishers.',
    },
    {
      key: 'survival',
      title: 'Survival margin',
      playerValue: playerHealth,
      opponentValue: opponentHealth,
      higherIsBetter: true,
      evidence: `${percentage(playerHealth)} health remaining vs ${percentage(opponentHealth)}`,
      winningDetail: 'Your partner preserved a stronger end-state and controlled the finish.',
      losingDetail: 'Your partner entered the decisive rounds with too little health remaining.',
      nextStep: 'Add earlier barrier or recovery coverage before the low-health phase.',
    },
    {
      key: 'barriers',
      title: 'Barrier value',
      playerValue: metrics.player.barrierProtection,
      opponentValue: metrics.opponent.barrierProtection,
      higherIsBetter: true,
      evidence: `${metrics.player.barrierProtection} protected vs ${metrics.opponent.barrierProtection}`,
      winningDetail: 'Your barriers converted enemy damage into extra tempo.',
      losingDetail: 'The opponent extracted more value from barriers than your partner did.',
      nextStep: 'Time barrier generation before the opponent’s highest-impact action window.',
    },
    {
      key: 'control',
      title: 'Status control',
      playerValue: metrics.player.statusesInflicted,
      opponentValue: metrics.opponent.statusesInflicted,
      higherIsBetter: true,
      evidence: `${metrics.player.statusesInflicted} successful shifts vs ${metrics.opponent.statusesInflicted}`,
      winningDetail: 'Your status effects disrupted more of the opponent’s battle plan.',
      losingDetail: 'The opponent applied more persistent control effects.',
      nextStep: 'Use cleansing, resistance, or faster pressure against status-heavy opponents.',
    },
    {
      key: 'tempo',
      title: 'Energy tempo',
      playerValue: metrics.player.waits,
      opponentValue: metrics.opponent.waits,
      higherIsBetter: false,
      evidence: `${metrics.player.waits} forced waits vs ${metrics.opponent.waits}`,
      winningDetail: 'Your loadout produced fewer dead turns and spent energy more consistently.',
      losingDetail: 'Forced waits surrendered tempo because no legal technique was available.',
      nextStep: 'Lower the strategy’s average energy cost or include a zero-cooldown fallback.',
    },
  ];
  const reasons = factors
    .map(reasonFor)
    .sort((left, right) => right.weight - left.weight || left.key.localeCompare(right.key))
    .slice(0, 3);
  const outcome =
    summary.winnerSide === 'player'
      ? 'victory'
      : summary.winnerSide === 'opponent'
        ? 'defeat'
        : 'draw';
  const decisive =
    reasons.find((reason) =>
      outcome === 'victory'
        ? reason.impact === 'advantage'
        : outcome === 'defeat'
          ? reason.impact === 'disadvantage'
          : reason.impact === 'neutral',
    ) ?? reasons[0];
  const headline =
    outcome === 'victory'
      ? `You won because ${decisive?.title.toLowerCase() ?? 'your plan held together'}.`
      : outcome === 'defeat'
        ? `You lost because ${decisive?.title.toLowerCase() ?? 'the opponent kept the advantage'}.`
        : `The battle stayed even through ${summary.roundsCompleted} rounds.`;
  const summaryText =
    outcome === 'draw'
      ? 'Neither side created a large enough advantage before the round limit.'
      : `${reasons.filter((reason) => reason.impact === 'advantage').length} measured areas favored your partner and ${reasons.filter((reason) => reason.impact === 'disadvantage').length} favored the opponent.`;
  const nextFactor =
    factors.find(
      (factor) => factor.key === reasons.find((reason) => reason.impact === 'disadvantage')?.key,
    ) ??
    factors.find((factor) => factor.key === decisive?.key) ??
    factors[0]!;
  return Object.freeze({
    outcome,
    headline,
    summary: summaryText,
    reasons: Object.freeze(reasons),
    nextStep:
      outcome === 'victory'
        ? `To make the result more repeatable: ${nextFactor.nextStep}`
        : nextFactor.nextStep,
  });
}
