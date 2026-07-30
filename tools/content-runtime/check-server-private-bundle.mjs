import { readdir, readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import process from 'node:process';

const root = resolve(import.meta.dirname, '../..');
const catalogPath = resolve(root, 'content/events/pulseglass-foundation-1.json');
const careCallPath = resolve(root, 'content/care-calls/pulseglass-foundation-1.json');
const combatPath = resolve(root, 'content/combat/pulseglass-foundation-1.json');
const healthPath = resolve(root, 'content/health/pulseglass-foundation-1.json');
const lifecyclePath = resolve(root, 'content/lifecycle/pulseglass-foundation-1.json');
const progressionPath = resolve(root, 'content/progression/pulseglass-foundation-1.json');
const libraryPath = resolve(root, 'content/library/pulseglass-foundation-1.json');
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
const distPath = resolve(root, 'apps/web/dist');
const catalog = JSON.parse(await readFile(catalogPath, 'utf8'));
const careCalls = JSON.parse(await readFile(careCallPath, 'utf8'));
const combatRuleset = JSON.parse(await readFile(combatPath, 'utf8'));
const healthRuleset = JSON.parse(await readFile(healthPath, 'utf8'));
const lifecycleRuleset = JSON.parse(await readFile(lifecyclePath, 'utf8'));
const progressionRuleset = JSON.parse(await readFile(progressionPath, 'utf8'));
const libraryRuleset = JSON.parse(await readFile(libraryPath, 'utf8'));
const cinderlynRequirement = JSON.parse(await readFile(cinderlynRequirementPath, 'utf8'));
const mirebitRequirement = JSON.parse(await readFile(mirebitRequirementPath, 'utf8'));
const rampartuskRequirement = JSON.parse(await readFile(rampartuskRequirementPath, 'utf8'));
const cinderlynPatchmireRequirement = JSON.parse(
  await readFile(cinderlynPatchmireRequirementPath, 'utf8'),
);
const mirebitPatchmireRequirement = JSON.parse(
  await readFile(mirebitPatchmireRequirementPath, 'utf8'),
);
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
  careCalls.rulesetKey,
  ...(careCalls.calls ?? []).map((call) => call.key),
  combatRuleset.rulesetKey,
  ...(combatRuleset.techniques ?? []).map((technique) => technique.key),
  ...(combatRuleset.combatantProfiles ?? []).map((profile) => profile.key),
  ...(combatRuleset.practiceEncounters ?? []).map((encounter) => encounter.key),
  healthRuleset.rulesetKey,
  ...(healthRuleset.conditions ?? []).map((condition) => condition.key),
  ...(healthRuleset.treatments ?? []).map((treatment) => treatment.key),
  healthRuleset.careCall?.key,
  lifecycleRuleset.rulesetKey,
  lifecycleRuleset.legacy?.traitKey,
  progressionRuleset.rulesetKey,
  ...(progressionRuleset.rewards ?? []).map((reward) => reward.key),
  ...(progressionRuleset.techniqueUnlocks ?? []).map((unlock) => unlock.key),
  libraryRuleset.rulesetKey,
  ...(libraryRuleset.milestones ?? []).map((milestone) => milestone.key),
  libraryRuleset.tutorialCompanionEgg?.rewardKey,
  cinderlynRequirement.requirementSetKey,
  ...(cinderlynRequirement.hardGates ?? []).map((gate) => gate.evidenceKey),
  ...(cinderlynRequirement.weightedSignals ?? []).flatMap((signal) => [
    signal.condition?.metric,
    signal.evidenceKey,
  ]),
  mirebitRequirement.requirementSetKey,
  ...(mirebitRequirement.hardGates ?? []).map((gate) => gate.evidenceKey),
  ...(mirebitRequirement.weightedSignals ?? []).flatMap((signal) => [
    signal.condition?.metric,
    signal.evidenceKey,
  ]),
  rampartuskRequirement.requirementSetKey,
  ...(rampartuskRequirement.hardGates ?? []).map((gate) => gate.evidenceKey),
  ...(rampartuskRequirement.weightedSignals ?? []).flatMap((signal) => [
    signal.condition?.metric,
    signal.evidenceKey,
  ]),
  cinderlynPatchmireRequirement.requirementSetKey,
  ...(cinderlynPatchmireRequirement.hardGates ?? []).map((gate) => gate.evidenceKey),
  ...(cinderlynPatchmireRequirement.weightedSignals ?? []).flatMap((signal) => [
    signal.condition?.metric,
    signal.evidenceKey,
  ]),
  mirebitPatchmireRequirement.requirementSetKey,
  ...(mirebitPatchmireRequirement.hardGates ?? []).map((gate) => gate.evidenceKey),
  ...(mirebitPatchmireRequirement.weightedSignals ?? []).flatMap((signal) => [
    signal.condition?.metric,
    signal.evidenceKey,
  ]),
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
    `Server-only game content leaked into the web bundle:\n${leaks.join('\n')}\n`,
  );
  process.exit(1);
}

process.stdout.write('Server-only game content is absent from the web bundle.\n');
