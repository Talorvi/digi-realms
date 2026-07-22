<script setup lang="ts">
defineProps<{
  title: string;
  description: string;
}>();
</script>

<template>
  <section class="rounded-3xl border border-dashed border-stone-300 bg-white p-8 text-center">
    <h2 class="text-xl font-semibold">{{ title }}</h2>
    <p class="mx-auto mt-3 max-w-lg leading-7 text-stone-600">{{ description }}</p>
    <div v-if="$slots.default" class="mt-6">
      <slot />
    </div>
  </section>
</template>
