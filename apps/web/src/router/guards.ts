import type { Pinia } from 'pinia';
import type { Router } from 'vue-router';

import { useSpacetimeSessionStore } from '../stores/spacetime-session';
import { useSystemStatusStore } from '../stores/system-status';
import { resolveSessionRouteRedirect } from './session-route';

export function installSystemRouteGuards(router: Router, pinia: Pinia): void {
  router.beforeEach((to) => {
    const systemStatus = useSystemStatusStore(pinia);
    const session = useSpacetimeSessionStore(pinia);

    // Authentication decisions belong to the future auth feature. This guard only
    // preserves system-state boundaries and never fabricates an authenticated user.
    if (systemStatus.state === 'fatal-error') {
      return true;
    }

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
