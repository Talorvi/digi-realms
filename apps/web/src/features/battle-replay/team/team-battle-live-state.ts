import type {
  TeamReplayBeat,
  TeamReplayCombatantState,
  TeamReplayState,
} from './team-battle-types';

const IMPACT_START = 0.68;
const IMPACT_DURATION = 1 - IMPACT_START;

export function clampReplayProgress(progress: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
}

export function smoothReplayProgress(progress: number): number {
  const clamped = clampReplayProgress(progress);
  return clamped * clamped * (3 - 2 * clamped);
}

function interpolate(from: number, to: number, progress: number): number {
  return from + (to - from) * progress;
}

export function replayImpactProgress(progress: number): number {
  return smoothReplayProgress((clampReplayProgress(progress) - IMPACT_START) / IMPACT_DURATION);
}

export function replayProjectileProgress(progress: number): number {
  return smoothReplayProgress(clampReplayProgress(progress) / IMPACT_START);
}

export function replayMovementProgress(
  beat: TeamReplayBeat,
  combatantId: string,
  progress: number,
): number {
  const movingIds = new Set(
    beat.movingActorIds ?? (beat.kind === 'move' && beat.actorId ? [beat.actorId] : []),
  );
  return movingIds.has(combatantId)
    ? smoothReplayProgress(progress)
    : replayImpactProgress(progress);
}

export function replayFeedbackProgress(progress: number, delayRatio = 0): number {
  const delayedStart = Math.min(0.94, IMPACT_START + Math.max(0, delayRatio));
  return smoothReplayProgress((clampReplayProgress(progress) - delayedStart) / (1 - delayedStart));
}

function combatantById(
  state: TeamReplayState,
  combatantId: string,
): TeamReplayCombatantState | null {
  return state.combatants.find((combatant) => combatant.combatantId === combatantId) ?? null;
}

export function interpolateTeamReplayState(
  beat: TeamReplayBeat,
  progress: number,
): TeamReplayState {
  const phase = clampReplayProgress(progress);
  const resolutionPhase = replayImpactProgress(phase);

  return Object.freeze({
    round: beat.stateAfter.round,
    obstacles: phase >= 0.82 ? beat.stateAfter.obstacles : beat.stateBefore.obstacles,
    combatants: Object.freeze(
      beat.stateAfter.combatants.map((after) => {
        const before = combatantById(beat.stateBefore, after.combatantId) ?? after;
        const movementPhase = replayMovementProgress(beat, after.combatantId, phase);
        return Object.freeze({
          ...after,
          health: Math.round(interpolate(before.health, after.health, resolutionPhase)),
          energy: Math.round(interpolate(before.energy, after.energy, resolutionPhase)),
          barrier: Math.round(interpolate(before.barrier, after.barrier, resolutionPhase)),
          defeated: phase >= 0.98 ? after.defeated : before.defeated,
          statuses: phase >= 0.82 ? after.statuses : before.statuses,
          presentationPosition: Object.freeze({
            x: interpolate(
              before.presentationPosition.x,
              after.presentationPosition.x,
              movementPhase,
            ),
            y: interpolate(
              before.presentationPosition.y,
              after.presentationPosition.y,
              movementPhase,
            ),
          }),
        });
      }),
    ),
  });
}
