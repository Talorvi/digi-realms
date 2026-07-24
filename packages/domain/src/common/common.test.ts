import { describe, expect, it } from 'vitest';

import { DomainInvariantError } from './errors.js';
import { invariant } from './invariant.js';
import { createSeededRandomSource } from './random.js';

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

  it('replays seeded random values exactly', () => {
    const first = createSeededRandomSource(42);
    const second = createSeededRandomSource(42);

    expect(Array.from({ length: 6 }, () => first.nextInteger(10_000))).toEqual(
      Array.from({ length: 6 }, () => second.nextInteger(10_000)),
    );
  });

  it('rejects invalid random bounds', () => {
    const random = createSeededRandomSource(1);
    expect(() => random.nextInteger(0)).toThrowError(/positive integer/);
    expect(() => createSeededRandomSource(-1)).toThrowError(/unsigned 32-bit/);
  });
});
