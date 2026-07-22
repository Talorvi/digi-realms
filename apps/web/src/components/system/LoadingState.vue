<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    description?: string;
  }>(),
  {
    title: 'Preparing your signal link',
    description: 'Loading the application shell and restoring the latest safe state.',
  },
);
</script>

<template>
  <section class="rounded-3xl border border-stone-200 bg-white p-8 shadow-sm" role="status">
    <div class="h-2 w-24 animate-pulse rounded-full bg-cyan-300" aria-hidden="true" />
    <h1 class="mt-6 text-2xl font-semibold tracking-tight">{{ title }}</h1>
    <p class="mt-3 max-w-xl leading-7 text-stone-600">{{ description }}</p>
  </section>
</template>
