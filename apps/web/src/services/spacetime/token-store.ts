export interface SpacetimeTokenStore {
  load(): string | undefined;
  save(token: string): void;
  clear(): void;
}

export interface StringStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface SpacetimeTokenScope {
  readonly uri: string;
  readonly database: string;
}

export function spacetimeTokenStorageKey(scope: SpacetimeTokenScope): string {
  const server = new URL(scope.uri).origin.toLowerCase();
  return `digital-realms:spacetimedb-token:v1:${encodeURIComponent(server)}:${encodeURIComponent(scope.database)}`;
}

export function createSpacetimeTokenStore(
  scope: SpacetimeTokenScope,
  storage: StringStorage | null = typeof window === 'undefined' ? null : window.localStorage,
): SpacetimeTokenStore {
  const key = spacetimeTokenStorageKey(scope);

  return Object.freeze({
    load(): string | undefined {
      if (!storage) return undefined;
      try {
        const value = storage.getItem(key);
        return value?.trim() || undefined;
      } catch {
        return undefined;
      }
    },
    save(token: string): void {
      if (!storage || !token) return;
      try {
        storage.setItem(key, token);
      } catch {
        // Storage may be disabled or full. The active connection remains usable.
      }
    },
    clear(): void {
      if (!storage) return;
      try {
        storage.removeItem(key);
      } catch {
        // A denied storage operation must not break connection cleanup.
      }
    },
  });
}
