import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import process from 'node:process';

const root = resolve(import.meta.dirname, '../..');
const starterPath = resolve(root, 'content/starters/pulseglass-foundation-1.json');
const requirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/pulseglass-hatch.json',
);
const growthRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/blinkseed-pollen.json',
);
const cinderlynRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/pollen-cinderlyn.json',
);
const mirebitRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/pollen-mirebit.json',
);
const rampartuskRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/cinderlyn-rampartusk.json',
);
const cinderlynPatchmireRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/cinderlyn-patchmire.json',
);
const mirebitPatchmireRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/mirebit-patchmire.json',
);
const mirebitTidecoilRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/mirebit-tidecoil.json',
);
const cinderlynVeilwingRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/cinderlyn-veilwing.json',
);
const mirebitVeilwingRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/mirebit-veilwing.json',
);
const cinderlynKilnkinRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/cinderlyn-kilnkin.json',
);
const cinderlynGravemawRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/cinderlyn-gravemaw.json',
);
const mirebitSkyribbonRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/mirebit-skyribbon.json',
);
const rampartuskBastioraRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/rampartusk-bastiora.json',
);
const veilwingBastioraRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/veilwing-bastiora.json',
);
const skyribbonBastioraRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/skyribbon-bastiora.json',
);
const gravemawKernoxRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/gravemaw-kernox.json',
);
const kilnkinKernoxRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/kilnkin-kernox.json',
);
const tidecoilKernoxRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/tidecoil-kernox.json',
);
const patchmireHearthloomRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/patchmire-hearthloom.json',
);
const bastioraAuralithSovereignRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/bastiora-auralith-sovereign.json',
);
const kernoxKinetarchRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/kernox-kinetarch.json',
);
const mirebitKilnkinRequirementPath = resolve(
  root,
  'content/evolution-lines/pulseglass/requirements/mirebit-kilnkin.json',
);
const manifestPath = resolve(root, 'content/evolution-lines/pulseglass/manifest.json');
const underbloomManifestPath = resolve(
  root,
  'content/evolution-lines/underbloom-covenant/manifest.json',
);
const growthRulesetPath = resolve(root, 'content/evolution-lines/pulseglass/growth-ruleset.json');
const carePath = resolve(root, 'content/care/pulseglass-foundation-1.json');
const careCallPath = resolve(root, 'content/care-calls/pulseglass-foundation-1.json');
const bondPath = resolve(root, 'content/bond/pulseglass-foundation-1.json');
const personalityPath = resolve(root, 'content/personality/pulseglass-foundation-1.json');
const environmentPath = resolve(root, 'content/environment/pulseglass-foundation-1.json');
const combatPath = resolve(root, 'content/combat/pulseglass-foundation-1.json');
const sharedTechniquePath = resolve(root, 'content/techniques/shared-foundation-1.json');
const sharedRichStatusPath = resolve(root, 'content/techniques/shared-statuses-1.json');
const sharedTeamEffectPath = resolve(root, 'content/techniques/shared-team-effects-1.json');
const speciesTechniqueCapabilitiesPath = resolve(
  root,
  'content/techniques/pulseglass-capabilities-1.json',
);
const healthPath = resolve(root, 'content/health/pulseglass-foundation-1.json');
const injuryPath = resolve(root, 'content/injury/pulseglass-foundation-1.json');
const lifecyclePath = resolve(root, 'content/lifecycle/pulseglass-foundation-1.json');
const restPath = resolve(root, 'content/rest/pulseglass-foundation-1.json');
const sanitationPath = resolve(root, 'content/sanitation/pulseglass-foundation-1.json');
const progressionPath = resolve(root, 'content/progression/pulseglass-foundation-1.json');
const libraryPath = resolve(root, 'content/library/pulseglass-foundation-1.json');
const randomEventPath = resolve(root, 'content/events/pulseglass-foundation-1.json');
const outputPath = resolve(root, 'packages/content/src/generated/runtime-content.ts');
const serverOutputPath = resolve(root, 'packages/content/src/generated/server-runtime-content.ts');
const checkOnly = process.argv.includes('--check');

function fail(message) {
  throw new Error(`Runtime content generation failed: ${message}`);
}

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

function withoutSchema(value) {
  const content = { ...value };
  delete content.$schema;
  return content;
}

const starterCatalog = withoutSchema(await readJson(starterPath));
const hatchRequirement = withoutSchema(await readJson(requirementPath));
const growthRequirement = withoutSchema(await readJson(growthRequirementPath));
const cinderlynRequirement = withoutSchema(await readJson(cinderlynRequirementPath));
const mirebitRequirement = withoutSchema(await readJson(mirebitRequirementPath));
const rampartuskRequirement = withoutSchema(await readJson(rampartuskRequirementPath));
const cinderlynPatchmireRequirement = withoutSchema(
  await readJson(cinderlynPatchmireRequirementPath),
);
const mirebitPatchmireRequirement = withoutSchema(await readJson(mirebitPatchmireRequirementPath));
const mirebitTidecoilRequirement = withoutSchema(await readJson(mirebitTidecoilRequirementPath));
const cinderlynVeilwingRequirement = withoutSchema(
  await readJson(cinderlynVeilwingRequirementPath),
);
const mirebitVeilwingRequirement = withoutSchema(await readJson(mirebitVeilwingRequirementPath));
const cinderlynKilnkinRequirement = withoutSchema(await readJson(cinderlynKilnkinRequirementPath));
const mirebitKilnkinRequirement = withoutSchema(await readJson(mirebitKilnkinRequirementPath));
const cinderlynGravemawRequirement = withoutSchema(
  await readJson(cinderlynGravemawRequirementPath),
);
const mirebitSkyribbonRequirement = withoutSchema(await readJson(mirebitSkyribbonRequirementPath));
const rampartuskBastioraRequirement = withoutSchema(
  await readJson(rampartuskBastioraRequirementPath),
);
const veilwingBastioraRequirement = withoutSchema(await readJson(veilwingBastioraRequirementPath));
const skyribbonBastioraRequirement = withoutSchema(
  await readJson(skyribbonBastioraRequirementPath),
);
const gravemawKernoxRequirement = withoutSchema(await readJson(gravemawKernoxRequirementPath));
const kilnkinKernoxRequirement = withoutSchema(await readJson(kilnkinKernoxRequirementPath));
const tidecoilKernoxRequirement = withoutSchema(await readJson(tidecoilKernoxRequirementPath));
const patchmireHearthloomRequirement = withoutSchema(
  await readJson(patchmireHearthloomRequirementPath),
);
const bastioraAuralithSovereignRequirement = withoutSchema(
  await readJson(bastioraAuralithSovereignRequirementPath),
);
const kernoxKinetarchRequirement = withoutSchema(await readJson(kernoxKinetarchRequirementPath));
const manifest = withoutSchema(await readJson(manifestPath));
const underbloomManifest = withoutSchema(await readJson(underbloomManifestPath));
const growthRuleset = withoutSchema(await readJson(growthRulesetPath));
const careRuleset = withoutSchema(await readJson(carePath));
const careCallRuleset = withoutSchema(await readJson(careCallPath));
const bondRuleset = withoutSchema(await readJson(bondPath));
const personalityRuleset = withoutSchema(await readJson(personalityPath));
const environmentRuleset = withoutSchema(await readJson(environmentPath));
const combatRuleset = withoutSchema(await readJson(combatPath));
const sharedTechniqueCatalog = withoutSchema(await readJson(sharedTechniquePath));
const sharedRichStatusCatalog = withoutSchema(await readJson(sharedRichStatusPath));
const sharedTeamEffectCatalog = withoutSchema(await readJson(sharedTeamEffectPath));
const speciesTechniqueCapabilities = withoutSchema(
  await readJson(speciesTechniqueCapabilitiesPath),
);
const healthRuleset = withoutSchema(await readJson(healthPath));
const injuryRuleset = withoutSchema(await readJson(injuryPath));
const lifecycleRuleset = withoutSchema(await readJson(lifecyclePath));
const restRuleset = withoutSchema(await readJson(restPath));
const sanitationRuleset = withoutSchema(await readJson(sanitationPath));
const progressionRuleset = withoutSchema(await readJson(progressionPath));
const libraryRuleset = withoutSchema(await readJson(libraryPath));
const randomEventCatalog = withoutSchema(await readJson(randomEventPath));
const starter = starterCatalog.starters?.[0];

if (!starter) fail('starter catalog must contain one Pulseglass starter');
if (starterCatalog.starters.length !== 1) {
  fail('the foundation release currently supports exactly one starter');
}
if (starter.requirementSetKey !== hatchRequirement.requirementSetKey) {
  fail('starter requirementSetKey does not match the hatch requirement set');
}
if (starter.hatchRouteKey !== hatchRequirement.routeKey) {
  fail('starter hatchRouteKey does not match the hatch requirement route');
}
if (starterCatalog.rulesetVersion !== hatchRequirement.rulesetVersion) {
  fail('starter catalog and hatch requirement use different ruleset versions');
}
if (careRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('care ruleset and starter catalog use different ruleset versions');
}
if (careRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('care ruleset and starter catalog use different content releases');
}
if (growthRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('growth-window ruleset and starter catalog use different ruleset versions');
}
if (growthRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('growth-window ruleset and starter catalog use different content releases');
}
if (growthRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('growth requirement and starter catalog use different ruleset versions');
}
if (cinderlynRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Cinderlyn requirement and starter catalog use different ruleset versions');
}
if (mirebitRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Mirebit requirement and starter catalog use different ruleset versions');
}
if (rampartuskRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Rampartusk requirement and starter catalog use different ruleset versions');
}
if (cinderlynPatchmireRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Cinderlyn Patchmire requirement and starter catalog use different ruleset versions');
}
if (mirebitPatchmireRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Mirebit Patchmire requirement and starter catalog use different ruleset versions');
}
if (mirebitTidecoilRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Mirebit Tidecoil requirement and starter catalog use different ruleset versions');
}
if (cinderlynVeilwingRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Cinderlyn Veilwing requirement and starter catalog use different ruleset versions');
}
if (mirebitVeilwingRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Mirebit Veilwing requirement and starter catalog use different ruleset versions');
}
if (cinderlynKilnkinRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Cinderlyn Kilnkin requirement and starter catalog use different ruleset versions');
}
if (mirebitKilnkinRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Mirebit Kilnkin requirement and starter catalog use different ruleset versions');
}
if (cinderlynGravemawRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Cinderlyn Gravemaw requirement and starter catalog use different ruleset versions');
}
if (mirebitSkyribbonRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Mirebit Skyribbon requirement and starter catalog use different ruleset versions');
}
for (const [label, requirement] of [
  ['Rampartusk Bastiora', rampartuskBastioraRequirement],
  ['Veilwing Bastiora', veilwingBastioraRequirement],
  ['Skyribbon Bastiora', skyribbonBastioraRequirement],
]) {
  if (requirement.rulesetVersion !== starterCatalog.rulesetVersion) {
    fail(`${label} requirement and starter catalog use different ruleset versions`);
  }
}
if (patchmireHearthloomRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Patchmire Hearthloom requirement and starter catalog use different ruleset versions');
}
if (bastioraAuralithSovereignRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail(
    'Bastiora Auralith Sovereign requirement and starter catalog use different ruleset versions',
  );
}
if (kernoxKinetarchRequirement.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('Kernox Kinetarch requirement and starter catalog use different ruleset versions');
}
for (const [label, requirement] of [
  ['Gravemaw Kernox', gravemawKernoxRequirement],
  ['Kilnkin Kernox', kilnkinKernoxRequirement],
  ['Tidecoil Kernox', tidecoilKernoxRequirement],
]) {
  if (requirement.rulesetVersion !== starterCatalog.rulesetVersion) {
    fail(`${label} requirement and starter catalog use different ruleset versions`);
  }
}
if (careCallRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('care-call ruleset and starter catalog use different ruleset versions');
}
if (careCallRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('care-call ruleset and starter catalog use different content releases');
}
if (bondRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('bond ruleset and starter catalog use different ruleset versions');
}
if (bondRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('bond ruleset and starter catalog use different content releases');
}
if (personalityRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('personality ruleset and starter catalog use different ruleset versions');
}
if (personalityRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('personality ruleset and starter catalog use different content releases');
}
if (environmentRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('environment ruleset and starter catalog use different ruleset versions');
}
if (environmentRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('environment ruleset and starter catalog use different content releases');
}
if (combatRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('combat ruleset and starter catalog use different ruleset versions');
}
if (combatRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('combat ruleset and starter catalog use different content releases');
}
if (sharedTechniqueCatalog.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('shared technique catalog and starter catalog use different ruleset versions');
}
if (sharedTechniqueCatalog.contentRelease !== starterCatalog.contentRelease) {
  fail('shared technique catalog and starter catalog use different content releases');
}
if (speciesTechniqueCapabilities.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('species technique capabilities and starter catalog use different ruleset versions');
}
if (speciesTechniqueCapabilities.contentRelease !== starterCatalog.contentRelease) {
  fail('species technique capabilities and starter catalog use different content releases');
}
if (healthRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('health ruleset and starter catalog use different ruleset versions');
}
if (healthRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('health ruleset and starter catalog use different content releases');
}
if (injuryRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('injury ruleset and starter catalog use different ruleset versions');
}
if (injuryRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('injury ruleset and starter catalog use different content releases');
}
if (lifecycleRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('lifecycle ruleset and starter catalog use different ruleset versions');
}
if (lifecycleRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('lifecycle ruleset and starter catalog use different content releases');
}
if (restRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('rest ruleset and starter catalog use different ruleset versions');
}
if (restRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('rest ruleset and starter catalog use different content releases');
}
if (restRuleset.activeDurationMinutes + restRuleset.restDurationMinutes !== 1440) {
  fail('rest active and inactive windows must total one local day');
}
if (sanitationRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('sanitation ruleset and starter catalog use different ruleset versions');
}
if (sanitationRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('sanitation ruleset and starter catalog use different content releases');
}
if (progressionRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('progression ruleset and starter catalog use different ruleset versions');
}
if (progressionRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('progression ruleset and starter catalog use different content releases');
}
if (libraryRuleset.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('library ruleset and starter catalog use different ruleset versions');
}
if (libraryRuleset.contentRelease !== starterCatalog.contentRelease) {
  fail('library ruleset and starter catalog use different content releases');
}
if (libraryRuleset.tutorialCompanionEgg?.starterKey !== starter.key) {
  fail('tutorial companion Egg must reference the configured foundation starter');
}
if (randomEventCatalog.rulesetVersion !== starterCatalog.rulesetVersion) {
  fail('random-event catalog and starter catalog use different ruleset versions');
}
if (randomEventCatalog.contentRelease !== starterCatalog.contentRelease) {
  fail('random-event catalog and starter catalog use different content releases');
}
if (randomEventCatalog.catalogVersion !== starterCatalog.rulesetVersion) {
  fail('random-event catalog version must match the foundation ruleset version');
}
const trainingKeys = new Set(careRuleset.trainingActivities?.map((activity) => activity.key) ?? []);
const environmentExposureKeys = new Set(
  environmentRuleset.exposures?.map((exposure) => exposure.key) ?? [],
);
const trainingPrograms = careRuleset.trainingPrograms ?? [];
const trainingProgramKeys = new Set(trainingPrograms.map((program) => program.key));
const trainingIntensities = new Set(trainingPrograms.map((program) => program.intensity));
if (
  trainingPrograms.length !== 3 ||
  trainingProgramKeys.size !== 3 ||
  !['calm', 'normal', 'extreme'].every((intensity) => trainingIntensities.has(intensity))
) {
  fail('care ruleset must expose exactly calm, normal, and extreme training programs');
}
for (const program of trainingPrograms) {
  if (!trainingKeys.has(program.defaultDrillKey)) {
    fail(
      `training program ${program.key} references unknown default drill ${program.defaultDrillKey}`,
    );
  }
  if (program.excellentRadiusMilli >= program.goodRadiusMilli) {
    fail(`training program ${program.key} must have a smaller excellent radius than good radius`);
  }
  const supportedMotionPatterns = new Set(['drift', 'crossing', 'pulse', 'orbit']);
  if (
    !Array.isArray(program.motionPatterns) ||
    program.motionPatterns.length === 0 ||
    program.motionPatterns.some((pattern) => !supportedMotionPatterns.has(pattern))
  ) {
    fail(`training program ${program.key} must define supported motion patterns`);
  }
  const grades = new Set((program.outcomes ?? []).map((outcome) => outcome.grade));
  if (!['basic', 'good', 'excellent'].every((grade) => grades.has(grade))) {
    fail(`training program ${program.key} must define all result grades`);
  }
}
for (const pool of careRuleset.trainingDrillPools ?? []) {
  if (!trainingProgramKeys.has(pool.programKey)) {
    fail(`training drill pool references unknown program ${pool.programKey}`);
  }
  for (const drillKey of pool.drillKeys ?? []) {
    if (!trainingKeys.has(drillKey)) {
      fail(`training drill pool references unknown drill ${drillKey}`);
    }
  }
  for (const exposureKey of pool.requiredEnvironmentExposureKeys ?? []) {
    if (!environmentExposureKeys.has(exposureKey)) {
      fail(`training drill pool references unknown environment exposure ${exposureKey}`);
    }
  }
}
const randomEventKeys = new Set(randomEventCatalog.events?.map((event) => event.key) ?? []);
for (const impulse of personalityRuleset.impulses ?? []) {
  if (impulse.sourceKind === 'train' && !trainingKeys.has(impulse.sourceActionKey)) {
    fail(`personality impulse references unknown training ${impulse.sourceActionKey}`);
  }
  if (impulse.sourceKind === 'random_event' && !randomEventKeys.has(impulse.sourceActionKey)) {
    fail(`personality impulse references unknown random event ${impulse.sourceActionKey}`);
  }
}
const nodeByKey = new Map((manifest.nodes ?? []).map((node) => [node.key, node]));
const routeByKey = new Map((manifest.routes ?? []).map((route) => [route.key, route]));
const growthSpeciesKeys = new Set();
for (const form of growthRuleset.forms ?? []) {
  if (growthSpeciesKeys.has(form.sourceSpeciesKey)) {
    fail(`growth-window ruleset contains duplicate species ${form.sourceSpeciesKey}`);
  }
  growthSpeciesKeys.add(form.sourceSpeciesKey);
  const node = nodeByKey.get(form.sourceSpeciesKey);
  if (!node) fail(`growth-window ruleset references unknown species ${form.sourceSpeciesKey}`);
  if (node.stage !== form.stage) {
    fail(
      `growth-window stage ${form.stage} does not match manifest stage ${node.stage} for ${form.sourceSpeciesKey}`,
    );
  }
  if (!Number.isSafeInteger(form.evaluationAfterSeconds) || form.evaluationAfterSeconds <= 0) {
    fail(`growth-window duration must be a positive safe integer for ${form.sourceSpeciesKey}`);
  }
  if (form.fallbackRouteKey !== null) {
    const fallback = routeByKey.get(form.fallbackRouteKey);
    if (!fallback || fallback.from !== form.sourceSpeciesKey) {
      fail(
        `growth-window fallback ${form.fallbackRouteKey} is not a route from ${form.sourceSpeciesKey}`,
      );
    }
  }
}
const combatTechniqueKeys = new Set(
  combatRuleset.techniques?.map((technique) => technique.key) ?? [],
);
const careTrainingKeys = new Set(
  careRuleset.trainingActivities?.map((training) => training.key) ?? [],
);
const foodKeys = new Set(careRuleset.foods?.map((food) => food.key) ?? []);
for (const source of sanitationRuleset.digestionSources ?? []) {
  if (!foodKeys.has(source.foodKey)) {
    fail(`sanitation digestion source references unknown food ${source.foodKey}`);
  }
}
const healthConditionKeys = new Set(
  healthRuleset.conditions?.map((condition) => condition.key) ?? [],
);
for (const program of trainingPrograms) {
  if (program.riskConditionKey !== null && !healthConditionKeys.has(program.riskConditionKey)) {
    fail(
      `training program ${program.key} references unknown condition ${program.riskConditionKey}`,
    );
  }
}
for (const pool of careRuleset.trainingDrillPools ?? []) {
  for (const conditionKey of pool.requiredConditionHistoryKeys ?? []) {
    if (!healthConditionKeys.has(conditionKey)) {
      fail(`training drill pool references unknown condition ${conditionKey}`);
    }
  }
}
const healthTreatmentKeys = new Set(
  healthRuleset.treatments?.map((treatment) => treatment.key) ?? [],
);
for (const condition of healthRuleset.conditions ?? []) {
  if (!careTrainingKeys.has(condition.trigger?.actionKey)) {
    fail(
      `health condition ${condition.key} references unknown training ${condition.trigger?.actionKey}`,
    );
  }
  for (const treatmentKey of condition.treatmentKeys ?? []) {
    if (!healthTreatmentKeys.has(treatmentKey)) {
      fail(`health condition ${condition.key} references unknown treatment ${treatmentKey}`);
    }
  }
}
for (const treatment of healthRuleset.treatments ?? []) {
  for (const conditionKey of treatment.eligibleConditionKeys ?? []) {
    if (!healthConditionKeys.has(conditionKey)) {
      fail(`health treatment ${treatment.key} references unknown condition ${conditionKey}`);
    }
  }
}
const injuryKeys = new Set(injuryRuleset.injuries?.map((injury) => injury.key) ?? []);
const injuryTreatmentKeys = new Set(
  injuryRuleset.treatments?.map((treatment) => treatment.key) ?? [],
);
const permanentWoundKeys = new Set(injuryRuleset.permanentWounds?.map((wound) => wound.key) ?? []);
for (const injury of injuryRuleset.injuries ?? []) {
  if (!permanentWoundKeys.has(injury.permanentWoundKey)) {
    fail(`injury ${injury.key} references unknown permanent wound ${injury.permanentWoundKey}`);
  }
  for (const treatmentKey of injury.treatmentKeys ?? []) {
    if (!injuryTreatmentKeys.has(treatmentKey)) {
      fail(`injury ${injury.key} references unknown treatment ${treatmentKey}`);
    }
  }
}
for (const treatment of injuryRuleset.treatments ?? []) {
  for (const injuryKey of treatment.eligibleInjuryKeys ?? []) {
    if (!injuryKeys.has(injuryKey)) {
      fail(`injury treatment ${treatment.key} references unknown injury ${injuryKey}`);
    }
  }
}
for (const wound of injuryRuleset.permanentWounds ?? []) {
  for (const injuryKey of wound.sourceInjuryKeys ?? []) {
    if (!injuryKeys.has(injuryKey)) {
      fail(`permanent wound ${wound.key} references unknown injury ${injuryKey}`);
    }
  }
}
const combatSpeciesKeys = new Set(
  combatRuleset.combatantProfiles
    ?.map((profile) => profile.speciesKey)
    .filter((speciesKey) => typeof speciesKey === 'string') ?? [],
);
const injuryAnatomySpecies = new Set();
for (const profile of injuryRuleset.anatomyProfiles ?? []) {
  for (const speciesKey of profile.speciesKeys ?? []) {
    if (!combatSpeciesKeys.has(speciesKey)) {
      fail(`injury anatomy ${profile.key} references unknown combat species ${speciesKey}`);
    }
    if (injuryAnatomySpecies.has(speciesKey)) {
      fail(`injury anatomy defines species ${speciesKey} more than once`);
    }
    injuryAnatomySpecies.add(speciesKey);
  }
}
for (const speciesKey of combatSpeciesKeys) {
  if (!injuryAnatomySpecies.has(speciesKey)) {
    fail(`injury anatomy is missing combat species ${speciesKey}`);
  }
}
const practiceEncounterKeys = new Set(
  combatRuleset.practiceEncounters?.map((encounter) => encounter.key) ?? [],
);
for (const reward of progressionRuleset.rewards ?? []) {
  if (reward.sourceKind === 'practice_battle' && !practiceEncounterKeys.has(reward.sourceKey)) {
    fail(`progression reward ${reward.key} references unknown encounter ${reward.sourceKey}`);
  }
}
for (const unlock of progressionRuleset.techniqueUnlocks ?? []) {
  const node = nodeByKey.get(unlock.speciesKey);
  if (!node)
    fail(`progression unlock ${unlock.key} references unknown species ${unlock.speciesKey}`);
  if (!combatTechniqueKeys.has(unlock.techniqueKey)) {
    fail(`progression unlock ${unlock.key} references unknown technique ${unlock.techniqueKey}`);
  }
  const profile = (combatRuleset.combatantProfiles ?? []).find(
    (candidate) => candidate.speciesKey === unlock.speciesKey,
  );
  if (!profile || !(profile.techniqueKeys ?? []).includes(unlock.techniqueKey)) {
    fail(
      `progression unlock ${unlock.key} references a technique not eligible for ${unlock.speciesKey}`,
    );
  }
  if ((profile.initialTechniqueKeys ?? []).includes(unlock.techniqueKey)) {
    fail(`progression unlock ${unlock.key} references an initial technique`);
  }
}
const combatStatusKeys = new Set(combatRuleset.statuses?.map((status) => status.key) ?? []);
const combatProfileKeys = new Set(
  combatRuleset.combatantProfiles?.map((profile) => profile.key) ?? [],
);
for (const technique of combatRuleset.techniques ?? []) {
  for (const effect of technique.effects ?? []) {
    if (effect.kind === 'apply_status' && !combatStatusKeys.has(effect.statusKey)) {
      fail(`combat technique ${technique.key} references unknown status ${effect.statusKey}`);
    }
  }
}
for (const profile of combatRuleset.combatantProfiles ?? []) {
  if (profile.speciesKey !== null && !nodeByKey.has(profile.speciesKey)) {
    fail(`combat profile ${profile.key} references unknown species ${profile.speciesKey}`);
  }
  for (const techniqueKey of profile.techniqueKeys ?? []) {
    if (!combatTechniqueKeys.has(techniqueKey)) {
      fail(`combat profile ${profile.key} references unknown technique ${techniqueKey}`);
    }
  }
  for (const techniqueKey of profile.initialTechniqueKeys ?? []) {
    if (!(profile.techniqueKeys ?? []).includes(techniqueKey)) {
      fail(
        `combat profile ${profile.key} initial set references ineligible technique ${techniqueKey}`,
      );
    }
  }
  for (const techniqueKey of profile.strategyTechniqueKeys ?? []) {
    if (!(profile.initialTechniqueKeys ?? []).includes(techniqueKey)) {
      fail(
        `combat profile ${profile.key} strategy references non-initial technique ${techniqueKey}`,
      );
    }
  }
}
for (const encounter of combatRuleset.practiceEncounters ?? []) {
  if (!combatProfileKeys.has(encounter.opponentProfileKey)) {
    fail(
      `practice encounter ${encounter.key} references unknown profile ${encounter.opponentProfileKey}`,
    );
  }
  if (encounter.rewardPolicy !== 'none') {
    fail(`foundation practice encounter ${encounter.key} must not grant rewards`);
  }
  for (const speciesKey of encounter.eligibleSpeciesKeys ?? []) {
    const node = nodeByKey.get(speciesKey);
    if (!node) fail(`practice encounter ${encounter.key} references unknown species ${speciesKey}`);
    if (!(encounter.eligibleStages ?? []).includes(node.stage)) {
      fail(`practice encounter ${encounter.key} excludes canonical stage ${node.stage}`);
    }
  }
}

const sharedTechniqueKeys = new Set(
  sharedTechniqueCatalog.techniques?.map((technique) => technique.key) ?? [],
);
if (sharedTechniqueKeys.size !== 40) {
  fail('shared technique catalog must contain exactly 40 unique techniques');
}
const pilotSharedTechniqueKeys = new Set(
  (sharedTechniqueCatalog.techniques ?? [])
    .filter((technique) => technique.activationState === 'pilot')
    .map((technique) => technique.key),
);
if (pilotSharedTechniqueKeys.size !== 6) {
  fail('shared technique catalog must contain exactly six pilot techniques');
}
for (const pilotTechniqueKey of pilotSharedTechniqueKeys) {
  if (!combatTechniqueKeys.has(pilotTechniqueKey)) {
    fail(`pilot shared technique ${pilotTechniqueKey} is missing from the combat ruleset`);
  }
}

const expectedRichTechniqueKeys = new Set([
  'technique.shared.body.quick_claw',
  'technique.shared.body.crushing_bite',
  'technique.shared.ember.cinder_spit',
  'technique.shared.current.pressure_jet',
  'technique.shared.gale.dive_breaker',
  'technique.shared.stone.quarry_slam',
  'technique.shared.ember.thermal_shell',
  'technique.shared.resonance.echo_bolt',
  'technique.shared.ember.wildfire_front',
  'technique.shared.current.high_tide',
  'technique.shared.gale.stormfront',
  'technique.shared.stone.unstable_ground',
  'technique.shared.bloom.overgrowth',
  'technique.shared.venom.miasma_basin',
]);
const activatedRichTechniqueKeys = new Set(sharedRichStatusCatalog.activatedTechniqueKeys ?? []);
if (
  activatedRichTechniqueKeys.size !== expectedRichTechniqueKeys.size ||
  [...expectedRichTechniqueKeys].some((key) => !activatedRichTechniqueKeys.has(key))
) {
  fail('shared rich-status catalog must activate the reviewed fourteen-technique field slice');
}
const sharedTechniqueByKey = new Map(
  (sharedTechniqueCatalog.techniques ?? []).map((technique) => [technique.key, technique]),
);
const richStatusKeys = new Set(
  (sharedRichStatusCatalog.statuses ?? []).map((status) => status.key),
);
if (richStatusKeys.size !== 7) {
  fail('shared rich-status catalog must contain exactly seven unique statuses');
}
if (sharedRichStatusCatalog.interpreterRules?.statScale !== 1000) {
  fail('shared rich-status interpreter statScale must equal 1000');
}
if (sharedRichStatusCatalog.interpreterRules?.accuracyScale !== 10000) {
  fail('shared rich-status interpreter accuracyScale must equal 10000');
}
for (const techniqueKey of activatedRichTechniqueKeys) {
  const technique = sharedTechniqueByKey.get(techniqueKey);
  if (!technique) fail(`rich-effect activation references unknown technique ${techniqueKey}`);
  if (technique.activationState !== 'approved') {
    fail(`rich-effect technique ${techniqueKey} must remain approved until V2 runtime release`);
  }
  if (!['self', 'single_enemy', 'battlefield'].includes(technique.targetPattern)) {
    fail(`rich-effect technique ${techniqueKey} requires unsupported V2 targeting`);
  }
  for (const effect of technique.effects ?? []) {
    if (effect.kind === 'apply_status' && !richStatusKeys.has(effect.statusKey)) {
      fail(`rich-effect technique ${techniqueKey} references undefined status ${effect.statusKey}`);
    }
    if (effect.kind === 'set_field') {
      if (technique.targetPattern !== 'battlefield' || effect.targetPattern !== 'battlefield') {
        fail(`rich-effect field technique ${techniqueKey} must target the battlefield`);
      }
      if (
        !effect.fieldKey ||
        !Number.isInteger(effect.durationRounds) ||
        effect.durationRounds <= 0
      ) {
        fail(`rich-effect field technique ${techniqueKey} requires fieldKey and durationRounds`);
      }
    }
  }
}
for (const status of sharedRichStatusCatalog.statuses ?? []) {
  for (const reaction of status.contactReactions ?? []) {
    for (const effect of reaction.effects ?? []) {
      if (effect.kind !== 'apply_status') {
        fail(`Phase 20 contact reaction on ${status.key} uses unsupported effect ${effect.kind}`);
      }
      if (!richStatusKeys.has(effect.statusKey)) {
        fail(`contact reaction on ${status.key} references undefined status ${effect.statusKey}`);
      }
    }
  }
}

function sharedTechniqueCompatible(technique, profile) {
  const capabilities = new Set([...(profile.affinities ?? []), ...(profile.anatomy ?? [])]);
  const requiredAll = technique.compatibility?.requiredAll ?? [];
  const requiredAny = technique.compatibility?.requiredAny ?? [];
  const forbidden = technique.compatibility?.forbidden ?? [];
  if (requiredAll.some((tag) => !capabilities.has(tag))) return false;
  if (requiredAny.length > 0 && !requiredAny.some((tag) => capabilities.has(tag))) return false;
  if (forbidden.some((tag) => capabilities.has(tag))) return false;
  return !(profile.forbidden ?? []).some((tag) => (technique.tags ?? []).includes(tag));
}

const sharedTechniqueCompatibility = (speciesTechniqueCapabilities.profiles ?? []).map(
  (profile) => {
    const node = nodeByKey.get(profile.speciesKey);
    if (!node)
      fail(`species technique capabilities reference unknown species ${profile.speciesKey}`);
    if (node.stage !== profile.stage) {
      fail(`species technique capability stage mismatch for ${profile.speciesKey}`);
    }
    const techniqueKeys = (sharedTechniqueCatalog.techniques ?? [])
      .filter((technique) => sharedTechniqueCompatible(technique, profile))
      .map((technique) => technique.key)
      .sort();
    const expectedTechniqueKeys = [...(profile.expectedTechniqueKeys ?? [])].sort();
    if (JSON.stringify(techniqueKeys) !== JSON.stringify(expectedTechniqueKeys)) {
      fail(
        `shared technique compatibility drift for ${profile.speciesKey}: expected ${expectedTechniqueKeys.join(', ')}, resolved ${techniqueKeys.join(', ')}`,
      );
    }
    if (!techniqueKeys.includes(profile.pilotGrantTechniqueKey)) {
      fail(`pilot grant is incompatible with ${profile.speciesKey}`);
    }
    if (!pilotSharedTechniqueKeys.has(profile.pilotGrantTechniqueKey)) {
      fail(`pilot grant for ${profile.speciesKey} is not an active pilot technique`);
    }
    return {
      speciesKey: profile.speciesKey,
      techniqueKeys,
      pilotGrantTechniqueKey: profile.pilotGrantTechniqueKey,
    };
  },
);

for (const exposure of environmentRuleset.exposures ?? []) {
  for (const speciesKey of exposure.eligibleSpeciesKeys ?? []) {
    const node = nodeByKey.get(speciesKey);
    if (!node) fail(`environment exposure references unknown species ${speciesKey}`);
    if (!(exposure.eligibleStages ?? []).includes(node.stage)) {
      fail(`environment exposure ${exposure.key} does not include stage ${node.stage}`);
    }
  }
}
const routeKeys = new Set((manifest.routes ?? []).map((route) => route.key));
const bondEventKeys = new Set(bondRuleset.events?.map((event) => event.key) ?? []);
const personalityImpulseKeys = new Set(
  personalityRuleset.impulses?.map((impulse) => impulse.key) ?? [],
);
for (const call of careCallRuleset.calls ?? []) {
  if (!bondEventKeys.has(call.bondEventKey)) {
    fail(`care call ${call.key} references unknown bond event ${call.bondEventKey}`);
  }
  for (const speciesKey of call.eligibleSpeciesKeys ?? []) {
    const node = nodeByKey.get(speciesKey);
    if (!node) fail(`care call ${call.key} references unknown species ${speciesKey}`);
    if (!(call.eligibleStages ?? []).includes(node.stage)) {
      fail(`care call ${call.key} does not include stage ${node.stage}`);
    }
  }
}
for (const event of randomEventCatalog.events ?? []) {
  for (const speciesKey of event.eligibility?.speciesKeys ?? []) {
    const node = nodeByKey.get(speciesKey);
    if (!node) fail(`random event references unknown species ${speciesKey}`);
    const stages = event.eligibility?.stages ?? [];
    if (stages.length > 0 && !stages.includes(node.stage)) {
      fail(`random event ${event.key} excludes the canonical stage ${node.stage} of ${speciesKey}`);
    }
  }
  for (const lineKey of event.eligibility?.originLineKeys ?? []) {
    if (lineKey !== manifest.lineKey)
      fail(`random event references unknown origin line ${lineKey}`);
  }
  for (const routeKey of event.eligibility?.requiredRouteKeys ?? []) {
    if (!routeKeys.has(routeKey)) fail(`random event references unknown route ${routeKey}`);
  }
  const outcomes = [
    ...(event.automaticOutcomes ?? []),
    ...(event.choices ?? []).flatMap((choice) => choice.outcomes ?? []),
  ];
  for (const outcome of outcomes) {
    if (
      outcome.operator === 'personality_impulse' &&
      !personalityImpulseKeys.has(outcome.impulseKey)
    ) {
      fail(
        `random event ${event.key} references unknown personality impulse ${outcome.impulseKey}`,
      );
    }
    if (outcome.operator === 'bond_event' && !bondEventKeys.has(outcome.eventKey)) {
      fail(`random event ${event.key} references unknown bond event ${outcome.eventKey}`);
    }
    if (
      outcome.operator === 'environment_exposure' &&
      !environmentExposureKeys.has(outcome.exposureKey)
    ) {
      fail(
        `random event ${event.key} references unknown environment exposure ${outcome.exposureKey}`,
      );
    }
  }
}
const foundationEventScopes = new Set(
  (randomEventCatalog.events ?? []).map((event) => `${event.primaryScope}:${event.key}`),
);
if (![...foundationEventScopes].some((value) => value.startsWith('universal:'))) {
  fail('foundation random-event catalog must include a universal definition');
}
if (
  !(randomEventCatalog.events ?? []).some(
    (event) =>
      event.primaryScope === 'origin_line' &&
      (event.eligibility?.originLineKeys ?? []).includes(manifest.lineKey),
  )
) {
  fail('foundation random-event catalog must include a Pulseglass origin-line definition');
}
if (
  !(randomEventCatalog.events ?? []).some(
    (event) =>
      event.primaryScope === 'species' &&
      (event.eligibility?.speciesKeys ?? []).includes('species.pollen'),
  )
) {
  fail('foundation random-event catalog must include a Pollen species definition');
}

const elapsedGate = hatchRequirement.hardGates.find(
  (gate) =>
    gate.condition?.metric === 'incubation.elapsed_seconds' &&
    gate.condition?.operator === 'gte' &&
    Number.isFinite(gate.condition?.value),
);
const acknowledgementGate = hatchRequirement.hardGates.find(
  (gate) =>
    gate.condition?.metric === 'onboarding.acknowledgement_completed' &&
    gate.condition?.operator === 'eq' &&
    gate.condition?.value === true,
);

if (!elapsedGate) fail('hatch requirements must define a numeric elapsed-seconds gate');
if (!acknowledgementGate) fail('hatch requirements must require acknowledgement completion');

const hatchPolicy = {
  starterKey: starter.key,
  eggKey: starter.eggKey,
  targetSpeciesKey: starter.initialSpeciesKey,
  hatchRouteKey: starter.hatchRouteKey,
  requirementSetKey: starter.requirementSetKey,
  contentRelease: starterCatalog.contentRelease,
  rulesetVersion: starterCatalog.rulesetVersion,
  minimumElapsedSeconds: elapsedGate.condition.value,
  acknowledgementRequired: true,
};

const growthRoute = manifest.routes?.find((route) => route.key === growthRequirement.routeKey);
if (!growthRoute) fail('growth requirement route is missing from the Pulseglass manifest');
if (growthRoute.requirementSetKey !== growthRequirement.requirementSetKey) {
  fail('growth route and requirement set use different requirementSetKey values');
}
const growthElapsedGate = growthRequirement.hardGates.find(
  (gate) =>
    gate.condition?.metric === 'lifecycle.stage_elapsed_seconds' &&
    gate.condition?.operator === 'gte' &&
    Number.isFinite(gate.condition?.value),
);
const growthAcknowledgementGate = growthRequirement.hardGates.find(
  (gate) =>
    gate.condition?.metric === 'onboarding.acknowledgement_completed' &&
    gate.condition?.operator === 'eq' &&
    gate.condition?.value === true,
);
const growthActiveGate = growthRequirement.hardGates.find(
  (gate) =>
    gate.condition?.metric === 'lifecycle.is_active' &&
    gate.condition?.operator === 'eq' &&
    gate.condition?.value === true,
);
if (!growthElapsedGate) fail('growth requirements must define a numeric stage elapsed gate');
if (!growthAcknowledgementGate) fail('growth requirements must require acknowledgement');
if (!growthActiveGate) fail('growth requirements must require an active partner');

const blinkseedPollenPolicy = {
  routeKey: growthRoute.key,
  requirementSetKey: growthRequirement.requirementSetKey,
  fromSpeciesKey: growthRoute.from,
  fromDisplayName: manifest.nodes?.find((node) => node.key === growthRoute.from)?.displayName,
  targetSpeciesKey: growthRoute.to,
  targetDisplayName: manifest.nodes?.find((node) => node.key === growthRoute.to)?.displayName,
  targetStage: manifest.nodes?.find((node) => node.key === growthRoute.to)?.stage,
  contentRelease: starterCatalog.contentRelease,
  rulesetVersion: growthRequirement.rulesetVersion,
  minimumStageElapsedSeconds: growthElapsedGate.condition.value,
  acknowledgementRequired: true,
  activePartnerRequired: true,
};
if (
  !blinkseedPollenPolicy.fromDisplayName ||
  !blinkseedPollenPolicy.targetDisplayName ||
  !blinkseedPollenPolicy.targetStage
) {
  fail('growth route species metadata is missing from the manifest');
}

const cinderlynRoute = manifest.routes?.find(
  (route) => route.key === cinderlynRequirement.routeKey,
);
if (!cinderlynRoute) fail('Cinderlyn requirement route is missing from the Pulseglass manifest');
if (cinderlynRoute.requirementSetKey !== cinderlynRequirement.requirementSetKey) {
  fail('Cinderlyn route and requirement set use different requirementSetKey values');
}
const cinderlynElapsedGate = cinderlynRequirement.hardGates.find(
  (gate) =>
    gate.condition?.metric === 'lifecycle.stage_elapsed_seconds' &&
    gate.condition?.operator === 'gte' &&
    Number.isFinite(gate.condition?.value),
);
if (!cinderlynElapsedGate) {
  fail('Cinderlyn requirements must define a numeric stage elapsed gate');
}
const pollenCinderlynPolicy = {
  routeKey: cinderlynRoute.key,
  requirementSetKey: cinderlynRequirement.requirementSetKey,
  fromSpeciesKey: cinderlynRoute.from,
  fromDisplayName: manifest.nodes?.find((node) => node.key === cinderlynRoute.from)?.displayName,
  targetSpeciesKey: cinderlynRoute.to,
  targetDisplayName: manifest.nodes?.find((node) => node.key === cinderlynRoute.to)?.displayName,
  targetStage: manifest.nodes?.find((node) => node.key === cinderlynRoute.to)?.stage,
  contentRelease: starterCatalog.contentRelease,
  rulesetVersion: cinderlynRequirement.rulesetVersion,
  minimumStageElapsedSeconds: cinderlynElapsedGate.condition.value,
};
if (
  !pollenCinderlynPolicy.fromDisplayName ||
  !pollenCinderlynPolicy.targetDisplayName ||
  !pollenCinderlynPolicy.targetStage
) {
  fail('Cinderlyn route species metadata is missing from the manifest');
}

const mirebitRoute = manifest.routes?.find((route) => route.key === mirebitRequirement.routeKey);
if (!mirebitRoute) fail('Mirebit requirement route is missing from the Pulseglass manifest');
if (mirebitRoute.requirementSetKey !== mirebitRequirement.requirementSetKey) {
  fail('Mirebit route and requirement set use different requirementSetKey values');
}
const mirebitElapsedGate = mirebitRequirement.hardGates.find(
  (gate) =>
    gate.condition?.metric === 'lifecycle.stage_elapsed_seconds' &&
    gate.condition?.operator === 'gte' &&
    Number.isFinite(gate.condition?.value),
);
if (!mirebitElapsedGate) {
  fail('Mirebit requirements must define a numeric stage elapsed gate');
}
const pollenMirebitPolicy = {
  routeKey: mirebitRoute.key,
  requirementSetKey: mirebitRequirement.requirementSetKey,
  fromSpeciesKey: mirebitRoute.from,
  fromDisplayName: manifest.nodes?.find((node) => node.key === mirebitRoute.from)?.displayName,
  targetSpeciesKey: mirebitRoute.to,
  targetDisplayName: manifest.nodes?.find((node) => node.key === mirebitRoute.to)?.displayName,
  targetStage: manifest.nodes?.find((node) => node.key === mirebitRoute.to)?.stage,
  contentRelease: starterCatalog.contentRelease,
  rulesetVersion: mirebitRequirement.rulesetVersion,
  minimumStageElapsedSeconds: mirebitElapsedGate.condition.value,
};
if (
  !pollenMirebitPolicy.fromDisplayName ||
  !pollenMirebitPolicy.targetDisplayName ||
  !pollenMirebitPolicy.targetStage
) {
  fail('Mirebit route species metadata is missing from the manifest');
}
if (pollenMirebitPolicy.fromSpeciesKey !== pollenCinderlynPolicy.fromSpeciesKey) {
  fail('Pollen Rookie routes must share the same source species');
}
if (
  pollenMirebitPolicy.minimumStageElapsedSeconds !==
  pollenCinderlynPolicy.minimumStageElapsedSeconds
) {
  fail('Pollen Rookie routes must share the same maturity gate');
}
const mirebitRequiredMetrics = new Set([
  'environment.moisture_affinity',
  'environment.exploration_affinity',
  'personality.patient_adaptation',
]);
for (const metric of mirebitRequiredMetrics) {
  if (!mirebitRequirement.weightedSignals.some((signal) => signal.condition?.metric === metric)) {
    fail(`Mirebit requirements must include ${metric}`);
  }
}
const mirebitPositiveScoreWithoutExpiredCalls = mirebitRequirement.weightedSignals.reduce(
  (total, signal) => {
    if (signal.condition?.metric === 'care.expired_call_count' || signal.weight <= 0) return total;
    return (
      total + (signal.cap === null ? signal.weight : Math.min(signal.weight, Math.abs(signal.cap)))
    );
  },
  0,
);
if (mirebitPositiveScoreWithoutExpiredCalls < mirebitRequirement.resonanceThreshold) {
  fail('Mirebit must remain reachable without intentionally expiring a care call');
}

const rampartuskRoute = manifest.routes?.find(
  (route) => route.key === rampartuskRequirement.routeKey,
);
if (!rampartuskRoute) {
  fail('Rampartusk requirement route is missing from the Pulseglass manifest');
}
if (rampartuskRoute.requirementSetKey !== rampartuskRequirement.requirementSetKey) {
  fail('Rampartusk route and requirement set use different requirementSetKey values');
}
const rampartuskElapsedGate = rampartuskRequirement.hardGates.find(
  (gate) =>
    gate.condition?.metric === 'lifecycle.stage_elapsed_seconds' &&
    gate.condition?.operator === 'gte' &&
    Number.isFinite(gate.condition?.value),
);
const rampartuskLevelGate = rampartuskRequirement.hardGates.find(
  (gate) =>
    gate.condition?.metric === 'progression.level' &&
    gate.condition?.operator === 'gte' &&
    Number.isFinite(gate.condition?.value),
);
const rampartuskPracticeGate = rampartuskRequirement.hardGates.find(
  (gate) =>
    gate.condition?.metric === 'combat.practice_battle_count' &&
    gate.condition?.operator === 'gte' &&
    Number.isFinite(gate.condition?.value),
);
const rampartuskTrainingGate = rampartuskRequirement.hardGates.find(
  (gate) =>
    gate.condition?.metric === 'training.guardian_intercept_count' &&
    gate.condition?.operator === 'gte' &&
    Number.isFinite(gate.condition?.value),
);
if (
  !rampartuskElapsedGate ||
  !rampartuskLevelGate ||
  !rampartuskPracticeGate ||
  !rampartuskTrainingGate
) {
  fail(
    'Rampartusk requirements must define maturity, level, practice, and Guardian Intercept gates',
  );
}
const cinderlynRampartuskPolicy = {
  routeKey: rampartuskRoute.key,
  requirementSetKey: rampartuskRequirement.requirementSetKey,
  fromSpeciesKey: rampartuskRoute.from,
  fromDisplayName: manifest.nodes?.find((node) => node.key === rampartuskRoute.from)?.displayName,
  targetSpeciesKey: rampartuskRoute.to,
  targetDisplayName: manifest.nodes?.find((node) => node.key === rampartuskRoute.to)?.displayName,
  targetStage: manifest.nodes?.find((node) => node.key === rampartuskRoute.to)?.stage,
  contentRelease: starterCatalog.contentRelease,
  rulesetVersion: rampartuskRequirement.rulesetVersion,
  minimumStageElapsedSeconds: rampartuskElapsedGate.condition.value,
  minimumLevel: rampartuskLevelGate.condition.value,
  minimumPracticeBattles: rampartuskPracticeGate.condition.value,
  minimumGuardianIntercepts: rampartuskTrainingGate.condition.value,
};
if (
  !cinderlynRampartuskPolicy.fromDisplayName ||
  !cinderlynRampartuskPolicy.targetDisplayName ||
  !cinderlynRampartuskPolicy.targetStage
) {
  fail('Rampartusk route species metadata is missing from the manifest');
}

function buildPatchmirePolicy(requirement, sourceLabel) {
  const route = manifest.routes?.find((candidate) => candidate.key === requirement.routeKey);
  if (!route) fail(`${sourceLabel} Patchmire route is missing from the Pulseglass manifest`);
  if (route.requirementSetKey !== requirement.requirementSetKey) {
    fail(`${sourceLabel} Patchmire route and requirement set use different keys`);
  }
  const elapsedGate = requirement.hardGates.find(
    (gate) =>
      gate.condition?.metric === 'lifecycle.stage_elapsed_seconds' &&
      gate.condition?.operator === 'gte' &&
      Number.isFinite(gate.condition?.value),
  );
  const fallbackGate = requirement.hardGates.find(
    (gate) =>
      gate.condition?.metric === 'evolution.higher_priority_route_ready' &&
      gate.condition?.operator === 'eq' &&
      gate.condition?.value === false,
  );
  const recoveryGate = requirement.hardGates.find(
    (gate) =>
      gate.condition?.metric === 'evolution.patchmire_recovery_signal_ready' &&
      gate.condition?.operator === 'eq' &&
      gate.condition?.value === true,
  );
  if (!elapsedGate || !fallbackGate || !recoveryGate) {
    fail(
      `${sourceLabel} Patchmire requirements must define maturity, strict fallback, and recovery-identity gates`,
    );
  }
  const signalWeights = new Set(
    requirement.weightedSignals.map((signal) =>
      signal.cap === null ? signal.weight : Math.min(signal.weight, Math.abs(signal.cap)),
    ),
  );
  const [signalWeight] = signalWeights;
  if (signalWeights.size !== 1 || !Number.isSafeInteger(signalWeight) || signalWeight <= 0) {
    fail(`${sourceLabel} Patchmire signals must use one positive bounded weight`);
  }
  if (requirement.resonanceThreshold % signalWeight !== 0) {
    fail(`${sourceLabel} Patchmire threshold must resolve to an exact signal count`);
  }
  const policy = {
    routeKey: route.key,
    requirementSetKey: requirement.requirementSetKey,
    fromSpeciesKey: route.from,
    fromDisplayName: manifest.nodes?.find((node) => node.key === route.from)?.displayName,
    targetSpeciesKey: route.to,
    targetDisplayName: manifest.nodes?.find((node) => node.key === route.to)?.displayName,
    targetStage: manifest.nodes?.find((node) => node.key === route.to)?.stage,
    contentRelease: starterCatalog.contentRelease,
    rulesetVersion: requirement.rulesetVersion,
    minimumStageElapsedSeconds: elapsedGate.condition.value,
    requiredInstabilitySignals: requirement.resonanceThreshold / signalWeight,
  };
  if (!policy.fromDisplayName || !policy.targetDisplayName || !policy.targetStage) {
    fail(`${sourceLabel} Patchmire route species metadata is missing from the manifest`);
  }
  return policy;
}

const cinderlynPatchmirePolicy = buildPatchmirePolicy(cinderlynPatchmireRequirement, 'Cinderlyn');
const mirebitPatchmirePolicy = buildPatchmirePolicy(mirebitPatchmireRequirement, 'Mirebit');
if (cinderlynPatchmirePolicy.targetSpeciesKey !== mirebitPatchmirePolicy.targetSpeciesKey) {
  fail('Both Patchmire routes must converge on the same target species');
}

const tidecoilRoute = manifest.routes?.find(
  (candidate) => candidate.key === mirebitTidecoilRequirement.routeKey,
);
if (!tidecoilRoute) fail('Mirebit Tidecoil route is missing from the Pulseglass manifest');
if (tidecoilRoute.requirementSetKey !== mirebitTidecoilRequirement.requirementSetKey) {
  fail('Mirebit Tidecoil route and requirement set use different keys');
}
function requireNumericGate(requirement, metric, label, routeLabel = 'Tidecoil') {
  const gate = requirement.hardGates.find(
    (candidate) =>
      candidate.condition?.metric === metric &&
      candidate.condition?.operator === 'gte' &&
      Number.isFinite(candidate.condition?.value),
  );
  if (!gate) fail(`${routeLabel} requirements must define ${label}`);
  return gate.condition.value;
}
function requireNumericGateWithOperator(requirement, metric, operator, label, routeLabel) {
  const gate = requirement.hardGates.find(
    (candidate) =>
      candidate.condition?.metric === metric &&
      candidate.condition?.operator === operator &&
      Number.isFinite(candidate.condition?.value),
  );
  if (!gate) fail(`${routeLabel} requirements must define ${label}`);
  return gate.condition.value;
}
const mirebitTidecoilPolicy = {
  routeKey: tidecoilRoute.key,
  requirementSetKey: mirebitTidecoilRequirement.requirementSetKey,
  fromSpeciesKey: tidecoilRoute.from,
  fromDisplayName: manifest.nodes?.find((node) => node.key === tidecoilRoute.from)?.displayName,
  targetSpeciesKey: tidecoilRoute.to,
  targetDisplayName: manifest.nodes?.find((node) => node.key === tidecoilRoute.to)?.displayName,
  targetStage: manifest.nodes?.find((node) => node.key === tidecoilRoute.to)?.stage,
  contentRelease: starterCatalog.contentRelease,
  rulesetVersion: mirebitTidecoilRequirement.rulesetVersion,
  minimumStageElapsedSeconds: requireNumericGate(
    mirebitTidecoilRequirement,
    'lifecycle.stage_elapsed_seconds',
    'a maturity gate',
  ),
  minimumLevel: requireNumericGate(mirebitTidecoilRequirement, 'progression.level', 'a level gate'),
  minimumPracticeBattles: requireNumericGate(
    mirebitTidecoilRequirement,
    'combat.practice_battle_count',
    'a practice gate',
  ),
  minimumPressureEndurance: requireNumericGate(
    mirebitTidecoilRequirement,
    'training.pressure_endurance_count',
    'a Pressure Endurance gate',
  ),
  minimumMoistureAffinity: requireNumericGate(
    mirebitTidecoilRequirement,
    'environment.moisture_affinity',
    'an aquatic-affinity gate',
  ),
};
if (
  !mirebitTidecoilPolicy.fromDisplayName ||
  !mirebitTidecoilPolicy.targetDisplayName ||
  !mirebitTidecoilPolicy.targetStage
) {
  fail('Tidecoil route species metadata is missing from the manifest');
}

function buildVeilwingPolicy(requirement, sourceLabel) {
  const route = manifest.routes?.find((candidate) => candidate.key === requirement.routeKey);
  if (!route) fail(`${sourceLabel} Veilwing route is missing from the Pulseglass manifest`);
  if (route.requirementSetKey !== requirement.requirementSetKey) {
    fail(`${sourceLabel} Veilwing route and requirement set use different keys`);
  }
  const policy = {
    routeKey: route.key,
    requirementSetKey: requirement.requirementSetKey,
    fromSpeciesKey: route.from,
    fromDisplayName: manifest.nodes?.find((node) => node.key === route.from)?.displayName,
    targetSpeciesKey: route.to,
    targetDisplayName: manifest.nodes?.find((node) => node.key === route.to)?.displayName,
    targetStage: manifest.nodes?.find((node) => node.key === route.to)?.stage,
    contentRelease: starterCatalog.contentRelease,
    rulesetVersion: requirement.rulesetVersion,
    minimumStageElapsedSeconds: requireNumericGate(
      requirement,
      'lifecycle.stage_elapsed_seconds',
      'a maturity gate',
      `${sourceLabel} Veilwing`,
    ),
    minimumLevel: requireNumericGate(
      requirement,
      'progression.level',
      'a level gate',
      `${sourceLabel} Veilwing`,
    ),
    minimumPracticeBattles: requireNumericGate(
      requirement,
      'combat.practice_battle_count',
      'a practice gate',
      `${sourceLabel} Veilwing`,
    ),
    minimumThreatIdentification: requireNumericGate(
      requirement,
      'training.threat_identification_count',
      'a Threat Identification gate',
      `${sourceLabel} Veilwing`,
    ),
    minimumProtectiveRestraint: requireNumericGate(
      requirement,
      'personality.protective_restraint',
      'a protective-restraint gate',
      `${sourceLabel} Veilwing`,
    ),
  };
  if (!policy.fromDisplayName || !policy.targetDisplayName || !policy.targetStage) {
    fail(`${sourceLabel} Veilwing route species metadata is missing from the manifest`);
  }
  return policy;
}

const cinderlynVeilwingPolicy = buildVeilwingPolicy(cinderlynVeilwingRequirement, 'Cinderlyn');
const mirebitVeilwingPolicy = buildVeilwingPolicy(mirebitVeilwingRequirement, 'Mirebit');
if (cinderlynVeilwingPolicy.targetSpeciesKey !== mirebitVeilwingPolicy.targetSpeciesKey) {
  fail('Both Veilwing routes must converge on the same target species');
}

function buildKilnkinPolicy(requirement, sourceLabel) {
  const route = manifest.routes?.find((candidate) => candidate.key === requirement.routeKey);
  if (!route) fail(`${sourceLabel} Kilnkin route is missing from the Pulseglass manifest`);
  if (route.requirementSetKey !== requirement.requirementSetKey) {
    fail(`${sourceLabel} Kilnkin route and requirement set use different keys`);
  }
  const policy = {
    routeKey: route.key,
    requirementSetKey: requirement.requirementSetKey,
    fromSpeciesKey: route.from,
    fromDisplayName: manifest.nodes?.find((node) => node.key === route.from)?.displayName,
    targetSpeciesKey: route.to,
    targetDisplayName: manifest.nodes?.find((node) => node.key === route.to)?.displayName,
    targetStage: manifest.nodes?.find((node) => node.key === route.to)?.stage,
    contentRelease: starterCatalog.contentRelease,
    rulesetVersion: requirement.rulesetVersion,
    minimumStageElapsedSeconds: requireNumericGate(
      requirement,
      'lifecycle.stage_elapsed_seconds',
      'a maturity gate',
      `${sourceLabel} Kilnkin`,
    ),
    minimumLevel: requireNumericGate(
      requirement,
      'progression.level',
      'a level gate',
      `${sourceLabel} Kilnkin`,
    ),
    minimumPracticeBattles: requireNumericGate(
      requirement,
      'combat.practice_battle_count',
      'a practice gate',
      `${sourceLabel} Kilnkin`,
    ),
    minimumRhythmVent: requireNumericGate(
      requirement,
      'training.rhythm_vent_count',
      'a Rhythm Vent gate',
      `${sourceLabel} Kilnkin`,
    ),
    minimumWarmthAffinity: requireNumericGate(
      requirement,
      'environment.warmth_affinity',
      'a warmth-affinity gate',
      `${sourceLabel} Kilnkin`,
    ),
    minimumEnergeticExpression: requireNumericGate(
      requirement,
      'personality.energetic_expression',
      'an energetic-expression gate',
      `${sourceLabel} Kilnkin`,
    ),
  };
  if (!policy.fromDisplayName || !policy.targetDisplayName || !policy.targetStage) {
    fail(`${sourceLabel} Kilnkin route species metadata is missing from the manifest`);
  }
  return policy;
}

const cinderlynKilnkinPolicy = buildKilnkinPolicy(cinderlynKilnkinRequirement, 'Cinderlyn');
const mirebitKilnkinPolicy = buildKilnkinPolicy(mirebitKilnkinRequirement, 'Mirebit');
if (cinderlynKilnkinPolicy.targetSpeciesKey !== mirebitKilnkinPolicy.targetSpeciesKey) {
  fail('Both Kilnkin routes must converge on the same target species');
}

function buildGravemawPolicy(requirement) {
  const route = manifest.routes?.find((candidate) => candidate.key === requirement.routeKey);
  if (!route) fail('Cinderlyn Gravemaw route is missing from the Pulseglass manifest');
  if (route.requirementSetKey !== requirement.requirementSetKey) {
    fail('Cinderlyn Gravemaw route and requirement set use different keys');
  }
  const policy = {
    routeKey: route.key,
    requirementSetKey: requirement.requirementSetKey,
    fromSpeciesKey: route.from,
    fromDisplayName: manifest.nodes?.find((node) => node.key === route.from)?.displayName,
    targetSpeciesKey: route.to,
    targetDisplayName: manifest.nodes?.find((node) => node.key === route.to)?.displayName,
    targetStage: manifest.nodes?.find((node) => node.key === route.to)?.stage,
    contentRelease: starterCatalog.contentRelease,
    rulesetVersion: requirement.rulesetVersion,
    minimumStageElapsedSeconds: requireNumericGate(
      requirement,
      'lifecycle.stage_elapsed_seconds',
      'a maturity gate',
      'Cinderlyn Gravemaw',
    ),
    minimumLevel: requireNumericGate(
      requirement,
      'progression.level',
      'a level gate',
      'Cinderlyn Gravemaw',
    ),
    minimumPracticeBattles: requireNumericGate(
      requirement,
      'combat.practice_battle_count',
      'a practice gate',
      'Cinderlyn Gravemaw',
    ),
    minimumControlledImpact: requireNumericGate(
      requirement,
      'training.controlled_impact_count',
      'a Controlled Impact gate',
      'Cinderlyn Gravemaw',
    ),
    minimumDenseRations: requireNumericGate(
      requirement,
      'care.dense_ration_count',
      'a Dense Training Ration gate',
      'Cinderlyn Gravemaw',
    ),
    minimumSatiety: requireNumericGate(
      requirement,
      'wellbeing.satiety',
      'a satiety gate',
      'Cinderlyn Gravemaw',
    ),
    minimumPowerExpression: requireNumericGate(
      requirement,
      'personality.power_expression',
      'a power-expression gate',
      'Cinderlyn Gravemaw',
    ),
  };
  if (!policy.fromDisplayName || !policy.targetDisplayName || !policy.targetStage) {
    fail('Cinderlyn Gravemaw route species metadata is missing from the manifest');
  }
  return policy;
}

const cinderlynGravemawPolicy = buildGravemawPolicy(cinderlynGravemawRequirement);

function buildSkyribbonPolicy(requirement) {
  const route = manifest.routes?.find((candidate) => candidate.key === requirement.routeKey);
  if (!route) fail('Mirebit Skyribbon route is missing from the Pulseglass manifest');
  if (route.requirementSetKey !== requirement.requirementSetKey) {
    fail('Mirebit Skyribbon route and requirement set use different keys');
  }
  const policy = {
    routeKey: route.key,
    requirementSetKey: requirement.requirementSetKey,
    fromSpeciesKey: route.from,
    fromDisplayName: manifest.nodes?.find((node) => node.key === route.from)?.displayName,
    targetSpeciesKey: route.to,
    targetDisplayName: manifest.nodes?.find((node) => node.key === route.to)?.displayName,
    targetStage: manifest.nodes?.find((node) => node.key === route.to)?.stage,
    contentRelease: starterCatalog.contentRelease,
    rulesetVersion: requirement.rulesetVersion,
    minimumStageElapsedSeconds: requireNumericGate(
      requirement,
      'lifecycle.stage_elapsed_seconds',
      'a maturity gate',
      'Mirebit Skyribbon',
    ),
    minimumLevel: requireNumericGate(
      requirement,
      'progression.level',
      'a level gate',
      'Mirebit Skyribbon',
    ),
    minimumPracticeBattles: requireNumericGate(
      requirement,
      'combat.practice_battle_count',
      'a practice gate',
      'Mirebit Skyribbon',
    ),
    minimumCrosswindBalance: requireNumericGate(
      requirement,
      'training.crosswind_balance_count',
      'a Crosswind Balance gate',
      'Mirebit Skyribbon',
    ),
    minimumOpenAirCurrentExposure: requireNumericGate(
      requirement,
      'environment.open_air_current_exposure_count',
      'an open-air current gate',
      'Mirebit Skyribbon',
    ),
    minimumLightExplorerMeals: requireNumericGate(
      requirement,
      'care.light_explorer_meal_count',
      'a Light Explorer Meal gate',
      'Mirebit Skyribbon',
    ),
    maximumSatiety: requireNumericGateWithOperator(
      requirement,
      'wellbeing.satiety',
      'lte',
      'a controlled-satiety gate',
      'Mirebit Skyribbon',
    ),
    minimumCuriousCalmExpression: requireNumericGate(
      requirement,
      'personality.curious_calm_expression',
      'a curious-calm identity gate',
      'Mirebit Skyribbon',
    ),
  };
  if (!policy.fromDisplayName || !policy.targetDisplayName || !policy.targetStage) {
    fail('Mirebit Skyribbon route species metadata is missing from the manifest');
  }
  return policy;
}

const mirebitSkyribbonPolicy = buildSkyribbonPolicy(mirebitSkyribbonRequirement);

function buildBastioraPolicy(requirement, sourceLabel) {
  const route = manifest.routes?.find((candidate) => candidate.key === requirement.routeKey);
  if (!route) fail(`${sourceLabel} Bastiora route is missing from the Pulseglass manifest`);
  if (route.requirementSetKey !== requirement.requirementSetKey) {
    fail(`${sourceLabel} Bastiora route and requirement set use different keys`);
  }
  const routeLabel = `${sourceLabel} Bastiora`;
  const policy = {
    routeKey: route.key,
    requirementSetKey: requirement.requirementSetKey,
    fromSpeciesKey: route.from,
    fromDisplayName: manifest.nodes?.find((node) => node.key === route.from)?.displayName,
    targetSpeciesKey: route.to,
    targetDisplayName: manifest.nodes?.find((node) => node.key === route.to)?.displayName,
    targetStage: manifest.nodes?.find((node) => node.key === route.to)?.stage,
    contentRelease: starterCatalog.contentRelease,
    rulesetVersion: requirement.rulesetVersion,
    minimumStageElapsedSeconds: requireNumericGate(
      requirement,
      'lifecycle.stage_elapsed_seconds',
      'a maturity gate',
      routeLabel,
    ),
    minimumLevel: requireNumericGate(requirement, 'progression.level', 'a level gate', routeLabel),
    minimumPracticeBattles: requireNumericGate(
      requirement,
      'combat.practice_battle_count',
      'a practice gate',
      routeLabel,
    ),
    minimumPerimeterCoordination: requireNumericGate(
      requirement,
      'training.perimeter_coordination_count',
      'a Perimeter Coordination gate',
      routeLabel,
    ),
    minimumRouteMasteryUses: requireNumericGate(
      requirement,
      'combat.route_mastery_technique_use_count',
      'a route-mastery technique gate',
      routeLabel,
    ),
    minimumSettlementCorridorExposures: requireNumericGate(
      requirement,
      'environment.settlement_corridor_exposure_count',
      'a settlement-corridor gate',
      routeLabel,
    ),
    minimumBond: requireNumericGate(
      requirement,
      'bond.experience_normalized',
      'a bond gate',
      routeLabel,
    ),
  };
  if (!policy.fromDisplayName || !policy.targetDisplayName || !policy.targetStage) {
    fail(`${sourceLabel} Bastiora route species metadata is missing from the manifest`);
  }
  return policy;
}

const rampartuskBastioraPolicy = buildBastioraPolicy(rampartuskBastioraRequirement, 'Rampartusk');
const veilwingBastioraPolicy = buildBastioraPolicy(veilwingBastioraRequirement, 'Veilwing');
const skyribbonBastioraPolicy = buildBastioraPolicy(skyribbonBastioraRequirement, 'Skyribbon');
if (
  rampartuskBastioraPolicy.targetSpeciesKey !== veilwingBastioraPolicy.targetSpeciesKey ||
  rampartuskBastioraPolicy.targetSpeciesKey !== skyribbonBastioraPolicy.targetSpeciesKey
) {
  fail('All Bastiora routes must converge on the same target species');
}

function buildKernoxPolicy(requirement, sourceLabel) {
  const route = manifest.routes?.find((candidate) => candidate.key === requirement.routeKey);
  if (!route) fail(`${sourceLabel} Kernox route is missing from the Pulseglass manifest`);
  if (route.requirementSetKey !== requirement.requirementSetKey) {
    fail(`${sourceLabel} Kernox route and requirement set use different keys`);
  }
  const routeLabel = `${sourceLabel} Kernox`;
  const policy = {
    routeKey: route.key,
    requirementSetKey: requirement.requirementSetKey,
    fromSpeciesKey: route.from,
    fromDisplayName: manifest.nodes?.find((node) => node.key === route.from)?.displayName,
    targetSpeciesKey: route.to,
    targetDisplayName: manifest.nodes?.find((node) => node.key === route.to)?.displayName,
    targetStage: manifest.nodes?.find((node) => node.key === route.to)?.stage,
    contentRelease: starterCatalog.contentRelease,
    rulesetVersion: requirement.rulesetVersion,
    minimumStageElapsedSeconds: requireNumericGate(
      requirement,
      'lifecycle.stage_elapsed_seconds',
      'a maturity gate',
      routeLabel,
    ),
    minimumLevel: requireNumericGate(requirement, 'progression.level', 'a level gate', routeLabel),
    minimumPracticeBattles: requireNumericGate(
      requirement,
      'combat.practice_battle_count',
      'a practice gate',
      routeLabel,
    ),
    minimumPrecisionReleaseTraining: requireNumericGate(
      requirement,
      'training.precision_release_count',
      'a Precision Release gate',
      routeLabel,
    ),
    minimumDualTechniqueBattles: requireNumericGate(
      requirement,
      'combat.dual_technique_battle_count',
      'a dual-technique sequence gate',
      routeLabel,
    ),
    minimumRouteMasteryUses: requireNumericGate(
      requirement,
      'combat.route_mastery_technique_use_count',
      'a route-mastery technique gate',
      routeLabel,
    ),
    minimumTriCoreCalibrationExposures: requireNumericGate(
      requirement,
      'environment.tri_core_calibration_exposure_count',
      'a three-core calibration gate',
      routeLabel,
    ),
    minimumBond: requireNumericGate(
      requirement,
      'bond.experience_normalized',
      'a bond gate',
      routeLabel,
    ),
  };
  if (!policy.fromDisplayName || !policy.targetDisplayName || !policy.targetStage) {
    fail(`${sourceLabel} Kernox route species metadata is missing from the manifest`);
  }
  return policy;
}

const gravemawKernoxPolicy = buildKernoxPolicy(gravemawKernoxRequirement, 'Gravemaw');
const kilnkinKernoxPolicy = buildKernoxPolicy(kilnkinKernoxRequirement, 'Kilnkin');
const tidecoilKernoxPolicy = buildKernoxPolicy(tidecoilKernoxRequirement, 'Tidecoil');
if (
  gravemawKernoxPolicy.targetSpeciesKey !== kilnkinKernoxPolicy.targetSpeciesKey ||
  gravemawKernoxPolicy.targetSpeciesKey !== tidecoilKernoxPolicy.targetSpeciesKey
) {
  fail('All Kernox routes must converge on the same target species');
}

function buildHearthloomPolicy(requirement) {
  const route = manifest.routes?.find((candidate) => candidate.key === requirement.routeKey);
  if (!route) fail('Patchmire Hearthloom route is missing from the Pulseglass manifest');
  if (route.requirementSetKey !== requirement.requirementSetKey) {
    fail('Patchmire Hearthloom route and requirement set use different keys');
  }
  const routeLabel = 'Patchmire Hearthloom';
  const policy = {
    routeKey: route.key,
    requirementSetKey: requirement.requirementSetKey,
    fromSpeciesKey: route.from,
    fromDisplayName: manifest.nodes?.find((node) => node.key === route.from)?.displayName,
    targetSpeciesKey: route.to,
    targetDisplayName: manifest.nodes?.find((node) => node.key === route.to)?.displayName,
    targetStage: manifest.nodes?.find((node) => node.key === route.to)?.stage,
    contentRelease: starterCatalog.contentRelease,
    rulesetVersion: requirement.rulesetVersion,
    minimumStageElapsedSeconds: requireNumericGate(
      requirement,
      'lifecycle.stage_elapsed_seconds',
      'a maturity gate',
      routeLabel,
    ),
    minimumLevel: requireNumericGate(requirement, 'progression.level', 'a level gate', routeLabel),
    minimumPracticeBattles: requireNumericGate(
      requirement,
      'combat.practice_battle_count',
      'a practice gate',
      routeLabel,
    ),
    minimumRestorativeWeaving: requireNumericGate(
      requirement,
      'training.restorative_weaving_count',
      'a Restorative Weaving gate',
      routeLabel,
    ),
    minimumRecoveryTechniqueUses: requireNumericGate(
      requirement,
      'combat.recovery_technique_use_count',
      'a recovery-technique mastery gate',
      routeLabel,
    ),
    minimumCommunityRepairProjects: requireNumericGate(
      requirement,
      'environment.community_repair_project_count',
      'a community-repair gate',
      routeLabel,
    ),
    minimumRecoveryMemories: requireNumericGate(
      requirement,
      'health.recovered_memory_count',
      'a recovered-health memory gate',
      routeLabel,
    ),
    minimumBond: requireNumericGate(
      requirement,
      'bond.experience_normalized',
      'a bond gate',
      routeLabel,
    ),
    minimumCareStability: requireNumericGate(
      requirement,
      'wellbeing.care_stability',
      'an internal care-stability gate',
      routeLabel,
    ),
  };
  if (!policy.fromDisplayName || !policy.targetDisplayName || !policy.targetStage) {
    fail('Patchmire Hearthloom route species metadata is missing from the manifest');
  }
  return policy;
}

const patchmireHearthloomPolicy = buildHearthloomPolicy(patchmireHearthloomRequirement);

function buildAuralithSovereignPolicy(requirement) {
  const route = manifest.routes?.find((candidate) => candidate.key === requirement.routeKey);
  if (!route) fail('Bastiora Auralith Sovereign route is missing from the Pulseglass manifest');
  if (route.requirementSetKey !== requirement.requirementSetKey) {
    fail('Bastiora Auralith Sovereign route and requirement set use different keys');
  }
  if (route.availability !== 'launch') {
    fail('Bastiora Auralith Sovereign route must be launch-available before runtime activation');
  }
  const routeLabel = 'Bastiora Auralith Sovereign';
  const policy = {
    routeKey: route.key,
    requirementSetKey: requirement.requirementSetKey,
    fromSpeciesKey: route.from,
    fromDisplayName: manifest.nodes?.find((node) => node.key === route.from)?.displayName,
    targetSpeciesKey: route.to,
    targetDisplayName: manifest.nodes?.find((node) => node.key === route.to)?.displayName,
    targetStage: manifest.nodes?.find((node) => node.key === route.to)?.stage,
    contentRelease: starterCatalog.contentRelease,
    rulesetVersion: requirement.rulesetVersion,
    minimumStageElapsedSeconds: requireNumericGate(
      requirement,
      'lifecycle.stage_elapsed_seconds',
      'a maturity gate',
      routeLabel,
    ),
    minimumLevel: requireNumericGate(requirement, 'progression.level', 'a level gate', routeLabel),
    minimumPracticeBattles: requireNumericGate(
      requirement,
      'combat.practice_battle_count',
      'a practice gate',
      routeLabel,
    ),
    minimumProtectionTechniqueUses: requireNumericGate(
      requirement,
      'combat.protection_technique_use_count',
      'a protection-technique mastery gate',
      routeLabel,
    ),
    minimumPerimeterCoordination: requireNumericGate(
      requirement,
      'training.perimeter_coordination_count',
      'a Perimeter Coordination gate',
      routeLabel,
    ),
    minimumSettlementCorridorExposures: requireNumericGate(
      requirement,
      'environment.settlement_corridor_exposure_count',
      'a settlement-protection gate',
      routeLabel,
    ),
    minimumBond: requireNumericGate(
      requirement,
      'bond.experience_normalized',
      'a bond gate',
      routeLabel,
    ),
    maximumCareMistakes: requireNumericGateWithOperator(
      requirement,
      'care.form_mistake_count',
      'lte',
      'a care-stability gate',
      routeLabel,
    ),
  };
  if (!policy.fromDisplayName || !policy.targetDisplayName || policy.targetStage !== 'Mega') {
    fail('Bastiora Auralith Sovereign route species metadata is missing or not Mega');
  }
  return policy;
}

function buildKinetarchPolicy(requirement) {
  const route = manifest.routes?.find((candidate) => candidate.key === requirement.routeKey);
  if (!route) fail('Kernox Kinetarch route is missing from the Pulseglass manifest');
  if (route.requirementSetKey !== requirement.requirementSetKey) {
    fail('Kernox Kinetarch route and requirement set use different keys');
  }
  if (route.availability !== 'launch') {
    fail('Kernox Kinetarch route must be launch-available before runtime activation');
  }
  const routeLabel = 'Kernox Kinetarch';
  const policy = {
    routeKey: route.key,
    requirementSetKey: requirement.requirementSetKey,
    fromSpeciesKey: route.from,
    fromDisplayName: manifest.nodes?.find((node) => node.key === route.from)?.displayName,
    targetSpeciesKey: route.to,
    targetDisplayName: manifest.nodes?.find((node) => node.key === route.to)?.displayName,
    targetStage: manifest.nodes?.find((node) => node.key === route.to)?.stage,
    contentRelease: starterCatalog.contentRelease,
    rulesetVersion: requirement.rulesetVersion,
    minimumStageElapsedSeconds: requireNumericGate(
      requirement,
      'lifecycle.stage_elapsed_seconds',
      'a maturity gate',
      routeLabel,
    ),
    minimumLevel: requireNumericGate(requirement, 'progression.level', 'a level gate', routeLabel),
    minimumPracticeBattles: requireNumericGate(
      requirement,
      'combat.practice_battle_count',
      'a practice gate',
      routeLabel,
    ),
    minimumCompressionTechniqueUses: requireNumericGate(
      requirement,
      'combat.compression_technique_use_count',
      'a compression-technique mastery gate',
      routeLabel,
    ),
    minimumReleaseTechniqueUses: requireNumericGate(
      requirement,
      'combat.release_technique_use_count',
      'a release-technique mastery gate',
      routeLabel,
    ),
    minimumPrecisionReleaseTraining: requireNumericGate(
      requirement,
      'training.precision_release_count',
      'a Precision Release gate',
      routeLabel,
    ),
    minimumTriCoreCalibrationExposures: requireNumericGate(
      requirement,
      'environment.tri_core_calibration_exposure_count',
      'a three-core calibration gate',
      routeLabel,
    ),
    minimumDistinctBattleKinds: requireNumericGate(
      requirement,
      'combat.distinct_battle_kind_count',
      'a varied-battle gate',
      routeLabel,
    ),
    minimumBond: requireNumericGate(
      requirement,
      'bond.experience_normalized',
      'a bond gate',
      routeLabel,
    ),
    maximumCareMistakes: requireNumericGateWithOperator(
      requirement,
      'care.form_mistake_count',
      'lte',
      'a care-stability gate',
      routeLabel,
    ),
  };
  if (!policy.fromDisplayName || !policy.targetDisplayName || policy.targetStage !== 'Mega') {
    fail('Kernox Kinetarch route species metadata is missing or not Mega');
  }
  return policy;
}

const bastioraAuralithSovereignPolicy = buildAuralithSovereignPolicy(
  bastioraAuralithSovereignRequirement,
);
const kernoxKinetarchPolicy = buildKinetarchPolicy(kernoxKinetarchRequirement);

const publicBondRuleset = {
  ...bondRuleset,
  events: (bondRuleset.events ?? []).filter((event) => event.key === 'bond.memory.evolution'),
};
const runtimeCareRuleset = {
  ...careRuleset,
  trainingDrillPools: (careRuleset.trainingDrillPools ?? []).map((pool) => ({
    ...pool,
    requiredEnvironmentExposureKeys: pool.requiredEnvironmentExposureKeys ?? [],
    requiredConditionHistoryKeys: pool.requiredConditionHistoryKeys ?? [],
  })),
};
const publicCareRuleset = {
  ...runtimeCareRuleset,
  trainingPrograms: (runtimeCareRuleset.trainingPrograms ?? []).map((program) => ({
    ...program,
    riskConditionKey: null,
  })),
  trainingDrillPools: [],
  trainingActivities: [],
};
const publicPersonalityRuleset = {
  ...personalityRuleset,
  impulses: (personalityRuleset.impulses ?? []).filter(
    (impulse) => impulse.sourceKind !== 'random_event',
  ),
};
const publicEnvironmentRuleset = {
  ...environmentRuleset,
  exposures: (environmentRuleset.exposures ?? []).filter(
    (exposure) => exposure.sourceKind !== 'random_event',
  ),
};

const serverEvolutionLineCatalogs = [manifest, underbloomManifest].map((line) => ({
  lineKey: line.lineKey,
  displayName: line.displayName,
  nodes: (line.nodes ?? []).map((node) => ({
    key: node.key,
    displayName: node.displayName,
    stage: node.stage,
    launchAvailability: node.launchAvailability,
  })),
  routes: (line.routes ?? []).map((route) => ({
    key: route.key,
    from: route.from,
    to: route.to,
    availability: route.availability,
  })),
}));

const publicGenerated = `/* eslint-disable */
// THIS FILE IS AUTOMATICALLY GENERATED. EDIT CANONICAL JSON CONTENT INSTEAD.

import type { BondRuleset, CareRuleset, EnvironmentRuleset, EvolutionRequirementSet, PersonalityRuleset, StarterCatalog } from '../types.js';

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

export const pulseglassFoundationStarterCatalog = deepFreeze(${JSON.stringify(starterCatalog, null, 2)} as const) satisfies StarterCatalog;

export const pulseglassHatchRequirementSet = deepFreeze(${JSON.stringify(hatchRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const pulseglassHatchPolicy = deepFreeze(${JSON.stringify(hatchPolicy, null, 2)} as const);

export const blinkseedPollenRequirementSet = deepFreeze(${JSON.stringify(growthRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const blinkseedPollenPolicy = deepFreeze(${JSON.stringify(blinkseedPollenPolicy, null, 2)} as const);

export const pulseglassCareRuleset = deepFreeze(${JSON.stringify(publicCareRuleset, null, 2)} as const) satisfies CareRuleset;

export const pulseglassBondRuleset = deepFreeze(${JSON.stringify(publicBondRuleset, null, 2)} as const) satisfies BondRuleset;

export const pulseglassPersonalityRuleset = deepFreeze(${JSON.stringify(publicPersonalityRuleset, null, 2)} as const) satisfies PersonalityRuleset;

export const pulseglassEnvironmentRuleset = deepFreeze(${JSON.stringify(publicEnvironmentRuleset, null, 2)} as const) satisfies EnvironmentRuleset;
`;

const serverGenerated = `/* eslint-disable */
// THIS FILE IS AUTOMATICALLY GENERATED. EDIT CANONICAL JSON CONTENT INSTEAD.
// SERVER-ONLY: DO NOT IMPORT THIS MODULE FROM BROWSER OR SHARED CLIENT CODE.

import type { BondRuleset, CareCallRuleset, CareRuleset, CombatRuleset, EnvironmentRuleset, EvolutionGrowthRuleset, EvolutionRequirementSet, HealthRuleset, InjuryRuleset, LifecycleRuleset, LibraryRuleset, PersonalityRuleset, ProgressionRuleset, RandomEventCatalog, ResolvedSpeciesTechniqueCompatibility, RestRuleset, SanitationRuleset, SharedRichStatusCatalog, SharedTeamEffectCatalog, SharedTechniqueCatalog, SpeciesTechniqueCapabilitiesCatalog } from '../types.js';

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

export const pulseglassRandomEventCatalog = deepFreeze(${JSON.stringify(randomEventCatalog, null, 2)} as const) satisfies RandomEventCatalog;

export const serverEvolutionLineCatalogs = deepFreeze(${JSON.stringify(serverEvolutionLineCatalogs, null, 2)} as const);

export const pulseglassCareCallRuleset = deepFreeze(${JSON.stringify(careCallRuleset, null, 2)} as const) satisfies CareCallRuleset;

export const pulseglassCareRuleset = deepFreeze(${JSON.stringify(runtimeCareRuleset, null, 2)} as const) satisfies CareRuleset;

export const pulseglassEvolutionGrowthRuleset = deepFreeze(${JSON.stringify(growthRuleset, null, 2)} as const) satisfies EvolutionGrowthRuleset;

export const pollenCinderlynRequirementSet = deepFreeze(${JSON.stringify(cinderlynRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const pollenCinderlynPolicy = deepFreeze(${JSON.stringify(pollenCinderlynPolicy, null, 2)} as const);

export const pollenMirebitRequirementSet = deepFreeze(${JSON.stringify(mirebitRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const pollenMirebitPolicy = deepFreeze(${JSON.stringify(pollenMirebitPolicy, null, 2)} as const);

export const cinderlynRampartuskRequirementSet = deepFreeze(${JSON.stringify(rampartuskRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const cinderlynRampartuskPolicy = deepFreeze(${JSON.stringify(cinderlynRampartuskPolicy, null, 2)} as const);

export const cinderlynPatchmireRequirementSet = deepFreeze(${JSON.stringify(cinderlynPatchmireRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const cinderlynPatchmirePolicy = deepFreeze(${JSON.stringify(cinderlynPatchmirePolicy, null, 2)} as const);

export const mirebitPatchmireRequirementSet = deepFreeze(${JSON.stringify(mirebitPatchmireRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const mirebitPatchmirePolicy = deepFreeze(${JSON.stringify(mirebitPatchmirePolicy, null, 2)} as const);

export const mirebitTidecoilRequirementSet = deepFreeze(${JSON.stringify(mirebitTidecoilRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const mirebitTidecoilPolicy = deepFreeze(${JSON.stringify(mirebitTidecoilPolicy, null, 2)} as const);

export const cinderlynVeilwingRequirementSet = deepFreeze(${JSON.stringify(cinderlynVeilwingRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const cinderlynVeilwingPolicy = deepFreeze(${JSON.stringify(cinderlynVeilwingPolicy, null, 2)} as const);

export const mirebitVeilwingRequirementSet = deepFreeze(${JSON.stringify(mirebitVeilwingRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const mirebitVeilwingPolicy = deepFreeze(${JSON.stringify(mirebitVeilwingPolicy, null, 2)} as const);

export const cinderlynKilnkinRequirementSet = deepFreeze(${JSON.stringify(cinderlynKilnkinRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const cinderlynKilnkinPolicy = deepFreeze(${JSON.stringify(cinderlynKilnkinPolicy, null, 2)} as const);

export const mirebitKilnkinRequirementSet = deepFreeze(${JSON.stringify(mirebitKilnkinRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const mirebitKilnkinPolicy = deepFreeze(${JSON.stringify(mirebitKilnkinPolicy, null, 2)} as const);

export const cinderlynGravemawRequirementSet = deepFreeze(${JSON.stringify(cinderlynGravemawRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const cinderlynGravemawPolicy = deepFreeze(${JSON.stringify(cinderlynGravemawPolicy, null, 2)} as const);

export const mirebitSkyribbonRequirementSet = deepFreeze(${JSON.stringify(mirebitSkyribbonRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const mirebitSkyribbonPolicy = deepFreeze(${JSON.stringify(mirebitSkyribbonPolicy, null, 2)} as const);

export const rampartuskBastioraRequirementSet = deepFreeze(${JSON.stringify(rampartuskBastioraRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const rampartuskBastioraPolicy = deepFreeze(${JSON.stringify(rampartuskBastioraPolicy, null, 2)} as const);

export const veilwingBastioraRequirementSet = deepFreeze(${JSON.stringify(veilwingBastioraRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const veilwingBastioraPolicy = deepFreeze(${JSON.stringify(veilwingBastioraPolicy, null, 2)} as const);

export const skyribbonBastioraRequirementSet = deepFreeze(${JSON.stringify(skyribbonBastioraRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const skyribbonBastioraPolicy = deepFreeze(${JSON.stringify(skyribbonBastioraPolicy, null, 2)} as const);

export const gravemawKernoxRequirementSet = deepFreeze(${JSON.stringify(gravemawKernoxRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const gravemawKernoxPolicy = deepFreeze(${JSON.stringify(gravemawKernoxPolicy, null, 2)} as const);

export const kilnkinKernoxRequirementSet = deepFreeze(${JSON.stringify(kilnkinKernoxRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const kilnkinKernoxPolicy = deepFreeze(${JSON.stringify(kilnkinKernoxPolicy, null, 2)} as const);

export const tidecoilKernoxRequirementSet = deepFreeze(${JSON.stringify(tidecoilKernoxRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const tidecoilKernoxPolicy = deepFreeze(${JSON.stringify(tidecoilKernoxPolicy, null, 2)} as const);

export const patchmireHearthloomRequirementSet = deepFreeze(${JSON.stringify(patchmireHearthloomRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const patchmireHearthloomPolicy = deepFreeze(${JSON.stringify(patchmireHearthloomPolicy, null, 2)} as const);

export const bastioraAuralithSovereignRequirementSet = deepFreeze(${JSON.stringify(bastioraAuralithSovereignRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const bastioraAuralithSovereignPolicy = deepFreeze(${JSON.stringify(bastioraAuralithSovereignPolicy, null, 2)} as const);

export const kernoxKinetarchRequirementSet = deepFreeze(${JSON.stringify(kernoxKinetarchRequirement, null, 2)} as const) satisfies EvolutionRequirementSet;

export const kernoxKinetarchPolicy = deepFreeze(${JSON.stringify(kernoxKinetarchPolicy, null, 2)} as const);

export const pulseglassBondRuleset = deepFreeze(${JSON.stringify(bondRuleset, null, 2)} as const) satisfies BondRuleset;

export const pulseglassPersonalityRuleset = deepFreeze(${JSON.stringify(personalityRuleset, null, 2)} as const) satisfies PersonalityRuleset;

export const pulseglassEnvironmentRuleset = deepFreeze(${JSON.stringify(environmentRuleset, null, 2)} as const) satisfies EnvironmentRuleset;

export const pulseglassCombatRuleset = deepFreeze(${JSON.stringify(combatRuleset, null, 2)} as const) satisfies CombatRuleset;

export const pulseglassSharedTechniqueCatalog = deepFreeze(${JSON.stringify(sharedTechniqueCatalog, null, 2)} as const) satisfies SharedTechniqueCatalog;

export const pulseglassSharedRichStatusCatalog = deepFreeze(${JSON.stringify(sharedRichStatusCatalog, null, 2)} as const) satisfies SharedRichStatusCatalog;

export const pulseglassSharedTeamEffectCatalog = deepFreeze(${JSON.stringify(sharedTeamEffectCatalog, null, 2)} as const) satisfies SharedTeamEffectCatalog;

export const pulseglassSpeciesTechniqueCapabilities = deepFreeze(${JSON.stringify(speciesTechniqueCapabilities, null, 2)} as const) satisfies SpeciesTechniqueCapabilitiesCatalog;

export const pulseglassSharedTechniqueCompatibility = deepFreeze(${JSON.stringify(sharedTechniqueCompatibility, null, 2)} as const) satisfies readonly ResolvedSpeciesTechniqueCompatibility[];

export const pulseglassHealthRuleset = deepFreeze(${JSON.stringify(healthRuleset, null, 2)} as const) satisfies HealthRuleset;

export const pulseglassInjuryRuleset = deepFreeze(${JSON.stringify(injuryRuleset, null, 2)} as const) satisfies InjuryRuleset;

export const pulseglassLifecycleRuleset = deepFreeze(${JSON.stringify(lifecycleRuleset, null, 2)} as const) satisfies LifecycleRuleset;

export const pulseglassRestRuleset = deepFreeze(${JSON.stringify(restRuleset, null, 2)} as const) satisfies RestRuleset;

export const pulseglassSanitationRuleset = deepFreeze(${JSON.stringify(sanitationRuleset, null, 2)} as const) satisfies SanitationRuleset;

export const pulseglassProgressionRuleset = deepFreeze(${JSON.stringify(progressionRuleset, null, 2)} as const) satisfies ProgressionRuleset;

export const pulseglassLibraryRuleset = deepFreeze(${JSON.stringify(libraryRuleset, null, 2)} as const) satisfies LibraryRuleset;
`;

if (checkOnly) {
  const current = await readFile(outputPath, 'utf8').catch(() => '');
  const currentServer = await readFile(serverOutputPath, 'utf8').catch(() => '');
  if (current !== publicGenerated || currentServer !== serverGenerated) {
    process.stderr.write(
      'Generated runtime content is stale. Run: corepack pnpm content:runtime:generate\n',
    );
    process.exitCode = 1;
  }
} else {
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, publicGenerated, 'utf8');
  await writeFile(serverOutputPath, serverGenerated, 'utf8');
  process.stdout.write(`Generated ${outputPath}\nGenerated ${serverOutputPath}\n`);
}
