<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>

<template>
  <section aria-labelledby="not-found-heading">
    <p class="text-sm font-semibold text-amber-700">Unknown route</p>
    <h1 id="not-found-heading" class="mt-2 text-3xl font-semibold tracking-tight">
      Signal not found
    </h1>
    <p class="mt-3 text-stone-600">
      The requested route is not part of the current application shell.
    </p>
    <RouterLink
      to="/habitat"
      class="mt-6 inline-flex rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
    >
      Return to Habitat
    </RouterLink>
  </section>
</template>
