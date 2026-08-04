<script setup lang="ts">
import { computed } from 'vue';

import type { JournalFamilyKey } from '../journal-presentation';

import sporelingSheet from '../../../../../../content/evolution-lines/underbloom-covenant/assets/sporeling/sporeling__spritesheet-preview__core-animation-set__v01.png?url';
import mosscapSheet from '../../../../../../content/evolution-lines/underbloom-covenant/assets/mosscap/mosscap__spritesheet-preview__core-animation-set__v01.png?url';
import lichenbackSheet from '../../../../../../content/evolution-lines/underbloom-covenant/assets/lichenback/lichenback__spritesheet-preview__core-animation-set__v01.png?url';
import rotwardSheet from '../../../../../../content/evolution-lines/underbloom-covenant/assets/rotward/rotward__spritesheet-preview__core-animation-set__v01.png?url';
import bracketuskSheet from '../../../../../../content/evolution-lines/underbloom-covenant/assets/bracketusk/bracketusk__spritesheet-preview__core-animation-set__v01.png?url';
import mycoforgerSheet from '../../../../../../content/evolution-lines/underbloom-covenant/assets/mycoforger/mycoforger__spritesheet-preview__core-animation-set__v01.png?url';

const props = withDefaults(
  defineProps<{
    speciesKey: string;
    displayName: string;
    stage: string;
    family: JournalFamilyKey;
    compact?: boolean;
    obscured?: boolean;
  }>(),
  { compact: false, obscured: false },
);

const spriteSheets: Readonly<Record<string, string>> = Object.freeze({
  'species.sporeling': sporelingSheet,
  'species.mosscap': mosscapSheet,
  'species.lichenback': lichenbackSheet,
  'species.rotward': rotwardSheet,
  'species.bracketusk': bracketuskSheet,
  'species.mycoforger': mycoforgerSheet,
});

const sheetUrl = computed(() => spriteSheets[props.speciesKey] ?? null);
const initials = computed(() =>
  props.displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase(),
);
</script>

<template>
  <div
    class="journal-portrait relative isolate overflow-hidden border"
    :class="[
      compact ? 'h-16 w-16 rounded-2xl' : 'aspect-[4/3] w-full rounded-[1.75rem]',
      family === 'underbloom'
        ? 'border-lime-900/60 bg-[#132016]'
        : 'border-cyan-950/70 bg-[#101a19]',
      obscured ? 'opacity-70' : '',
    ]"
    :aria-label="obscured ? 'Uncatalogued creature silhouette' : `${displayName} portrait`"
    role="img"
  >
    <div
      class="absolute inset-0 opacity-70"
      :class="
        family === 'underbloom'
          ? 'bg-[radial-gradient(circle_at_28%_22%,rgba(190,242,100,0.15),transparent_34%),linear-gradient(145deg,transparent_20%,rgba(63,98,18,0.18)_100%)]'
          : 'bg-[radial-gradient(circle_at_28%_22%,rgba(34,211,238,0.12),transparent_34%),linear-gradient(145deg,transparent_20%,rgba(245,158,11,0.12)_100%)]'
      "
    />

    <div
      v-if="sheetUrl && !obscured"
      class="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 scale-[1.85] bg-no-repeat [image-rendering:pixelated]"
      :style="{
        backgroundImage: `url(${sheetUrl})`,
        backgroundSize: '800% 700%',
        backgroundPosition: '0 0',
      }"
    />

    <div
      v-else
      class="absolute inset-0 flex items-center justify-center"
      :class="obscured ? 'blur-[1px]' : ''"
    >
      <div
        class="relative flex items-center justify-center rounded-[46%_54%_48%_52%/58%_45%_55%_42%] border text-lg font-black tracking-[0.15em] shadow-2xl"
        :class="[
          compact ? 'h-11 w-11' : 'h-24 w-24 sm:h-28 sm:w-28',
          family === 'underbloom'
            ? 'border-lime-300/25 bg-lime-950/80 text-lime-100/80 shadow-lime-950'
            : 'border-cyan-300/25 bg-slate-950/80 text-cyan-100/80 shadow-cyan-950',
        ]"
      >
        <span v-if="!obscured">{{ initials }}</span>
        <span v-else class="text-2xl text-stone-500">?</span>
        <span
          class="absolute -inset-3 rounded-full border border-dashed opacity-25"
          :class="family === 'underbloom' ? 'border-lime-200' : 'border-cyan-200'"
        />
      </div>
    </div>

    <span
      v-if="!compact"
      class="absolute bottom-3 left-3 rounded-full border border-white/10 bg-black/35 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-stone-300 backdrop-blur"
    >
      {{ obscured ? 'Unknown' : stage }}
    </span>
  </div>
</template>
