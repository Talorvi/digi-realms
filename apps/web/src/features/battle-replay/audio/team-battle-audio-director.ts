import type { ComputedRef, Ref } from 'vue';
import { onBeforeUnmount, watch } from 'vue';

import {
  effectiveBattleReplayVolume,
  type BattleReplayPreferences,
} from '../accessibility/replay-preferences';
import type { TeamReplayBeat, TeamReplayObstacle } from '../team/team-battle-types';
import type { BattleAudioCue } from './battle-audio-director';

type TeamTerrainMaterial = NonNullable<TeamReplayObstacle['materialClass']>;

function eventKind(event: Readonly<Record<string, unknown>>): string {
  return typeof event.kind === 'string' ? event.kind : 'event';
}

function materialValue(value: unknown): TeamTerrainMaterial | null {
  return value === 'organic' || value === 'mineral' || value === 'constructed' || value === 'energy'
    ? value
    : null;
}

function materialFromBeat(beat: TeamReplayBeat): TeamTerrainMaterial | null {
  for (const event of beat.rawEvents) {
    const direct = materialValue(event.materialClass ?? event.obstacleMaterialClass);
    if (direct) return direct;
    if (
      typeof event.obstacle === 'object' &&
      event.obstacle !== null &&
      !Array.isArray(event.obstacle)
    ) {
      const nested = materialValue(
        (event.obstacle as Readonly<Record<string, unknown>>).materialClass,
      );
      if (nested) return nested;
    }
  }
  return null;
}

function materialCue(
  material: TeamTerrainMaterial,
  mode: 'collision' | 'damage' | 'repair' | 'reinforce' | 'create',
): BattleAudioCue {
  const profile = {
    organic: { frequency: 196, waveform: 'sine' as const, duration: 300 },
    mineral: { frequency: 110, waveform: 'square' as const, duration: 380 },
    constructed: { frequency: 165, waveform: 'sawtooth' as const, duration: 330 },
    energy: { frequency: 420, waveform: 'triangle' as const, duration: 250 },
  }[material];
  const endingMultiplier =
    mode === 'repair'
      ? 1.35
      : mode === 'reinforce'
        ? 1.6
        : mode === 'create'
          ? 1.2
          : mode === 'damage'
            ? 0.68
            : 0.48;
  return Object.freeze({
    frequency: profile.frequency,
    endingFrequency: profile.frequency * endingMultiplier,
    durationMs: profile.duration + (mode === 'reinforce' ? 100 : mode === 'collision' ? 60 : 0),
    waveform: profile.waveform,
    gain: mode === 'collision' ? 0.46 : mode === 'damage' ? 0.38 : 0.3,
  });
}

export function teamBattleAudioCueFor(beat: TeamReplayBeat): BattleAudioCue | null {
  if (beat.kind === 'intro') {
    return Object.freeze({
      frequency: 146,
      endingFrequency: 220,
      durationMs: 420,
      waveform: 'sine',
      gain: 0.28,
    });
  }
  if (beat.kind === 'round') {
    return Object.freeze({
      frequency: 220,
      endingFrequency: 294,
      durationMs: 170,
      waveform: 'triangle',
      gain: 0.22,
    });
  }
  if (beat.kind === 'move' && (beat.movementAffinities?.length ?? 0) > 0) {
    return Object.freeze({
      frequency: 330,
      endingFrequency: 523,
      durationMs: 260,
      waveform: 'sine',
      gain: 0.34,
    });
  }
  const material = materialFromBeat(beat);
  if (material) {
    if (beat.kind === 'collision') return materialCue(material, 'collision');
    if (beat.kind === 'terrain') {
      const kind = beat.rawEvents
        .map(eventKind)
        .find((candidate) => candidate.startsWith('terrain_'));
      if (kind === 'terrain_repaired') return materialCue(material, 'repair');
      if (kind === 'terrain_reinforced') return materialCue(material, 'reinforce');
      if (kind === 'terrain_damaged' || kind === 'terrain_removed') {
        return materialCue(material, 'damage');
      }
      return materialCue(material, 'create');
    }
  }
  if (beat.kind === 'finish') {
    return Object.freeze({
      frequency: 196,
      endingFrequency: 392,
      durationMs: 720,
      waveform: 'triangle',
      gain: 0.38,
    });
  }
  if (beat.kind === 'wait' || beat.kind === 'recovery') {
    return Object.freeze({
      frequency: 132,
      endingFrequency: 110,
      durationMs: 140,
      waveform: 'sine',
      gain: 0.16,
    });
  }
  if (beat.kind === 'action' || beat.kind === 'projectile' || beat.kind === 'field') {
    return Object.freeze({
      frequency: beat.kind === 'projectile' ? 392 : beat.kind === 'field' ? 294 : 247,
      endingFrequency: beat.kind === 'field' ? 330 : 360,
      durationMs: 240,
      waveform: beat.kind === 'projectile' ? 'triangle' : 'sine',
      gain: 0.3,
    });
  }
  return null;
}

export function useTeamBattleAudioDirector(
  beat: ComputedRef<TeamReplayBeat | null>,
  playing: Ref<boolean>,
  preferences: BattleReplayPreferences,
) {
  let context: AudioContext | null = null;
  let musicOscillator: OscillatorNode | null = null;
  let musicGain: GainNode | null = null;
  let lastCueBeatId: string | null = null;
  let unlocked = false;

  function audioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Context = window.AudioContext;
    if (!Context) return null;
    context ??= new Context();
    return context;
  }

  async function activate(): Promise<void> {
    unlocked = true;
    const activeContext = audioContext();
    if (activeContext?.state === 'suspended') await activeContext.resume();
    syncMusic();
    lastCueBeatId = null;
    if (beat.value && playing.value) playCue(beat.value);
  }

  function stopMusic(): void {
    musicOscillator?.stop();
    musicOscillator?.disconnect();
    musicGain?.disconnect();
    musicOscillator = null;
    musicGain = null;
  }

  function syncMusic(): void {
    const volume = effectiveBattleReplayVolume(preferences, 'music');
    if (!unlocked || !playing.value || volume <= 0) {
      stopMusic();
      return;
    }
    const activeContext = audioContext();
    if (!activeContext) return;
    if (!musicOscillator || !musicGain) {
      musicOscillator = activeContext.createOscillator();
      musicGain = activeContext.createGain();
      musicOscillator.type = 'sine';
      musicOscillator.frequency.value = 49;
      musicOscillator.connect(musicGain);
      musicGain.connect(activeContext.destination);
      musicOscillator.start();
    }
    musicGain.gain.setTargetAtTime(volume * 0.05, activeContext.currentTime, 0.08);
  }

  function playCue(currentBeat: TeamReplayBeat): void {
    if (!unlocked || lastCueBeatId === currentBeat.id) return;
    lastCueBeatId = currentBeat.id;
    const activeContext = audioContext();
    const cue = teamBattleAudioCueFor(currentBeat);
    const volume = effectiveBattleReplayVolume(preferences, 'effects');
    if (!activeContext || !cue || volume <= 0 || activeContext.state !== 'running') return;

    const oscillator = activeContext.createOscillator();
    const gain = activeContext.createGain();
    const start = activeContext.currentTime;
    const end = start + cue.durationMs / 1000;
    oscillator.type = cue.waveform;
    oscillator.frequency.setValueAtTime(cue.frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, cue.endingFrequency), end);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume * cue.gain), start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    oscillator.connect(gain);
    gain.connect(activeContext.destination);
    oscillator.start(start);
    oscillator.stop(end + 0.02);
  }

  watch(
    [
      beat,
      playing,
      () => preferences.muted,
      () => preferences.masterVolume,
      () => preferences.musicVolume,
    ],
    ([currentBeat, isPlaying]) => {
      syncMusic();
      if (currentBeat && isPlaying) playCue(currentBeat);
    },
  );

  watch(
    [() => preferences.effectsVolume, () => preferences.masterVolume, () => preferences.muted],
    () => {
      lastCueBeatId = null;
      if (beat.value && playing.value) playCue(beat.value);
    },
  );

  onBeforeUnmount(() => {
    stopMusic();
    void context?.close();
    context = null;
  });

  return { activate };
}
