import { describe, expect, it } from 'vitest';

import {
  createSpacetimeTokenStore,
  spacetimeTokenStorageKey,
  type StringStorage,
} from './token-store';

class MemoryStorage implements StringStorage {
  readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }
}

describe('SpaceTimeDB token storage', () => {
  const scope = {
    uri: 'https://maincloud.spacetimedb.com/',
    database: 'digital-realms-staging-talorvi',
  } as const;

  it('scopes a credential to the server origin and database', () => {
    expect(spacetimeTokenStorageKey(scope)).toContain('maincloud.spacetimedb.com');
    expect(spacetimeTokenStorageKey(scope)).toContain('digital-realms-staging-talorvi');
    expect(
      spacetimeTokenStorageKey({ ...scope, database: 'digital-realms-production-talorvi' }),
    ).not.toBe(spacetimeTokenStorageKey(scope));
  });

  it('persists, loads, and clears a token without exposing it in the key', () => {
    const storage = new MemoryStorage();
    const tokenStore = createSpacetimeTokenStore(scope, storage);

    expect(tokenStore.load()).toBeUndefined();
    tokenStore.save('private-session-token');
    expect(tokenStore.load()).toBe('private-session-token');
    expect([...storage.values.keys()].join(' ')).not.toContain('private-session-token');

    tokenStore.clear();
    expect(tokenStore.load()).toBeUndefined();
  });

  it('degrades safely when browser storage is unavailable', () => {
    const tokenStore = createSpacetimeTokenStore(scope, null);
    tokenStore.save('ignored');
    expect(tokenStore.load()).toBeUndefined();
    expect(() => tokenStore.clear()).not.toThrow();
  });
});
