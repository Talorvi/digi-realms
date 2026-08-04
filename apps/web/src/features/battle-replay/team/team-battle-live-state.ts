import type {
  TeamReplayBeat,
  TeamReplayCombatantState,
  TeamReplayState,
} from './team-battle-types';

function clampProgress(progress: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
}

function smoothstep(progress: number): number {
  const clamped = clampProgress(progress);
  return clamped * clamped * (3 - 2 * clamped);
}

function interpolate(from: number, to: number, progress: number): number {
  return from + (to - from) * progress;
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
  const phase = clampProgress(progress);
  const movementPhase = smoothstep(phase);
  const resolutionPhase = smoothstep(Math.max(0, (phase - 0.68) / 0.32));
  const movingIds = new Set(
    beat.movingActorIds ?? (beat.kind === 'move' && beat.actorId ? [beat.actorId] : []),
  );

  return Object.freeze({
    round: beat.stateAfter.round,
    obstacles: phase >= 0.82 ? beat.stateAfter.obstacles : beat.stateBefore.obstacles,
    combatants: Object.freeze(
      beat.stateAfter.combatants.map((after) => {
        const before = combatantById(beat.stateBefore, after.combatantId) ?? after;
        const moving = movingIds.has(after.combatantId);
        return Object.freeze({
          ...after,
          health: Math.round(interpolate(before.health, after.health, resolutionPhase)),
          energy: Math.round(interpolate(before.energy, after.energy, resolutionPhase)),
          barrier: Math.round(interpolate(before.barrier, after.barrier, resolutionPhase)),
          defeated: phase >= 0.98 ? after.defeated : before.defeated,
          statuses: phase >= 0.82 ? after.statuses : before.statuses,
          presentationPosition: moving
            ? Object.freeze({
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
              })
            : before.presentationPosition,
        });
      }),
    ),
  });
}
