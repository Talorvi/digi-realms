import { describe, expect, it } from 'vitest';

import { FakeClock } from './fake-clock.js';
import { SequenceRandomSource } from './sequence-random.js';

describe('deterministic test helpers', () => {
  it('controls time explicitly', () => {
    const clock = new FakeClock(100);
    clock.advanceBy(25);
    expect(clock.now()).toBe(125);
    clock.set(10);
    expect(clock.now()).toBe(10);
  });

  it('replays a bounded random sequence', () => {
    const random = new SequenceRandomSource([0.1, 0.9]);
    expect(random.nextFloat()).toBe(0.1);
    expect(random.nextInteger(10)).toBe(9);
    expect(random.nextFloat()).toBe(0.1);
    random.reset();
    expect(random.nextFloat()).toBe(0.1);
  });
});
