import type { Clock, EpochMilliseconds } from '@digital-realms/domain';

export class FakeClock implements Clock {
  #current: EpochMilliseconds;

  public constructor(initial: EpochMilliseconds = 0) {
    this.#current = initial;
  }

  public now(): EpochMilliseconds {
    return this.#current;
  }

  public set(value: EpochMilliseconds): void {
    this.#current = value;
  }

  public advanceBy(milliseconds: number): void {
    if (!Number.isFinite(milliseconds)) {
      throw new RangeError('Clock advance must be finite');
    }
    this.#current += milliseconds;
  }
}
