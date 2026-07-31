import { readFile } from 'node:fs/promises';

import { parseBondRuleset } from './bond.js';
import { parseCareRuleset } from './care.js';
import { parseCareCallRuleset } from './care-calls.js';
import { parseCombatRuleset } from './combat.js';
import { parseEnvironmentRuleset } from './environment.js';
import { parseHealthRuleset } from './health.js';
import { parseInjuryRuleset } from './injury.js';
import { parseLifecycleRuleset } from './lifecycle.js';
import { parseSanitationRuleset } from './sanitation.js';
import { parseRestRuleset } from './rest.js';
import { parseEvolutionGrowthRuleset } from './growth.js';
import { parseLibraryRuleset } from './library.js';
import { parseProgressionRuleset } from './progression.js';
import { parseEvolutionLineManifest } from './manifest.js';
import { parsePersonalityRuleset } from './personality.js';
import { parseRandomEventCatalog } from './random-events.js';
import { parseEvolutionRequirementSet } from './requirements.js';
import { parseStarterCatalog } from './starters.js';
import {
  parseSharedRichStatusCatalog,
  parseSharedTeamEffectCatalog,
  parseSharedTechniqueCatalog,
  parseSpeciesTechniqueCapabilitiesCatalog,
} from './techniques.js';
import type {
  BondRuleset,
  CareCallRuleset,
  CareRuleset,
  CombatRuleset,
  EnvironmentRuleset,
  EvolutionLineManifest,
  EvolutionGrowthRuleset,
  EvolutionRequirementSet,
  HealthRuleset,
  InjuryRuleset,
  LifecycleRuleset,
  SanitationRuleset,
  RestRuleset,
  LibraryRuleset,
  ProgressionRuleset,
  RandomEventCatalog,
  StarterCatalog,
  PersonalityRuleset,
  SharedRichStatusCatalog,
  SharedTeamEffectCatalog,
  SharedTechniqueCatalog,
  SpeciesTechniqueCapabilitiesCatalog,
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

export async function loadEvolutionGrowthRulesetFile(
  path: string,
): Promise<EvolutionGrowthRuleset> {
  return parseEvolutionGrowthRuleset(await loadJson(path), path);
}

export async function loadStarterCatalogFile(path: string): Promise<StarterCatalog> {
  return parseStarterCatalog(await loadJson(path), path);
}

export async function loadCareRulesetFile(path: string): Promise<CareRuleset> {
  return parseCareRuleset(await loadJson(path), path);
}

export async function loadCareCallRulesetFile(path: string): Promise<CareCallRuleset> {
  return parseCareCallRuleset(await loadJson(path), path);
}

export async function loadCombatRulesetFile(path: string): Promise<CombatRuleset> {
  return parseCombatRuleset(await loadJson(path), path);
}

export async function loadBondRulesetFile(path: string): Promise<BondRuleset> {
  return parseBondRuleset(await loadJson(path), path);
}

export async function loadPersonalityRulesetFile(path: string): Promise<PersonalityRuleset> {
  return parsePersonalityRuleset(await loadJson(path), path);
}

export async function loadEnvironmentRulesetFile(path: string): Promise<EnvironmentRuleset> {
  return parseEnvironmentRuleset(await loadJson(path), path);
}

export async function loadHealthRulesetFile(path: string): Promise<HealthRuleset> {
  return parseHealthRuleset(await loadJson(path), path);
}

export async function loadInjuryRulesetFile(path: string): Promise<InjuryRuleset> {
  return parseInjuryRuleset(await loadJson(path), path);
}

export async function loadLifecycleRulesetFile(path: string): Promise<LifecycleRuleset> {
  return parseLifecycleRuleset(await loadJson(path), path);
}

export async function loadSanitationRulesetFile(path: string): Promise<SanitationRuleset> {
  return parseSanitationRuleset(await loadJson(path), path);
}

export async function loadRestRulesetFile(path: string): Promise<RestRuleset> {
  return parseRestRuleset(await loadJson(path), path);
}

export async function loadProgressionRulesetFile(path: string): Promise<ProgressionRuleset> {
  return parseProgressionRuleset(await loadJson(path), path);
}

export async function loadLibraryRulesetFile(path: string): Promise<LibraryRuleset> {
  return parseLibraryRuleset(await loadJson(path), path);
}

export async function loadRandomEventCatalogFile(path: string): Promise<RandomEventCatalog> {
  return parseRandomEventCatalog(await loadJson(path), path);
}

export async function loadSharedTechniqueCatalogFile(
  path: string,
): Promise<SharedTechniqueCatalog> {
  return parseSharedTechniqueCatalog(await loadJson(path), path);
}

export async function loadSharedRichStatusCatalogFile(
  path: string,
): Promise<SharedRichStatusCatalog> {
  return parseSharedRichStatusCatalog(await loadJson(path), path);
}

export async function loadSharedTeamEffectCatalogFile(
  path: string,
): Promise<SharedTeamEffectCatalog> {
  return parseSharedTeamEffectCatalog(await loadJson(path), path);
}

export async function loadSpeciesTechniqueCapabilitiesCatalogFile(
  path: string,
): Promise<SpeciesTechniqueCapabilitiesCatalog> {
  return parseSpeciesTechniqueCapabilitiesCatalog(await loadJson(path), path);
}
