<script setup lang="ts">
import type { MyEvolutionTreeEdge, MyEvolutionTreeNode } from '@digital-realms/contracts';
import { computed } from 'vue';

import { buildEvolutionTreeLayout } from '../evolution-tree-layout';
import { evolutionTreeStageOrder, formatKey, type JournalFamilyKey } from '../journal-presentation';
import CreaturePortrait from './CreaturePortrait.vue';

const props = defineProps<{
  nodes: readonly MyEvolutionTreeNode[];
  edges: readonly MyEvolutionTreeEdge[];
  family: JournalFamilyKey;
  selectedSpeciesKey: string | null;
}>();

const emit = defineEmits<{
  select: [speciesKey: string];
}>();

const layout = computed(() =>
  buildEvolutionTreeLayout(props.nodes, props.edges, evolutionTreeStageOrder),
);

const incomingEdgesByNode = computed(() => {
  const result = new Map<string, MyEvolutionTreeEdge[]>();
  for (const edge of props.edges) {
    result.set(edge.targetNodeId, [...(result.get(edge.targetNodeId) ?? []), edge]);
  }
  return result;
});

function nodeHint(nodeId: string): string {
  return (
    incomingEdgesByNode.value.get(nodeId)?.find((edge) => edge.publicHint)?.publicHint ??
    'No field evidence'
  );
}

function edgeLabel(edge: MyEvolutionTreeEdge): string {
  if (edge.status === 'discovered') return `Recorded route: ${formatKey(edge.routeKey)}`;
  if (edge.status === 'hinted') return edge.publicHint ?? 'Possible route';
  return 'Unconfirmed route';
}
</script>

<template>
  <div class="mt-5">
    <div class="overflow-x-auto pb-3 [scrollbar-color:rgba(120,113,108,0.45)_transparent]">
      <div
        class="relative isolate"
        :style="{ width: `${layout.width}px`, height: `${layout.height}px` }"
        data-testid="evolution-tree"
      >
        <div
          v-for="stage in layout.stages"
          :key="stage.stage"
          class="absolute top-0 border-b border-white/10 pb-2 text-center"
          :style="{ left: `${stage.x}px`, width: `${stage.width}px` }"
        >
          <p class="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-stone-500">
            {{ stage.stage }}
          </p>
        </div>

        <div
          v-for="stage in layout.stages"
          :key="`${stage.stage}-lane`"
          aria-hidden="true"
          class="absolute bottom-0 top-10 -z-20 rounded-[1.4rem] border border-white/[0.035] bg-white/[0.012]"
          :style="{ left: `${stage.x - 6}px`, width: `${stage.width + 12}px` }"
        />

        <svg
          class="pointer-events-none absolute inset-0 -z-10 overflow-visible"
          :width="layout.width"
          :height="layout.height"
          :viewBox="`0 0 ${layout.width} ${layout.height}`"
          aria-hidden="true"
        >
          <g v-for="positionedEdge in layout.edges" :key="positionedEdge.edge.edgeId">
            <path
              :d="positionedEdge.path"
              fill="none"
              stroke="rgba(0, 0, 0, 0.62)"
              stroke-width="5"
              stroke-linecap="round"
            />
            <path
              :d="positionedEdge.path"
              fill="none"
              stroke-width="1.75"
              stroke-linecap="round"
              :stroke-dasharray="positionedEdge.edge.status === 'discovered' ? undefined : '5 5'"
              :class="
                positionedEdge.edge.status === 'discovered'
                  ? 'stroke-cyan-400/75'
                  : positionedEdge.edge.status === 'hinted'
                    ? 'stroke-amber-500/55'
                    : 'stroke-stone-700/65'
              "
            >
              <title>{{ edgeLabel(positionedEdge.edge) }}</title>
            </path>
            <circle
              :cx="positionedEdge.targetX"
              :cy="positionedEdge.targetY"
              r="2.8"
              :class="
                positionedEdge.edge.status === 'discovered'
                  ? 'fill-cyan-300/90'
                  : positionedEdge.edge.status === 'hinted'
                    ? 'fill-amber-500/70'
                    : 'fill-stone-700'
              "
            />
          </g>
        </svg>

        <template v-for="positionedNode in layout.nodes" :key="positionedNode.node.nodeId">
          <button
            v-if="positionedNode.node.speciesKey"
            type="button"
            :data-testid="`evolution-tree-node-${positionedNode.node.nodeId}`"
            class="absolute flex items-center gap-3 rounded-2xl border p-2 text-left shadow-[0_12px_28px_rgba(0,0,0,0.22)] transition hover:-translate-y-0.5 hover:border-cyan-500/60 hover:bg-cyan-950/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            :class="
              selectedSpeciesKey === positionedNode.node.speciesKey
                ? 'border-cyan-500/65 bg-cyan-950/30'
                : 'border-white/10 bg-[#101715]/95'
            "
            :style="{
              left: `${positionedNode.x}px`,
              top: `${positionedNode.y}px`,
              width: `${positionedNode.width}px`,
              height: `${positionedNode.height}px`,
            }"
            @click="emit('select', positionedNode.node.speciesKey)"
          >
            <CreaturePortrait
              compact
              :species-key="positionedNode.node.speciesKey"
              :display-name="positionedNode.node.displayName"
              :stage="positionedNode.node.stage"
              :family="family"
            />
            <span class="min-w-0 flex-1">
              <span class="block truncate text-xs font-semibold text-stone-100">
                {{ positionedNode.node.displayName }}
              </span>
              <span
                class="mt-1 block truncate text-[0.6rem] font-medium uppercase tracking-[0.12em] text-cyan-300/60"
              >
                {{ positionedNode.node.researchState ?? 'recognized' }}
              </span>
            </span>
          </button>

          <div
            v-else
            :data-testid="`evolution-tree-node-${positionedNode.node.nodeId}`"
            class="absolute flex items-center gap-3 rounded-2xl border border-dashed p-2 shadow-[0_12px_28px_rgba(0,0,0,0.16)]"
            :class="
              positionedNode.node.visibility === 'hinted'
                ? 'border-amber-700/45 bg-amber-950/15'
                : 'border-white/10 bg-[#0b110f]/90'
            "
            :style="{
              left: `${positionedNode.x}px`,
              top: `${positionedNode.y}px`,
              width: `${positionedNode.width}px`,
              height: `${positionedNode.height}px`,
            }"
            :title="nodeHint(positionedNode.node.nodeId)"
          >
            <CreaturePortrait
              compact
              obscured
              species-key="unknown"
              :display-name="positionedNode.node.displayName"
              :stage="positionedNode.node.stage"
              :family="family"
            />
            <span class="min-w-0 flex-1">
              <span class="block text-xs font-medium leading-4 text-stone-500">
                {{ positionedNode.node.displayName }}
              </span>
              <span
                class="mt-1 block truncate text-[0.58rem] uppercase tracking-[0.1em]"
                :class="
                  positionedNode.node.visibility === 'hinted'
                    ? 'text-amber-500/60'
                    : 'text-stone-700'
                "
              >
                {{ positionedNode.node.visibility === 'hinted' ? 'branch hinted' : 'undiscovered' }}
              </span>
            </span>
          </div>
        </template>
      </div>
    </div>

    <div class="mt-3 flex flex-wrap gap-2 text-[0.65rem] text-stone-500">
      <span class="rounded-full border border-cyan-800/40 bg-cyan-950/20 px-3 py-1.5">
        Solid cyan: personally recorded route
      </span>
      <span class="rounded-full border border-amber-800/35 bg-amber-950/15 px-3 py-1.5">
        Amber dashed: branch hinted by current evidence
      </span>
      <span class="rounded-full border border-white/10 bg-white/[0.025] px-3 py-1.5">
        Anonymous forms keep unrevealed species and route keys private
      </span>
    </div>
  </div>
</template>
