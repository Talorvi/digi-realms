export function assertNever(value: never, message = 'Unexpected domain value'): never {
  throw new Error(`${message}: ${String(value)}`);
}
