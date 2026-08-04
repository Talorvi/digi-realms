<script setup lang="ts">
import type {
  MyDungeonOption,
  PetId,
  TeamBattleDeploymentSlotKey,
} from '@digital-realms/contracts';
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';

import {
  defaultTeamDeploymentSlots,
  isTeamDeploymentSlotKey,
  teamDeploymentSlots,
  teamTactics,
  type TeamTacticKey,
} from '../features/battle-replay/team/team-tactics';
import { useSpacetimeSessionStore } from '../stores/spacetime-session';

const session = useSpacetimeSessionStore();

const selectedDungeonKey = ref('');
const selectedPetIds = ref<PetId[]>([]);
const selectedTactic = ref<TeamTacticKey>('balanced');
const deploymentByPetId = ref<Record<string, TeamBattleDeploymentSlotKey>>({});
const feedback = ref<string | null>(null);
const nowMilliseconds = ref(Date.now());
let clockHandle: ReturnType<typeof setInterval> | null = null;

const orderedDungeons = computed(() =>
  [...session.dungeonOptions].sort((left, right) => {
    const regionOrder = [
      'region.nova_nest',
      'region.mosslight_shallows',
      'region.rootglass_ravine',
      'region.windscar_canopy',
    ];
    return (
      regionOrder.indexOf(left.regionKey) - regionOrder.indexOf(right.regionKey) ||
      left.totalFloors - right.totalFloors ||
      left.displayName.localeCompare(right.displayName)
    );
  }),
);

const selectedDungeon = computed(
  () =>
    session.dungeonOptions.find((option) => option.dungeonKey === selectedDungeonKey.value) ?? null,
);
const selectedDungeonCanEnter = computed(
  () =>
    selectedDungeon.value?.canEnter === true ||
    (selectedDungeon.value?.unlocked === true && rebuildExpired(selectedDungeon.value)),
);
const selectedFloors = computed(() =>
  session.dungeonFloors
    .filter((floor) => floor.dungeonKey === selectedDungeonKey.value)
    .sort((left, right) => left.floorOrdinal - right.floorOrdinal),
);
const currentFloor = computed(
  () => selectedFloors.value.find((floor) => floor.current) ?? selectedFloors.value[0] ?? null,
);
const latestResult = computed(
  () =>
    session.dungeonFloorResults.find((result) => result.dungeonKey === selectedDungeonKey.value) ??
    null,
);
const eligiblePartners = computed(() =>
  session.partnerLibrary.filter(
    (partner) =>
      partner.status === 'active' &&
      ['Rookie', 'Champion', 'Ultimate', 'Mega'].includes(partner.stage) &&
      (selectedDungeon.value?.difficulty !== 'tutorial' ||
        ['Rookie', 'Champion'].includes(partner.stage)),
  ),
);
const requiredRosterSize = computed(() => currentFloor.value?.playerCombatantCount ?? 0);
const selectedDeploymentSlots = computed(() =>
  selectedPetIds.value.map(
    (petId, index) => deploymentByPetId.value[petId] ?? defaultTeamDeploymentSlots(4)[index]!,
  ),
);
const canStart = computed(
  () =>
    selectedDungeonCanEnter.value &&
    currentFloor.value !== null &&
    selectedPetIds.value.length === requiredRosterSize.value &&
    selectedDeploymentSlots.value.length === requiredRosterSize.value &&
    new Set(selectedDeploymentSlots.value).size === selectedDeploymentSlots.value.length &&
    !session.dungeonCommandPending,
);

onMounted(() => {
  clockHandle = setInterval(() => {
    nowMilliseconds.value = Date.now();
  }, 30_000);
});

onUnmounted(() => {
  if (clockHandle !== null) clearInterval(clockHandle);
});

watch(
  orderedDungeons,
  (dungeons) => {
    if (dungeons.some((dungeon) => dungeon.dungeonKey === selectedDungeonKey.value)) return;
    selectedDungeonKey.value =
      dungeons.find((dungeon) => dungeon.status === 'in_progress')?.dungeonKey ??
      dungeons.find((dungeon) => dungeon.unlocked)?.dungeonKey ??
      dungeons[0]?.dungeonKey ??
      '';
  },
  { immediate: true },
);

watch(
  [eligiblePartners, requiredRosterSize, selectedDungeonKey],
  ([partners, rosterSize]) => {
    const eligible = new Set(partners.map((partner) => partner.petId));
    const preserved = selectedPetIds.value
      .filter((petId) => eligible.has(petId))
      .slice(0, rosterSize);
    const additions = partners
      .filter((partner) => !preserved.includes(partner.petId))
      .slice(0, Math.max(0, rosterSize - preserved.length))
      .map((partner) => partner.petId);
    selectedPetIds.value = [...preserved, ...additions];
    feedback.value = null;
  },
  { immediate: true },
);

watch(
  selectedPetIds,
  (petIds) => {
    const next: Record<string, TeamBattleDeploymentSlotKey> = {};
    const used = new Set<TeamBattleDeploymentSlotKey>();
    const defaults = defaultTeamDeploymentSlots(4);
    petIds.forEach((petId) => {
      const existing = deploymentByPetId.value[petId];
      if (existing && !used.has(existing)) {
        next[petId] = existing;
        used.add(existing);
        return;
      }
      const fallback =
        defaults.find((slot) => !used.has(slot)) ??
        teamDeploymentSlots.find((slot) => !used.has(slot.key))?.key;
      if (!fallback) return;
      next[petId] = fallback;
      used.add(fallback);
    });
    deploymentByPetId.value = next;
  },
  { immediate: true },
);

function togglePartner(petId: PetId): void {
  const selected = [...selectedPetIds.value];
  const index = selected.indexOf(petId);
  if (index >= 0) {
    selected.splice(index, 1);
  } else if (selected.length < requiredRosterSize.value) {
    selected.push(petId);
  }
  selectedPetIds.value = selected;
}

function setDeploymentSlot(petId: PetId, value: string): void {
  if (!isTeamDeploymentSlotKey(value)) return;
  const previous = deploymentByPetId.value[petId];
  const occupant = selectedPetIds.value.find(
    (candidate) => candidate !== petId && deploymentByPetId.value[candidate] === value,
  );
  const next = { ...deploymentByPetId.value, [petId]: value };
  if (occupant && previous) next[occupant] = previous;
  deploymentByPetId.value = next;
}

function partnerName(petId: PetId): string {
  const partner = eligiblePartners.value.find((candidate) => candidate.petId === petId);
  return partner?.nickname ?? partner?.displayName ?? 'Partner';
}

function techniqueName(key: string): string {
  return key
    .split('.')
    .at(-1)!
    .split('_')
    .map((part) => `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`)
    .join(' ');
}

function regionName(regionKey: string): string {
  return regionKey
    .replace('region.', '')
    .split('_')
    .map((part) => `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`)
    .join(' ');
}

function rewardMaterials(): string[] {
  const reward = selectedDungeon.value?.nextReward;
  if (!reward) return [];
  return [
    ['Organic Matter', reward.organicMatter],
    ['Mineral Fragments', reward.mineralFragments],
    ['Salvaged Components', reward.salvagedComponents],
    ['Medicinal Samples', reward.medicinalSamples],
    ['Living Cultures', reward.livingCultures],
    ['Anomalous Residue', reward.anomalousResidue],
  ]
    .filter((entry): entry is [string, number] => Number(entry[1]) > 0)
    .map(([name, amount]) => `${amount} ${name}`);
}

function rebuildLabel(): string {
  const readyAt = selectedDungeon.value?.rebuildReadyAt;
  if (!readyAt) return '';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(readyAt));
}

function rebuildExpired(dungeon: MyDungeonOption): boolean {
  return (
    dungeon.rebuildReadyAt !== null && Date.parse(dungeon.rebuildReadyAt) <= nowMilliseconds.value
  );
}

function dungeonStatus(dungeon: MyDungeonOption): MyDungeonOption['status'] {
  return dungeon.status === 'rebuilding' && rebuildExpired(dungeon) ? 'ready' : dungeon.status;
}

async function startFloor(): Promise<void> {
  if (!canStart.value || !selectedDungeon.value) return;
  feedback.value = null;
  try {
    await session.startDungeonFloor(
      selectedDungeon.value.dungeonKey,
      selectedPetIds.value,
      selectedTactic.value,
      selectedDeploymentSlots.value,
    );
    feedback.value = 'The floor was resolved. Progress and replay data were saved by the server.';
  } catch (error) {
    feedback.value = error instanceof Error ? error.message : 'The dungeon floor could not start.';
  }
}
</script>

<template>
  <section class="space-y-5" data-testid="dungeons-view">
    <header
      class="overflow-hidden rounded-[1.75rem] border border-emerald-900/70 bg-[radial-gradient(circle_at_85%_0%,rgba(34,197,94,0.12),transparent_32%),linear-gradient(145deg,#101b18,#07100f_58%,#050a09)] p-5 shadow-2xl shadow-black/25 lg:p-7"
    >
      <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div class="max-w-3xl">
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-300">
            First Reach · Dungeon Network
          </p>
          <h1 class="mt-3 text-3xl font-semibold tracking-tight text-stone-50 lg:text-4xl">
            Regional depths
          </h1>
          <p class="mt-3 max-w-2xl text-sm leading-6 text-stone-400">
            Inspect the complete enemy formation, rebuild your roster before every floor, and push
            the saved checkpoint. A defeat collapses the current attempt back to floor one.
          </p>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center text-xs">
          <div class="rounded-2xl border border-emerald-900/60 bg-black/25 px-4 py-3">
            <p class="text-lg font-semibold text-emerald-200">{{ orderedDungeons.length }}</p>
            <p class="mt-1 text-stone-500">Dungeons</p>
          </div>
          <div class="rounded-2xl border border-emerald-900/60 bg-black/25 px-4 py-3">
            <p class="text-lg font-semibold text-emerald-200">4v16</p>
            <p class="mt-1 text-stone-500">Maximum</p>
          </div>
          <div class="rounded-2xl border border-emerald-900/60 bg-black/25 px-4 py-3">
            <p class="text-lg font-semibold text-emerald-200">Full</p>
            <p class="mt-1 text-stone-500">Battle reset</p>
          </div>
        </div>
      </div>
    </header>

    <div class="grid gap-5 xl:grid-cols-[21rem_minmax(0,1fr)]">
      <aside class="space-y-3" aria-label="Dungeon list">
        <button
          v-for="dungeon in orderedDungeons"
          :key="dungeon.dungeonKey"
          type="button"
          class="w-full rounded-2xl border p-4 text-left transition"
          :class="[
            selectedDungeonKey === dungeon.dungeonKey
              ? 'border-emerald-500/70 bg-emerald-950/55 shadow-[0_0_24px_rgba(16,185,129,0.08)]'
              : 'border-emerald-950/80 bg-[#0b1513] hover:border-emerald-800',
            dungeon.unlocked ? '' : 'opacity-55',
          ]"
          @click="selectedDungeonKey = dungeon.dungeonKey"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <p
                class="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-emerald-400/80"
              >
                {{ regionName(dungeon.regionKey) }}
              </p>
              <h2 class="mt-1 font-semibold text-stone-100">{{ dungeon.displayName }}</h2>
            </div>
            <span
              class="rounded-full border px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider"
              :class="
                dungeonStatus(dungeon) === 'in_progress'
                  ? 'border-amber-700/70 bg-amber-950/50 text-amber-200'
                  : dungeonStatus(dungeon) === 'rebuilding'
                    ? 'border-cyan-800/70 bg-cyan-950/40 text-cyan-200'
                    : dungeonStatus(dungeon) === 'locked'
                      ? 'border-stone-700 bg-stone-900 text-stone-500'
                      : 'border-emerald-800/80 bg-emerald-950/50 text-emerald-200'
              "
            >
              {{ dungeonStatus(dungeon).replace('_', ' ') }}
            </span>
          </div>
          <div class="mt-4 flex items-center justify-between text-xs text-stone-500">
            <span>{{ dungeon.totalFloors }} floors · {{ dungeon.difficulty }}</span>
            <span v-if="dungeonStatus(dungeon) === 'in_progress'">
              Floor {{ dungeon.nextFloorOrdinal }} saved
            </span>
            <span v-else>{{ dungeon.clearCount }} clears</span>
          </div>
          <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-black/40">
            <div
              class="h-full rounded-full bg-emerald-500/70 transition-all"
              :style="{
                width: `${Math.round((dungeon.highestFloorCompleted / dungeon.totalFloors) * 100)}%`,
              }"
            />
          </div>
        </button>
      </aside>

      <div v-if="selectedDungeon" class="space-y-5">
        <article class="rounded-[1.5rem] border border-emerald-950/80 bg-[#0b1513] p-5 lg:p-6">
          <div class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div class="max-w-3xl">
              <p class="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
                {{ selectedDungeon.subtitle }}
              </p>
              <h2 class="mt-2 text-2xl font-semibold text-stone-50">
                {{ selectedDungeon.displayName }}
              </h2>
              <p class="mt-3 text-sm leading-6 text-stone-400">{{ selectedDungeon.summary }}</p>
            </div>
            <div class="min-w-52 rounded-2xl border border-emerald-900/60 bg-black/25 p-4 text-sm">
              <p class="text-xs uppercase tracking-wider text-stone-500">
                {{ selectedDungeon.firstClearCompleted ? 'Re-clear reward' : 'First-clear reward' }}
              </p>
              <p class="mt-2 font-semibold text-amber-200">
                {{ selectedDungeon.nextReward.currency }} currency ·
                {{ selectedDungeon.nextReward.partnerExperience }} XP
              </p>
              <p class="mt-2 text-xs leading-5 text-stone-500">
                {{ rewardMaterials().join(' · ') || 'No material reward' }}
              </p>
            </div>
          </div>

          <div class="mt-6 flex items-center gap-2 overflow-x-auto pb-1">
            <template v-for="floor in selectedFloors" :key="floor.id">
              <div
                class="flex min-w-24 flex-col items-center rounded-xl border px-3 py-3 text-center"
                :class="
                  floor.current
                    ? 'border-amber-500/70 bg-amber-950/35 text-amber-100'
                    : floor.completedInAttempt
                      ? 'border-emerald-700/70 bg-emerald-950/40 text-emerald-200'
                      : 'border-emerald-950 bg-black/20 text-stone-500'
                "
              >
                <span class="text-[0.65rem] uppercase tracking-wider"
                  >Floor {{ floor.floorOrdinal }}</span
                >
                <strong class="mt-1 text-sm">{{ floor.formatLabel }}</strong>
              </div>
              <span
                v-if="floor.floorOrdinal < selectedFloors.length"
                class="h-px min-w-5 bg-emerald-950"
              />
            </template>
          </div>

          <div
            v-if="!selectedDungeon.unlocked"
            class="mt-5 rounded-2xl border border-stone-800 bg-stone-950/50 p-4 text-sm text-stone-400"
          >
            {{ selectedDungeon.lockedReason }}
          </div>
          <div
            v-else-if="selectedDungeon.status === 'rebuilding' && !rebuildExpired(selectedDungeon)"
            class="mt-5 rounded-2xl border border-cyan-900/70 bg-cyan-950/30 p-4 text-sm text-cyan-100"
          >
            The dungeon is rebuilding. A new reward-bearing attempt opens {{ rebuildLabel() }}.
          </div>
        </article>

        <template v-if="currentFloor && selectedDungeonCanEnter">
          <section class="grid gap-5 2xl:grid-cols-[minmax(0,1.1fr)_minmax(24rem,0.9fr)]">
            <article class="rounded-[1.5rem] border border-rose-950/80 bg-[#160d0e] p-5 lg:p-6">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <p class="text-xs font-semibold uppercase tracking-[0.22em] text-rose-300">
                    Enemy formation · {{ currentFloor.formatLabel }}
                  </p>
                  <h3 class="mt-2 text-xl font-semibold text-stone-50">
                    Floor {{ currentFloor.floorOrdinal }} · {{ currentFloor.displayName }}
                  </h3>
                  <p class="mt-2 text-sm leading-6 text-stone-400">{{ currentFloor.summary }}</p>
                </div>
                <span
                  class="rounded-full border border-rose-800 bg-rose-950/50 px-3 py-1 text-xs text-rose-200"
                >
                  {{ currentFloor.enemyCombatantCount }} enemies
                </span>
              </div>

              <div class="mt-5 rounded-2xl border border-rose-950/80 bg-black/30 p-4">
                <p
                  class="mb-3 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-stone-500"
                >
                  Deployment preview
                </p>
                <div class="grid grid-cols-4 gap-2">
                  <div
                    v-for="enemy in currentFloor.enemies"
                    :key="`${enemy.ordinal}:${enemy.speciesKey}`"
                    class="min-h-20 rounded-xl border p-2 text-center"
                    :class="
                      enemy.boss
                        ? 'border-amber-600/70 bg-amber-950/40'
                        : 'border-rose-950 bg-rose-950/20'
                    "
                  >
                    <span class="block text-lg">{{ enemy.boss ? '◆' : '●' }}</span>
                    <span class="mt-1 block text-[0.65rem] leading-4 text-stone-300">
                      {{ enemy.displayName }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <div
                  v-for="enemy in currentFloor.enemies"
                  :key="`detail:${enemy.ordinal}:${enemy.speciesKey}`"
                  class="rounded-xl border border-rose-950/70 bg-black/25 p-3"
                >
                  <div class="flex items-start justify-between gap-2">
                    <p class="text-sm font-semibold text-stone-100">{{ enemy.displayName }}</p>
                    <span v-if="enemy.boss" class="text-[0.62rem] uppercase text-amber-300"
                      >Boss</span
                    >
                  </div>
                  <p class="mt-1 text-[0.68rem] uppercase tracking-wider text-rose-300/70">
                    {{ enemy.behaviorProfileKey }} ·
                    {{ enemy.fieldFauna ? 'Field fauna' : 'Construct' }}
                  </p>
                  <div
                    class="mt-3 grid grid-cols-4 gap-1 text-center text-[0.65rem] text-stone-500"
                  >
                    <span
                      >HP<br /><b class="text-stone-300">{{ enemy.maximumHealth }}</b></span
                    >
                    <span
                      >ATK<br /><b class="text-stone-300">{{ enemy.attack }}</b></span
                    >
                    <span
                      >DEF<br /><b class="text-stone-300">{{ enemy.defence }}</b></span
                    >
                    <span
                      >SPD<br /><b class="text-stone-300">{{ enemy.speed }}</b></span
                    >
                  </div>
                  <p class="mt-3 text-xs leading-5 text-stone-500">
                    {{ enemy.techniqueKeys.map(techniqueName).join(' · ') }}
                  </p>
                </div>
              </div>
            </article>

            <article class="rounded-[1.5rem] border border-emerald-900/70 bg-[#0d1916] p-5 lg:p-6">
              <p class="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
                Your roster · {{ requiredRosterSize }} required
              </p>
              <h3 class="mt-2 text-xl font-semibold text-stone-50">Prepare this floor</h3>
              <p class="mt-2 text-sm leading-6 text-stone-400">
                You may change partners, tactic, and formation before every floor. Every battle
                begins with refreshed battle HP, energy, cooldowns, barriers, and temporary
                statuses.
              </p>

              <div class="mt-5 grid gap-2 sm:grid-cols-2">
                <button
                  v-for="partner in eligiblePartners"
                  :key="partner.petId"
                  type="button"
                  class="rounded-xl border p-3 text-left transition"
                  :class="
                    selectedPetIds.includes(partner.petId)
                      ? 'border-emerald-500/70 bg-emerald-950/60'
                      : 'border-emerald-950 bg-black/20 hover:border-emerald-800'
                  "
                  @click="togglePartner(partner.petId)"
                >
                  <div class="flex items-center justify-between gap-2">
                    <strong class="text-sm text-stone-100">
                      {{ partner.nickname ?? partner.displayName }}
                    </strong>
                    <span class="text-xs text-stone-500">Lv. {{ partner.level }}</span>
                  </div>
                  <p class="mt-1 text-xs text-stone-500">
                    {{ partner.displayName }} · {{ partner.stage }} · {{ partner.healthStatus }}
                  </p>
                </button>
              </div>

              <div v-if="selectedPetIds.length" class="mt-5 space-y-2">
                <div
                  v-for="petId in selectedPetIds"
                  :key="petId"
                  class="flex items-center justify-between gap-3 rounded-xl border border-emerald-950 bg-black/20 p-3"
                >
                  <span class="text-sm font-medium text-stone-200">{{ partnerName(petId) }}</span>
                  <select
                    class="rounded-lg border border-emerald-900 bg-[#07100f] px-2 py-1.5 text-xs text-stone-200"
                    :value="deploymentByPetId[petId]"
                    @change="setDeploymentSlot(petId, ($event.target as HTMLSelectElement).value)"
                  >
                    <option v-for="slot in teamDeploymentSlots" :key="slot.key" :value="slot.key">
                      {{ slot.label }}
                    </option>
                  </select>
                </div>
              </div>

              <label
                class="mt-5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Team tactic
                <select
                  v-model="selectedTactic"
                  class="mt-2 w-full rounded-xl border border-emerald-900 bg-[#07100f] px-3 py-3 text-sm normal-case tracking-normal text-stone-100"
                >
                  <option v-for="tactic in teamTactics" :key="tactic.key" :value="tactic.key">
                    {{ tactic.label }} — {{ tactic.summary }}
                  </option>
                </select>
              </label>

              <button
                type="button"
                class="mt-5 w-full rounded-xl border border-emerald-500/70 bg-emerald-600 px-4 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:border-stone-700 disabled:bg-stone-800 disabled:text-stone-500"
                :disabled="!canStart"
                data-testid="start-dungeon-floor"
                @click="startFloor"
              >
                {{
                  session.dungeonCommandPending
                    ? 'Resolving floor…'
                    : `Enter floor ${currentFloor.floorOrdinal}`
                }}
              </button>
              <p class="mt-3 text-center text-xs text-stone-500">
                Victory saves floor {{ currentFloor.floorOrdinal + 1 }}. Defeat resets this dungeon.
              </p>
            </article>
          </section>
        </template>

        <article
          v-if="latestResult"
          class="rounded-[1.5rem] border p-5"
          :class="
            latestResult.won
              ? 'border-emerald-800/70 bg-emerald-950/30'
              : 'border-rose-900/70 bg-rose-950/30'
          "
        >
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
                Latest floor result
              </p>
              <h3 class="mt-1 text-lg font-semibold text-stone-100">
                {{ latestResult.won ? 'Victory recorded' : 'Attempt collapsed' }} · Floor
                {{ latestResult.floorOrdinal }}
              </h3>
              <p class="mt-2 text-sm text-stone-400">
                {{
                  latestResult.dungeonCompleted
                    ? 'The entire dungeon was cleared. Rewards were awarded and rebuilding began.'
                    : latestResult.progressReset
                      ? 'The loss reset the saved checkpoint to floor one.'
                      : `The next floor is saved and may be continued with a different roster.`
                }}
              </p>
            </div>
            <RouterLink
              :to="`/battle/replay/team/${latestResult.battleId}`"
              class="rounded-xl border border-emerald-700 px-4 py-2 text-center text-sm font-semibold text-emerald-200 transition hover:bg-emerald-950"
            >
              Watch replay
            </RouterLink>
          </div>
        </article>

        <p
          v-if="feedback"
          class="rounded-xl border border-stone-800 bg-black/20 p-3 text-sm text-stone-400"
        >
          {{ feedback }}
        </p>
      </div>
    </div>
  </section>
</template>
