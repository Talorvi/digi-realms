import { computed, onBeforeUnmount, onMounted, reactive, watch } from 'vue';

import {
  BATTLE_REPLAY_PREFERENCES_STORAGE_KEY,
  DEFAULT_BATTLE_REPLAY_PREFERENCES,
  normalizeBattleReplayPreferences,
  parseBattleReplayPreferences,
  shouldReduceBattleReplayMotion,
  type BattleReplayPreferences,
} from './replay-preferences';

export function useBattleReplayPreferences() {
  let serializedPreferences: string | null = null;
  if (typeof window !== 'undefined') {
    try {
      serializedPreferences = window.localStorage.getItem(BATTLE_REPLAY_PREFERENCES_STORAGE_KEY);
    } catch {
      serializedPreferences = null;
    }
  }
  const initial =
    typeof window === 'undefined'
      ? DEFAULT_BATTLE_REPLAY_PREFERENCES
      : parseBattleReplayPreferences(serializedPreferences);
  const preferences = reactive<BattleReplayPreferences>({ ...initial });
  const systemReducedMotion = reactive({ value: false });
  let motionQuery: MediaQueryList | null = null;

  function syncMotionPreference(event?: MediaQueryListEvent): void {
    systemReducedMotion.value = event?.matches ?? motionQuery?.matches ?? false;
  }

  onMounted(() => {
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    syncMotionPreference();
    motionQuery.addEventListener('change', syncMotionPreference);
  });

  onBeforeUnmount(() => motionQuery?.removeEventListener('change', syncMotionPreference));

  watch(
    preferences,
    (next) => {
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(
          BATTLE_REPLAY_PREFERENCES_STORAGE_KEY,
          JSON.stringify(normalizeBattleReplayPreferences(next)),
        );
      } catch {
        // Preferences remain usable for the current session when storage is unavailable.
      }
    },
    { deep: true },
  );

  const reducedMotion = computed(() =>
    shouldReduceBattleReplayMotion(preferences.motion, systemReducedMotion.value),
  );

  function reset(): void {
    Object.assign(preferences, DEFAULT_BATTLE_REPLAY_PREFERENCES);
  }

  return { preferences, reducedMotion, reset };
}
