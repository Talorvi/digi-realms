export type SharedTechniqueAvailabilityState =
  'locked' | 'available_to_learn' | 'known' | 'dormant' | 'equipped' | 'format_restricted';

export interface ResolveSharedTechniqueAvailabilityInput {
  readonly definitionReleased: boolean;
  readonly accountUnlocked: boolean;
  readonly partnerKnows: boolean;
  readonly compatible: boolean;
  readonly equipped: boolean;
  readonly formatAllowed: boolean;
  readonly grantRequested?: boolean;
}

export interface SharedTechniqueAvailabilityDecision {
  readonly state: SharedTechniqueAvailabilityState;
  readonly shouldGrantAccountUnlock: boolean;
  readonly shouldMaterializeKnowledge: boolean;
  readonly canEquip: boolean;
}

export function resolveSharedTechniqueAvailability(
  input: ResolveSharedTechniqueAvailabilityInput,
): SharedTechniqueAvailabilityDecision {
  const shouldGrantAccountUnlock =
    input.definitionReleased && input.grantRequested === true && !input.accountUnlocked;
  const ownedAfterDecision = input.accountUnlocked || shouldGrantAccountUnlock;
  const shouldMaterializeKnowledge =
    input.definitionReleased && ownedAfterDecision && input.compatible && !input.partnerKnows;
  const knownAfterDecision = input.partnerKnows || shouldMaterializeKnowledge;

  let state: SharedTechniqueAvailabilityState;
  if (!input.definitionReleased || !ownedAfterDecision) {
    state = 'locked';
  } else if (!input.compatible && knownAfterDecision) {
    state = 'dormant';
  } else if (!input.compatible) {
    state = 'locked';
  } else if (!knownAfterDecision) {
    state = 'available_to_learn';
  } else if (!input.formatAllowed) {
    state = 'format_restricted';
  } else if (input.equipped) {
    state = 'equipped';
  } else {
    state = 'known';
  }

  return Object.freeze({
    state,
    shouldGrantAccountUnlock,
    shouldMaterializeKnowledge,
    canEquip:
      input.definitionReleased && knownAfterDecision && input.compatible && input.formatAllowed,
  });
}

export interface ValidateSharedTechniqueGrantInput {
  readonly techniqueKey: string;
  readonly compatibleTechniqueKeys: ReadonlySet<string>;
  readonly releasedTechniqueKeys: ReadonlySet<string>;
}

export function validateSharedTechniqueGrant(input: ValidateSharedTechniqueGrantInput): void {
  if (!input.techniqueKey.startsWith('technique.shared.')) {
    throw new Error('combat.shared_technique.invalid_key');
  }
  if (!input.releasedTechniqueKeys.has(input.techniqueKey)) {
    throw new Error('combat.shared_technique.unreleased');
  }
  if (!input.compatibleTechniqueKeys.has(input.techniqueKey)) {
    throw new Error('combat.shared_technique.incompatible');
  }
}
