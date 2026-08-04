import { computed, ref, shallowRef } from 'vue';
import { defineStore } from 'pinia';
import {
  UserManager,
  WebStorageStateStore,
  type User,
  type UserManagerSettings,
} from 'oidc-client-ts';

import type { WebEnvironment } from '../config/environment';
import {
  authenticatedUserProfile,
  playerRegistrationDefaults,
  safeAuthReturnPath,
  type AuthenticatedUserProfile,
} from '../features/auth/auth-profile';

export type AuthenticationState =
  'disabled' | 'loading' | 'unauthenticated' | 'authenticated' | 'error';

function isSigninCallbackLocation(): boolean {
  if (window.location.pathname !== '/auth/callback') return false;
  const search = new URLSearchParams(location.search);
  return search.has('code') || search.has('error');
}

function managerSettings(environment: WebEnvironment): UserManagerSettings {
  if (!environment.oidcIssuer || !environment.oidcClientId) {
    throw new Error('OIDC environment is incomplete');
  }
  return {
    authority: environment.oidcIssuer,
    client_id: environment.oidcClientId,
    redirect_uri: `${window.location.origin}/auth/callback`,
    post_logout_redirect_uri: `${window.location.origin}/login`,
    response_type: 'code',
    scope: 'openid profile email',
    automaticSilentRenew: true,
    monitorSession: true,
    userStore: new WebStorageStateStore({
      store: window.localStorage,
      prefix: `digital-realms:oidc:${environment.name}:`,
    }),
    stateStore: new WebStorageStateStore({
      store: window.sessionStorage,
      prefix: `digital-realms:oidc-state:${environment.name}:`,
    }),
  };
}

export const useAuthSessionStore = defineStore('auth-session', () => {
  const state = ref<AuthenticationState>('loading');
  const errorMessage = ref<string | null>(null);
  const idToken = ref<string | null>(null);
  const profile = ref<AuthenticatedUserProfile | null>(null);
  const manager = shallowRef<UserManager | null>(null);

  const isConfigured = computed(() => state.value !== 'disabled');
  const isAuthenticated = computed(() => state.value === 'authenticated' && idToken.value !== null);
  const registrationDefaults = computed(() =>
    playerRegistrationDefaults(profile.value, navigator.language || 'en'),
  );

  function acceptUser(user: User | null): void {
    if (!user || user.expired || !user.id_token) {
      idToken.value = null;
      profile.value = null;
      state.value = 'unauthenticated';
      return;
    }
    idToken.value = user.id_token;
    profile.value = authenticatedUserProfile(user.profile);
    errorMessage.value = null;
    state.value = 'authenticated';
  }

  async function initialize(environment: WebEnvironment): Promise<string | null> {
    if (!environment.oidcIssuer || !environment.oidcClientId) {
      state.value = 'disabled';
      return null;
    }
    state.value = 'loading';
    const nextManager = new UserManager(managerSettings(environment));
    manager.value = nextManager;
    nextManager.events.addUserLoaded(acceptUser);
    nextManager.events.addUserUnloaded(() => acceptUser(null));
    nextManager.events.addAccessTokenExpired(() => acceptUser(null));
    nextManager.events.addSilentRenewError((error) => {
      errorMessage.value = error.message || 'Authentication session could not be renewed';
    });

    try {
      if (isSigninCallbackLocation()) {
        const user = await nextManager.signinRedirectCallback();
        acceptUser(user);
        const authState = user.state as { readonly returnTo?: unknown } | undefined;
        return safeAuthReturnPath(authState?.returnTo, '/habitat');
      }
      acceptUser(await nextManager.getUser());
      return null;
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Authentication failed';
      idToken.value = null;
      profile.value = null;
      state.value = 'error';
      return null;
    }
  }

  async function signIn(returnTo: string): Promise<void> {
    if (!manager.value) return;
    errorMessage.value = null;
    await manager.value.signinRedirect({
      state: { returnTo: safeAuthReturnPath(returnTo) },
    });
  }

  async function signOut(): Promise<void> {
    const currentManager = manager.value;
    if (!currentManager) return;
    idToken.value = null;
    profile.value = null;
    state.value = 'unauthenticated';
    await currentManager.signoutRedirect();
  }

  async function clearLocalSession(): Promise<void> {
    await manager.value?.removeUser();
    acceptUser(null);
  }

  return {
    state,
    errorMessage,
    idToken,
    profile,
    isConfigured,
    isAuthenticated,
    registrationDefaults,
    initialize,
    signIn,
    signOut,
    clearLocalSession,
  };
});
