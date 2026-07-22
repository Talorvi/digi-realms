import { DomainInvariantError } from './errors.js';

export function invariant(
  condition: unknown,
  message: string,
  code = 'domain.invariant_failed',
): asserts condition {
  if (!condition) {
    throw new DomainInvariantError(code, message);
  }
}
