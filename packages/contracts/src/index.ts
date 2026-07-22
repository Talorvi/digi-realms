declare const brand: unique symbol;

/** Compile-time brand. The brand does not exist in serialized output. */
export type Brand<Value, Name extends string> = Value & {
  readonly [brand]: Name;
};

export type Identifier<Name extends string> = Brand<string, Name>;
export type CommandId = Identifier<'CommandId'>;
export type IdempotencyKey = Identifier<'IdempotencyKey'>;
export type PlayerId = Identifier<'PlayerId'>;
export type ContentReleaseVersion = Brand<string, 'ContentReleaseVersion'>;
export type RulesetVersion = Brand<string, 'RulesetVersion'>;

export type PlayerStatus = 'active' | 'restricted' | 'disabled';

export interface RegisterPlayerInput {
  readonly username: string;
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
}

export interface UpdatePlayerProfileInput {
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
}

export interface MyPlayerProfile {
  readonly playerId: PlayerId;
  readonly username: string;
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
  readonly status: PlayerStatus;
  readonly tutorialStep: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type ConnectionStatus =
  | 'initializing'
  | 'unauthenticated'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'offline-readonly'
  | 'fatal-error';

export interface CommandMetadata {
  readonly commandId: CommandId;
  readonly idempotencyKey: IdempotencyKey;
  readonly issuedAt: string;
  readonly rulesetVersion: RulesetVersion;
  readonly contentReleaseVersion: ContentReleaseVersion;
}

export interface ErrorEnvelope<Code extends string = string, Details = unknown> {
  readonly code: Code;
  readonly message: string;
  readonly retryable: boolean;
  readonly details?: Details;
}

export type Result<Value, Failure extends ErrorEnvelope = ErrorEnvelope> =
  | {
      readonly ok: true;
      readonly value: Value;
    }
  | {
      readonly ok: false;
      readonly error: Failure;
    };

export function success<Value>(value: Value): Result<Value, never> {
  return { ok: true, value };
}

export function failure<Failure extends ErrorEnvelope>(error: Failure): Result<never, Failure> {
  return { ok: false, error };
}

export function isSuccess<Value, Failure extends ErrorEnvelope>(
  result: Result<Value, Failure>,
): result is { readonly ok: true; readonly value: Value } {
  return result.ok;
}

export function isFailure<Value, Failure extends ErrorEnvelope>(
  result: Result<Value, Failure>,
): result is { readonly ok: false; readonly error: Failure } {
  return !result.ok;
}

export interface CursorPage<T> {
  readonly items: readonly T[];
  readonly nextCursor: string | null;
}

export type PublicProjection<T extends object> = Readonly<T> & {
  readonly projectionVisibility: 'public';
};

export function publicProjection<T extends object>(value: T): PublicProjection<T> {
  return Object.freeze({ ...value, projectionVisibility: 'public' as const });
}
