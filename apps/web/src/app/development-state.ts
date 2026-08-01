import type { Pinia } from 'pinia';

import { systemStates, useSystemStatusStore, type SystemState } from '../stores/system-status';

function isSystemState(value: string): value is SystemState {
  return systemStates.some((state) => state === value);
}

export function applyDevelopmentSystemStateFromUrl(pinia: Pinia): boolean {
  if (!import.meta.env.DEV) {
    return false;
  }

  const value = new URLSearchParams(window.location.search).get('systemState');
  if (value && isSystemState(value)) {
    useSystemStatusStore(pinia).setState(value);
    return true;
  }

  return false;
}

export function developmentFixtureRequestIdFromUrl(): string | null {
  if (!import.meta.env.DEV) return null;

  const fixture = new URLSearchParams(window.location.search).get('developmentFixture');
  if (!fixture) return null;

  return `fixture.${fixture}:${crypto.randomUUID()}`;
}
