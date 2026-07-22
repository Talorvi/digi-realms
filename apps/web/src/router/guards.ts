import type { Pinia } from 'pinia';
import type { Router } from 'vue-router';

import { useSystemStatusStore } from '../stores/system-status';

export function installSystemRouteGuards(router: Router, pinia: Pinia): void {
  router.beforeEach(() => {
    const systemStatus = useSystemStatusStore(pinia);

    // Authentication decisions belong to the future auth feature. This guard only
    // preserves system-state boundaries and never fabricates an authenticated user.
    if (systemStatus.state === 'fatal-error') {
      return true;
    }

    return true;
  });
}
