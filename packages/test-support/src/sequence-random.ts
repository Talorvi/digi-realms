import type { RandomSource } from '@digital-realms/domain';

export class SequenceRandomSource implements RandomSource {
  readonly #values: readonly number[];
  #index = 0;

  public constructor(values: readonly number[]) {
    if (values.length === 0) {
      throw new RangeError('Random sequence must contain at least one value');
    }
    if (values.some((value) => !Number.isFinite(value) || value < 0 || value >= 1)) {
      throw new RangeError('Random values must be finite numbers in [0, 1)');
    }
    this.#values = Object.freeze([...values]);
  }

  public nextFloat(): number {
    const value = this.#values[this.#index % this.#values.length];
    this.#index += 1;
    if (value === undefined) {
      throw new Error('Random sequence invariant failed');
    }
    return value;
  }

  public nextInteger(maxExclusive: number): number {
    if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
      throw new RangeError('maxExclusive must be a positive integer');
    }
    return Math.floor(this.nextFloat() * maxExclusive);
  }

  public reset(): void {
    this.#index = 0;
  }
}
