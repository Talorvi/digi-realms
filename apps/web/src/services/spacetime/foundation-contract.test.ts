import { describe, expect, it } from 'vitest';

import {
  checkFoundationContract,
  FOUNDATION_MODULE_NAME,
  FOUNDATION_SCHEMA_VERSION,
  reconnectDelayMilliseconds,
} from './foundation-contract';

const compatible = {
  moduleName: FOUNDATION_MODULE_NAME,
  moduleVersion: '0.6.0-personality-foundation',
  schemaVersion: FOUNDATION_SCHEMA_VERSION,
  pingCount: 0,
  lastPingRequestId: '',
};

describe('foundation SpaceTimeDB contract', () => {
  it('accepts the expected module surface', () => {
    expect(checkFoundationContract(compatible)).toEqual({ compatible: true, message: null });
  });

  it('reports a schema mismatch explicitly', () => {
    expect(checkFoundationContract({ ...compatible, schemaVersion: 999 })).toEqual({
      compatible: false,
      message: `Expected schema version ${FOUNDATION_SCHEMA_VERSION}, received 999`,
    });
  });

  it('uses bounded exponential reconnect delays', () => {
    expect([0, 1, 2, 10].map(reconnectDelayMilliseconds)).toEqual([1000, 2000, 4000, 30_000]);
  });
});
