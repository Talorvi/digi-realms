export const FOUNDATION_MODULE_NAME = 'digital-realms-game';
export const FOUNDATION_SCHEMA_VERSION = 40;

export interface FoundationModuleInfo {
  readonly moduleName: string;
  readonly moduleVersion: string;
  readonly schemaVersion: number;
  readonly pingCount: number;
  readonly lastPingRequestId: string;
}

export interface FoundationContractCheck {
  readonly compatible: boolean;
  readonly message: string | null;
}

export function checkFoundationContract(info: FoundationModuleInfo): FoundationContractCheck {
  if (info.moduleName !== FOUNDATION_MODULE_NAME) {
    return {
      compatible: false,
      message: `Expected module ${FOUNDATION_MODULE_NAME}, received ${info.moduleName}`,
    };
  }

  if (info.schemaVersion !== FOUNDATION_SCHEMA_VERSION) {
    return {
      compatible: false,
      message: `Expected schema version ${FOUNDATION_SCHEMA_VERSION}, received ${info.schemaVersion}`,
    };
  }

  return { compatible: true, message: null };
}

export function reconnectDelayMilliseconds(attempt: number): number {
  const boundedAttempt = Math.max(0, Math.min(Math.floor(attempt), 5));
  return Math.min(1000 * 2 ** boundedAttempt, 30_000);
}
