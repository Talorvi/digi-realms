import { createPinia } from 'pinia';
import { createApp } from 'vue';

import App from './App.vue';
import { applyDevelopmentSystemStateFromUrl } from './app/development-state';
import { parseWebEnvironment, webEnvironmentKey } from './config/environment';
import { useSpacetimeDiagnosticStore } from './features/diagnostics/spacetime-diagnostic-store';
import { installApplicationErrorHandler } from './app/error-handling';
import { router } from './router';
import { installSystemRouteGuards } from './router/guards';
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
  useSpacetimeDiagnosticStore(pinia).connect(environment);
}

app.use(router).mount('#app');
