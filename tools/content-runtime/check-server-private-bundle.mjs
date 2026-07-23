import { readdir, readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import process from 'node:process';

const root = resolve(import.meta.dirname, '../..');
const catalogPath = resolve(root, 'content/events/pulseglass-foundation-1.json');
const distPath = resolve(root, 'apps/web/dist');
const catalog = JSON.parse(await readFile(catalogPath, 'utf8'));
const privateSchemaMarkers = [
  'PartnerProvenance',
  'RandomEventSelection',
  'RandomEventSelectionCandidate',
  'partner_provenance',
  'random_event_selection',
  'selectedEventKey',
  'scopeTotalWeight',
];
const markers = [
  catalog.catalogKey,
  ...(catalog.events ?? []).map((event) => event.key),
  ...privateSchemaMarkers,
].filter((marker) => typeof marker === 'string' && marker.length > 0);
const searchableExtensions = new Set(['.css', '.html', '.js', '.json', '.map', '.webmanifest']);

async function filesBelow(path) {
  const entries = await readdir(path, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const child = resolve(path, entry.name);
    if (entry.isDirectory()) files.push(...(await filesBelow(child)));
    else if (searchableExtensions.has(extname(entry.name))) files.push(child);
  }
  return files;
}

const files = await filesBelow(distPath).catch(() => []);
if (files.length === 0) {
  process.stderr.write('Web bundle is missing. Run the web build before the privacy check.\n');
  process.exit(1);
}

const leaks = [];
for (const file of files) {
  const content = await readFile(file, 'utf8');
  for (const marker of markers) {
    if (content.includes(marker)) leaks.push(`${file}: ${marker}`);
  }
}

if (leaks.length > 0) {
  process.stderr.write(
    `Server-only random-event content leaked into the web bundle:\n${leaks.join('\n')}\n`,
  );
  process.exit(1);
}

process.stdout.write('Server-only random-event catalog is absent from the web bundle.\n');
