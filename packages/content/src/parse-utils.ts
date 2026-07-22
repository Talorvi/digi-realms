import type { ContentIssue } from './errors.js';

export type UnknownRecord = Record<string, unknown>;

export class ParseContext {
  public readonly issues: ContentIssue[] = [];

  public issue(path: string, message: string): void {
    this.issues.push({ path, message });
  }
}

export function record(value: unknown, path: string, context: ParseContext): UnknownRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    context.issue(path, 'expected an object');
    return {};
  }
  return value as UnknownRecord;
}

export function stringValue(
  value: unknown,
  path: string,
  context: ParseContext,
  minimumLength = 1,
): string {
  if (typeof value !== 'string' || value.length < minimumLength) {
    context.issue(path, `expected a string with minimum length ${minimumLength}`);
    return '';
  }
  return value;
}

export function nullableString(value: unknown, path: string, context: ParseContext): string | null {
  if (value === null) return null;
  return stringValue(value, path, context);
}

export function booleanValue(value: unknown, path: string, context: ParseContext): boolean {
  if (typeof value !== 'boolean') {
    context.issue(path, 'expected a boolean');
    return false;
  }
  return value;
}

export function numberValue(value: unknown, path: string, context: ParseContext): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    context.issue(path, 'expected a finite number');
    return 0;
  }
  return value;
}

export function integerValue(value: unknown, path: string, context: ParseContext): number {
  const result = numberValue(value, path, context);
  if (!Number.isInteger(result)) {
    context.issue(path, 'expected an integer');
  }
  return result;
}

export function arrayValue(
  value: unknown,
  path: string,
  context: ParseContext,
): readonly unknown[] {
  if (!Array.isArray(value)) {
    context.issue(path, 'expected an array');
    return [];
  }
  return value;
}

export function stringArray(
  value: unknown,
  path: string,
  context: ParseContext,
): readonly string[] {
  const values = arrayValue(value, path, context).map((item, index) =>
    stringValue(item, `${path}[${index}]`, context),
  );
  if (new Set(values).size !== values.length) {
    context.issue(path, 'values must be unique');
  }
  return Object.freeze(values);
}

export function enumValue<const Values extends readonly [string, ...string[]]>(
  value: unknown,
  values: Values,
  path: string,
  context: ParseContext,
): Values[number] {
  if (typeof value !== 'string' || !values.includes(value)) {
    context.issue(path, `expected one of: ${values.join(', ')}`);
    return values[0];
  }
  return value as Values[number];
}

export function optionalValue<T>(
  source: UnknownRecord,
  key: string,
  parser: (value: unknown, path: string, context: ParseContext) => T,
  path: string,
  context: ParseContext,
): T | undefined {
  if (!(key in source)) return undefined;
  return parser(source[key], `${path}.${key}`, context);
}

export function freezeRecord<T extends object>(value: T): Readonly<T> {
  return Object.freeze(value);
}
