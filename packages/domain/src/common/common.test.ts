import { describe, expect, it } from 'vitest';

import { DomainInvariantError } from './errors.js';
import { invariant } from './invariant.js';

describe('domain primitives', () => {
  it('throws a typed invariant error with a stable code', () => {
    expect(() => invariant(false, 'Broken rule', 'care.broken_rule')).toThrowError(
      expect.objectContaining<Partial<DomainInvariantError>>({
        name: 'DomainInvariantError',
        code: 'care.broken_rule',
        message: 'Broken rule',
      }),
    );
  });

  it('allows truthy conditions', () => {
    expect(() => invariant(true, 'unused')).not.toThrow();
  });
});
