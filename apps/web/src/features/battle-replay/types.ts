export const BATTLE_REPLAY_BASE_SLOWDOWN = 4;

export type BattleReplayKind = 'practice' | 'rich';
export type BattleReplaySide = 'player' | 'opponent';
export type BattleReplaySchool =
  'body' | 'ember' | 'current' | 'gale' | 'stone' | 'bloom' | 'venom' | 'resonance';
export type BattleReplayArchetype =
  'contact' | 'projectile' | 'wave' | 'barrier' | 'healing' | 'field' | 'status';
export type BattleReplayMotion =
  | 'slash'
  | 'bite'
  | 'charge'
  | 'pounce'
  | 'projectile'
  | 'beam'
  | 'wave'
  | 'slam'
  | 'cloud'
  | 'barrier'
  | 'healing'
  | 'field'
  | 'counter'
  | 'status';
export type BattleReplayTrajectory =
  'none' | 'self' | 'dash' | 'straight' | 'arc' | 'lob' | 'cone' | 'radial' | 'ground';
export type BattleReplayImpactStyle =
  'physical' | 'ember' | 'current' | 'gale' | 'stone' | 'bloom' | 'venom' | 'resonance' | 'support';
export type BattleReplayBarrierStyle =
  'neutral' | 'mineral' | 'current' | 'resonance' | 'bloom' | 'thermal' | 'veil';
export type BattleReplayFieldStyle =
  'wildfire' | 'high_tide' | 'stormfront' | 'unstable_ground' | 'overgrowth' | 'miasma';
export type BattleReplayDurationClass = 'quick' | 'standard' | 'heavy' | 'field';
export type BattleReplayScreenShake = 'none' | 'subtle' | 'medium' | 'heavy';
export type BattleReplayImportance = 'routine' | 'notable' | 'critical' | 'finisher';
export type BattleReplayActionPhase =
  'settled' | 'anticipation' | 'travel' | 'impact' | 'reaction' | 'recovery';
export type BattleReplaySpeed = 1 | 1.5 | 2;
export type BattleReplayCameraCue =
  | 'wide'
  | 'actor_focus'
  | 'target_focus'
  | 'tracking_contact'
  | 'tracking_projectile'
  | 'area_overview'
  | 'critical_closeup'
  | 'finisher';

export interface BattleReplaySummary {
  readonly id: string;
  readonly kind: BattleReplayKind;
  readonly playerSpeciesKey: string;
  readonly playerDisplayName: string;
  readonly opponentDisplayName: string;
  readonly winnerSide: BattleReplaySide | null;
  readonly reason: string;
  readonly roundsCompleted: number;
  readonly eventCount: number;
  readonly playerMaximumHealth: number;
  readonly playerFinalHealth: number;
  readonly playerFinalEnergy: number;
  readonly playerFinalBarrier: number;
  readonly opponentMaximumHealth: number;
  readonly opponentFinalHealth: number;
  readonly opponentFinalEnergy: number;
  readonly opponentFinalBarrier: number;
}

export interface BattleReplayStoredEvent {
  readonly id: string;
  readonly sequence: number;
  readonly kind: string;
  readonly round: number | null;
  readonly eventJson: string;
}

export interface BattleReplayStatusState {
  readonly key: string;
  readonly remainingRounds: number;
  readonly stacks: number;
}

export interface BattleReplayCombatantState {
  readonly combatantId: string;
  readonly displayName: string;
  readonly speciesKey: string;
  readonly maximumHealth: number;
  readonly health: number;
  readonly energy: number;
  readonly barrier: number;
  readonly barrierStyle: BattleReplayBarrierStyle | null;
  readonly statuses: readonly BattleReplayStatusState[];
}

export interface BattleReplayFieldState {
  readonly key: string;
  readonly style: BattleReplayFieldStyle;
  readonly remainingRounds: number;
  readonly sourceTechniqueKey: string;
}

export interface BattleReplayState {
  readonly round: number;
  readonly field: BattleReplayFieldState | null;
  readonly player: BattleReplayCombatantState;
  readonly opponent: BattleReplayCombatantState;
}

export interface BattleReplayStatusChange {
  readonly side: BattleReplaySide;
  readonly statusKey: string;
  readonly change: string;
  readonly remainingRounds: number;
  readonly stacks: number;
}

export interface BattleReplayFieldChange {
  readonly change: string;
  readonly previousFieldKey: string | null;
  readonly fieldKey: string | null;
  readonly remainingRounds: number;
}

export interface BattleReplayAction {
  readonly actorSide: BattleReplaySide;
  readonly targetSide: BattleReplaySide;
  readonly techniqueKey: string;
  readonly techniqueName: string;
  readonly hit: boolean;
  readonly damage: number;
  readonly barrierAbsorbed: number;
  readonly healing: number;
  readonly barrierGain: number;
  readonly statusChanges: readonly BattleReplayStatusChange[];
  readonly fieldChange: BattleReplayFieldChange | null;
  readonly reactionTriggered: boolean;
  readonly school: BattleReplaySchool;
  readonly archetype: BattleReplayArchetype;
  readonly motion: BattleReplayMotion;
  readonly trajectory: BattleReplayTrajectory;
  readonly impactStyle: BattleReplayImpactStyle;
  readonly barrierStyle: BattleReplayBarrierStyle;
  readonly durationClass: BattleReplayDurationClass;
  readonly screenShake: BattleReplayScreenShake;
  readonly preferredCameraCue: BattleReplayCameraCue;
  readonly occurrence: number;
}

export type BattleReplayBeatKind = 'intro' | 'round' | 'action' | 'wait' | 'finish';

export interface BattleReplayBeat {
  readonly id: string;
  readonly kind: BattleReplayBeatKind;
  readonly round: number;
  readonly durationMs: number;
  readonly narration: string;
  readonly pressureLevel: number;
  readonly importance: BattleReplayImportance;
  readonly cameraCue: BattleReplayCameraCue;
  readonly stateBefore: BattleReplayState;
  readonly stateAfter: BattleReplayState;
  readonly action: BattleReplayAction | null;
  readonly rawEvents: readonly Readonly<Record<string, unknown>>[];
}

export interface BattleReplayInsight {
  readonly label: string;
  readonly value: string;
  readonly detail: string;
}

export type BattleReplayAnalysisImpact = 'advantage' | 'disadvantage' | 'neutral';

export interface BattleReplayAnalysisReason {
  readonly key: string;
  readonly title: string;
  readonly detail: string;
  readonly evidence: string;
  readonly impact: BattleReplayAnalysisImpact;
  readonly weight: number;
}

export interface BattleReplayPostBattleAnalysis {
  readonly outcome: 'victory' | 'defeat' | 'draw';
  readonly headline: string;
  readonly summary: string;
  readonly reasons: readonly BattleReplayAnalysisReason[];
  readonly nextStep: string;
}

export interface BattleReplayTimeline {
  readonly battleId: string;
  readonly playerCombatantId: string;
  readonly opponentCombatantId: string;
  readonly beats: readonly BattleReplayBeat[];
  readonly insights: readonly BattleReplayInsight[];
  readonly analysis: BattleReplayPostBattleAnalysis;
}
