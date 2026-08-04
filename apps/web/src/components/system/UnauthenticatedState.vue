<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';

import { safeAuthReturnPath } from '../../features/auth/auth-profile';
import { useAuthSessionStore } from '../../stores/auth-session';

const auth = useAuthSessionStore();
const route = useRoute();
const redirectPending = ref(false);
const returnTo = computed(() =>
  safeAuthReturnPath(
    typeof route.query.returnTo === 'string'
      ? route.query.returnTo
      : route.name === 'login'
        ? '/habitat'
        : route.fullPath,
  ),
);

async function signIn(): Promise<void> {
  if (!auth.isConfigured || redirectPending.value) return;
  redirectPending.value = true;
  try {
    await auth.signIn(returnTo.value);
  } finally {
    redirectPending.value = false;
  }
}
</script>

<template>
  <section
    class="mx-auto max-w-3xl overflow-hidden rounded-[2rem] border border-emerald-950/80 bg-[radial-gradient(circle_at_top,#17392d_0%,#0b1714_42%,#07100f_100%)] text-stone-100 shadow-2xl shadow-black/30"
    data-testid="login-view"
  >
    <div class="grid gap-0 md:grid-cols-[1.08fr_0.92fr]">
      <div class="p-7 sm:p-10">
        <p class="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300">
          Digital Realms identity
        </p>
        <h1 class="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          Enter the living world
        </h1>
        <p class="mt-4 max-w-xl leading-7 text-stone-300">
          Sign in or create an account through the secure provider screen. Google and Discord are
          supported; Digital Realms never receives your provider password.
        </p>

        <div class="mt-7 grid gap-3 sm:grid-cols-2">
          <div class="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p class="font-semibold text-white">Google</p>
            <p class="mt-1 text-sm text-stone-400">Use an existing Google identity.</p>
          </div>
          <div class="rounded-2xl border border-[#5865f2]/30 bg-[#5865f2]/10 p-4">
            <p class="font-semibold text-[#cbd0ff]">Discord</p>
            <p class="mt-1 text-sm text-stone-400">Use your Discord account.</p>
          </div>
        </div>

        <p
          v-if="auth.errorMessage"
          class="mt-5 rounded-xl border border-red-400/30 bg-red-950/40 p-3 text-sm text-red-100"
          role="alert"
          data-testid="authentication-error"
        >
          {{ auth.errorMessage }}
        </p>

        <button
          v-if="auth.isConfigured"
          type="button"
          :disabled="redirectPending"
          class="mt-6 w-full rounded-xl bg-emerald-300 px-5 py-3.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-200 disabled:cursor-wait disabled:opacity-60"
          data-testid="social-sign-in"
          @click="signIn"
        >
          {{ redirectPending ? 'Opening secure sign-in…' : 'Choose Google or Discord' }}
        </button>
        <p
          v-else
          class="mt-6 rounded-xl border border-amber-300/20 bg-amber-950/30 p-3 text-sm text-amber-100"
        >
          Social authentication is not configured for this environment. Local development continues
          to use its isolated SpaceTimeDB identity.
        </p>
      </div>

      <aside class="border-t border-white/10 bg-black/20 p-7 md:border-l md:border-t-0 sm:p-10">
        <p class="text-sm font-semibold text-emerald-200">Your game identity remains yours</p>
        <ul class="mt-5 space-y-4 text-sm leading-6 text-stone-400">
          <li>One provider account maps to one stable SpaceTimeDB identity.</li>
          <li>Your username and display name are chosen inside the game.</li>
          <li>You can change the displayed player name later from Profile.</li>
          <li>Provider email and avatar are not copied into public game records.</li>
        </ul>
      </aside>
    </div>
  </section>
</template>
