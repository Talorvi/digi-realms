import { computed, ref, shallowRef } from 'vue';
import { defineStore } from 'pinia';

import type { WebEnvironment } from '../../config/environment';
import {
  FoundationSpacetimeClient,
  type FoundationClientSnapshot,
} from '../../services/spacetime/foundation-client';
import type { FoundationModuleInfo } from '../../services/spacetime/foundation-contract';
import { useSystemStatusStore } from '../../stores/system-status';

function createRequestId(): string {
  return `web-diagnostic-${crypto.randomUUID()}`;
}

export const useSpacetimeDiagnosticStore = defineStore('spacetime-diagnostic', () => {
  const systemStatus = useSystemStatusStore();
  const state = ref<FoundationClientSnapshot['state']>('idle');
  const message = ref<string | null>(null);
  const identity = ref<string | null>(null);
  const moduleInfo = ref<FoundationModuleInfo | null>(null);
  const pendingRequestId = ref<string | null>(null);
  const client = shallowRef<FoundationSpacetimeClient | null>(null);

  const isReady = computed(() => state.value === 'ready');
  const isPinging = computed(() => pendingRequestId.value !== null);

  function acceptSnapshot(snapshot: FoundationClientSnapshot): void {
    state.value = snapshot.state;
    message.value = snapshot.message;
    identity.value = snapshot.identity;
    moduleInfo.value = snapshot.moduleInfo;

    if (
      pendingRequestId.value &&
      snapshot.moduleInfo?.lastPingRequestId === pendingRequestId.value
    ) {
      pendingRequestId.value = null;
    }

    switch (snapshot.state) {
      case 'connecting':
      case 'subscribing':
        systemStatus.setState('connecting');
        break;
      case 'ready':
        systemStatus.setState('connected');
        break;
      case 'reconnecting':
        systemStatus.setState('reconnecting');
        break;
      case 'connection-error':
      case 'schema-mismatch':
        systemStatus.setState('offline-readonly');
        break;
      case 'idle':
      case 'disconnected':
        break;
    }
  }

  function connect(environment: WebEnvironment): void {
    if (client.value) return;
    const nextClient = new FoundationSpacetimeClient(
      {
        uri: environment.spacetimeServerUrl,
        database: environment.spacetimeDatabase,
      },
      acceptSnapshot,
    );
    client.value = nextClient;
    nextClient.connect();
  }

  function disconnect(): void {
    client.value?.disconnect();
    client.value = null;
    pendingRequestId.value = null;
  }

  async function sendPing(): Promise<void> {
    if (!client.value || !isReady.value || pendingRequestId.value) return;
    const requestId = createRequestId();
    pendingRequestId.value = requestId;
    try {
      await client.value.ping(requestId);
    } catch (error) {
      pendingRequestId.value = null;
      message.value = error instanceof Error ? error.message : 'Diagnostic ping failed';
      throw error;
    }
  }

  return {
    state,
    message,
    identity,
    moduleInfo,
    pendingRequestId,
    isReady,
    isPinging,
    connect,
    disconnect,
    sendPing,
  };
});
