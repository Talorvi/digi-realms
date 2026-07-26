<script setup lang="ts">
import { computed } from 'vue';

import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const session = useSpacetimeSessionStore();

const latestBattle = computed(() => session.practiceBattles[0] ?? null);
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
    <h1 id="battle-heading" class="mt-2 text-3xl font-semibold tracking-tight">Battle</h1>
    <p class="mt-3 max-w-3xl leading-7 text-stone-600">
      Run a safe Signal Calibration duel. Completion grants partner experience but does not change
      care, persistent health, battle statistics, or evolution eligibility.
    </p>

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
          Pulseglass
          partners.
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
