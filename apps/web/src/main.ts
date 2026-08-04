import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { watch } from 'vue';

import App from './App.vue';
import {
  applyDevelopmentSystemStateFromUrl,
  developmentFixtureRequestIdFromUrl,
} from './app/development-state';
import { parseWebEnvironment, webEnvironmentKey } from './config/environment';
import { installApplicationErrorHandler } from './app/error-handling';
import { router } from './router';
import { installSystemRouteGuards } from './router/guards';
import { resolveSessionRouteRedirect } from './router/session-route';
import { useAuthSessionStore } from './stores/auth-session';
import { useSystemStatusStore } from './stores/system-status';
import { useSpacetimeSessionStore } from './stores/spacetime-session';
import './styles/main.css';

const app = createApp(App);
const pinia = createPinia();
const environment = parseWebEnvironment(import.meta.env);

app.provide(webEnvironmentKey, environment);
app.use(pinia);
installApplicationErrorHandler(app, pinia);

async function bootstrap(): Promise<void> {
  const auth = useAuthSessionStore(pinia);
  const session = useSpacetimeSessionStore(pinia);
  const systemStatus = useSystemStatusStore(pinia);
  const callbackReturnTo = await auth.initialize(environment);
  if (callbackReturnTo) window.history.replaceState({}, '', callbackReturnTo);

  installSystemRouteGuards(router, pinia);
  const hasDevelopmentStateOverride = applyDevelopmentSystemStateFromUrl(pinia);
  if (!hasDevelopmentStateOverride) {
    const developmentFixtureRequestId = developmentFixtureRequestIdFromUrl();
    let developmentFixtureRequested = false;

    if (!auth.isConfigured) {
      session.connect(environment);
    } else if (auth.isAuthenticated && auth.idToken) {
      session.connect(environment, auth.idToken);
    } else {
      systemStatus.setState('unauthenticated');
    }

    watch(
      () => [auth.state, auth.idToken] as const,
      ([authState, token]) => {
        if (!auth.isConfigured) return;
        if (authState === 'authenticated' && token) {
          session.connect(environment, token);
          return;
        }
        session.disconnect();
        systemStatus.setState('unauthenticated');
      },
    );

    watch(
      () => [session.state, session.player, session.eggs.length] as const,
      ([state, player, eggCount]) => {
        const redirect = resolveSessionRouteRedirect({
          connectionState: state,
          hasPlayer: player !== null,
          hasEgg: eggCount > 0,
          routeName: router.currentRoute.value.name,
        });
        if (redirect) void router.replace(redirect);
      },
      { immediate: true },
    );
    watch(
      () => session.state,
      (state) => {
        if (state !== 'ready' || !developmentFixtureRequestId || developmentFixtureRequested) {
          return;
        }
        developmentFixtureRequested = true;
        void session.sendPing(developmentFixtureRequestId);
      },
      { immediate: true },
    );
  }

  app.use(router).mount('#app');
}

void bootstrap().catch((error: unknown) => {
  const systemStatus = useSystemStatusStore(pinia);
  systemStatus.setFatalError(error instanceof Error ? error.message : 'Application startup failed');
  app.use(router).mount('#app');
});
