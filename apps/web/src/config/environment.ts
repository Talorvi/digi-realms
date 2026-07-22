import type { InjectionKey } from 'vue';

export const applicationEnvironments = ['local', 'preview', 'staging', 'production'] as const;
export const logLevels = ['debug', 'info', 'warn', 'error'] as const;

export type ApplicationEnvironment = (typeof applicationEnvironments)[number];
export type LogLevel = (typeof logLevels)[number];

export interface WebEnvironment {
  readonly name: ApplicationEnvironment;
  readonly logLevel: LogLevel;
  readonly spacetimeServerUrl: string;
  readonly spacetimeDatabase: string;
  readonly contentRelease: string;
  readonly rulesetVersion: string;
  readonly oidcIssuer: string | null;
  readonly oidcClientId: string | null;
}

export class EnvironmentConfigurationError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = 'EnvironmentConfigurationError';
  }
}

function requiredString(source: Record<string, unknown>, key: string): string {
  const value = source[key];
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new EnvironmentConfigurationError(`Missing required public environment variable: ${key}`);
  }
  return value.trim();
}

function enumValue<const Values extends readonly [string, ...string[]]>(
  source: Record<string, unknown>,
  key: string,
  values: Values,
): Values[number] {
  const value = requiredString(source, key);
  if (!values.includes(value)) {
    throw new EnvironmentConfigurationError(
      `Invalid ${key}: expected one of ${values.join(', ')}, received ${value}`,
    );
  }
  return value;
}

function absoluteHttpUrl(source: Record<string, unknown>, key: string): string {
  const value = requiredString(source, key);
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new EnvironmentConfigurationError(`${key} must be an absolute URL`);
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new EnvironmentConfigurationError(`${key} must use http or https`);
  }
  return url.toString().replace(/\/$/, '');
}

function optionalAbsoluteHttpUrl(source: Record<string, unknown>, key: string): string | null {
  const value = source[key];
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') {
    throw new EnvironmentConfigurationError(`${key} must be a string when provided`);
  }
  return absoluteHttpUrl({ [key]: value }, key);
}

function optionalString(source: Record<string, unknown>, key: string): string | null {
  const value = source[key];
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') {
    throw new EnvironmentConfigurationError(`${key} must be a string when provided`);
  }
  return value.trim() || null;
}

export function parseWebEnvironment(source: Record<string, unknown>): WebEnvironment {
  const environment = Object.freeze({
    name: enumValue(source, 'VITE_DIGITAL_REALMS_ENV', applicationEnvironments),
    logLevel: enumValue(source, 'VITE_LOG_LEVEL', logLevels),
    spacetimeServerUrl: absoluteHttpUrl(source, 'VITE_SPACETIME_SERVER_URL'),
    spacetimeDatabase: requiredString(source, 'VITE_SPACETIME_DATABASE'),
    contentRelease: requiredString(source, 'VITE_CONTENT_RELEASE'),
    rulesetVersion: requiredString(source, 'VITE_RULESET_VERSION'),
    oidcIssuer: optionalAbsoluteHttpUrl(source, 'VITE_OIDC_ISSUER'),
    oidcClientId: optionalString(source, 'VITE_OIDC_CLIENT_ID'),
  });

  if ((environment.oidcIssuer === null) !== (environment.oidcClientId === null)) {
    throw new EnvironmentConfigurationError(
      'VITE_OIDC_ISSUER and VITE_OIDC_CLIENT_ID must either both be set or both be empty',
    );
  }

  if (
    environment.name === 'production' &&
    /(?:localhost|127\.0\.0\.1|\.local$)/i.test(new URL(environment.spacetimeServerUrl).hostname)
  ) {
    throw new EnvironmentConfigurationError(
      'Production cannot use a localhost or .local SpaceTimeDB endpoint',
    );
  }

  return environment;
}

export const webEnvironmentKey: InjectionKey<WebEnvironment> = Symbol('web-environment');
