import { describe, expect, it } from 'vitest';

import { canAccessDiagnostics } from './diagnostic-access';

describe('canAccessDiagnostics', () => {
  it.each(['local', 'preview', 'staging'] as const)(
    'allows the diagnostic route in %s',
    (environment) => {
      expect(canAccessDiagnostics(environment)).toBe(true);
    },
  );

  it('blocks the diagnostic route in production', () => {
    expect(canAccessDiagnostics('production')).toBe(false);
  });
});
