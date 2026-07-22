import { DomainError } from '../common/errors.js';

export const usernameMinimumLength = 3;
export const usernameMaximumLength = 24;
export const displayNameMinimumLength = 2;
export const displayNameMaximumLength = 32;
export const timezoneMaximumLength = 64;

export type PlayerProfileValidationCode =
  | 'player.username_required'
  | 'player.username_length'
  | 'player.username_format'
  | 'player.display_name_required'
  | 'player.display_name_length'
  | 'player.display_name_control_character'
  | 'player.timezone_required'
  | 'player.timezone_format'
  | 'player.locale_required'
  | 'player.locale_format';

export class PlayerProfileValidationError extends DomainError {
  public override readonly code: PlayerProfileValidationCode;

  public constructor(code: PlayerProfileValidationCode, message: string) {
    super(code, message);
    this.code = code;
  }
}

export interface PlayerRegistrationInput {
  readonly username: string;
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
}

export interface PlayerProfileUpdateInput {
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
}

export interface NormalizedPlayerRegistration {
  readonly username: string;
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
}

export type NormalizedPlayerProfileUpdate = Omit<NormalizedPlayerRegistration, 'username'>;

const usernamePattern = /^[a-z][a-z0-9_]*$/;
const timezonePattern = /^(?:UTC|[A-Za-z_]+(?:\/[A-Za-z0-9_+.-]+)+)$/;
const localePattern = /^[a-z]{2,3}(?:-[A-Z]{2})?$/;

function containsControlCharacter(value: string): boolean {
  return Array.from(value).some((character) => {
    const codePoint = character.codePointAt(0);
    return codePoint !== undefined && (codePoint <= 31 || codePoint === 127);
  });
}

function normalizeDisplayName(value: string): string {
  const displayName = value.trim().replace(/\s+/g, ' ');
  if (!displayName) {
    throw new PlayerProfileValidationError(
      'player.display_name_required',
      'Display name is required',
    );
  }
  const length = Array.from(displayName).length;
  if (length < displayNameMinimumLength || length > displayNameMaximumLength) {
    throw new PlayerProfileValidationError(
      'player.display_name_length',
      `Display name must contain between ${displayNameMinimumLength} and ${displayNameMaximumLength} characters`,
    );
  }
  if (containsControlCharacter(displayName)) {
    throw new PlayerProfileValidationError(
      'player.display_name_control_character',
      'Display name must not contain control characters',
    );
  }
  return displayName;
}

function normalizeTimezone(value: string): string {
  const timezone = value.trim();
  if (!timezone) {
    throw new PlayerProfileValidationError('player.timezone_required', 'Timezone is required');
  }
  if (timezone.length > timezoneMaximumLength || !timezonePattern.test(timezone)) {
    throw new PlayerProfileValidationError(
      'player.timezone_format',
      'Timezone must be UTC or an IANA-style area/location identifier',
    );
  }
  return timezone;
}

function normalizeLocale(value: string): string {
  const raw = value.trim();
  if (!raw) {
    throw new PlayerProfileValidationError('player.locale_required', 'Locale is required');
  }
  const [language, region] = raw.replace(/_/g, '-').split('-');
  const locale = region
    ? `${language?.toLowerCase()}-${region.toUpperCase()}`
    : language?.toLowerCase();
  if (!locale || !localePattern.test(locale)) {
    throw new PlayerProfileValidationError(
      'player.locale_format',
      'Locale must use a language code with an optional region, for example en or pl-PL',
    );
  }
  return locale;
}

export function normalizePlayerRegistration(
  input: PlayerRegistrationInput,
): NormalizedPlayerRegistration {
  const username = input.username.trim().toLowerCase();
  if (!username) {
    throw new PlayerProfileValidationError('player.username_required', 'Username is required');
  }
  if (username.length < usernameMinimumLength || username.length > usernameMaximumLength) {
    throw new PlayerProfileValidationError(
      'player.username_length',
      `Username must contain between ${usernameMinimumLength} and ${usernameMaximumLength} characters`,
    );
  }
  if (!usernamePattern.test(username)) {
    throw new PlayerProfileValidationError(
      'player.username_format',
      'Username must start with a letter and contain only lowercase letters, numbers, or underscores',
    );
  }

  return Object.freeze({
    username,
    displayName: normalizeDisplayName(input.displayName),
    timezone: normalizeTimezone(input.timezone),
    locale: normalizeLocale(input.locale),
  });
}

export function normalizePlayerProfileUpdate(
  input: PlayerProfileUpdateInput,
): NormalizedPlayerProfileUpdate {
  return Object.freeze({
    displayName: normalizeDisplayName(input.displayName),
    timezone: normalizeTimezone(input.timezone),
    locale: normalizeLocale(input.locale),
  });
}
