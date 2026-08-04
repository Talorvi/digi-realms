import { safeAuthReturnPath } from '../features/auth/auth-profile';

export interface AuthenticationRouteState {
  readonly configured: boolean;
  readonly authenticated: boolean;
  readonly loading: boolean;
  readonly routeName: unknown;
  readonly fullPath: string;
}

const publicRouteNames = new Set(['login']);

export function resolveAuthenticationRouteRedirect(state: AuthenticationRouteState): string | null {
  if (!state.configured) return state.routeName === 'login' ? '/habitat' : null;
  if (state.loading) return null;

  const routeName = typeof state.routeName === 'string' ? state.routeName : '';
  if (!state.authenticated && routeName === 'auth-callback') return '/login';
  if (!state.authenticated && !publicRouteNames.has(routeName)) {
    const returnTo = encodeURIComponent(safeAuthReturnPath(state.fullPath));
    return `/login?returnTo=${returnTo}`;
  }
  if (state.authenticated && (routeName === 'login' || routeName === 'auth-callback')) {
    return '/habitat';
  }
  return null;
}
