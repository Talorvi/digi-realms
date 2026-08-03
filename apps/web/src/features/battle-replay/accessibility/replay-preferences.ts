export type BattleReplayMotionPreference = 'system' | 'reduced' | 'full';

export interface BattleReplayPreferences {
  readonly masterVolume: number;
  readonly musicVolume: number;
  readonly effectsVolume: number;
  readonly muted: boolean;
  readonly captions: boolean;
  readonly motion: BattleReplayMotionPreference;
  readonly highContrast: boolean;
  readonly announceActions: boolean;
}

export const BATTLE_REPLAY_PREFERENCES_STORAGE_KEY = 'digital-realms:battle-replay-preferences:v1';

export const DEFAULT_BATTLE_REPLAY_PREFERENCES: BattleReplayPreferences = Object.freeze({
  masterVolume: 0.72,
  musicVolume: 0.34,
  effectsVolume: 0.78,
  muted: false,
  captions: true,
  motion: 'system',
  highContrast: false,
  announceActions: true,
});

function clampVolume(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(1, Math.max(0, value));
}

function booleanValue(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function motionValue(value: unknown): BattleReplayMotionPreference {
  return value === 'reduced' || value === 'full' || value === 'system' ? value : 'system';
}

export function normalizeBattleReplayPreferences(value: unknown): BattleReplayPreferences {
  const candidate =
    typeof value === 'object' && value !== null && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  return Object.freeze({
    masterVolume: clampVolume(
      candidate.masterVolume,
      DEFAULT_BATTLE_REPLAY_PREFERENCES.masterVolume,
    ),
    musicVolume: clampVolume(candidate.musicVolume, DEFAULT_BATTLE_REPLAY_PREFERENCES.musicVolume),
    effectsVolume: clampVolume(
      candidate.effectsVolume,
      DEFAULT_BATTLE_REPLAY_PREFERENCES.effectsVolume,
    ),
    muted: booleanValue(candidate.muted, DEFAULT_BATTLE_REPLAY_PREFERENCES.muted),
    captions: booleanValue(candidate.captions, DEFAULT_BATTLE_REPLAY_PREFERENCES.captions),
    motion: motionValue(candidate.motion),
    highContrast: booleanValue(
      candidate.highContrast,
      DEFAULT_BATTLE_REPLAY_PREFERENCES.highContrast,
    ),
    announceActions: booleanValue(
      candidate.announceActions,
      DEFAULT_BATTLE_REPLAY_PREFERENCES.announceActions,
    ),
  });
}

export function parseBattleReplayPreferences(serialized: string | null): BattleReplayPreferences {
  if (!serialized) return DEFAULT_BATTLE_REPLAY_PREFERENCES;
  try {
    return normalizeBattleReplayPreferences(JSON.parse(serialized));
  } catch {
    return DEFAULT_BATTLE_REPLAY_PREFERENCES;
  }
}

export function shouldReduceBattleReplayMotion(
  preference: BattleReplayMotionPreference,
  systemPreference: boolean,
): boolean {
  if (preference === 'reduced') return true;
  if (preference === 'full') return false;
  return systemPreference;
}

export function effectiveBattleReplayVolume(
  preferences: BattleReplayPreferences,
  channel: 'music' | 'effects',
): number {
  if (preferences.muted) return 0;
  const channelVolume = channel === 'music' ? preferences.musicVolume : preferences.effectsVolume;
  return Math.min(1, Math.max(0, preferences.masterVolume * channelVolume));
}
