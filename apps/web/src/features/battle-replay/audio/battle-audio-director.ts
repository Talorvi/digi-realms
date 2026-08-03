import type { ComputedRef, Ref } from 'vue';
import { onBeforeUnmount, watch } from 'vue';

import {
  effectiveBattleReplayVolume,
  type BattleReplayPreferences,
} from '../accessibility/replay-preferences';
import type { BattleReplayBeat } from '../types';

export interface BattleAudioCue {
  readonly frequency: number;
  readonly endingFrequency: number;
  readonly durationMs: number;
  readonly waveform: OscillatorType;
  readonly gain: number;
}

export function battleAudioCueFor(beat: BattleReplayBeat): BattleAudioCue | null {
  if (beat.kind === 'intro') {
    return Object.freeze({
      frequency: 164,
      endingFrequency: 246,
      durationMs: 420,
      waveform: 'sine',
      gain: 0.32,
    });
  }
  if (beat.kind === 'round') {
    return Object.freeze({
      frequency: beat.pressureLevel > 0 ? 294 : 220,
      endingFrequency: beat.pressureLevel > 0 ? 392 : 294,
      durationMs: 180,
      waveform: 'triangle',
      gain: 0.24,
    });
  }
  if (beat.kind === 'wait') {
    return Object.freeze({
      frequency: 132,
      endingFrequency: 110,
      durationMs: 140,
      waveform: 'sine',
      gain: 0.16,
    });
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
  const action = beat.action;
  if (!action) return null;
  const frequencyBySchool = {
    body: 174,
    ember: 247,
    current: 330,
    gale: 392,
    stone: 130,
    bloom: 294,
    venom: 208,
    resonance: 440,
  } as const;
  const base = frequencyBySchool[action.school];
  const gain = beat.importance === 'finisher' ? 0.46 : beat.importance === 'critical' ? 0.38 : 0.28;
  return Object.freeze({
    frequency: base,
    endingFrequency: action.hit ? base * 1.45 : base * 0.78,
    durationMs: action.hit ? 260 : 150,
    waveform:
      action.archetype === 'contact' ? 'square' : action.archetype === 'wave' ? 'sine' : 'triangle',
    gain,
  });
}

export function useBattleAudioDirector(
  beat: ComputedRef<BattleReplayBeat | null>,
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
      musicOscillator.frequency.value = 55;
      musicOscillator.connect(musicGain);
      musicGain.connect(activeContext.destination);
      musicOscillator.start();
    }
    musicGain.gain.setTargetAtTime(volume * 0.055, activeContext.currentTime, 0.08);
  }

  function playCue(currentBeat: BattleReplayBeat): void {
    if (!unlocked) return;
    if (lastCueBeatId === currentBeat.id) return;
    lastCueBeatId = currentBeat.id;
    const activeContext = audioContext();
    const cue = battleAudioCueFor(currentBeat);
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
