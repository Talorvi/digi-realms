<script setup lang="ts">
import { computed } from 'vue';

import { useSystemStatusStore } from '../../stores/system-status';

const systemStatus = useSystemStatusStore();

const message = computed(() => {
  switch (systemStatus.state) {
    case 'connecting':
      return 'Connecting to the authoritative game service…';
    case 'reconnecting':
      return 'Connection interrupted. Reconnecting without repeating commands…';
    case 'offline-readonly':
      return 'Offline read-only mode. Authoritative actions are disabled.';
    default:
      return null;
  }
});
</script>

<template>
  <div
    v-if="message"
    class="border-b border-amber-300 bg-amber-50 px-5 py-2.5 text-sm text-amber-950 lg:px-8"
    role="status"
    aria-live="polite"
  >
    <div class="mx-auto max-w-6xl">{{ message }}</div>
  </div>
</template>
