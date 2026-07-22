import { readFile } from 'node:fs/promises';

const config = JSON.parse(await readFile('vercel.json', 'utf8'));
const errors = [];

if (config.framework !== 'vite') errors.push('framework must be vite');
if (config.outputDirectory !== 'apps/web/dist') {
  errors.push('outputDirectory must be apps/web/dist from the repository root');
}
if (!String(config.installCommand).includes('pnpm install --frozen-lockfile')) {
  errors.push('installCommand must use the frozen pnpm lockfile');
}
if (!String(config.buildCommand).includes('@digital-realms/web build:production')) {
  errors.push('buildCommand must use the production-mode web build');
}
const spaRewrite = config.rewrites?.some(
  (rewrite) => rewrite.source === '/(.*)' && rewrite.destination === '/index.html',
);
if (!spaRewrite) errors.push('SPA rewrite /(.*) -> /index.html is required');

if (errors.length > 0) {
  for (const error of errors) console.error(`ERROR: ${error}`);
  process.exit(1);
}

console.log('Vercel configuration is valid.');
