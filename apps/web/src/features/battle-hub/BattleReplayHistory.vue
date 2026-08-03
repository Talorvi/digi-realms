<script setup lang="ts">
import { computed, ref } from 'vue';

import type { BattleHistoryEntry, BattleHistoryKind } from './battle-history';

const props = defineProps<{
  entries: readonly BattleHistoryEntry[];
}>();

type HistoryFilter = 'all' | BattleHistoryKind;

const filter = ref<HistoryFilter>('all');
const query = ref('');
const visibleEntries = computed(() => {
  const normalizedQuery = query.value.trim().toLowerCase();
  return props.entries.filter(
    (entry) =>
      (filter.value === 'all' || entry.kind === filter.value) &&
      (!normalizedQuery ||
        entry.title.toLowerCase().includes(normalizedQuery) ||
        entry.subtitle.toLowerCase().includes(normalizedQuery)),
  );
});

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
}
</script>

<template>
  <section class="battle-history" aria-labelledby="battle-history-heading">
    <div class="battle-history__heading">
      <div>
        <p>Replay library</p>
        <h2 id="battle-history-heading">Battle history</h2>
        <span>Every card opens the immutable event replay used to explain its result.</span>
      </div>
      <strong>{{ entries.length }} saved</strong>
    </div>

    <div class="battle-history__tools">
      <div role="group" aria-label="Replay type">
        <button
          v-for="option in ['all', 'practice', 'rich', 'team'] as const"
          :key="option"
          type="button"
          :class="{ 'is-active': filter === option }"
          @click="filter = option"
        >
          {{
            option === 'all'
              ? 'All'
              : option === 'rich'
                ? 'Rich'
                : option === 'team'
                  ? 'Team'
                  : 'Practice'
          }}
        </button>
      </div>
      <label>
        <span class="sr-only">Search battle history</span>
        <input v-model="query" type="search" placeholder="Search opponent or encounter" />
      </label>
    </div>

    <div v-if="visibleEntries.length > 0" class="battle-history__grid">
      <RouterLink
        v-for="entry in visibleEntries"
        :key="`${entry.kind}:${entry.id}`"
        :to="{ name: entry.routeName, params: entry.routeParams }"
        class="battle-history-card"
        :data-outcome="entry.outcome"
      >
        <div class="battle-history-card__meta">
          <span>{{ entry.kind }}</span>
          <strong>{{ entry.outcome }}</strong>
        </div>
        <h3>{{ entry.title }}</h3>
        <p>{{ entry.subtitle }}</p>
        <div class="battle-history-card__footer">
          <span>{{ entry.roundsCompleted }} rounds · {{ entry.eventCount }} events</span>
          <time :datetime="entry.createdAt">{{ formatDate(entry.createdAt) }}</time>
        </div>
      </RouterLink>
    </div>

    <div v-else class="battle-history__empty">
      <strong>No matching replay</strong>
      <span>Change the filter or complete another battle.</span>
    </div>
  </section>
</template>

<style scoped>
.battle-history {
  margin-top: 2rem;
  border: 1px solid rgb(15 118 110 / 0.18);
  border-radius: 1.5rem;
  background: radial-gradient(circle at 95% 0%, rgb(13 148 136 / 0.1), transparent 30%), white;
  padding: clamp(1rem, 3vw, 1.5rem);
  box-shadow: 0 18px 45px rgb(28 25 23 / 0.06);
}

.battle-history__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.battle-history__heading p {
  color: #0f766e;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}

.battle-history__heading h2 {
  margin-top: 0.2rem;
  font-size: 1.35rem;
  font-weight: 700;
}

.battle-history__heading span {
  display: block;
  margin-top: 0.3rem;
  color: #78716c;
  font-size: 0.78rem;
}

.battle-history__heading > strong {
  border-radius: 999px;
  background: #ccfbf1;
  padding: 0.42rem 0.7rem;
  color: #115e59;
  font-size: 0.7rem;
}

.battle-history__tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1rem;
}

.battle-history__tools > div {
  display: flex;
  overflow: hidden;
  border: 1px solid #d6d3d1;
  border-radius: 0.75rem;
}

.battle-history__tools button {
  border: 0;
  background: white;
  padding: 0.5rem 0.75rem;
  color: #57534e;
  font-size: 0.72rem;
  font-weight: 700;
}

.battle-history__tools button.is-active {
  background: #0f766e;
  color: white;
}

.battle-history__tools input {
  min-width: min(19rem, 70vw);
  border: 1px solid #d6d3d1;
  border-radius: 0.75rem;
  padding: 0.55rem 0.75rem;
  font-size: 0.75rem;
}

.battle-history__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 1rem;
}

.battle-history-card {
  display: block;
  min-width: 0;
  border: 1px solid #e7e5e4;
  border-radius: 1rem;
  background: rgb(255 255 255 / 0.88);
  padding: 0.9rem;
  color: #292524;
  text-decoration: none;
  transition: 160ms ease;
}

.battle-history-card:hover {
  border-color: #5eead4;
  box-shadow: 0 12px 30px rgb(15 118 110 / 0.1);
  transform: translateY(-2px);
}

.battle-history-card[data-outcome='victory'] {
  border-left: 4px solid #059669;
}

.battle-history-card[data-outcome='defeat'] {
  border-left: 4px solid #e11d48;
}

.battle-history-card[data-outcome='draw'] {
  border-left: 4px solid #a8a29e;
}

.battle-history-card__meta,
.battle-history-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.battle-history-card__meta span,
.battle-history-card__meta strong {
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.battle-history-card__meta span {
  color: #0f766e;
}

.battle-history-card__meta strong {
  color: #78716c;
}

.battle-history-card h3 {
  margin-top: 0.55rem;
  overflow: hidden;
  font-size: 0.88rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.battle-history-card > p {
  margin-top: 0.2rem;
  overflow: hidden;
  color: #78716c;
  font-size: 0.7rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.battle-history-card__footer {
  margin-top: 0.8rem;
  color: #a8a29e;
  font-size: 0.6rem;
}

.battle-history__empty {
  display: grid;
  min-height: 9rem;
  place-content: center;
  gap: 0.25rem;
  color: #78716c;
  text-align: center;
}

.battle-history__empty strong {
  color: #44403c;
}

@media (max-width: 900px) {
  .battle-history__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 620px) {
  .battle-history__tools,
  .battle-history__tools label,
  .battle-history__tools input {
    width: 100%;
  }

  .battle-history__tools > div {
    width: 100%;
  }

  .battle-history__tools button {
    flex: 1;
    padding-inline: 0.4rem;
  }

  .battle-history__grid {
    grid-template-columns: 1fr;
  }
}
</style>
