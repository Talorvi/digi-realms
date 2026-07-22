import { readFile } from 'node:fs/promises';

import { parseEvolutionLineManifest } from './manifest.js';
import { parseEvolutionRequirementSet } from './requirements.js';
import type { EvolutionLineManifest, EvolutionRequirementSet } from './types.js';

async function loadJson(path: string): Promise<unknown> {
  const text = await readFile(path, 'utf8');
  return JSON.parse(text) as unknown;
}

export async function loadEvolutionLineManifestFile(path: string): Promise<EvolutionLineManifest> {
  return parseEvolutionLineManifest(await loadJson(path), path);
}

export async function loadEvolutionRequirementSetFile(
  path: string,
): Promise<EvolutionRequirementSet> {
  return parseEvolutionRequirementSet(await loadJson(path), path);
}
