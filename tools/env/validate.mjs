import { readFile } from 'node:fs/promises';
import process from 'node:process';

const file = process.argv[2] ?? '.env';
const allowPlaceholders = process.argv.includes('--allow-placeholders');

function parse(text) {
  const values = {};
  for (const [index, rawLine] of text.split(/\r?\n/u).entries()) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const separator = line.indexOf('=');
    if (separator < 1) throw new Error(`${file}:${index + 1}: invalid environment assignment`);
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    values[key] = value;
  }
  return values;
}

function requireValue(values, key) {
  const value = values[key];
  if (typeof value !== 'string' || value.length === 0) throw new Error(`${key} is required`);
  return value;
}

function requireUrl(values, key) {
  const value = requireValue(values, key);
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error(`${key} must use http or https`);
  return url;
}

const values = parse(await readFile(file, 'utf8'));
const environments = new Set(['local', 'preview', 'staging', 'production']);
const logLevels = new Set(['debug', 'info', 'warn', 'error']);

if (!environments.has(requireValue(values, 'DIGITAL_REALMS_ENV'))) {
  throw new Error('DIGITAL_REALMS_ENV is invalid');
}
if (!logLevels.has(requireValue(values, 'LOG_LEVEL'))) throw new Error('LOG_LEVEL is invalid');
requireUrl(values, 'SPACETIME_SERVER_URL');
requireValue(values, 'SPACETIME_DATABASE');
requireUrl(values, 'OIDC_ISSUER');
requireValue(values, 'OIDC_CLIENT_ID');
const secret = requireValue(values, 'OIDC_CLIENT_SECRET');
if (!allowPlaceholders && /replace|example|placeholder/iu.test(secret)) {
  throw new Error('OIDC_CLIENT_SECRET still contains a placeholder');
}

if (!environments.has(requireValue(values, 'VITE_DIGITAL_REALMS_ENV'))) {
  throw new Error('VITE_DIGITAL_REALMS_ENV is invalid');
}
if (!logLevels.has(requireValue(values, 'VITE_LOG_LEVEL'))) {
  throw new Error('VITE_LOG_LEVEL is invalid');
}
requireUrl(values, 'VITE_SPACETIME_SERVER_URL');
requireValue(values, 'VITE_SPACETIME_DATABASE');
requireValue(values, 'VITE_CONTENT_RELEASE');
requireValue(values, 'VITE_RULESET_VERSION');

if ('VITE_OIDC_CLIENT_SECRET' in values) {
  throw new Error('VITE_OIDC_CLIENT_SECRET must never be browser-visible');
}

console.log(`Environment contract is valid: ${file}`);
