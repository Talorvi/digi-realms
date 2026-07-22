import type { App } from 'vue';
import type { Pinia } from 'pinia';

import { useSystemStatusStore } from '../stores/system-status';

export function installApplicationErrorHandler(app: App, pinia: Pinia): void {
  app.config.errorHandler = (error, _instance, info) => {
    const message = error instanceof Error ? error.message : 'Unexpected application error';
    useSystemStatusStore(pinia).setFatalError(message);
    console.error('Unhandled Vue error', { error, info });
  };
}
