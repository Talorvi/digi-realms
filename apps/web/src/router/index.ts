import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';

import { canAccessDiagnostics } from './diagnostic-access';

export const primaryRoutes = [
  { path: '/habitat', name: 'habitat', label: 'Habitat' },
  { path: '/partners', name: 'partners', label: 'Partners' },
  { path: '/expeditions', name: 'expeditions', label: 'Expeditions' },
  { path: '/dungeons', name: 'dungeons', label: 'Dungeons' },
  { path: '/calendar', name: 'calendar', label: 'Calendar' },
  { path: '/battle', name: 'battle', label: 'Battle' },
  { path: '/journal', name: 'journal', label: 'Journal' },
] as const;

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/habitat' },
  {
    path: '/login',
    name: 'login',
    component: () => import('../components/system/UnauthenticatedState.vue'),
    meta: { title: 'Sign in' },
  },
  {
    path: '/auth/callback',
    name: 'auth-callback',
    component: () => import('../views/AuthCallbackView.vue'),
    meta: { title: 'Completing sign in' },
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('../views/ProfileView.vue'),
    meta: { title: 'Player profile' },
  },
  {
    path: '/onboarding',
    name: 'onboarding',
    component: () => import('../views/OnboardingView.vue'),
    meta: { title: 'Create player profile' },
  },
  {
    path: '/starter',
    name: 'starter-selection',
    component: () => import('../views/StarterSelectionView.vue'),
    meta: { title: 'Choose starter Egg' },
  },
  {
    path: '/habitat',
    name: 'habitat',
    component: () => import('../views/HabitatView.vue'),
    meta: { title: 'Habitat' },
  },
  {
    path: '/partners',
    name: 'partners',
    component: () => import('../views/PartnersView.vue'),
    meta: { title: 'Partners' },
  },
  {
    path: '/expeditions',
    name: 'expeditions',
    component: () => import('../views/ExpeditionsView.vue'),
    meta: { title: 'Expeditions' },
  },
  {
    path: '/dungeons',
    name: 'dungeons',
    component: () => import('../views/DungeonsView.vue'),
    meta: { title: 'Dungeons' },
  },
  {
    path: '/calendar',
    name: 'calendar',
    component: () => import('../views/WorldCalendarView.vue'),
    meta: { title: 'World Calendar' },
  },
  {
    path: '/battle',
    name: 'battle',
    component: () => import('../views/BattleView.vue'),
    meta: { title: 'Battle' },
  },
  {
    path: '/battle/replay/team/:battleId',
    name: 'team-battle-replay',
    component: () => import('../views/TeamBattleReplayView.vue'),
    meta: { title: 'Team battle replay', immersive: true },
  },
  {
    path: '/battle/replay/:kind/:battleId',
    name: 'battle-replay',
    component: () => import('../views/BattleReplayView.vue'),
    meta: { title: 'Battle replay', immersive: true },
  },
  {
    path: '/journal',
    name: 'journal',
    component: () => import('../views/JournalView.vue'),
    meta: { title: 'Journal' },
  },
  {
    path: '/__diagnostics/spacetime',
    name: 'spacetime-diagnostic',
    component: () => import('../views/diagnostics/SpacetimeDiagnosticView.vue'),
    beforeEnter: () =>
      canAccessDiagnostics(import.meta.env.VITE_DIGITAL_REALMS_ENV) ? true : '/habitat',
    meta: { title: 'SpaceTimeDB diagnostic' },
  },
  {
    path: '/__diagnostics/replays',
    name: 'replay-test-lab',
    component: () => import('../views/diagnostics/ReplayTestLabView.vue'),
    beforeEnter: () =>
      canAccessDiagnostics(import.meta.env.VITE_DIGITAL_REALMS_ENV) ? true : '/habitat',
    meta: { title: 'Replay Test Lab', immersive: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
    meta: { title: 'Not found' },
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : 'Digital Realms';
  document.title = title === 'Digital Realms' ? title : `${title} · Digital Realms`;
});
