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
import { useSpacetimeSessionStore } from './stores/spacetime-session';
import './styles/main.css';

const app = createApp(App);
const pinia = createPinia();
const environment = parseWebEnvironment(import.meta.env);

app.provide(webEnvironmentKey, environment);
app.use(pinia);
installApplicationErrorHandler(app, pinia);
installSystemRouteGuards(router, pinia);

const hasDevelopmentStateOverride = applyDevelopmentSystemStateFromUrl(pinia);
if (!hasDevelopmentStateOverride) {
  const session = useSpacetimeSessionStore(pinia);
  const developmentFixtureRequestId = developmentFixtureRequestIdFromUrl();
  let developmentFixtureRequested = false;
  session.connect(environment);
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
