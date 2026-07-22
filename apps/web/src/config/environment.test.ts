import { describe, expect, it } from 'vitest';

import { EnvironmentConfigurationError, parseWebEnvironment } from './environment';

const valid = {
  VITE_DIGITAL_REALMS_ENV: 'local',
  VITE_LOG_LEVEL: 'debug',
  VITE_SPACETIME_SERVER_URL: 'http://127.0.0.1:3100',
  VITE_SPACETIME_DATABASE: 'digital-realms-development',
  VITE_CONTENT_RELEASE: 'development',
  VITE_RULESET_VERSION: 'pulseglass-foundation-1',
  VITE_OIDC_ISSUER: '',
  VITE_OIDC_CLIENT_ID: '',
};

describe('web environment', () => {
  it('parses and freezes valid local configuration', () => {
    const environment = parseWebEnvironment(valid);
    expect(environment).toMatchObject({
      name: 'local',
      logLevel: 'debug',
      spacetimeServerUrl: 'http://127.0.0.1:3100',
      oidcIssuer: null,
    });
    expect(Object.isFrozen(environment)).toBe(true);
  });

  it('fails fast when a required variable is missing', () => {
    const source = { ...valid } as Record<string, unknown>;
    delete source.VITE_CONTENT_RELEASE;
    expect(() => parseWebEnvironment(source)).toThrowError(EnvironmentConfigurationError);
    expect(() => parseWebEnvironment(source)).toThrow(/VITE_CONTENT_RELEASE/);
  });

  it('rejects local endpoints in production', () => {
    expect(() => parseWebEnvironment({ ...valid, VITE_DIGITAL_REALMS_ENV: 'production' })).toThrow(
      /Production cannot use/,
    );
  });

  it('requires both public OIDC values together', () => {
    expect(() =>
      parseWebEnvironment({ ...valid, VITE_OIDC_ISSUER: 'https://identity.example.com' }),
    ).toThrow(/must either both be set or both be empty/);
  });
});
