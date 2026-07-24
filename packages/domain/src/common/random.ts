/** Random values are supplied by the application layer and can be replayed in tests. */
export interface RandomSource {
  nextFloat(): number;
  nextInteger(maxExclusive: number): number;
}

export function createSeededRandomSource(seed: number): RandomSource {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffff_ffff) {
    throw new RangeError('Random seed must be an unsigned 32-bit integer');
  }

  let state = seed >>> 0;
  const nextFloat = (): number => {
    state = (state + 0x6d2b_79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 0x1_0000_0000;
  };

  return Object.freeze({
    nextFloat,
    nextInteger(maxExclusive: number): number {
      if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
        throw new RangeError('maxExclusive must be a positive integer');
      }
      return Math.floor(nextFloat() * maxExclusive);
    },
  });
}
