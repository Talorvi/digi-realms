import type {
  MyPracticeBattle,
  MyRichPracticeBattle,
  MyTeamBattle,
  TeamBattleSide,
} from '@digital-realms/contracts';

export type BattleHistoryKind = 'practice' | 'rich' | 'team';
export type BattleHistoryOutcome = 'victory' | 'defeat' | 'draw';

export interface BattleHistoryEntry {
  readonly id: string;
  readonly kind: BattleHistoryKind;
  readonly outcome: BattleHistoryOutcome;
  readonly title: string;
  readonly subtitle: string;
  readonly roundsCompleted: number;
  readonly eventCount: number;
  readonly createdAt: string;
  readonly routeName: 'battle-replay' | 'team-battle-replay';
  readonly routeParams: Readonly<Record<string, string>>;
}

function soloOutcome(winnerSide: 'player' | 'opponent' | null): BattleHistoryOutcome {
  if (winnerSide === 'player') return 'victory';
  if (winnerSide === 'opponent') return 'defeat';
  return 'draw';
}

function ownTeamSide(battle: MyTeamBattle, playerId: string | null): TeamBattleSide {
  return playerId && battle.betaController === 'player' && battle.betaOwnerId === playerId
    ? 'beta'
    : 'alpha';
}

function teamOutcome(battle: MyTeamBattle, playerId: string | null): BattleHistoryOutcome {
  const ownSide = ownTeamSide(battle, playerId);
  if (battle.winnerSide === ownSide) return 'victory';
  if (battle.winnerSide === null) return 'draw';
  return 'defeat';
}

export function buildBattleHistory(
  practiceBattles: readonly MyPracticeBattle[],
  richBattles: readonly MyRichPracticeBattle[],
  teamBattles: readonly MyTeamBattle[],
  playerId: string | null,
): readonly BattleHistoryEntry[] {
  const practice = practiceBattles.map((battle): BattleHistoryEntry =>
    Object.freeze({
      id: battle.id,
      kind: 'practice',
      outcome: soloOutcome(battle.winnerSide),
      title: `${battle.playerDisplayName} vs ${battle.opponentDisplayName}`,
      subtitle: battle.encounterDisplayName,
      roundsCompleted: battle.roundsCompleted,
      eventCount: battle.eventCount,
      createdAt: battle.createdAt,
      routeName: 'battle-replay',
      routeParams: Object.freeze({ kind: 'practice', battleId: battle.id }),
    }),
  );
  const rich = richBattles.map((battle): BattleHistoryEntry =>
    Object.freeze({
      id: battle.id,
      kind: 'rich',
      outcome: soloOutcome(battle.winnerSide),
      title: `${battle.playerDisplayName} vs ${battle.opponentDisplayName}`,
      subtitle: battle.techniqueDisplayName,
      roundsCompleted: battle.roundsCompleted,
      eventCount: battle.eventCount,
      createdAt: battle.createdAt,
      routeName: 'battle-replay',
      routeParams: Object.freeze({ kind: 'rich', battleId: battle.id }),
    }),
  );
  const team = teamBattles.map((battle): BattleHistoryEntry =>
    Object.freeze({
      id: battle.id,
      kind: 'team',
      outcome: teamOutcome(battle, playerId),
      title: `${battle.alphaCombatantCount}v${battle.betaCombatantCount} ${battle.mode === 'pvp' ? 'player battle' : 'team practice'}`,
      subtitle: battle.encounterDisplayName,
      roundsCompleted: battle.roundsCompleted,
      eventCount: battle.eventCount,
      createdAt: battle.createdAt,
      routeName: 'team-battle-replay',
      routeParams: Object.freeze({ battleId: battle.id }),
    }),
  );
  return Object.freeze(
    [...practice, ...rich, ...team].sort(
      (left, right) =>
        Date.parse(right.createdAt) - Date.parse(left.createdAt) || right.id.localeCompare(left.id),
    ),
  );
}
