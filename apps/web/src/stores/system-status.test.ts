import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';

import { useSystemStatusStore } from './system-status';

describe('system status store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('permits commands only while connected', () => {
    const store = useSystemStatusStore();
    expect(store.canSubmitCommands).toBe(false);

    store.setState('connected');
    expect(store.canSubmitCommands).toBe(true);
    expect(store.isReadOnly).toBe(false);

    store.setState('offline-readonly');
    expect(store.canSubmitCommands).toBe(false);
    expect(store.isReadOnly).toBe(true);
  });

  it('records and clears fatal errors through explicit transitions', () => {
    const store = useSystemStatusStore();
    store.setFatalError('Schema mismatch');
    expect(store.state).toBe('fatal-error');
    expect(store.fatalMessage).toBe('Schema mismatch');

    store.setState('connecting');
    expect(store.fatalMessage).toBeNull();
  });
});
