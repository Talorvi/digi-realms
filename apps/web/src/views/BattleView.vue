<script setup lang="ts">
import type { PetId, TeamBattleDeploymentSlotKey } from '@digital-realms/contracts';
import { computed, ref, watch } from 'vue';

import BattleReplayHistory from '../features/battle-hub/BattleReplayHistory.vue';
import { buildBattleHistory } from '../features/battle-hub/battle-history';
import {
  defaultTeamDeploymentSlots,
  isTeamDeploymentSlotKey,
  teamDeploymentSlots,
  teamTactics,
  type TeamTacticKey,
} from '../features/battle-replay/team/team-tactics';
import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const session = useSpacetimeSessionStore();

const latestBattle = computed(() => session.practiceBattles[0] ?? null);
const latestRichBattle = computed(() => session.richPracticeBattles[0] ?? null);
const latestTeamBattle = computed(() => session.teamBattles[0] ?? null);
const battleHistory = computed(() =>
  buildBattleHistory(
    session.practiceBattles,
    session.richPracticeBattles,
    session.teamBattles,
    session.player?.playerId ?? null,
  ),
);
const latestTeamOwnSide = computed<'alpha' | 'beta'>(() => {
  const battle = latestTeamBattle.value;
  const playerId = session.player?.playerId;
  if (!battle || !playerId) return 'alpha';
  return battle.betaController === 'player' && battle.betaOwnerId === playerId ? 'beta' : 'alpha';
});
const latestTeamOpponentSide = computed<'alpha' | 'beta'>(() =>
  latestTeamOwnSide.value === 'alpha' ? 'beta' : 'alpha',
);
const practiceEncounter = computed(() => session.practiceEncounters[0] ?? null);
const partnerEligible = computed(
  () => session.activePartner?.status === 'active' && practiceEncounter.value !== null,
);
const equippedTechniqueKeys = computed(
  () => session.combatLoadout?.equippedTechniqueKeys ?? Object.freeze([]),
);
const strategyTechniqueKeys = computed(
  () => session.combatLoadout?.strategyTechniqueKeys ?? Object.freeze([]),
);
const loadoutRepairRequired = computed(
  () => session.combatLoadoutStatus?.state === 'repair_required',
);
const incompatibleTechniqueKeys = computed(
  () => session.combatLoadoutStatus?.incompatibleTechniqueKeys ?? Object.freeze([]),
);
const latestEvents = computed(() => {
  const battle = latestBattle.value;
  if (!battle) return [];
  return session.practiceBattleEvents
    .filter((event) => event.battleId === battle.id)
    .sort((left, right) => left.sequence - right.sequence);
});
const latestRichEvents = computed(() => {
  const battle = latestRichBattle.value;
  if (!battle) return [];
  return session.richPracticeBattleEvents
    .filter((event) => event.battleId === battle.id)
    .sort((left, right) => left.sequence - right.sequence);
});
const richTechniques = computed(() =>
  session.richTechniqueCatalog.filter((technique) => technique.known && technique.compatible),
);
const teamEligiblePartners = computed(() =>
  session.partnerLibrary.filter(
    (partner) =>
      partner.status === 'active' &&
      ['Rookie', 'Champion', 'Ultimate', 'Mega'].includes(partner.stage),
  ),
);
const selectedTeamPetIds = ref<PetId[]>([]);
const selectedTeamTactic = ref<TeamTacticKey>('balanced');
const teamDeploymentByPetId = ref<Record<string, TeamBattleDeploymentSlotKey>>({});
const selectedTeamDeploymentSlots = computed(() =>
  selectedTeamPetIds.value.map(
    (petId, index) => teamDeploymentByPetId.value[petId] ?? defaultTeamDeploymentSlots(4)[index]!,
  ),
);
const teamComputerCount = ref(6);
const teamOpponentUsername = ref('');
const teamChallengeFeedback = ref<string | null>(null);
const incomingTeamChallenges = computed(() =>
  session.teamBattleChallenges.filter((challenge) => challenge.direction === 'incoming'),
);
const outgoingTeamChallenges = computed(() =>
  session.teamBattleChallenges.filter((challenge) => challenge.direction === 'outgoing'),
);
const latestTeamCombatants = computed(() => {
  const battle = latestTeamBattle.value;
  if (!battle) return [];
  return session.teamBattleCombatants
    .filter((combatant) => combatant.battleId === battle.id)
    .sort(
      (left, right) =>
        left.side.localeCompare(right.side) ||
        left.ordinal - right.ordinal ||
        left.combatantId.localeCompare(right.combatantId),
    );
});
const latestOwnTeamCombatants = computed(() =>
  latestTeamCombatants.value.filter((combatant) => combatant.side === latestTeamOwnSide.value),
);
const latestOpponentTeamCombatants = computed(() =>
  latestTeamCombatants.value.filter((combatant) => combatant.side === latestTeamOpponentSide.value),
);
const latestTeamEvents = computed(() => {
  const battle = latestTeamBattle.value;
  if (!battle) return [];
  return session.teamBattleEvents
    .filter((event) => event.battleId === battle.id)
    .sort((left, right) => left.sequence - right.sequence);
});

watch(
  teamEligiblePartners,
  (partners) => {
    const eligible = new Set(partners.map((partner) => partner.petId));
    const preserved = selectedTeamPetIds.value.filter((petId) => eligible.has(petId)).slice(0, 4);
    if (preserved.length > 0) {
      selectedTeamPetIds.value = preserved;
      return;
    }
    const preferred = partners.find((partner) => partner.selected) ?? partners[0];
    selectedTeamPetIds.value = preferred ? [preferred.petId] : [];
  },
  { immediate: true },
);

watch(
  selectedTeamPetIds,
  (petIds) => {
    const next: Record<string, TeamBattleDeploymentSlotKey> = {};
    const used = new Set<TeamBattleDeploymentSlotKey>();
    const defaults = defaultTeamDeploymentSlots(4);
    petIds.forEach((petId, index) => {
      const existing = teamDeploymentByPetId.value[petId];
      if (existing && !used.has(existing)) {
        next[petId] = existing;
        used.add(existing);
        return;
      }
      const fallback =
        defaults.find((slot, offset) => offset >= index && !used.has(slot)) ??
        teamDeploymentSlots.find((slot) => !used.has(slot.key))?.key;
      if (!fallback) return;
      next[petId] = fallback;
      used.add(fallback);
    });
    teamDeploymentByPetId.value = next;
  },
  { immediate: true },
);
const latestProgressionReward = computed(() => {
  const battle = latestBattle.value;
  if (!battle) return null;
  return session.progressionEvents.find((event) => event.sourceRef === battle.id) ?? null;
});
const latestTechniqueUnlock = computed(() => {
  const reward = latestProgressionReward.value;
  if (!reward) return null;
  return (
    session.knownTechniques.find(
      (technique) => technique.source === 'level_unlock' && technique.sourceRef === reward.id,
    ) ?? null
  );
});

function techniqueName(key: unknown): string {
  if (typeof key !== 'string') return 'Technique';
  return key
    .split('.')
    .at(-1)!
    .split('_')
    .map((part) => `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`)
    .join(' ');
}

function eventText(eventJson: string): string {
  let event: Record<string, unknown>;
  try {
    event = JSON.parse(eventJson) as Record<string, unknown>;
  } catch {
    return 'A replay event could not be read.';
  }
  switch (event.kind) {
    case 'battle_started':
      return 'Practice calibration started.';
    case 'round_started':
      return `Round ${String(event.round)} began.`;
    case 'technique_used':
      return `${techniqueName(event.techniqueKey)} was used${event.hit === false ? ' and missed' : ''}.`;
    case 'damage_applied':
      return `${String(event.mitigatedDamage)} damage resolved; ${String(event.barrierAbsorbed)} absorbed by barrier.`;
    case 'barrier_changed':
      return `Barrier changed from ${String(event.before)} to ${String(event.after)}.`;
    case 'health_changed':
      return `Health changed from ${String(event.before)} to ${String(event.after)}.`;
    case 'energy_changed':
      return `Energy changed from ${String(event.before)} to ${String(event.after)}.`;
    case 'status_changed':
      return `${techniqueName(event.statusKey)} was ${String(event.change)}.`;
    case 'effect_roll':
      return `${techniqueName((event.source as { sourceKey?: string } | undefined)?.sourceKey)} effect roll ${String(event.roll)} / ${String(event.chanceBasisPoints)} ${event.succeeded === true ? 'succeeded' : 'failed'}.`;
    case 'conditional_checked':
      return `${techniqueName(event.conditionKind)} condition ${event.matched === true ? 'matched' : 'did not match'}.`;
    case 'modifier_changed':
      return `${techniqueName(event.modifierKey)} modifier was ${String(event.change)}.`;
    case 'field_changed':
      return event.fieldKey
        ? `${techniqueName(event.fieldKey)} field was ${String(event.change)} for ${String(event.remainingRounds)} rounds.`
        : `${techniqueName(event.previousFieldKey)} field expired.`;
    case 'reaction_triggered':
      return `${techniqueName(event.statusKey)} contact reaction triggered.`;
    case 'reaction_suppressed':
      return `${techniqueName(event.statusKey)} reaction stopped at the configured depth limit.`;
    case 'combatant_waited':
      return 'A combatant waited because no technique was legal.';
    case 'battle_finished':
      return event.winnerSide === null
        ? 'Practice ended at the round limit.'
        : `${event.winnerSide === 'player' ? 'Your partner' : 'The training droid'} won the practice battle.`;
    default:
      return 'A combat event was recorded.';
  }
}

function resultLabel(): string {
  const battle = latestBattle.value;
  if (!battle) return '';
  if (battle.winnerSide === 'player') return 'Practice complete — victory';
  if (battle.winnerSide === 'opponent') return 'Practice complete — training loss';
  return 'Practice complete — round limit';
}

function richResultLabel(): string {
  const battle = latestRichBattle.value;
  if (!battle) return '';
  if (battle.winnerSide === 'player') return 'Rich calibration complete — victory';
  if (battle.winnerSide === 'opponent') return 'Rich calibration complete — training loss';
  return 'Rich calibration complete — round limit';
}

function teamResultLabel(): string {
  const battle = latestTeamBattle.value;
  if (!battle) return '';
  const prefix = battle.mode === 'pvp' ? 'PvP battle complete' : 'Team practice complete';
  if (battle.winnerSide === latestTeamOwnSide.value) return `${prefix} — victory`;
  if (battle.winnerSide === latestTeamOpponentSide.value) return `${prefix} — loss`;
  return `${prefix} — round limit`;
}

function toggleTeamPartner(petId: PetId): void {
  const selected = [...selectedTeamPetIds.value];
  const index = selected.indexOf(petId);
  if (index >= 0) {
    if (selected.length === 1) return;
    selected.splice(index, 1);
  } else {
    if (selected.length >= 4) return;
    selected.push(petId);
  }
  selectedTeamPetIds.value = selected;
}

function setTeamDeploymentSlot(petId: PetId, value: string): void {
  if (!isTeamDeploymentSlotKey(value)) return;
  const current = teamDeploymentByPetId.value[petId];
  const occupant = selectedTeamPetIds.value.find(
    (candidate) => candidate !== petId && teamDeploymentByPetId.value[candidate] === value,
  );
  const next = { ...teamDeploymentByPetId.value, [petId]: value };
  if (occupant && current) next[occupant] = current;
  teamDeploymentByPetId.value = next;
}

function partnerInDeploymentSlot(slotKey: TeamBattleDeploymentSlotKey) {
  const petId = selectedTeamPetIds.value.find(
    (candidate) => teamDeploymentByPetId.value[candidate] === slotKey,
  );
  if (!petId) return null;
  return teamEligiblePartners.value.find((partner) => partner.petId === petId) ?? null;
}

function teamEventText(eventJson: string): string {
  let event: Record<string, unknown>;
  try {
    event = JSON.parse(eventJson) as Record<string, unknown>;
  } catch {
    return 'A team replay event could not be read.';
  }
  switch (event.kind) {
    case 'battle_started': {
      const battlefield =
        typeof event.battlefield === 'object' && event.battlefield !== null
          ? (event.battlefield as Record<string, unknown>)
          : null;
      const profile = String(battlefield?.profileKey ?? 'battlefield.standard')
        .replace('battlefield.', '')
        .replaceAll('_', ' ');
      const width = Number(battlefield?.widthMilliTiles ?? 12_000) / 1000;
      const height = Number(battlefield?.heightMilliTiles ?? 9_000) / 1000;
      return `${String((event.alphaCombatantIds as unknown[] | undefined)?.length ?? 0)} allies engaged ${String((event.betaCombatantIds as unknown[] | undefined)?.length ?? 0)} opponents on ${profile} ${width}×${height} around ${String((event.obstacles as unknown[] | undefined)?.length ?? 0)} terrain obstacles.`;
    }
    case 'round_started':
      return `Round ${String(event.round)} began with ${String((event.actionOrder as unknown[] | undefined)?.length ?? 0)} scheduled combatants.`;
    case 'combatant_moved':
      return `${String(event.combatantId)} moved ${String(event.distanceMilliTiles)} milli-tiles from tick ${String(event.startedAtTick ?? '?')} to ${String(event.completedAtTick ?? '?')}.`;
    case 'movement_replanned':
      return `${String(event.combatantId)} replanned its route at tick ${String(event.replannedAtTick)} after ${String(event.sourceCombatantId)} changed battlefield occupancy.`;
    case 'forced_movement_applied':
      return `${String(event.combatantId)} was moved by ${String(event.mode)} for ${String(event.actualDistanceMilliTiles)} milli-tiles at tick ${String(event.tick)}${Number(event.massAdjustedDistanceMilliTiles ?? event.requestedDistanceMilliTiles) === Number(event.requestedDistanceMilliTiles) ? '' : ` after mass ${String(event.combatantMassMilliUnits)} adjusted ${String(event.requestedDistanceMilliTiles)} to ${String(event.massAdjustedDistanceMilliTiles)}`}.`;
    case 'collision_damage_applied':
      return `${String(event.combatantId)} took ${String(event.mitigatedDamage)} collision damage after hitting ${event.obstacleId ? `${String(event.obstacleMaterialClass ?? 'terrain')} ${String(event.obstacleId)}` : 'the battlefield edge'} with ${String(event.impactDistanceMilliTiles)} milli-tiles of blocked force.`;
    case 'terrain_created':
      return `${techniqueName(event.techniqueKey)} ${event.change === 'refreshed' ? 'refreshed' : 'created'} ${String(event.fieldKey)} until round ${String(event.expiresAfterRound)}.`;
    case 'terrain_damaged':
      return `${event.source === 'collision' ? `Collision with ${String(event.collisionCombatantId)}` : techniqueName(event.techniqueKey)} dealt ${String(event.damage)} of ${String(event.rawDamage ?? event.damage)} structural damage to ${String(event.materialClass ?? 'terrain')} ${String(event.obstacleId)} after ${String(event.armourAbsorbed ?? 0)} armour absorption and ${String(10000 - Number(event.resistanceBasisPoints ?? 10000))} resistance basis points, leaving ${String(event.durabilityAfter)} durability.`;
    case 'terrain_repaired':
      return `${techniqueName(event.techniqueKey)} repaired ${String(event.materialClass ?? 'terrain')} obstacle ${String(event.obstacleId)} for ${String(event.repairedAmount)} from ${String(event.requestedAmount ?? event.repairedAmount)} requested support, leaving ${String(event.durabilityAfter)}/${String(event.maximumDurability)} durability.`;
    case 'terrain_reinforced':
      return `${techniqueName(event.techniqueKey)} reinforced ${String(event.materialClass ?? 'terrain')} obstacle ${String(event.obstacleId)} by ${String(event.addedDurability)} maximum durability from ${String(event.requestedAmount ?? event.addedDurability)} requested support, reaching ${String(event.maximumDurabilityAfter)} and ${String(event.armourClassAfter)} armour.`;
    case 'field_effect_applied':
      return event.capabilityImmunityApplied === true
        ? `${String(event.targetCombatantId)} ignored ${String(event.fieldKey)} through ${String(event.matchedImmunityCapability)} at tick ${String(event.tick)}.`
        : `${String(event.fieldKey)} ${event.effect === 'healing' ? 'restored' : 'damaged'} ${String(event.targetCombatantId)} for ${String(event.rawAmount)} at tick ${String(event.tick)}, with ${String(event.resistedAmount ?? 0)} resisted.`;
    case 'terrain_removed':
      return `${String(event.fieldKey)} was removed at tick ${String(event.tick)} (${String(event.reason)}).`;
    case 'movement_interrupted':
      return `${String(event.combatantId)} stopped moving at tick ${String(event.interruptedAtTick)} (${String(event.reason)}).`;
    case 'cast_started':
      return `${String(event.actorId)} began ${techniqueName(event.techniqueKey)} at tick ${String(event.startedAtTick)}; impact is scheduled for tick ${String(event.impactTick)}.`;
    case 'cast_interrupted':
      return `${String(event.actorId)} lost ${techniqueName(event.techniqueKey)} at tick ${String(event.interruptedAtTick)} (${String(event.reason)}).`;
    case 'projectile_launched':
      return `${String(event.actorId)} launched ${techniqueName(event.techniqueKey)} at tick ${String(event.launchedAtTick)}.`;
    case 'projectile_travelled':
      return `${techniqueName(event.techniqueKey)} travelled until tick ${String(event.completedAtTick)}.`;
    case 'projectile_collided':
      return event.targetCombatantId
        ? `${techniqueName(event.techniqueKey)} collided with ${String(event.targetCombatantId)}${event.intercepted === true ? ' and was intercepted' : ''}.`
        : event.obstacleId
          ? `${techniqueName(event.techniqueKey)} collided with terrain ${String(event.obstacleId)}.`
          : `${techniqueName(event.techniqueKey)} reached its destination without a combatant collision.`;
    case 'projectile_impacted':
      return `${techniqueName(event.techniqueKey)} impacted at tick ${String(event.tick)}.`;
    case 'technique_used':
      return `${techniqueName(event.techniqueKey)} targeted ${String((event.targetIds as unknown[] | undefined)?.length ?? 0)} combatants at tick ${String(event.impactTick ?? '?')}.`;
    case 'recovery_completed':
      return `${String(event.actorId)} completed recovery from ${techniqueName(event.techniqueKey)} at tick ${String(event.tick)}.`;
    case 'target_roll':
      return `${techniqueName(event.techniqueKey)} accuracy roll ${String(event.roll)} / ${String(event.accuracyBasisPoints)} ${event.hit === true ? 'hit' : 'missed'} ${String(event.targetId)}.`;
    case 'status_roll':
      return `${techniqueName(event.statusKey)} roll ${String(event.roll)} / ${String(event.chanceBasisPoints)} ${event.applied === true ? 'applied' : 'failed'} on ${String(event.targetId)}.`;
    case 'damage_applied':
      return `${String(event.targetCombatantId)} took ${String(event.mitigatedDamage)} damage; ${String(event.barrierAbsorbed)} was absorbed.`;
    case 'health_changed':
      return `${String(event.combatantId)} health changed from ${String(event.before)} to ${String(event.after)}.`;
    case 'barrier_changed':
      return `${String(event.combatantId)} barrier changed from ${String(event.before)} to ${String(event.after)}.`;
    case 'energy_changed':
      return `${String(event.combatantId)} energy changed from ${String(event.before)} to ${String(event.after)}.`;
    case 'status_changed':
      return `${String(event.combatantId)}: ${techniqueName(event.statusKey)} ${String(event.change)}.`;
    case 'combatant_defeated':
      return `${String(event.combatantId)} was defeated; surviving allies remain in the battle.`;
    case 'combatant_waited':
      return event.reason === 'recovering'
        ? `${String(event.combatantId)} remained in recovery while the next movement window opened.`
        : `${String(event.combatantId)} waited (${String(event.reason)}).`;
    case 'battle_finished':
      return event.winnerSide === null
        ? 'The team battle reached its round limit.'
        : `${event.winnerSide === latestTeamOwnSide.value ? 'Your roster' : 'The opposing roster'} won the team battle.`;
    default:
      return 'A team combat event was recorded.';
  }
}

function challengeStatusLabel(status: string): string {
  return status.replaceAll('_', ' ');
}

function challengeErrorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : 'The team challenge command could not be completed.';
}

async function sendTeamChallenge(): Promise<void> {
  teamChallengeFeedback.value = null;
  try {
    await session.createTeamBattleChallenge(
      teamOpponentUsername.value,
      selectedTeamPetIds.value,
      selectedTeamTactic.value,
      selectedTeamDeploymentSlots.value,
    );
    teamChallengeFeedback.value = `Challenge sent to ${teamOpponentUsername.value.trim().toLowerCase()}.`;
    teamOpponentUsername.value = '';
  } catch (error) {
    teamChallengeFeedback.value = challengeErrorMessage(error);
  }
}

async function acceptTeamChallenge(challengeId: string): Promise<void> {
  teamChallengeFeedback.value = null;
  try {
    await session.respondTeamBattleChallenge(
      challengeId,
      true,
      selectedTeamPetIds.value,
      selectedTeamTactic.value,
      selectedTeamDeploymentSlots.value,
    );
    teamChallengeFeedback.value = 'Challenge accepted and resolved with the selected roster.';
  } catch (error) {
    teamChallengeFeedback.value = challengeErrorMessage(error);
  }
}

async function declineTeamChallenge(challengeId: string): Promise<void> {
  teamChallengeFeedback.value = null;
  try {
    await session.respondTeamBattleChallenge(challengeId, false);
    teamChallengeFeedback.value = 'Challenge declined.';
  } catch (error) {
    teamChallengeFeedback.value = challengeErrorMessage(error);
  }
}

async function cancelTeamChallenge(challengeId: string): Promise<void> {
  teamChallengeFeedback.value = null;
  try {
    await session.cancelTeamBattleChallenge(challengeId);
    teamChallengeFeedback.value = 'Challenge cancelled.';
  } catch (error) {
    teamChallengeFeedback.value = challengeErrorMessage(error);
  }
}

function knownTechnique(techniqueKey: string) {
  return (
    session.partnerTechniqueAvailability.find(
      (technique) => technique.techniqueKey === techniqueKey,
    ) ??
    session.knownTechniques.find((technique) => technique.techniqueKey === techniqueKey) ??
    null
  );
}

function techniqueCanBeEquipped(techniqueKey: string): boolean {
  const technique = session.partnerTechniqueAvailability.find(
    (candidate) => candidate.techniqueKey === techniqueKey,
  );
  return (
    technique?.known === true &&
    technique.compatible &&
    technique.availabilityState !== 'dormant' &&
    technique.availabilityState !== 'format_restricted'
  );
}

function availabilityLabel(state: string): string {
  return state.replaceAll('_', ' ');
}

async function toggleTechnique(techniqueKey: string): Promise<void> {
  const equipped = [...equippedTechniqueKeys.value];
  const strategy = [...strategyTechniqueKeys.value];
  const index = equipped.indexOf(techniqueKey);
  if (index >= 0) {
    if (equipped.length === 1) return;
    equipped.splice(index, 1);
    const strategyIndex = strategy.indexOf(techniqueKey);
    if (strategyIndex >= 0) strategy.splice(strategyIndex, 1);
  } else {
    if (!techniqueCanBeEquipped(techniqueKey)) return;
    if (equipped.length >= 4) return;
    equipped.push(techniqueKey);
    strategy.push(techniqueKey);
  }
  await session.updateCombatLoadout(equipped, strategy);
}

async function moveStrategy(techniqueKey: string, direction: -1 | 1): Promise<void> {
  const strategy = [...strategyTechniqueKeys.value];
  const currentIndex = strategy.indexOf(techniqueKey);
  const targetIndex = currentIndex + direction;
  if (currentIndex < 0 || targetIndex < 0 || targetIndex >= strategy.length) return;
  [strategy[currentIndex], strategy[targetIndex]] = [
    strategy[targetIndex]!,
    strategy[currentIndex]!,
  ];
  await session.updateCombatLoadout([...equippedTechniqueKeys.value], strategy);
}
</script>

<template>
  <section aria-labelledby="battle-heading">
    <p class="text-sm font-semibold text-cyan-700">Server-authoritative practice</p>
    <h1 id="battle-heading" class="mt-2 text-3xl font-semibold tracking-tight">Battle Hub</h1>
    <p class="mt-3 max-w-3xl leading-7 text-stone-600">
      Run a safe Signal Calibration duel. Completion grants partner experience but does not change
      care, persistent health, battle statistics, or evolution eligibility.
    </p>

    <BattleReplayHistory :entries="battleHistory" />

    <div class="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <article class="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">Training</p>
        <h2 class="mt-2 text-xl font-semibold">
          {{ practiceEncounter?.displayName ?? 'Practice unavailable' }}
        </h2>
        <p class="mt-2 text-sm leading-6 text-stone-600">
          {{
            practiceEncounter?.summary ??
            'No caller-scoped practice encounter is currently available for this partner.'
          }}
        </p>

        <div v-if="session.activePartner" class="mt-5 rounded-2xl bg-stone-50 p-4 text-sm">
          <p class="font-semibold">
            {{ session.activePartner.speciesKey.replace('species.', '') }}
          </p>
          <p class="mt-1 text-stone-600">Stage: {{ session.activePartner.stage }}</p>
        </div>
        <p v-else class="mt-5 rounded-2xl bg-stone-50 p-4 text-sm text-stone-600">
          An active partner is required.
        </p>

        <button
          type="button"
          class="mt-5 w-full rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
          :disabled="
            !session.isReady ||
            !partnerEligible ||
            !practiceEncounter ||
            loadoutRepairRequired ||
            session.practiceBattleCommandPending
          "
          data-testid="start-practice-battle"
          @click="practiceEncounter && session.startPracticeBattle(practiceEncounter.encounterKey)"
        >
          {{
            session.practiceBattleCommandPending ? 'Resolving practice…' : 'Start practice battle'
          }}
        </button>
        <p v-if="!partnerEligible" class="mt-3 text-xs leading-5 text-stone-500">
          Signal Calibration currently supports eligible active Rookie, Champion, and Ultimate
          Pulseglass partners.
        </p>
        <div
          v-if="loadoutRepairRequired"
          class="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
          data-testid="combat-loadout-repair-warning"
        >
          <p class="font-semibold">Loadout repair required</p>
          <p class="mt-1 leading-6">
            This form cannot currently use
            {{ incompatibleTechniqueKeys.map(techniqueName).join(', ') }}. Unequip the dormant
            techniques before starting another battle.
          </p>
        </div>
      </article>

      <article class="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <template v-if="latestBattle">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Latest replay
              </p>
              <h2 class="mt-2 text-xl font-semibold" data-testid="practice-battle-result">
                <span class="sr-only" data-testid="practice-battle-id">{{ latestBattle.id }}</span>
                {{ resultLabel() }}
              </h2>
            </div>
            <span class="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
              {{ latestBattle.roundsCompleted }} rounds
            </span>
          </div>

          <div class="mt-5 grid gap-3 sm:grid-cols-2">
            <div class="rounded-2xl border border-stone-200 p-4">
              <p class="font-semibold">{{ latestBattle.playerDisplayName }}</p>
              <p class="mt-1 text-sm text-stone-600">
                HP {{ latestBattle.playerFinalHealth }} / {{ latestBattle.playerMaximumHealth }}
              </p>
              <p class="mt-1 text-xs text-stone-500">
                Energy {{ latestBattle.playerFinalEnergy }} · Barrier
                {{ latestBattle.playerFinalBarrier }}
              </p>
            </div>
            <div class="rounded-2xl border border-stone-200 p-4">
              <p class="font-semibold">{{ latestBattle.opponentDisplayName }}</p>
              <p class="mt-1 text-sm text-stone-600">
                HP {{ latestBattle.opponentFinalHealth }} / {{ latestBattle.opponentMaximumHealth }}
              </p>
              <p class="mt-1 text-xs text-stone-500">
                Energy {{ latestBattle.opponentFinalEnergy }} · Barrier
                {{ latestBattle.opponentFinalBarrier }}
              </p>
            </div>
          </div>

          <RouterLink
            :to="{
              name: 'battle-replay',
              params: { kind: 'practice', battleId: latestBattle.id },
            }"
            class="mt-4 block rounded-xl bg-emerald-800 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-emerald-700"
            data-testid="watch-practice-battle-replay"
          >
            Watch animated replay
          </RouterLink>

          <div
            v-if="latestProgressionReward"
            class="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4"
            data-testid="practice-progression-reward"
          >
            <p class="text-xs font-semibold uppercase tracking-wider text-amber-800">
              Partner progression
            </p>
            <p class="mt-2 font-semibold">
              +{{ latestProgressionReward.experienceDelta }} XP · Level
              {{ latestProgressionReward.levelAfter }}
            </p>
            <p class="mt-1 text-sm text-stone-600">
              {{ latestProgressionReward.rewardDisplayName }}. The reward is granted once for this
              immutable battle result.
            </p>
          </div>

          <div
            v-if="latestTechniqueUnlock"
            class="mt-4 rounded-2xl border border-cyan-200 bg-cyan-50 p-4"
            data-testid="practice-technique-unlock"
          >
            <p class="text-xs font-semibold uppercase tracking-wider text-cyan-800">
              New technique unlocked
            </p>
            <p class="mt-2 font-semibold">{{ latestTechniqueUnlock.displayName }}</p>
            <p class="mt-1 text-sm leading-6 text-stone-600">
              {{ latestTechniqueUnlock.summary }} It is now available in the partner loadout editor.
            </p>
          </div>

          <ol
            class="mt-6 max-h-[28rem] space-y-2 overflow-y-auto"
            data-testid="practice-battle-replay"
          >
            <li
              v-for="event in latestEvents"
              :key="event.id"
              class="rounded-xl bg-stone-50 px-4 py-3 text-sm leading-6 text-stone-700"
            >
              <span class="mr-2 font-mono text-xs text-stone-400">{{ event.sequence + 1 }}</span>
              {{ eventText(event.eventJson) }}
            </li>
          </ol>
        </template>
        <div v-else class="grid min-h-72 place-items-center text-center">
          <div>
            <p class="font-semibold">No practice replay yet</p>
            <p class="mt-2 max-w-md text-sm leading-6 text-stone-600">
              Complete Signal Calibration to create an immutable result and ordered event replay.
            </p>
          </div>
        </div>
      </article>
    </div>

    <section
      class="mt-6 rounded-3xl border border-violet-200 bg-violet-50/40 p-6 shadow-sm"
      data-testid="team-combat-sandbox"
      aria-labelledby="team-combat-heading"
    >
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-violet-700">
            Bounded team combat
          </p>
          <h2 id="team-combat-heading" class="mt-2 text-xl font-semibold">
            Team practice encounter
          </h2>
          <p class="mt-2 max-w-3xl text-sm leading-6 text-stone-600">
            Select up to four raising partners and face a computer horde of up to sixteen units. The
            same authoritative format supports player-owned teams up to 4v4. A player challenge only
            resolves after the opponent explicitly accepts it with their own selected roster.
          </p>
        </div>
        <span class="rounded-full bg-white px-3 py-1 text-xs font-semibold text-violet-800">
          {{ selectedTeamPetIds.length }} vs {{ teamComputerCount }}
        </span>
      </div>

      <div class="mt-6 grid gap-6 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <article class="rounded-2xl border border-violet-200 bg-white p-5">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="font-semibold">Your roster</p>
              <p class="mt-1 text-xs text-stone-500">Choose 1–4 raising combat partners.</p>
            </div>
            <span class="text-xs font-semibold text-violet-700">
              {{ selectedTeamPetIds.length }} / 4
            </span>
          </div>

          <div v-if="teamEligiblePartners.length > 0" class="mt-4 grid gap-2 sm:grid-cols-2">
            <div
              v-for="partner in teamEligiblePartners"
              :key="partner.petId"
              class="rounded-xl border p-3 transition"
              :class="
                selectedTeamPetIds.includes(partner.petId)
                  ? 'border-violet-500 bg-violet-50'
                  : 'border-stone-200 bg-white hover:border-violet-300'
              "
            >
              <button
                type="button"
                class="w-full text-left disabled:cursor-not-allowed disabled:opacity-50"
                :disabled="
                  !selectedTeamPetIds.includes(partner.petId) && selectedTeamPetIds.length >= 4
                "
                :data-testid="`team-partner-${partner.petId}`"
                @click="toggleTeamPartner(partner.petId)"
              >
                <span class="block font-semibold">
                  {{ partner.nickname ?? partner.displayName }}
                </span>
                <span class="mt-1 block text-xs text-stone-500">
                  {{ partner.stage }} · Level {{ partner.level }} ·
                  {{ selectedTeamPetIds.includes(partner.petId) ? 'selected' : 'available' }}
                </span>
              </button>
              <label
                v-if="selectedTeamPetIds.includes(partner.petId)"
                class="mt-3 block text-xs font-semibold text-stone-600"
                :for="`team-deployment-${partner.petId}`"
              >
                Starting slot
              </label>
              <select
                v-if="selectedTeamPetIds.includes(partner.petId)"
                :id="`team-deployment-${partner.petId}`"
                class="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                :value="teamDeploymentByPetId[partner.petId]"
                :data-testid="`team-deployment-${partner.petId}`"
                @change="
                  setTeamDeploymentSlot(partner.petId, ($event.target as HTMLSelectElement).value)
                "
              >
                <option v-for="slot in teamDeploymentSlots" :key="slot.key" :value="slot.key">
                  {{ slot.label }}
                </option>
              </select>
            </div>
          </div>
          <p v-else class="mt-4 rounded-xl bg-stone-50 p-4 text-sm text-stone-600">
            No raising Rookie, Champion, or Ultimate partner is available for team combat.
          </p>

          <fieldset v-if="selectedTeamPetIds.length > 0" class="mt-5">
            <legend class="text-sm font-semibold">Starting formation 4×2</legend>
            <p class="mt-1 text-xs leading-5 text-stone-500">
              Front and back ranks are authoritative battle preparation. Units may leave these slots
              after the automatic battle starts.
            </p>
            <div
              class="mt-3 grid grid-cols-4 gap-2 rounded-2xl border border-violet-200 bg-violet-950 p-3"
              data-testid="team-deployment-preview"
            >
              <div
                v-for="slot in teamDeploymentSlots"
                :key="slot.key"
                class="grid min-h-16 place-content-center rounded-xl border px-2 py-2 text-center"
                :class="
                  partnerInDeploymentSlot(slot.key)
                    ? slot.rank === 'front'
                      ? 'border-amber-300/60 bg-amber-300/15 text-amber-50'
                      : 'border-cyan-300/50 bg-cyan-300/10 text-cyan-50'
                    : 'border-white/10 bg-black/20 text-violet-300'
                "
                :data-testid="`team-deployment-slot-${slot.key}`"
              >
                <small class="text-[0.6rem] font-semibold uppercase tracking-wide opacity-70">
                  {{ slot.rank }} {{ slot.lane }}
                </small>
                <strong class="mt-1 truncate text-xs">
                  {{
                    partnerInDeploymentSlot(slot.key)?.nickname ??
                    partnerInDeploymentSlot(slot.key)?.displayName ??
                    'empty'
                  }}
                </strong>
              </div>
            </div>
          </fieldset>

          <fieldset class="mt-5">
            <legend class="text-sm font-semibold">Team tactic</legend>
            <p class="mt-1 text-xs leading-5 text-stone-500">
              Choose the overall plan. The combat AI decides technique order, targets, and movement.
            </p>
            <div class="mt-3 grid gap-2 sm:grid-cols-2" data-testid="team-tactic-selector">
              <label
                v-for="tactic in teamTactics"
                :key="tactic.key"
                class="cursor-pointer rounded-xl border p-3 transition"
                :data-testid="`team-tactic-card-${tactic.key}`"
                :class="
                  selectedTeamTactic === tactic.key
                    ? 'border-violet-500 bg-violet-50'
                    : 'border-stone-200 bg-white hover:border-violet-300'
                "
              >
                <input
                  v-model="selectedTeamTactic"
                  class="sr-only"
                  type="radio"
                  name="team-tactic"
                  :value="tactic.key"
                  :data-testid="`team-tactic-${tactic.key}`"
                />
                <span class="block text-sm font-semibold text-stone-900">{{ tactic.label }}</span>
                <span class="mt-1 block text-xs leading-5 text-stone-500">
                  {{ tactic.summary }}
                </span>
              </label>
            </div>
          </fieldset>

          <label class="mt-5 block text-sm font-semibold" for="team-computer-count">
            Computer opponents
          </label>
          <div class="mt-2 flex items-center gap-3">
            <input
              id="team-computer-count"
              v-model.number="teamComputerCount"
              class="min-w-0 flex-1 accent-violet-700"
              type="range"
              min="1"
              max="16"
              step="1"
              data-testid="team-computer-count"
            />
            <output
              for="team-computer-count"
              class="min-w-12 rounded-lg bg-violet-100 px-3 py-2 text-center text-sm font-semibold text-violet-900"
              data-testid="team-computer-count-value"
            >
              {{ teamComputerCount }}
            </output>
          </div>
          <p class="mt-2 text-xs leading-5 text-stone-500">
            Larger PvE rosters are bounded at 16 computer units and 20 total combatants.
          </p>

          <button
            type="button"
            class="mt-5 w-full rounded-xl bg-violet-800 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
            :disabled="
              !session.isReady ||
              selectedTeamPetIds.length === 0 ||
              session.teamBattleCommandPending
            "
            data-testid="start-team-practice-battle"
            @click="
              session.startTeamPracticeBattle(
                selectedTeamPetIds,
                selectedTeamTactic,
                selectedTeamDeploymentSlots,
                teamComputerCount,
              )
            "
          >
            {{
              session.teamBattleCommandPending
                ? 'Resolving team battle…'
                : `Start ${selectedTeamPetIds.length}v${teamComputerCount} practice`
            }}
          </button>
        </article>

        <article class="rounded-2xl border border-violet-200 bg-white p-5">
          <template v-if="latestTeamBattle">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-violet-700">
                  Latest team replay
                </p>
                <h3 class="mt-2 text-lg font-semibold" data-testid="team-battle-result">
                  <span class="sr-only" data-testid="team-battle-id">
                    {{ latestTeamBattle.id }}
                  </span>
                  {{ teamResultLabel() }}
                </h3>
                <p class="mt-1 text-sm text-stone-600">
                  {{ latestTeamBattle.alphaCombatantCount }} vs
                  {{ latestTeamBattle.betaCombatantCount }} ·
                  {{ latestTeamBattle.randomRollsConsumed }} deterministic rolls
                </p>
              </div>
              <span
                class="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-800"
              >
                {{ latestTeamBattle.eventCount }} timeline events
              </span>
            </div>

            <div class="mt-4 grid gap-4 md:grid-cols-2" data-testid="team-battle-roster">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Your team
                </p>
                <div class="mt-2 space-y-2">
                  <div
                    v-for="combatant in latestOwnTeamCombatants"
                    :key="combatant.id"
                    class="rounded-xl bg-stone-50 p-3 text-sm"
                    :data-testid="`team-combatant-${combatant.combatantId}`"
                  >
                    <p class="font-semibold">{{ combatant.displayName }}</p>
                    <p class="mt-1 text-xs text-stone-500">
                      HP {{ combatant.finalHealth }} / {{ combatant.maximumHealth }} ·
                      {{ combatant.defeated ? 'defeated' : 'standing' }}
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  {{ latestTeamBattle.mode === 'pvp' ? 'Opponent team' : 'Computer team' }}
                </p>
                <div class="mt-2 max-h-56 space-y-2 overflow-y-auto">
                  <div
                    v-for="combatant in latestOpponentTeamCombatants"
                    :key="combatant.id"
                    class="rounded-xl bg-stone-50 p-3 text-sm"
                    :data-testid="`team-combatant-${combatant.combatantId}`"
                  >
                    <p class="font-semibold">{{ combatant.displayName }}</p>
                    <p class="mt-1 text-xs text-stone-500">
                      HP {{ combatant.finalHealth }} / {{ combatant.maximumHealth }} ·
                      {{ combatant.defeated ? 'defeated' : 'standing' }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <RouterLink
              :to="{
                name: 'team-battle-replay',
                params: { battleId: latestTeamBattle.id },
              }"
              class="mt-4 block rounded-xl bg-violet-800 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-violet-700"
              data-testid="watch-team-battle-replay"
            >
              Watch directed team replay
            </RouterLink>

            <ol
              class="mt-5 max-h-[30rem] space-y-2 overflow-y-auto"
              data-testid="team-battle-replay"
            >
              <li
                v-for="event in latestTeamEvents"
                :key="event.id"
                class="rounded-xl bg-stone-50 px-4 py-3 text-sm leading-6 text-stone-700"
                :data-testid="`team-event-${event.kind}-${event.sequence}`"
              >
                <span class="mr-2 font-mono text-xs text-stone-400">{{ event.sequence + 1 }}</span>
                {{ teamEventText(event.eventJson) }}
              </li>
            </ol>
          </template>
          <div v-else class="grid min-h-72 place-items-center text-center">
            <div>
              <p class="font-semibold">No team replay yet</p>
              <p class="mt-2 max-w-md text-sm leading-6 text-stone-600">
                Start a bounded encounter to persist its roster, per-target outcomes, partial
                defeats, and ordered replay.
              </p>
            </div>
          </div>
        </article>
      </div>

      <div
        class="mt-6 grid gap-6 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"
        data-testid="team-pvp-challenges"
      >
        <article class="rounded-2xl border border-violet-200 bg-white p-5">
          <p class="text-xs font-semibold uppercase tracking-wider text-violet-700">
            Player battle
          </p>
          <h3 class="mt-2 text-lg font-semibold">Challenge another player</h3>
          <p class="mt-2 text-sm leading-6 text-stone-600">
            Your current 1–4 partner selection is frozen into the offer. The challenged player has
            ten minutes to accept with their own 1–4 partner roster or decline.
          </p>

          <label class="mt-5 block text-sm font-semibold" for="team-opponent-username">
            Opponent username
          </label>
          <input
            id="team-opponent-username"
            v-model="teamOpponentUsername"
            class="mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
            type="text"
            autocomplete="off"
            maxlength="32"
            placeholder="player_username"
            data-testid="team-opponent-username"
          />
          <button
            type="button"
            class="mt-4 w-full rounded-xl bg-violet-800 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
            :disabled="
              !session.isReady ||
              selectedTeamPetIds.length === 0 ||
              !teamOpponentUsername.trim() ||
              session.teamBattleChallengeCommandPending
            "
            data-testid="send-team-challenge"
            @click="sendTeamChallenge"
          >
            {{
              session.teamBattleChallengeCommandPending
                ? 'Sending challenge…'
                : `Challenge with ${selectedTeamPetIds.length} partner${selectedTeamPetIds.length === 1 ? '' : 's'}`
            }}
          </button>

          <p
            v-if="teamChallengeFeedback"
            class="mt-3 rounded-xl bg-stone-50 px-4 py-3 text-sm text-stone-700"
            data-testid="team-challenge-feedback"
          >
            {{ teamChallengeFeedback }}
          </p>
        </article>

        <article class="rounded-2xl border border-violet-200 bg-white p-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-violet-700">
                Challenge inbox
              </p>
              <h3 class="mt-2 text-lg font-semibold">Incoming and outgoing offers</h3>
            </div>
            <span class="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-800">
              {{ incomingTeamChallenges.length + outgoingTeamChallenges.length }} total
            </span>
          </div>

          <div v-if="incomingTeamChallenges.length > 0" class="mt-5">
            <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">Incoming</p>
            <div class="mt-2 space-y-3">
              <article
                v-for="challenge in incomingTeamChallenges"
                :key="challenge.id"
                class="rounded-xl border border-stone-200 p-4"
                :data-testid="`incoming-team-challenge-${challenge.id}`"
              >
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p class="font-semibold">
                      {{ challenge.challengerDisplayName }}
                      <span class="font-normal text-stone-500">
                        @{{ challenge.challengerUsername }}
                      </span>
                    </p>
                    <p class="mt-1 text-xs text-stone-500">
                      {{ challenge.challengerCombatantCount }} partner roster ·
                      {{ challengeStatusLabel(challenge.status) }}
                    </p>
                  </div>
                  <span class="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold">
                    {{ challenge.status }}
                  </span>
                </div>
                <div v-if="challenge.canAccept || challenge.canDecline" class="mt-4 flex gap-2">
                  <button
                    type="button"
                    class="flex-1 rounded-lg bg-violet-800 px-3 py-2 text-sm font-semibold text-white disabled:bg-stone-300"
                    :disabled="
                      selectedTeamPetIds.length === 0 || session.teamBattleChallengeCommandPending
                    "
                    :data-testid="`accept-team-challenge-${challenge.id}`"
                    @click="acceptTeamChallenge(challenge.id)"
                  >
                    Accept {{ selectedTeamPetIds.length }}v{{ challenge.challengerCombatantCount }}
                  </button>
                  <button
                    type="button"
                    class="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700 disabled:opacity-50"
                    :disabled="session.teamBattleChallengeCommandPending"
                    :data-testid="`decline-team-challenge-${challenge.id}`"
                    @click="declineTeamChallenge(challenge.id)"
                  >
                    Decline
                  </button>
                </div>
                <p v-else-if="challenge.battleId" class="mt-3 text-sm text-violet-800">
                  Battle resolved and available in the latest team replay.
                </p>
              </article>
            </div>
          </div>

          <div v-if="outgoingTeamChallenges.length > 0" class="mt-5">
            <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">Outgoing</p>
            <div class="mt-2 space-y-3">
              <article
                v-for="challenge in outgoingTeamChallenges"
                :key="challenge.id"
                class="rounded-xl border border-stone-200 p-4"
                :data-testid="`outgoing-team-challenge-${challenge.id}`"
              >
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p class="font-semibold">
                      {{ challenge.opponentDisplayName }}
                      <span class="font-normal text-stone-500">
                        @{{ challenge.opponentUsername }}
                      </span>
                    </p>
                    <p class="mt-1 text-xs text-stone-500">
                      {{ challenge.challengerCombatantCount }} partner roster ·
                      {{ challengeStatusLabel(challenge.status) }}
                    </p>
                  </div>
                  <button
                    v-if="challenge.canCancel"
                    type="button"
                    class="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700 disabled:opacity-50"
                    :disabled="session.teamBattleChallengeCommandPending"
                    :data-testid="`cancel-team-challenge-${challenge.id}`"
                    @click="cancelTeamChallenge(challenge.id)"
                  >
                    Cancel
                  </button>
                  <span v-else class="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold">
                    {{ challenge.status }}
                  </span>
                </div>
                <p v-if="challenge.battleId" class="mt-3 text-sm text-violet-800">
                  Battle resolved and available in the latest team replay.
                </p>
              </article>
            </div>
          </div>

          <div
            v-if="incomingTeamChallenges.length === 0 && outgoingTeamChallenges.length === 0"
            class="mt-5 rounded-xl bg-stone-50 p-5 text-center text-sm text-stone-600"
          >
            No team battle challenges yet.
          </div>
        </article>
      </div>
    </section>

    <section
      v-if="session.techniqueLibrary.length > 0"
      class="mt-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
      data-testid="technique-library"
      aria-labelledby="technique-library-heading"
    >
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Account collection
          </p>
          <h2 id="technique-library-heading" class="mt-2 text-xl font-semibold">
            Shared Technique Library
          </h2>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
            Shared techniques are unlocked once for the account. Compatible partners materialize
            their own knowledge record, while incompatible forms keep the technique safely stored in
            the library.
          </p>
        </div>
        <span class="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
          {{ session.techniqueLibrary.length }} unlocked
        </span>
      </div>

      <div class="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <article
          v-for="technique in session.techniqueLibrary"
          :key="technique.id"
          class="rounded-2xl border border-stone-200 p-4"
          :data-testid="`library-technique-${technique.techniqueKey}`"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="font-semibold">{{ technique.displayName }}</p>
              <p class="mt-1 text-xs font-semibold uppercase tracking-wider text-cyan-700">
                {{ technique.school }} · {{ technique.category }}
              </p>
            </div>
            <span
              class="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600"
            >
              {{ technique.minimumStage }}+
            </span>
          </div>
          <p class="mt-3 text-sm leading-6 text-stone-600">{{ technique.summary }}</p>
          <p class="mt-3 text-xs text-stone-500">
            {{ technique.energyCost }} Energy · {{ technique.accuracyBasisPoints / 100 }}% accuracy
            · {{ technique.cooldownRounds }} round cooldown · compatible with
            {{ technique.compatibleSpeciesCount }} implemented species
          </p>
        </article>
      </div>
    </section>

    <section
      v-if="richTechniques.length > 0"
      class="mt-6 rounded-3xl border border-cyan-200 bg-cyan-50/40 p-6 shadow-sm"
      data-testid="rich-combat-sandbox"
      aria-labelledby="rich-combat-heading"
    >
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-cyan-700">
            Combat V2 sandbox
          </p>
          <h2 id="rich-combat-heading" class="mt-2 text-xl font-semibold">
            Rich shared-technique calibration
          </h2>
          <p class="mt-2 max-w-3xl text-sm leading-6 text-stone-600">
            These account-owned techniques run through the isolated rich-effect resolver. They
            remain outside the four V1 loadout slots, grant no progression, and cannot rewrite an
            existing practice replay.
          </p>
        </div>
        <span class="rounded-full bg-white px-3 py-1 text-xs font-semibold text-cyan-800">
          {{ richTechniques.length }} compatible
        </span>
      </div>

      <div class="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <article
          v-for="technique in richTechniques"
          :key="technique.id"
          class="rounded-2xl border border-cyan-200 bg-white p-4"
          :data-testid="`rich-technique-${technique.techniqueKey}`"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="font-semibold">{{ technique.displayName }}</p>
              <p class="mt-1 text-xs font-semibold uppercase tracking-wider text-cyan-700">
                {{ technique.school }} · {{ technique.category }}
              </p>
            </div>
            <span class="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-800">
              V2
            </span>
          </div>
          <p class="mt-3 text-sm leading-6 text-stone-600">{{ technique.summary }}</p>
          <p class="mt-3 text-xs text-stone-500">
            {{ technique.energyCost }} Energy · {{ technique.accuracyBasisPoints / 100 }}% accuracy
            · {{ technique.cooldownRounds }} round cooldown ·
            {{ technique.targetPattern.replaceAll('_', ' ') }}
          </p>
          <dl class="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div v-if="technique.power !== null" class="rounded-lg bg-stone-50 px-3 py-2">
              <dt class="text-stone-500">Power</dt>
              <dd class="mt-1 font-semibold" :data-testid="`rich-power-${technique.techniqueKey}`">
                {{ technique.power }}
              </dd>
            </div>
            <div v-if="technique.barrierAmount !== null" class="rounded-lg bg-stone-50 px-3 py-2">
              <dt class="text-stone-500">Barrier</dt>
              <dd class="mt-1 font-semibold">{{ technique.barrierAmount }}</dd>
            </div>
            <div v-if="technique.statusDisplayName" class="rounded-lg bg-stone-50 px-3 py-2">
              <dt class="text-stone-500">Status</dt>
              <dd class="mt-1 font-semibold" :data-testid="`rich-status-${technique.techniqueKey}`">
                {{ technique.statusDisplayName }} ·
                {{ (technique.statusChanceBasisPoints ?? 0) / 100 }}%
              </dd>
            </div>
            <div
              v-if="technique.contactReactionStatusDisplayName"
              class="rounded-lg bg-stone-50 px-3 py-2"
            >
              <dt class="text-stone-500">On contact</dt>
              <dd class="mt-1 font-semibold">
                {{ technique.contactReactionStatusDisplayName }} ·
                {{ (technique.contactReactionChanceBasisPoints ?? 0) / 100 }}%
              </dd>
            </div>
          </dl>
          <button
            type="button"
            class="mt-4 w-full rounded-xl bg-cyan-800 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
            :disabled="!session.isReady || session.richPracticeBattleCommandPending"
            :data-testid="`start-rich-practice-${technique.techniqueKey}`"
            @click="session.startRichPracticeBattle(technique.techniqueKey)"
          >
            {{
              session.richPracticeBattleCommandPending
                ? 'Resolving rich effects…'
                : `Test ${technique.displayName}`
            }}
          </button>
        </article>
      </div>

      <article
        v-if="latestRichBattle"
        class="mt-6 rounded-2xl border border-cyan-200 bg-white p-5"
        data-testid="rich-practice-battle-result"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wider text-cyan-700">
              Latest V2 replay
            </p>
            <h3 class="mt-2 text-lg font-semibold">
              <span class="sr-only" data-testid="rich-practice-battle-id">
                {{ latestRichBattle.id }}
              </span>
              {{ richResultLabel() }}
            </h3>
            <p class="mt-1 text-sm text-stone-600">
              {{ latestRichBattle.techniqueDisplayName }} ·
              {{ latestRichBattle.randomRollsConsumed }} deterministic rolls
            </p>
          </div>
          <span class="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
            {{ latestRichBattle.roundsCompleted }} rounds
          </span>
        </div>

        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl bg-stone-50 p-4 text-sm">
            <p class="font-semibold">{{ latestRichBattle.playerDisplayName }}</p>
            <p class="mt-1 text-stone-600">
              HP {{ latestRichBattle.playerFinalHealth }} /
              {{ latestRichBattle.playerMaximumHealth }} · Barrier
              {{ latestRichBattle.playerFinalBarrier }}
            </p>
          </div>
          <div class="rounded-xl bg-stone-50 p-4 text-sm">
            <p class="font-semibold">{{ latestRichBattle.opponentDisplayName }}</p>
            <p class="mt-1 text-stone-600">
              HP {{ latestRichBattle.opponentFinalHealth }} /
              {{ latestRichBattle.opponentMaximumHealth }} · Barrier
              {{ latestRichBattle.opponentFinalBarrier }}
            </p>
          </div>
        </div>

        <RouterLink
          :to="{
            name: 'battle-replay',
            params: { kind: 'rich', battleId: latestRichBattle.id },
          }"
          class="mt-4 block rounded-xl bg-cyan-800 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-cyan-700"
          data-testid="watch-rich-battle-replay"
        >
          Watch animated replay
        </RouterLink>

        <ol
          class="mt-5 max-h-[28rem] space-y-2 overflow-y-auto"
          data-testid="rich-practice-battle-replay"
        >
          <li
            v-for="event in latestRichEvents"
            :key="event.id"
            class="rounded-xl bg-stone-50 px-4 py-3 text-sm leading-6 text-stone-700"
            :data-testid="`rich-event-${event.kind}-${event.sequence}`"
          >
            <span class="mr-2 font-mono text-xs text-stone-400">{{ event.sequence + 1 }}</span>
            {{ eventText(event.eventJson) }}
          </li>
        </ol>
      </article>
    </section>

    <section
      v-if="session.combatLoadout"
      class="mt-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
      data-testid="combat-loadout"
      aria-labelledby="combat-loadout-heading"
    >
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Partner loadout
          </p>
          <h2 id="combat-loadout-heading" class="mt-2 text-xl font-semibold">
            Four active technique slots
          </h2>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
            Equipped techniques are snapshotted into each battle. Strategy order decides which legal
            technique your partner tries first.
          </p>
        </div>
        <span
          class="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600"
          data-testid="combat-loadout-revision"
        >
          Revision {{ session.combatLoadout.revision }}
        </span>
      </div>

      <div class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div
          v-for="slotIndex in 4"
          :key="slotIndex"
          class="min-h-24 rounded-2xl border border-stone-200 p-4"
          :data-testid="`combat-loadout-slot-${slotIndex}`"
        >
          <p class="text-xs font-semibold uppercase tracking-wider text-stone-400">
            Slot {{ slotIndex }}
          </p>
          <p class="mt-2 text-sm font-semibold">
            {{
              equippedTechniqueKeys[slotIndex - 1]
                ? (knownTechnique(equippedTechniqueKeys[slotIndex - 1]!)?.displayName ??
                  'Technique')
                : 'Empty'
            }}
          </p>
        </div>
      </div>

      <div class="mt-6 grid gap-4 lg:grid-cols-2">
        <article
          v-for="technique in session.partnerTechniqueAvailability"
          :key="technique.id"
          class="rounded-2xl border border-stone-200 p-4"
          :class="technique.availabilityState === 'dormant' ? 'bg-stone-50 opacity-75' : ''"
          :data-testid="`known-technique-${technique.techniqueKey}`"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="font-semibold">{{ technique.displayName }}</p>
              <p class="mt-1 text-xs font-semibold uppercase tracking-wider text-cyan-700">
                {{ technique.techniqueKind }}
                <template v-if="technique.school"> · {{ technique.school }}</template>
                · {{ technique.category }}
              </p>
            </div>
            <span
              class="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold capitalize text-stone-600"
            >
              {{ availabilityLabel(technique.availabilityState) }}
            </span>
            <button
              type="button"
              class="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              :disabled="
                session.combatLoadoutCommandPending ||
                (!equippedTechniqueKeys.includes(technique.techniqueKey) &&
                  !techniqueCanBeEquipped(technique.techniqueKey)) ||
                (equippedTechniqueKeys.includes(technique.techniqueKey) &&
                  equippedTechniqueKeys.length === 1) ||
                (!equippedTechniqueKeys.includes(technique.techniqueKey) &&
                  equippedTechniqueKeys.length >= 4)
              "
              :data-testid="`toggle-technique-${technique.techniqueKey}`"
              @click="toggleTechnique(technique.techniqueKey)"
            >
              {{ equippedTechniqueKeys.includes(technique.techniqueKey) ? 'Unequip' : 'Equip' }}
            </button>
          </div>
          <p class="mt-3 text-sm leading-6 text-stone-600">{{ technique.summary }}</p>
          <p class="mt-2 text-xs text-stone-500">
            {{ technique.energyCost }} Energy · {{ technique.accuracyBasisPoints / 100 }}% accuracy
            · {{ technique.cooldownRounds }} round cooldown ·
            {{ technique.targetPattern.replaceAll('_', ' ') }}
          </p>
          <p
            v-if="technique.availabilityState === 'dormant'"
            class="mt-2 text-xs font-semibold text-amber-700"
          >
            Known by this individual, but incompatible with its current form.
          </p>
        </article>
      </div>

      <div class="mt-6" data-testid="combat-strategy-order">
        <p class="text-sm font-semibold">Automatic strategy order</p>
        <ol class="mt-3 space-y-2">
          <li
            v-for="(techniqueKey, index) in strategyTechniqueKeys"
            :key="techniqueKey"
            class="flex items-center justify-between gap-3 rounded-xl bg-stone-50 px-4 py-3"
            :data-testid="`strategy-technique-${techniqueKey}`"
          >
            <span class="text-sm font-semibold">
              {{ index + 1 }}.
              {{ knownTechnique(techniqueKey)?.displayName ?? techniqueName(techniqueKey) }}
            </span>
            <span class="flex gap-2">
              <button
                type="button"
                class="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-semibold disabled:opacity-30"
                :disabled="index === 0 || session.combatLoadoutCommandPending"
                :data-testid="`strategy-up-${techniqueKey}`"
                @click="moveStrategy(techniqueKey, -1)"
              >
                Earlier
              </button>
              <button
                type="button"
                class="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-semibold disabled:opacity-30"
                :disabled="
                  index === strategyTechniqueKeys.length - 1 || session.combatLoadoutCommandPending
                "
                :data-testid="`strategy-down-${techniqueKey}`"
                @click="moveStrategy(techniqueKey, 1)"
              >
                Later
              </button>
            </span>
          </li>
        </ol>
      </div>
    </section>
  </section>
</template>
