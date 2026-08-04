export interface OidcProfileClaims {
  readonly sub?: unknown;
  readonly name?: unknown;
  readonly nickname?: unknown;
  readonly preferred_username?: unknown;
  readonly email?: unknown;
  readonly picture?: unknown;
  readonly locale?: unknown;
}

export interface AuthenticatedUserProfile {
  readonly subject: string;
  readonly displayName: string | null;
  readonly preferredUsername: string | null;
  readonly email: string | null;
  readonly pictureUrl: string | null;
  readonly locale: string | null;
}

export interface PlayerRegistrationDefaults {
  readonly username: string;
  readonly displayName: string;
  readonly locale: string;
}

function optionalClaim(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function safePictureUrl(value: unknown): string | null {
  const raw = optionalClaim(value);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}

function normalizeUsernameCandidate(value: string): string {
  const normalized = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9_]+/gu, '_')
    .replace(/^_+|_+$/gu, '')
    .replace(/_+/gu, '_');
  const prefixed = /^[a-z]/u.test(normalized) ? normalized : `player_${normalized}`;
  const clipped = prefixed.slice(0, 24).replace(/_+$/u, '');
  return clipped.length >= 3 ? clipped : 'player';
}

function normalizeLocale(value: string | null, fallback: string): string {
  const candidate = (value ?? fallback).replace(/_/gu, '-');
  const [language, region] = candidate.split('-');
  if (!language || !/^[a-z]{2,3}$/iu.test(language)) return 'en';
  return region && /^[a-z]{2}$/iu.test(region)
    ? `${language.toLowerCase()}-${region.toUpperCase()}`
    : language.toLowerCase();
}

export function authenticatedUserProfile(
  claims: OidcProfileClaims,
): AuthenticatedUserProfile | null {
  const subject = optionalClaim(claims.sub);
  if (!subject) return null;
  return Object.freeze({
    subject,
    displayName: optionalClaim(claims.name) ?? optionalClaim(claims.nickname),
    preferredUsername: optionalClaim(claims.preferred_username),
    email: optionalClaim(claims.email),
    pictureUrl: safePictureUrl(claims.picture),
    locale: optionalClaim(claims.locale),
  });
}

export function playerRegistrationDefaults(
  profile: AuthenticatedUserProfile | null,
  browserLocale: string,
): PlayerRegistrationDefaults {
  const emailLocalPart = profile?.email?.split('@')[0] ?? null;
  const usernameSource =
    profile?.preferredUsername ?? emailLocalPart ?? profile?.displayName ?? 'player';
  const displayName = (profile?.displayName ?? profile?.preferredUsername ?? 'Player')
    .trim()
    .replace(/\s+/gu, ' ')
    .slice(0, 32);
  return Object.freeze({
    username: normalizeUsernameCandidate(usernameSource),
    displayName: displayName.length >= 2 ? displayName : 'Player',
    locale: normalizeLocale(profile?.locale ?? null, browserLocale),
  });
}

export function safeAuthReturnPath(value: unknown, fallback = '/habitat'): string {
  if (typeof value !== 'string') return fallback;
  const candidate = value.trim();
  if (!candidate.startsWith('/') || candidate.startsWith('//') || candidate.includes('\\')) {
    return fallback;
  }
  return candidate;
}
