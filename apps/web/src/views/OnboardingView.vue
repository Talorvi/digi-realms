<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';

import { useAuthSessionStore } from '../stores/auth-session';
import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const session = useSpacetimeSessionStore();
const auth = useAuthSessionStore();
const form = reactive({
  username: '',
  displayName: '',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  locale: navigator.language || 'en',
});
const errorMessage = ref<string | null>(null);
let defaultsApplied = false;

watch(
  () => auth.registrationDefaults,
  (defaults) => {
    if (defaultsApplied) return;
    form.username = defaults.username;
    form.displayName = defaults.displayName;
    form.locale = defaults.locale;
    defaultsApplied = true;
  },
  { immediate: true },
);
const canSubmit = computed(
  () =>
    session.isReady &&
    !session.profileCommandPending &&
    form.username.trim().length > 0 &&
    form.displayName.trim().length > 0,
);

async function submit(): Promise<void> {
  if (!canSubmit.value) return;
  errorMessage.value = null;
  try {
    await session.registerPlayer({ ...form });
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Player registration failed';
  }
}
</script>

<template>
  <section class="mx-auto max-w-2xl" aria-labelledby="onboarding-heading">
    <p class="text-sm font-semibold text-cyan-700">First signal</p>
    <h1 id="onboarding-heading" class="mt-2 text-3xl font-semibold tracking-tight">
      Create your player profile
    </h1>
    <p class="mt-3 leading-7 text-stone-600">
      Your Google or Discord identity authenticates this session. The profile below creates a
      separate game identity that will own eggs, partners, progress, and collection history. Both
      fields remain editable before registration.
    </p>

    <form
      class="mt-8 space-y-5 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
      @submit.prevent="submit"
    >
      <label class="block">
        <span class="text-sm font-semibold text-stone-700">Username</span>
        <input
          v-model="form.username"
          name="username"
          autocomplete="username"
          minlength="3"
          maxlength="24"
          pattern="[A-Za-z][A-Za-z0-9_]*"
          required
          class="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2.5 focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-100"
          aria-describedby="username-help"
        />
        <span id="username-help" class="mt-1 block text-xs text-stone-500">
          3–24 characters. Starts with a letter; letters, numbers, and underscores only.
        </span>
      </label>

      <label class="block">
        <span class="text-sm font-semibold text-stone-700">Display name</span>
        <input
          v-model="form.displayName"
          name="displayName"
          autocomplete="nickname"
          minlength="2"
          maxlength="32"
          required
          class="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2.5 focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-100"
        />
      </label>

      <div class="grid gap-5 sm:grid-cols-2">
        <label class="block">
          <span class="text-sm font-semibold text-stone-700">Timezone</span>
          <input
            v-model="form.timezone"
            name="timezone"
            required
            class="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2.5 focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-100"
          />
        </label>
        <label class="block">
          <span class="text-sm font-semibold text-stone-700">Locale</span>
          <input
            v-model="form.locale"
            name="locale"
            required
            class="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2.5 focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-100"
          />
        </label>
      </div>

      <p
        v-if="errorMessage"
        class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        role="alert"
        data-testid="registration-error"
      >
        {{ errorMessage }}
      </p>

      <button
        type="submit"
        :disabled="!canSubmit"
        class="rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
      >
        {{ session.profileCommandPending ? 'Creating profile…' : 'Create profile' }}
      </button>
    </form>
  </section>
</template>
