import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

export const systemStates = [
  'initializing',
  'unauthenticated',
  'connecting',
  'connected',
  'reconnecting',
  'offline-readonly',
  'fatal-error',
] as const;

export type SystemState = (typeof systemStates)[number];

export const useSystemStatusStore = defineStore('system-status', () => {
  const state = ref<SystemState>('initializing');
  const fatalMessage = ref<string | null>(null);

  const isConnected = computed(() => state.value === 'connected');
  const isReadOnly = computed(() =>
    ['connecting', 'reconnecting', 'offline-readonly'].includes(state.value),
  );
  const canSubmitCommands = computed(() => state.value === 'connected');

  function setState(nextState: SystemState): void {
    state.value = nextState;
    if (nextState !== 'fatal-error') {
      fatalMessage.value = null;
    }
  }

  function setFatalError(message: string): void {
    fatalMessage.value = message;
    state.value = 'fatal-error';
  }

  return {
    state,
    fatalMessage,
    isConnected,
    isReadOnly,
    canSubmitCommands,
    setState,
    setFatalError,
  };
});
