<script setup lang="ts">
import { useSystemStatusStore } from '../../stores/system-status';

const systemStatus = useSystemStatusStore();

function reload(): void {
  window.location.reload();
}
</script>

<template>
  <section
    class="rounded-3xl border border-red-200 bg-red-50 p-8 text-red-950"
    role="alert"
    aria-labelledby="fatal-error-heading"
  >
    <p class="text-sm font-semibold uppercase tracking-[0.16em] text-red-700">Connection halted</p>
    <h1 id="fatal-error-heading" class="mt-2 text-2xl font-semibold">
      The application needs to restart
    </h1>
    <p class="mt-3 max-w-2xl leading-7">
      {{ systemStatus.fatalMessage ?? 'An unexpected error stopped the current session.' }}
    </p>
    <button
      type="button"
      class="mt-6 rounded-xl bg-red-900 px-4 py-2.5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
      @click="reload"
    >
      Reload application
    </button>
  </section>
</template>
