import type { FoundationConnectionState } from '../services/spacetime/foundation-client';

export interface SessionRouteState {
  readonly connectionState: FoundationConnectionState;
  readonly hasPlayer: boolean;
  readonly hasEgg: boolean;
  readonly routeName: unknown;
}

export function resolveSessionRouteRedirect(state: SessionRouteState): string | null {
  if (state.connectionState !== 'ready' || state.routeName === 'spacetime-diagnostic') return null;
  if (!state.hasPlayer) return state.routeName === 'onboarding' ? null : '/onboarding';
  if (!state.hasEgg) return state.routeName === 'starter-selection' ? null : '/starter';
  if (state.routeName === 'onboarding' || state.routeName === 'starter-selection')
    return '/habitat';
  return null;
}
