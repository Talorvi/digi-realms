import { readFile } from 'node:fs/promises';

import { parseCareRuleset } from './care.js';
import { parseEvolutionLineManifest } from './manifest.js';
import { parseEvolutionRequirementSet } from './requirements.js';
import { parseStarterCatalog } from './starters.js';
import type {
  CareRuleset,
  EvolutionLineManifest,
  EvolutionRequirementSet,
  StarterCatalog,
} from './types.js';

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

export async function loadStarterCatalogFile(path: string): Promise<StarterCatalog> {
  return parseStarterCatalog(await loadJson(path), path);
}

export async function loadCareRulesetFile(path: string): Promise<CareRuleset> {
  return parseCareRuleset(await loadJson(path), path);
}
