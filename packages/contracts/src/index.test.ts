import { describe, expect, it } from 'vitest';

import { failure, isFailure, isSuccess, publicProjection, success } from './index.js';

describe('boundary contracts', () => {
  it('serializes success and failure envelopes without runtime brand fields', () => {
    const ok = success({ value: 3 });
    const error = failure({ code: 'test.failure', message: 'Failed', retryable: false });

    expect(isSuccess(ok)).toBe(true);
    expect(isFailure(error)).toBe(true);
    expect(JSON.parse(JSON.stringify(ok))).toEqual({ ok: true, value: { value: 3 } });
    expect(JSON.parse(JSON.stringify(error))).toEqual({
      ok: false,
      error: { code: 'test.failure', message: 'Failed', retryable: false },
    });
  });

  it('marks purpose-built public projections explicitly', () => {
    const projection = publicProjection({ moduleVersion: 'foundation' });
    expect(projection).toEqual({ moduleVersion: 'foundation', projectionVisibility: 'public' });
    expect(Object.isFrozen(projection)).toBe(true);
  });
});
