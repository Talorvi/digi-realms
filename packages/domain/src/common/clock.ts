/** Milliseconds since Unix epoch, supplied explicitly to deterministic domain logic. */
export type EpochMilliseconds = number;

export interface Clock {
  now(): EpochMilliseconds;
}
