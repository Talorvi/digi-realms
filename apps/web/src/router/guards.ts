import type { Pinia } from 'pinia';
import type { Router } from 'vue-router';

import { useSpacetimeSessionStore } from '../stores/spacetime-session';
import { useSystemStatusStore } from '../stores/system-status';

export function installSystemRouteGuards(router: Router, pinia: Pinia): void {
  router.beforeEach((to) => {
    const systemStatus = useSystemStatusStore(pinia);
    const session = useSpacetimeSessionStore(pinia);

    // Authentication decisions belong to the future auth feature. This guard only
    // preserves system-state boundaries and never fabricates an authenticated user.
    if (systemStatus.state === 'fatal-error') {
      return true;
    }

    if (session.state !== 'ready' || to.name === 'spacetime-diagnostic') {
      return true;
    }

    if (!session.player && to.name !== 'onboarding') {
      return '/onboarding';
    }

    if (session.player && to.name === 'onboarding') {
      return '/habitat';
    }

    return true;
  });
}
