import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { watch } from 'vue';

import App from './App.vue';
import { applyDevelopmentSystemStateFromUrl } from './app/development-state';
import { parseWebEnvironment, webEnvironmentKey } from './config/environment';
import { installApplicationErrorHandler } from './app/error-handling';
import { router } from './router';
import { installSystemRouteGuards } from './router/guards';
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
  session.connect(environment);
  watch(
    () => [session.state, session.player] as const,
    ([state, player]) => {
      if (state !== 'ready') return;
      const currentName = router.currentRoute.value.name;
      if (!player && currentName !== 'onboarding' && currentName !== 'spacetime-diagnostic') {
        void router.replace('/onboarding');
      } else if (player && currentName === 'onboarding') {
        void router.replace('/habitat');
      }
    },
    { immediate: true },
  );
}

app.use(router).mount('#app');
