/** Random values are supplied by the application layer and can be replayed in tests. */
export interface RandomSource {
  nextFloat(): number;
  nextInteger(maxExclusive: number): number;
}
