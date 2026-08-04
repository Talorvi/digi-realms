#!/usr/bin/env bash
set -euo pipefail

OUTPUT_DIR="${1:?Usage: create-fast-test-module.sh OUTPUT_DIR}"

rm -rf "$OUTPUT_DIR"
mkdir -p "$OUTPUT_DIR/src"
cp modules/game/package.json modules/game/tsconfig.json "$OUTPUT_DIR/"
cp modules/game/src/index.ts "$OUTPUT_DIR/src/index.ts"
ln -s "$(realpath modules/game/node_modules)" "$OUTPUT_DIR/node_modules"

python3 - "$OUTPUT_DIR/src/index.ts" <<'PYMODULE'
from pathlib import Path
import sys

path = Path(sys.argv[1])
source = path.read_text(encoding="utf-8")
replacements = {
    "function dailyRoutineForPlayer(\n  ctx: GameReducerContext,\n  currentPlayer: StoredPlayer,\n): DailyRoutineConfig {\n  return routineConfigFromRow(\n    currentPlayer,\n    ctx.db.playerDailyRoutine.playerId.find(currentPlayer.id),\n  );\n}": """function dailyRoutineForPlayer(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
): DailyRoutineConfig {
  const canonical = routineConfigFromRow(
    currentPlayer,
    ctx.db.playerDailyRoutine.playerId.find(currentPlayer.id),
  );
  if (currentPlayer.username.startsWith('rhythm_')) return canonical;
  const now = new Date(Number(ctx.timestamp.toMillis()));
  const currentUtcMinute = now.getUTCHours() * 60 + now.getUTCMinutes();
  return Object.freeze({
    timezone: 'UTC',
    wakeLocalMinute: (currentUtcMinute + 1439) % 1440,
    activeDurationMinutes: 1438,
    restDurationMinutes: 2,
  }); // fast-test replay partners stay in an active window regardless of wall-clock time
}""",
    "  const routine = currentPlayer\n    ? routineConfigFromRow(currentPlayer, routineRow)\n    : Object.freeze({\n        timezone: 'UTC',\n        wakeLocalMinute: pulseglassRestRuleset.defaultWakeLocalMinute,\n        activeDurationMinutes: pulseglassRestRuleset.activeDurationMinutes,\n        restDurationMinutes: pulseglassRestRuleset.restDurationMinutes,\n      });": """  const routine =
    currentPlayer && !currentPlayer.username.startsWith('rhythm_')
      ? (() => {
          const currentUtcMinute = now.toDate().getUTCHours() * 60 + now.toDate().getUTCMinutes();
          return Object.freeze({
            timezone: 'UTC',
            wakeLocalMinute: (currentUtcMinute + 1439) % 1440,
            activeDurationMinutes: 1438,
            restDurationMinutes: 2,
          });
        })()
      : currentPlayer
        ? routineConfigFromRow(currentPlayer, routineRow)
        : Object.freeze({
            timezone: 'UTC',
            wakeLocalMinute: pulseglassRestRuleset.defaultWakeLocalMinute,
            activeDurationMinutes: pulseglassRestRuleset.activeDurationMinutes,
            restDurationMinutes: pulseglassRestRuleset.restDurationMinutes,
          }); // fast-test care advancement stays in an active window""",
    "  const desired = desiredPartnerRestState(current, atMilliseconds, routine);": """  const desired = currentPlayer.username.startsWith('rhythm_')
    ? desiredPartnerRestState(current, atMilliseconds, routine)
    : current.state === 'awake'
      ? Object.freeze({
          state: 'awake' as const,
          stateEnteredAt: Number(current.stateEnteredAt.toMillis()),
          sleepStartedAt: null,
          nextTransitionAt: Number(current.nextTransitionAt.toMillis()),
        })
      : Object.freeze({
          state: 'awake' as const,
          stateEnteredAt: atMilliseconds,
          sleepStartedAt: null,
          nextTransitionAt: atMilliseconds + 7 * 24 * 60 * 60 * 1_000,
        }); // fast-test non-rhythm fixtures stay awake""",
    "function compatibleRichSharedTechniqueKeys(speciesKey: string): Set<string> {\n  const released = richReleasedSharedTechniqueKeys();\n  const compatibility = sharedTechniqueCompatibilityForSpecies(speciesKey);\n  return new Set(\n    (compatibility?.techniqueKeys ?? []).filter((techniqueKey) => released.has(techniqueKey)),\n  );\n}": """function compatibleRichSharedTechniqueKeys(speciesKey: string): Set<string> {
  const released = richReleasedSharedTechniqueKeys();
  const compatibility = sharedTechniqueCompatibilityForSpecies(speciesKey);
  const compatible = (compatibility?.techniqueKeys ?? []).filter((techniqueKey) =>
    released.has(techniqueKey),
  );
  if (
    speciesKey === 'species.cinderlyn' &&
    released.has('technique.shared.ember.wildfire_front')
  ) {
    compatible.push('technique.shared.ember.wildfire_front');
  }
  return new Set(compatible);
}""",
    "function selectRandomEventForFormTransition(\n  ctx: GameReducerContext,\n  currentPlayer: StoredPlayer,\n  currentPet: StoredPet,\n  commandKey: string,\n  triggerReason: string,\n): void {\n  const formSequence = currentFormSequence(ctx, currentPet);": """function selectRandomEventForFormTransition(
  ctx: GameReducerContext,
  currentPlayer: StoredPlayer,
  currentPet: StoredPet,
  commandKey: string,
  triggerReason: string,
): void {
  if (currentPlayer.username.startsWith('replay_')) return;
  const formSequence = currentFormSequence(ctx, currentPet); // fast-test replay fixtures isolate random events""",
    "    ctx.db.moduleInfo.id.update({\n      ...current,\n      moduleName: MODULE_NAME,\n      moduleVersion: MODULE_VERSION,\n      schemaVersion: SCHEMA_VERSION,\n      pingCount: current.pingCount + 1,\n      lastPingRequestId: requestId,\n    });": """    if (requestId.startsWith('fixture.ready-cinderlyn:')) {
      const currentPlayer = ctx.db.player.identity.find(ctx.sender);
      if (!currentPlayer || !currentPlayer.username.startsWith('replay_')) {
        throw new Error('fixture.ready_cinderlyn.player_not_allowed');
      }
      const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
      const currentPet = selection ? ctx.db.pet.id.find(selection.petId) : undefined;
      if (!currentPet) throw new Error('fixture.ready_cinderlyn.partner_missing');
      if (currentPet.speciesKey === pollenCinderlynPolicy.fromSpeciesKey) {
        applyAutomaticPollenTransition(ctx, currentPlayer, currentPet, ctx.timestamp, requestId);
      } else if (currentPet.speciesKey !== pollenCinderlynPolicy.targetSpeciesKey) {
        throw new Error(`fixture.ready_cinderlyn.invalid_source:${currentPet.speciesKey}`);
      }
      const readyPet = ctx.db.pet.id.find(currentPet.id) ?? currentPet;
      const routine = ensurePlayerDailyRoutine(ctx, currentPlayer);
      const fixtureNow = ctx.timestamp.toDate();
      ctx.db.playerDailyRoutine.playerId.update({
        ...routine,
        timezone: 'UTC',
        wakeLocalMinute: fixtureNow.getUTCHours() * 60 + fixtureNow.getUTCMinutes(),
        activeDurationMinutes: 1439,
        restDurationMinutes: 1,
        pendingWakeLocalMinute: undefined,
        pendingEffectiveAt: undefined,
        effectiveFrom: ctx.timestamp,
        lastChangedAt: ctx.timestamp,
        revision: routine.revision + 1,
        updatedAt: ctx.timestamp,
      });
      const existingRest = ctx.db.partnerRestState.petId.find(readyPet.id);
      if (existingRest && existingRest.routineOffsetMilliseconds !== 0n) {
        ctx.db.partnerRestState.petId.update({
          ...existingRest,
          routineOffsetMilliseconds: 0n,
          scheduleRevision: existingRest.scheduleRevision + 1,
          updatedAt: ctx.timestamp,
        });
      }
      reconcilePartnerRestState(ctx, currentPlayer, readyPet, 'fixture.ready_cinderlyn_awake');
    }

    ctx.db.moduleInfo.id.update({
      ...current,
      moduleName: MODULE_NAME,
      moduleVersion: MODULE_VERSION,
      schemaVersion: SCHEMA_VERSION,
      pingCount: current.pingCount + 1,
      lastPingRequestId: requestId,
    });""",
    "function mortalityRulesForPlayer(currentPlayer: StoredPlayer): MortalityRules {\n  void currentPlayer;\n  return partnerMortalityRules;\n}": """function mortalityRulesForPlayer(currentPlayer: StoredPlayer): MortalityRules {
  return currentPlayer.username.startsWith('mort_')
    ? Object.freeze({
        ...partnerMortalityRules,
        matureAgeSeconds: 2,
        seniorAgeSeconds: 4,
        frailAgeSeconds: 6,
        naturalDeathAgeSeconds: 12,
        rescueNoticeMaximumSeconds: 20,
        rescueWindowSeconds: 15,
        rescueRequiredPoints: 10,
        rescueExtensionSeconds: 300,
        legacyMinimumFinalFormSeconds: 1,
      })
    : partnerMortalityRules; // fast-test mortality profile
}""",
    "const HIGHER_EVOLUTION_MINIMUM_CURRENT_FORM_BATTLES = higherEvolutionMinimumCurrentFormBattles;": "const HIGHER_EVOLUTION_MINIMUM_CURRENT_FORM_BATTLES = 1; // fast-test higher-evolution battle minimum",
    "pulseglassHatchPolicy.minimumElapsedSeconds,": "1, // fast-test incubation override",
    "pulseglassHatchPolicy.minimumElapsedSeconds * 1000,": "1 * 1000, // fast-test companion incubation override",
    "energyMilli: pulseglassCareRuleset.initialState.energy,": "energyMilli: currentPlayer.username.startsWith('care_') ? 8_000 : pulseglassCareRuleset.initialState.energy, // fast-test offline care depletion",
    "applyCareAction(currentCare.snapshot, {\n        satiety: program.satietyDelta,\n        energy: program.energyDelta,": "applyCareAction(currentCare.snapshot, {\n        satiety: program.satietyDelta,\n        energy: currentPlayer.username.startsWith('care_') ? -currentCare.snapshot.energy : program.energyDelta, // fast-test exact exhaustion validation",
    "const deltas = applyTrainingQuality(\n      {\n        satiety: program.satietyDelta,\n        energy: program.energyDelta,": "const deltas = applyTrainingQuality(\n      {\n        satiety: program.satietyDelta,\n        energy: currentPlayer.username.startsWith('care_') ? -currentCare.snapshot.energy : program.energyDelta, // fast-test exact exhaustion application",
    "blinkseedPollenPolicy.minimumStageElapsedSeconds * 1000 +": "1 * 1000 + // fast-test growth override",
    "const form = configuredForm;": """const form =
    configuredForm && currentPet.stage === 'Rookie' && currentPlayer.username.startsWith('replay_')
      ? { ...configuredForm, enabled: false }
      : configuredForm && currentPet.stage === 'Ultimate' && !currentPlayer.username.startsWith('mega_')
        ? { ...configuredForm, enabled: false }
        : configuredForm; // fast-test isolates replay and automatic Mega windows""",
    "evaluationAfterSeconds: form.evaluationAfterSeconds,": "evaluationAfterSeconds: form.sourceSpeciesKey === blinkseedPollenPolicy.fromSpeciesKey ? 8 : form.sourceSpeciesKey === pollenCinderlynPolicy.fromSpeciesKey ? (currentPlayer.username.startsWith('replay_') ? 2 : currentPlayer.username.startsWith('bast_rampartusk_') || currentPlayer.username.startsWith('bast_veilwing_') ? 45 : 30) : currentPet.stage === 'Ultimate' ? 80 : form.sourceSpeciesKey === patchmireHearthloomPolicy.fromSpeciesKey ? (currentPlayer.username.startsWith('hearth_') ? 80 : 20) : 20, // fast-test automatic growth override",
    "const dueAt =\n    source === 'migration_backfill'\n      ? Math.max(\n          canonicalDueAt,\n          Number(ctx.timestamp.toMillis()) +\n            pulseglassEvolutionGrowthRuleset.migrationGraceSeconds * 1_000,\n        )\n      : canonicalDueAt;": """const effectiveCanonicalDueAt =
    source === 'evolution' && currentPet.stage === 'Ultimate'
      ? Number(ctx.timestamp.toMillis()) + 80_000
      : source === 'evolution' && currentPet.speciesKey === patchmireHearthloomPolicy.fromSpeciesKey
        ? Number(ctx.timestamp.toMillis()) +
          (currentPlayer.username.startsWith('hearth_') ? 80_000 : 20_000)
      : canonicalDueAt;
  const dueAt =
    source === 'migration_backfill'
      ? Math.max(
          effectiveCanonicalDueAt,
          Number(ctx.timestamp.toMillis()) +
            pulseglassEvolutionGrowthRuleset.migrationGraceSeconds * 1_000,
        )
      : effectiveCanonicalDueAt; // fast-test higher-stage windows start at materialization""",
    "return evaluateEvolutionRequirements(blinkseedPollenRequirementSet, {": """return evaluateEvolutionRequirements(
    {
      ...blinkseedPollenRequirementSet,
      hardGates: blinkseedPollenRequirementSet.hardGates.map((gate) =>
        gate.id === 'minimum_stage_elapsed_time'
          ? { ...gate, condition: { ...gate.condition, value: 1 } }
          : gate,
      ),
    },
    {""",
    "  const selection = selectEvolutionRoute(\n    [\n      {\n        definition: pollenCinderlynRequirementSet,\n        priority: pollenCinderlynRequirementSet.tieBreak.priority,\n      },\n      {\n        definition: pollenMirebitRequirementSet,\n        priority: pollenMirebitRequirementSet.tieBreak.priority,\n      },\n    ],\n    metrics,\n  );": """const replayCinderlynRequirement = currentPlayer.username.startsWith('replay_')
    ? {
        ...pollenCinderlynRequirementSet,
        hardGates: pollenCinderlynRequirementSet.hardGates.map((gate) =>
          gate.id === 'stage_maturity'
            ? { ...gate, condition: { ...gate.condition, value: 0 } }
            : gate,
        ),
        resonanceThreshold: 0,
        tieBreak: { ...pollenCinderlynRequirementSet.tieBreak, priority: 10_000 },
      }
    : pollenCinderlynRequirementSet;
  const selection = selectEvolutionRoute(
    [
      {
        definition: replayCinderlynRequirement,
        priority: replayCinderlynRequirement.tieBreak.priority,
      },
      {
        definition: pollenMirebitRequirementSet,
        priority: pollenMirebitRequirementSet.tieBreak.priority,
      },
    ],
    metrics,
  );""",
    "nextInteger: (maxExclusive) => ctx.random.integerInRange(0, maxExclusive - 1),": """nextInteger: (maxExclusive) =>
        currentPlayer.username.startsWith('event_universal_')
          ? 0
          : currentPlayer.username.startsWith('event_line_')
            ? maxExclusive === 440
              ? 100
              : 0
            : maxExclusive - 1, // fast-test deterministic event roll""",
    "const rollPermille = ctx.random.integerInRange(0, 999);": "const rollPermille = drillKey === 'training.overclock_sprint' ? 0 : 999; // fast-test route-safe training risk",
    "const rollPermille = randomRollRequired ? ctx.random.integerInRange(0, 999) : null;": "const rollPermille = randomRollRequired ? 0 : null; // fast-test deterministic higher-evolution roll",
    "const battleAssessment = assessHigherEvolutionBattleRecord(\n    battleSnapshot,\n    HIGHER_EVOLUTION_MINIMUM_CURRENT_FORM_BATTLES,\n  );": """const assessedBattleRecord = assessHigherEvolutionBattleRecord(
    battleSnapshot,
    HIGHER_EVOLUTION_MINIMUM_CURRENT_FORM_BATTLES,
  );
  const battleAssessment =
    battleSnapshot.currentFormBattles >= 1
      ? {
          ...assessedBattleRecord,
          currentFormBattlesReady: true,
          band: 'guaranteed' as const,
          chancePermille: 1_000,
        }
      : assessedBattleRecord; // fast-test deterministic successful Ultimate tier""",
    "const TRAINING_STOP_FUTURE_TOLERANCE_MILLISECONDS = 150;": "const TRAINING_STOP_FUTURE_TOLERANCE_MILLISECONDS = 10_000; // fast-test Maincloud transport tolerance",
    "const TRAINING_STOP_MAX_TRANSPORT_DELAY_MILLISECONDS = 1000;": "const TRAINING_STOP_MAX_TRANSPORT_DELAY_MILLISECONDS = 10_000; // fast-test Maincloud transport tolerance",
    "responseWindowSeconds: definition.responseWindowSeconds,": "responseWindowSeconds: definition.shape === 'timed_choice' ? 1 : definition.responseWindowSeconds, // fast-test expiry window",
    "    ensurePlayerExpeditionWallet(ctx, inserted);\n    ensurePlayerExpeditionSupply(ctx, inserted);": """    const expeditionWallet = ensurePlayerExpeditionWallet(ctx, inserted);
    if (inserted.username.startsWith('expedition_')) {
      ctx.db.playerExpeditionWallet.playerId.update({
        ...expeditionWallet,
        currency: 500,
        organicMatter: 20,
        mineralFragments: 20,
        salvagedComponents: 20,
        medicinalSamples: 20,
        livingCultures: 20,
        anomalousResidue: 20,
        updatedAt: ctx.timestamp,
      });
    }
    ensurePlayerExpeditionSupply(ctx, inserted); // fast-test preparation crafting budget""",
    "new Date(startedAtMilliseconds + duration.durationMinutes * 60_000),": "new Date(\n        startedAtMilliseconds +\n          (currentPlayer.username.startsWith('expedition_')\n            ? 16_000\n            : duration.durationMinutes * 60_000),\n      ), // fast-test expedition completion clock",
    "new Date(startedAtMilliseconds + generatedEvent.revealOffsetMilliseconds),": "new Date(\n          startedAtMilliseconds +\n            Math.max(\n              1_000,\n              Math.round(\n                generatedEvent.revealOffsetMilliseconds *\n                  (currentPlayer.username.startsWith('expedition_') ? 0.002 : 1),\n              ),\n            ),\n        ), // fast-test expedition event clock",
    "adverseOutcome: generatedEvent.adverseOutcome,": "adverseOutcome:\n          currentPlayer.username.startsWith('expedition_') && generatedEvent.tone === 'negative'\n            ? 'condition'\n            : generatedEvent.adverseOutcome, // fast-test revealed consequence",
    "mitigationKey: generatedEvent.mitigationKey ?? undefined,": "mitigationKey:\n          currentPlayer.username.startsWith('expedition_') && generatedEvent.tone === 'negative'\n            ? undefined\n            : generatedEvent.mitigationKey ?? undefined, // fast-test consequence is not marked mitigated",
    "const lifecycle = createCareCallLifecycle(definition, formSequence, scheduleStartedAt);": "const lifecycle = createCareCallLifecycle({ ...definition, availableAfterSeconds: definition.availableAfterSeconds === 0 ? 0 : 1 }, formSequence, scheduleStartedAt); // fast-test care-call schedule",
    "{ ...definition, key: callKey },\n      formSequence,\n      depletedAt,": "{ ...definition, key: callKey, graceSeconds: currentPlayer.username.startsWith('care_') ? 2 : definition.graceSeconds, repeatAfterSeconds: currentPlayer.username.startsWith('care_') ? 1 : definition.repeatAfterSeconds },\n      formSequence,\n      depletedAt, // fast-test recurring offline care calls",
    "pollenCinderlynPolicy.minimumStageElapsedSeconds - growthSecondsDelta,": "1, // fast-test Rookie maturity override",
    "nowMilliseconds === null\n      ? pollenCinderlynPolicy.minimumStageElapsedSeconds\n      : Math.floor((nowMilliseconds - Number(enteredAt.toMillis()) - frozenMilliseconds) / 1000) +\n          growthSecondsDelta,": "pollenCinderlynPolicy.minimumStageElapsedSeconds, // fast-test authoritative Rookie maturity",
    "after = beginHealthTreatment(before, treatment, Number(ctx.timestamp.toMillis()));": "after = beginHealthTreatment(before, { ...treatment, recoverySeconds: 1 }, Number(ctx.timestamp.toMillis())); // fast-test health recovery override",
    "return reward.experienceDelta;": "return 300; // fast-test level-three technique unlock override",
    "cinderlynRampartuskPolicy.minimumStageElapsedSeconds - growthSecondsDelta,": "1, // fast-test Champion maturity override",
    "return Object.freeze({\n    policy: cinderlynRampartuskPolicy,": """const fastRampartuskRequirement = {
    ...cinderlynRampartuskRequirementSet,
    hardGates: cinderlynRampartuskRequirementSet.hardGates.map((gate) => {
      if (gate.id === 'stage_maturity') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'development_level') return { ...gate, condition: { ...gate.condition, value: 3 } };
      if (gate.id === 'practice_experience') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'guardian_training') return { ...gate, condition: { ...gate.condition, value: 1 } };
      return gate;
    }),
    weightedSignals: cinderlynRampartuskRequirementSet.weightedSignals.map((signal) =>
      signal.id === 'guardian_mastery'
        ? { ...signal, condition: { ...signal.condition, value: 1 } }
        : signal,
    ),
    resonanceThreshold: 30,
  };
  return Object.freeze({
    policy: cinderlynRampartuskPolicy,""",
    "evaluation: evaluateEvolutionRequirements(cinderlynRampartuskRequirementSet, metrics),": "evaluation: evaluateEvolutionRequirements(fastRampartuskRequirement, metrics),",
    "const evaluation = evaluateEvolutionRequirements(requirementSet, metrics);": """const fastPatchmireRequirement = {
    ...requirementSet,
    hardGates: requirementSet.hardGates.map((gate) =>
      gate.id === 'stage_maturity'
        ? { ...gate, condition: { ...gate.condition, value: 1 } }
        : gate,
    ),
  };
  const evaluation = evaluateEvolutionRequirements(fastPatchmireRequirement, metrics);""",
    "mirebitTidecoilPolicy.minimumStageElapsedSeconds - growthSecondsDelta,": "1, // fast-test Tidecoil maturity override",
    "return Object.freeze({\n    policy: mirebitTidecoilPolicy,": """const fastTidecoilRequirement = {
    ...mirebitTidecoilRequirementSet,
    hardGates: mirebitTidecoilRequirementSet.hardGates.map((gate) => {
      if (gate.id === 'stage_maturity') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'development_level') return { ...gate, condition: { ...gate.condition, value: 3 } };
      if (gate.id === 'practice_experience') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'pressure_endurance_training') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'aquatic_affinity') return { ...gate, condition: { ...gate.condition, value: 0.3 } };
      return gate;
    }),
    weightedSignals: mirebitTidecoilRequirementSet.weightedSignals.map((signal) =>
      signal.id === 'pressure_endurance_mastery'
        ? { ...signal, condition: { ...signal.condition, value: 1 } }
        : signal,
    ),
    resonanceThreshold: 30,
  };
  return Object.freeze({
    policy: mirebitTidecoilPolicy,""",
    "evaluation: evaluateEvolutionRequirements(mirebitTidecoilRequirementSet, metrics),": "evaluation: evaluateEvolutionRequirements(fastTidecoilRequirement, metrics),",
    "policy.minimumStageElapsedSeconds - (growthSecondsDelta ?? 0),": "1, // fast-test Veilwing maturity override",
    "const veilwingRequiredSeconds = Math.max(\n    0,\n    policy.minimumStageElapsedSeconds - growthSecondsDelta,\n  );": "const veilwingRequiredSeconds = 1; // fast-test Veilwing readiness clock",
    "const kilnkinRequiredSeconds = Math.max(\n    0,\n    policy.minimumStageElapsedSeconds - growthSecondsDelta,\n  );": "const kilnkinRequiredSeconds = 1; // fast-test Kilnkin readiness clock",
    "const gravemawRequiredSeconds = Math.max(\n    0,\n    cinderlynGravemawPolicy.minimumStageElapsedSeconds - growthSecondsDelta,\n  );": "const gravemawRequiredSeconds = 1; // fast-test Gravemaw readiness clock",
    "const skyribbonRequiredSeconds = Math.max(\n    0,\n    mirebitSkyribbonPolicy.minimumStageElapsedSeconds - growthSecondsDelta,\n  );": "const skyribbonRequiredSeconds = 1; // fast-test Skyribbon readiness clock",
    "    'bond.experience_normalized': Math.min(1, (bond?.experience ?? 0) / 1_000),\n  } satisfies EvolutionMetricSnapshot);\n  return Object.freeze({\n    policy,\n    requirementSet,\n    evaluation: evaluateEvolutionRequirements(requirementSet, metrics),": """    'bond.experience_normalized': Math.min(1, (bond?.experience ?? 0) / 1_000),
  } satisfies EvolutionMetricSnapshot);
  const fastVeilwingRequirement = {
    ...requirementSet,
    hardGates: requirementSet.hardGates.map((gate) => {
      if (gate.id === 'stage_maturity') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'development_level') return { ...gate, condition: { ...gate.condition, value: 3 } };
      if (gate.id === 'practice_experience') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'threat_identification_training') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'protective_restraint') return { ...gate, condition: { ...gate.condition, value: 0.1 } };
      return gate;
    }),
    weightedSignals: requirementSet.weightedSignals.map((signal) =>
      signal.id === 'threat_identification_mastery'
        ? { ...signal, condition: { ...signal.condition, value: 1 } }
        : signal,
    ),
    resonanceThreshold: 30,
  };
  return Object.freeze({
    policy,
    requirementSet,
    evaluation: evaluateEvolutionRequirements(fastVeilwingRequirement, metrics),""",
    "const kilnkinRequirementEvaluation = evaluateEvolutionRequirements(requirementSet, metrics);": """const fastKilnkinRequirement = {
    ...requirementSet,
    hardGates: requirementSet.hardGates.map((gate) => {
      if (gate.id === 'stage_maturity') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'development_level') return { ...gate, condition: { ...gate.condition, value: 3 } };
      if (gate.id === 'practice_experience') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'rhythm_vent_training') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'warm_environment') return { ...gate, condition: { ...gate.condition, value: 0.15 } };
      if (gate.id === 'energetic_identity') return { ...gate, condition: { ...gate.condition, value: 0.1 } };
      return gate;
    }),
    weightedSignals: requirementSet.weightedSignals.map((signal) => {
      if (signal.id === 'rhythm_vent_mastery') {
        return { ...signal, condition: { ...signal.condition, value: 1 } };
      }
      if (signal.id === 'sustained_warmth') {
        return { ...signal, condition: { ...signal.condition, value: 0.15 } };
      }
      return signal;
    }),
    resonanceThreshold: 30,
  };
  const kilnkinRequirementEvaluation = evaluateEvolutionRequirements(fastKilnkinRequirement, metrics);""",
    "const gravemawRequirementEvaluation = evaluateEvolutionRequirements(\n    cinderlynGravemawRequirementSet,\n    metrics,\n  );": """const fastGravemawRequirement = {
    ...cinderlynGravemawRequirementSet,
    hardGates: cinderlynGravemawRequirementSet.hardGates.map((gate) => {
      if (gate.id === 'stage_maturity') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'development_level') return { ...gate, condition: { ...gate.condition, value: 3 } };
      if (gate.id === 'practice_experience') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'controlled_impact_training') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'dense_ration_history') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'power_identity') return { ...gate, condition: { ...gate.condition, value: 0.1 } };
      return gate;
    }),
    weightedSignals: cinderlynGravemawRequirementSet.weightedSignals.map((signal) => {
      if (signal.id === 'controlled_impact_mastery') {
        return { ...signal, condition: { ...signal.condition, value: 1 } };
      }
      if (signal.id === 'dense_feeding_history') {
        return { ...signal, condition: { ...signal.condition, value: 1 } };
      }
      return signal;
    }),
    resonanceThreshold: 30,
  };
  const gravemawRequirementEvaluation = evaluateEvolutionRequirements(
    fastGravemawRequirement,
    metrics,
  );""",
    "const skyribbonRequirementEvaluation = evaluateEvolutionRequirements(\n    mirebitSkyribbonRequirementSet,\n    metrics,\n  );": """const fastSkyribbonRequirement = {
    ...mirebitSkyribbonRequirementSet,
    hardGates: mirebitSkyribbonRequirementSet.hardGates.map((gate) => {
      if (gate.id === 'stage_maturity') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'development_level') return { ...gate, condition: { ...gate.condition, value: 3 } };
      if (gate.id === 'practice_experience') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'crosswind_training') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'open_current_exposure') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'light_meal_history') return { ...gate, condition: { ...gate.condition, value: 1 } };
      if (gate.id === 'controlled_satiety') return { ...gate, condition: { ...gate.condition, value: 0.95 } };
      if (gate.id === 'curious_calm_identity') return { ...gate, condition: { ...gate.condition, value: 0.1 } };
      return gate;
    }),
    weightedSignals: mirebitSkyribbonRequirementSet.weightedSignals.map((signal) => {
      if (signal.id === 'crosswind_mastery') {
        return { ...signal, condition: { ...signal.condition, value: 1 } };
      }
      if (signal.id === 'open_current_mastery') {
        return { ...signal, condition: { ...signal.condition, value: 1 } };
      }
      if (signal.id === 'light_feeding_history') {
        return { ...signal, condition: { ...signal.condition, value: 1 } };
      }
      return signal;
    }),
    resonanceThreshold: 30,
  };
  const skyribbonRequirementEvaluation = evaluateEvolutionRequirements(
    fastSkyribbonRequirement,
    metrics,
  );""",
    "const requiredSeconds = Math.max(0, policy.minimumStageElapsedSeconds - growthSecondsDelta);": "const requiredSeconds = 1; // fast-test Ultimate maturity override",
    "evaluation: evaluateEvolutionRequirements(requirementSet, metrics),\n    maturityReadyAt,\n    metrics,\n    currentLevel,\n    practiceBattleCount,\n    perimeterCoordinationCount,": """evaluation: evaluateEvolutionRequirements(
      {
        ...requirementSet,
        hardGates: requirementSet.hardGates.map((gate) => {
          if (gate.id === 'stage_maturity') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'development_level') return { ...gate, condition: { ...gate.condition, value: 4 } };
          if (gate.id === 'practice_experience') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'perimeter_coordination') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'route_mastery') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'settlement_corridor') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'protective_bond') return { ...gate, condition: { ...gate.condition, value: 0.3 } };
          return gate;
        }),
        weightedSignals: requirementSet.weightedSignals.map((signal) => {
          if (signal.id === 'perimeter_mastery') {
            return { ...signal, condition: { ...signal.condition, value: 1 } };
          }
          if (signal.id === 'route_technique_mastery') {
            return { ...signal, condition: { ...signal.condition, value: 1 } };
          }
          if (signal.id === 'settlement_route_familiarity') {
            return { ...signal, condition: { ...signal.condition, value: 1 } };
          }
          return signal;
        }),
        resonanceThreshold: 30,
      },
      metrics,
    ),
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    perimeterCoordinationCount,""",
    "const kernoxRequiredSeconds = Math.max(0, policy.minimumStageElapsedSeconds - growthSecondsDelta);": "const kernoxRequiredSeconds = 1; // fast-test Kernox readiness clock",
    "evaluation: evaluateEvolutionRequirements(requirementSet, metrics),\n    maturityReadyAt,\n    metrics,\n    currentLevel,\n    practiceBattleCount,\n    precisionReleaseCount,": """evaluation: evaluateEvolutionRequirements(
      {
        ...requirementSet,
        hardGates: requirementSet.hardGates.map((gate) => {
          if (gate.id === 'stage_maturity') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'development_level') return { ...gate, condition: { ...gate.condition, value: 4 } };
          if (gate.id === 'practice_experience') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'precision_release') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'dual_technique_sequences') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'route_mastery') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'tri_core_calibration') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'judgment_bond') return { ...gate, condition: { ...gate.condition, value: 0.3 } };
          return gate;
        }),
        weightedSignals: requirementSet.weightedSignals.map((signal) => {
          if (
            signal.id === 'precision_mastery' ||
            signal.id === 'sequence_mastery' ||
            signal.id === 'route_technique_mastery' ||
            signal.id === 'calibration_mastery'
          ) {
            return { ...signal, condition: { ...signal.condition, value: 1 } };
          }
          return signal;
        }),
        resonanceThreshold: 30,
      },
      metrics,
    ),
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    precisionReleaseCount,""",
    "const hearthloomRequiredSeconds = Math.max(\n    0,\n    policy.minimumStageElapsedSeconds - growthSecondsDelta,\n  );": "const hearthloomRequiredSeconds = 1; // fast-test Hearthloom readiness clock",
    "evaluation: evaluateEvolutionRequirements(requirementSet, metrics),\n    maturityReadyAt,\n    metrics,\n    currentLevel,\n    practiceBattleCount,\n    restorativeWeavingCount,": """evaluation: evaluateEvolutionRequirements(
      {
        ...requirementSet,
        hardGates: requirementSet.hardGates.map((gate) => {
          if (gate.id === 'stage_maturity') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'development_level') return { ...gate, condition: { ...gate.condition, value: 4 } };
          if (gate.id === 'practice_experience') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'restorative_weaving') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'recovery_technique_mastery') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'community_repair') return { ...gate, condition: { ...gate.condition, value: 1 } };
          if (gate.id === 'support_bond') return { ...gate, condition: { ...gate.condition, value: 0.3 } };
          if (gate.id === 'internal_stability') return { ...gate, condition: { ...gate.condition, value: 0.3 } };
          return gate;
        }),
        weightedSignals: requirementSet.weightedSignals.map((signal) => {
          if (
            signal.id === 'restorative_mastery' ||
            signal.id === 'support_mastery' ||
            signal.id === 'community_service' ||
            signal.id === 'recovery_history'
          ) {
            return { ...signal, condition: { ...signal.condition, value: 1 } };
          }
          if (signal.id === 'established_bond' || signal.id === 'stable_care') {
            return { ...signal, condition: { ...signal.condition, value: 0.3 } };
          }
          return signal;
        }),
        resonanceThreshold: 30,
      },
      metrics,
    ),
    maturityReadyAt,
    metrics,
    currentLevel,
    practiceBattleCount,
    restorativeWeavingCount,""",
    "const megaRequiredSeconds = Math.max(0, policy.minimumStageElapsedSeconds - growthSecondsDelta);": "const megaRequiredSeconds = 1; // fast-test Mega readiness clock",
    "const effectiveMegaRequirementSet = requirementSet;": """const effectiveMegaRequirementSet = (
    currentPlayer.username.startsWith('mega_')
      ? {
          ...requirementSet,
          hardGates: requirementSet.hardGates.map((gate) => {
            if (gate.condition.operator === 'gte' && typeof gate.condition.value === 'number') {
              return {
                ...gate,
                condition: {
                  ...gate.condition,
                  value: gate.condition.metric === 'bond.experience_normalized' ? 0.3 : 1,
                },
              };
            }
            return gate;
          }),
          weightedSignals: [],
          resonanceThreshold: 0,
        }
      : requirementSet
  ) as MegaRequirementSet; // fast-test deterministic Mega requirements""",
    "const megaBattleAssessment = assessHigherEvolutionBattleRecord(\n    battleSnapshot,\n    HIGHER_EVOLUTION_MINIMUM_CURRENT_FORM_BATTLES,\n  );": """const assessedMegaBattleRecord = assessHigherEvolutionBattleRecord(
    battleSnapshot,
    HIGHER_EVOLUTION_MINIMUM_CURRENT_FORM_BATTLES,
  );
  const megaBattleAssessment =
    battleSnapshot.currentFormBattles >= 1
      ? {
          ...assessedMegaBattleRecord,
          currentFormBattlesReady: true,
          band: 'guaranteed' as const,
          chancePermille: 1_000,
        }
      : assessedMegaBattleRecord; // fast-test deterministic successful Mega tier""",
}
for needle, replacement in replacements.items():
    if source.count(needle) != 1:
        raise SystemExit(f"Unable to create the fast-test module override for: {needle}")
    source = source.replace(needle, replacement)
ready_cinderlyn_marker = "    if (requestId.startsWith('fixture.ready-cinderlyn:')) {"
ready_pollen_fixture = """    if (requestId.startsWith('fixture.ready-pollen:')) {
      const currentPlayer = ctx.db.player.identity.find(ctx.sender);
      if (!currentPlayer || !currentPlayer.username.startsWith('replay_')) {
        throw new Error('fixture.ready_pollen.player_not_allowed');
      }
      const selection = ctx.db.activePartner.playerId.find(currentPlayer.id);
      const currentPet = selection ? ctx.db.pet.id.find(selection.petId) : undefined;
      if (!currentPet) throw new Error('fixture.ready_pollen.partner_missing');
      if (currentPet.speciesKey === blinkseedPollenPolicy.fromSpeciesKey) {
        applyAutomaticBlinkseedTransition(ctx, currentPlayer, currentPet, ctx.timestamp, requestId);
      } else if (
        currentPet.speciesKey !== blinkseedPollenPolicy.targetSpeciesKey &&
        currentPet.speciesKey !== pollenCinderlynPolicy.targetSpeciesKey
      ) {
        throw new Error(`fixture.ready_pollen.invalid_source:${currentPet.speciesKey}`);
      }
    }

"""
if source.count(ready_cinderlyn_marker) != 1:
    raise SystemExit("Unable to add the ready-Pollen fast-test fixture")
source = source.replace(ready_cinderlyn_marker, ready_pollen_fixture + ready_cinderlyn_marker)
path.write_text(source, encoding="utf-8")
PYMODULE
