/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DIGITAL_REALMS_ENV: 'local' | 'preview' | 'staging' | 'production';
  readonly VITE_LOG_LEVEL: 'debug' | 'info' | 'warn' | 'error';
  readonly VITE_SPACETIME_SERVER_URL: string;
  readonly VITE_SPACETIME_DATABASE: string;
  readonly VITE_CONTENT_RELEASE: string;
  readonly VITE_RULESET_VERSION: string;
  readonly VITE_OIDC_ISSUER?: string;
  readonly VITE_OIDC_CLIENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
