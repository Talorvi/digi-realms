import type { TeamBattleDeploymentSlotKey, TeamBattleTacticKey } from '@digital-realms/contracts';

export type TeamTacticKey = TeamBattleTacticKey;

export interface TeamDeploymentSlotDefinition {
  readonly key: TeamBattleDeploymentSlotKey;
  readonly rank: 'front' | 'back';
  readonly lane: 1 | 2 | 3 | 4;
  readonly label: string;
}

export interface TeamTacticDefinition {
  readonly key: TeamTacticKey;
  readonly label: string;
  readonly summary: string;
}

export const teamTactics: readonly TeamTacticDefinition[] = Object.freeze([
  Object.freeze({
    key: 'balanced',
    label: 'Balanced',
    summary: 'The AI distributes pressure and avoids locking every partner onto the same target.',
  }),
  Object.freeze({
    key: 'focus_fire',
    label: 'Focus Fire',
    summary: 'The team concentrates on wounded targets to secure eliminations quickly.',
  }),
  Object.freeze({
    key: 'break_frontline',
    label: 'Break Frontline',
    summary: 'The team challenges the healthiest available targets before pushing deeper.',
  }),
  Object.freeze({
    key: 'controlled_advance',
    label: 'Controlled Advance',
    summary: 'The AI follows a stable target order and minimizes erratic target switching.',
  }),
]);

export function isTeamTacticKey(value: string): value is TeamTacticKey {
  return teamTactics.some((tactic) => tactic.key === value);
}

export function teamTacticLabel(tacticKey: TeamTacticKey): string {
  return teamTactics.find((tactic) => tactic.key === tacticKey)?.label ?? 'Balanced';
}

export const teamDeploymentSlots: readonly TeamDeploymentSlotDefinition[] = Object.freeze([
  ...([1, 2, 3, 4] as const).map((lane) =>
    Object.freeze({
      key: `front_${lane}` as TeamBattleDeploymentSlotKey,
      rank: 'front' as const,
      lane,
      label: `Front ${lane}`,
    }),
  ),
  ...([1, 2, 3, 4] as const).map((lane) =>
    Object.freeze({
      key: `back_${lane}` as TeamBattleDeploymentSlotKey,
      rank: 'back' as const,
      lane,
      label: `Back ${lane}`,
    }),
  ),
]);

export function isTeamDeploymentSlotKey(value: string): value is TeamBattleDeploymentSlotKey {
  return teamDeploymentSlots.some((slot) => slot.key === value);
}

export function defaultTeamDeploymentSlots(
  combatantCount: number,
): readonly TeamBattleDeploymentSlotKey[] {
  const count = Math.max(0, Math.min(4, Math.trunc(combatantCount)));
  return Object.freeze(teamDeploymentSlots.slice(0, count).map((slot) => slot.key));
}
