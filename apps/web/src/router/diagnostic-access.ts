import type { ApplicationEnvironment } from '../config/environment';

export function canAccessDiagnostics(environment: ApplicationEnvironment): boolean {
  return environment !== 'production';
}
