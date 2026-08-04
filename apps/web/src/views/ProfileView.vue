<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';

import { useAuthSessionStore } from '../stores/auth-session';
import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const auth = useAuthSessionStore();
const session = useSpacetimeSessionStore();
const errorMessage = ref<string | null>(null);
const saved = ref(false);
const form = reactive({ displayName: '', timezone: 'UTC', locale: 'en' });

watch(
  () => session.player,
  (player) => {
    if (!player) return;
    form.displayName = player.displayName;
    form.timezone = player.timezone;
    form.locale = player.locale;
  },
  { immediate: true },
);

const canSubmit = computed(
  () =>
    session.isReady &&
    session.player !== null &&
    !session.profileCommandPending &&
    form.displayName.trim().length >= 2,
);

async function submit(): Promise<void> {
  if (!canSubmit.value) return;
  errorMessage.value = null;
  saved.value = false;
  try {
    await session.updatePlayerProfile({ ...form });
    saved.value = true;
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Profile update failed';
  }
}
</script>

<template>
  <section class="mx-auto max-w-2xl" aria-labelledby="profile-heading" data-testid="profile-view">
    <p class="text-sm font-semibold text-cyan-700">Player identity</p>
    <h1 id="profile-heading" class="mt-2 text-3xl font-semibold tracking-tight">Profile</h1>
    <p class="mt-3 leading-7 text-stone-600">
      Your provider signs you in, but your public game name remains independent and editable.
    </p>

    <form
      v-if="session.player"
      class="mt-8 space-y-5 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
      @submit.prevent="submit"
    >
      <label class="block">
        <span class="text-sm font-semibold text-stone-700">Username</span>
        <input
          :value="session.player.username"
          disabled
          class="mt-2 w-full rounded-xl border border-stone-200 bg-stone-100 px-3 py-2.5 text-stone-500"
        />
        <span class="mt-1 block text-xs text-stone-500">
          Stable account handle. The display name below can be changed at any time.
        </span>
      </label>

      <label class="block">
        <span class="text-sm font-semibold text-stone-700">Display name</span>
        <input
          v-model="form.displayName"
          autocomplete="nickname"
          minlength="2"
          maxlength="32"
          required
          class="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2.5 focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-100"
          data-testid="profile-display-name"
        />
      </label>

      <div class="grid gap-5 sm:grid-cols-2">
        <label class="block">
          <span class="text-sm font-semibold text-stone-700">Timezone</span>
          <input
            v-model="form.timezone"
            required
            class="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2.5"
          />
        </label>
        <label class="block">
          <span class="text-sm font-semibold text-stone-700">Locale</span>
          <input
            v-model="form.locale"
            required
            class="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2.5"
          />
        </label>
      </div>

      <div class="rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-600">
        Signed in as {{ auth.profile?.email ?? auth.profile?.displayName ?? 'external identity' }}.
        This value is not your public game name.
      </div>

      <p
        v-if="errorMessage"
        class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        role="alert"
      >
        {{ errorMessage }}
      </p>
      <p
        v-if="saved"
        class="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
        role="status"
      >
        Profile saved.
      </p>

      <button
        type="submit"
        :disabled="!canSubmit"
        class="rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white disabled:bg-stone-300"
      >
        {{ session.profileCommandPending ? 'Saving…' : 'Save profile' }}
      </button>
    </form>
  </section>
</template>
