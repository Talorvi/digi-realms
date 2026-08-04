import type { Pinia } from 'pinia';
import type { Router } from 'vue-router';

import { useSpacetimeSessionStore } from '../stores/spacetime-session';
import { useSystemStatusStore } from '../stores/system-status';
import { useAuthSessionStore } from '../stores/auth-session';
import { resolveAuthenticationRouteRedirect } from './authentication-route';
import { resolveSessionRouteRedirect } from './session-route';

export function installSystemRouteGuards(router: Router, pinia: Pinia): void {
  router.beforeEach((to) => {
    const systemStatus = useSystemStatusStore(pinia);
    const session = useSpacetimeSessionStore(pinia);
    const auth = useAuthSessionStore(pinia);

    if (systemStatus.state === 'fatal-error') {
      return true;
    }

    const authenticationRedirect = resolveAuthenticationRouteRedirect({
      configured: auth.isConfigured,
      authenticated: auth.isAuthenticated,
      loading: auth.state === 'loading',
      routeName: to.name,
      fullPath: to.fullPath,
    });
    if (authenticationRedirect) return authenticationRedirect;

    if (auth.isConfigured && !auth.isAuthenticated) return true;

    const redirect = resolveSessionRouteRedirect({
      connectionState: session.state,
      hasPlayer: session.player !== null,
      hasEgg: session.eggs.length > 0,
      routeName: to.name,
    });
    if (redirect) return redirect;

    return true;
  });
}
