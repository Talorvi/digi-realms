import type { BattleReplayActionPhase, BattleReplayBeat, BattleReplaySide } from '../types';

export type BattleCameraFocus = BattleReplaySide | 'center';

export interface BattleCameraFrame {
  readonly focus: BattleCameraFocus;
  readonly xPercent: number;
  readonly yPercent: number;
  readonly zoom: number;
  readonly shakePixels: number;
}

function focusX(side: BattleReplaySide): number {
  return side === 'player' ? 7.5 : -7.5;
}

function shakeFor(beat: BattleReplayBeat, phase: BattleReplayActionPhase): number {
  if (phase !== 'impact' || !beat.action) return 0;
  if (beat.action.screenShake === 'heavy') return 7;
  if (beat.action.screenShake === 'medium') return 4;
  if (beat.action.screenShake === 'subtle') return 2;
  return 0;
}

export function resolveBattleCameraFrame(
  beat: BattleReplayBeat,
  phase: BattleReplayActionPhase,
): BattleCameraFrame {
  const action = beat.action;
  if (!action) {
    return Object.freeze({
      focus: 'center',
      xPercent: 0,
      yPercent: beat.kind === 'intro' ? 1.5 : 0,
      zoom: beat.cameraCue === 'wide' ? 0.96 : 1,
      shakePixels: 0,
    });
  }

  const actorX = focusX(action.actorSide);
  const targetX = focusX(action.targetSide);
  const supportAction = ['barrier', 'healing', 'status'].includes(action.archetype);
  const impactFocus = supportAction ? action.actorSide : action.targetSide;
  const impactX = supportAction ? actorX : targetX;

  if (phase === 'anticipation') {
    return Object.freeze({
      focus: action.actorSide,
      xPercent: actorX,
      yPercent: -0.5,
      zoom: beat.cameraCue === 'area_overview' ? 0.96 : 1.035,
      shakePixels: 0,
    });
  }

  if (phase === 'travel') {
    const tracking = ['tracking_contact', 'tracking_projectile'].includes(beat.cameraCue);
    return Object.freeze({
      focus: tracking ? 'center' : action.actorSide,
      xPercent: tracking ? (actorX + targetX) / 2 : actorX * 0.55,
      yPercent: action.trajectory === 'arc' || action.trajectory === 'lob' ? 1.5 : -0.5,
      zoom: beat.cameraCue === 'area_overview' ? 0.94 : 1.055,
      shakePixels: 0,
    });
  }

  if (phase === 'impact' || phase === 'reaction') {
    const criticalZoom =
      beat.importance === 'finisher' ? 1.16 : beat.importance === 'critical' ? 1.12 : 1.085;
    return Object.freeze({
      focus: impactFocus,
      xPercent: impactX,
      yPercent: phase === 'impact' ? -1 : 0,
      zoom: beat.cameraCue === 'area_overview' ? 0.97 : criticalZoom,
      shakePixels: shakeFor(beat, phase),
    });
  }

  return Object.freeze({
    focus: 'center',
    xPercent: 0,
    yPercent: 0,
    zoom: beat.cameraCue === 'area_overview' ? 0.97 : 1,
    shakePixels: 0,
  });
}
