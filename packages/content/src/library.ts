import { ContentValidationError } from './errors.js';
import {
  arrayValue,
  enumValue,
  freezeRecord,
  integerValue,
  optionalValue,
  ParseContext,
  record,
  stringValue,
} from './parse-utils.js';
import type { ContentStatus, LibraryMilestoneDefinition, LibraryRuleset } from './types.js';

const contentStatuses = ['concept', 'review', 'approved', 'production', 'released'] as const;

function parseMilestone(
  value: unknown,
  path: string,
  context: ParseContext,
): LibraryMilestoneDefinition {
  const source = record(value, path, context);
  const minimumTutorialStep = optionalValue(
    source,
    'minimumTutorialStep',
    integerValue,
    path,
    context,
  );
  const stage = optionalValue(source, 'stage', stringValue, path, context);
  return freezeRecord({
    key: stringValue(source.key, `${path}.key`, context),
    displayName: stringValue(source.displayName, `${path}.displayName`, context),
    raisingSlotsDelta: integerValue(source.raisingSlotsDelta, `${path}.raisingSlotsDelta`, context),
    librarySlotsDelta: integerValue(source.librarySlotsDelta, `${path}.librarySlotsDelta`, context),
    triggerKind: enumValue(
      source.triggerKind,
      ['tutorial_step', 'partner_stage', 'external_grant'] as const,
      `${path}.triggerKind`,
      context,
    ),
    ...(minimumTutorialStep === undefined ? {} : { minimumTutorialStep }),
    ...(stage === undefined ? {} : { stage }),
  });
}

export function parseLibraryRuleset(
  value: unknown,
  sourceName = 'library ruleset',
): LibraryRuleset {
  const context = new ParseContext();
  const source = record(value, '$', context);
  const milestones = Object.freeze(
    arrayValue(source.milestones, '$.milestones', context).map((item, index) =>
      parseMilestone(item, `$.milestones[${index}]`, context),
    ),
  );
  const companion = record(source.tutorialCompanionEgg, '$.tutorialCompanionEgg', context);
  const result: LibraryRuleset = freezeRecord({
    schemaVersion: stringValue(source.schemaVersion, '$.schemaVersion', context),
    rulesetKey: stringValue(source.rulesetKey, '$.rulesetKey', context),
    rulesetVersion: stringValue(source.rulesetVersion, '$.rulesetVersion', context),
    contentRelease: stringValue(source.contentRelease, '$.contentRelease', context),
    status: enumValue(source.status, contentStatuses, '$.status', context) as ContentStatus,
    baseRaisingSlots: integerValue(source.baseRaisingSlots, '$.baseRaisingSlots', context),
    baseLibrarySlots: integerValue(source.baseLibrarySlots, '$.baseLibrarySlots', context),
    maximumRaisingSlots: integerValue(source.maximumRaisingSlots, '$.maximumRaisingSlots', context),
    maximumLibrarySlots: integerValue(source.maximumLibrarySlots, '$.maximumLibrarySlots', context),
    milestones,
    tutorialCompanionEgg: freezeRecord({
      rewardKey: stringValue(companion.rewardKey, '$.tutorialCompanionEgg.rewardKey', context),
      milestoneKey: stringValue(
        companion.milestoneKey,
        '$.tutorialCompanionEgg.milestoneKey',
        context,
      ),
      starterKey: stringValue(companion.starterKey, '$.tutorialCompanionEgg.starterKey', context),
    }),
  });

  const keys = new Set<string>();
  for (const [index, milestone] of milestones.entries()) {
    if (keys.has(milestone.key)) context.issue('$.milestones', 'keys must be unique');
    keys.add(milestone.key);
    if (milestone.raisingSlotsDelta !== 1 || milestone.librarySlotsDelta !== 4) {
      context.issue(`$.milestones[${index}]`, 'must add one raising slot and four library slots');
    }
    if (milestone.triggerKind === 'tutorial_step' && milestone.minimumTutorialStep === undefined) {
      context.issue(`$.milestones[${index}].minimumTutorialStep`, 'is required for tutorial_step');
    }
    if (milestone.triggerKind === 'partner_stage' && !milestone.stage) {
      context.issue(`$.milestones[${index}].stage`, 'is required for partner_stage');
    }
  }
  if (!keys.has(result.tutorialCompanionEgg.milestoneKey)) {
    context.issue('$.tutorialCompanionEgg.milestoneKey', 'must reference a configured milestone');
  }
  if (result.baseRaisingSlots !== 1 || result.baseLibrarySlots !== 4) {
    context.issue('$', 'foundation capacity must begin at one raising slot and four library slots');
  }
  if (result.maximumRaisingSlots !== 4 || result.maximumLibrarySlots !== 16) {
    context.issue('$', 'foundation capacity must cap at four raising and sixteen library slots');
  }
  if (context.issues.length > 0) throw new ContentValidationError(sourceName, context.issues);
  return result;
}
