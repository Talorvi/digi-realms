<script setup lang="ts">
import type {
  MyPartnerWasteItem,
  PetId,
  SanitationState,
  TerrariumBackgroundKey,
  TerrariumSlotKey,
} from '@digital-realms/contracts';
import { computed, ref } from 'vue';

import crystalHollowUrl from '../../assets/habitats/crystal-hollow.webp?url';
import frostCanopyUrl from '../../assets/habitats/frost-canopy.webp?url';
import sunscarBasinUrl from '../../assets/habitats/sunscar-basin.webp?url';
import wetlandGrottoUrl from '../../assets/habitats/wetland-grotto.webp?url';
import coolingFanUrl from '../../assets/terrarium/equipment/cooling-fan.webp?url';
import daylightPanelUrl from '../../assets/terrarium/equipment/daylight-panel.webp?url';
import deepWaterColumnUrl from '../../assets/terrarium/equipment/deep-water-column.webp?url';
import dehumidifierUrl from '../../assets/terrarium/equipment/dehumidifier.webp?url';
import dimmingCanopyUrl from '../../assets/terrarium/equipment/dimming-canopy.webp?url';
import heatLampUrl from '../../assets/terrarium/equipment/heat-lamp.webp?url';
import heatingStoneUrl from '../../assets/terrarium/equipment/heating-stone.webp?url';
import humidifierUrl from '../../assets/terrarium/equipment/humidifier.webp?url';
import pressureBubblerUrl from '../../assets/terrarium/equipment/pressure-bubbler.webp?url';
import shallowWaterBasinUrl from '../../assets/terrarium/equipment/shallow-water-basin.webp?url';
import TerrariumParticles from './TerrariumParticles.vue';

interface PartnerMetric {
  readonly label: string;
  readonly value: number;
}

interface TerrariumCondition {
  readonly key: string;
  readonly label: string;
  readonly value: number;
}

interface TerrariumDecoration {
  readonly key: string;
  readonly displayName: string;
  readonly summary: string;
}

interface TerrariumSlot {
  readonly key: TerrariumSlotKey;
  readonly displayName: string;
  readonly summary: string;
  readonly installedKey: string | null;
  readonly installedDisplayName: string | null;
  readonly decorations: readonly TerrariumDecoration[];
}

interface RaisingPartner {
  readonly petId: PetId;
  readonly displayName: string;
  readonly nickname: string | null;
  readonly stage: string;
  readonly selected: boolean;
  readonly level: number;
}

const props = defineProps<{
  readonly petId: PetId;
  readonly displayName: string;
  readonly nickname: string | null;
  readonly speciesKey: string;
  readonly stage: string;
  readonly description: string;
  readonly asleep: boolean;
  readonly stateRevision: number;
  readonly backgroundKey: TerrariumBackgroundKey;
  readonly lastStateAt: string;
  readonly metrics: readonly PartnerMetric[];
  readonly comfortDisplay: string;
  readonly comfortState: string;
  readonly comfortMilli: number;
  readonly preferenceDisplayName: string;
  readonly installedDecorationCount: number;
  readonly biologicalAgePaceDisplay: string;
  readonly sanitationState: SanitationState;
  readonly activeWasteCount: number;
  readonly hygieneDecayMultiplierMilli: number;
  readonly needsCleaning: boolean;
  readonly wasteItems: readonly MyPartnerWasteItem[];
  readonly conditions: readonly TerrariumCondition[];
  readonly slots: readonly TerrariumSlot[];
  readonly raisingPartners: readonly RaisingPartner[];
  readonly selectionPending: boolean;
  readonly environmentPending: boolean;
  readonly environmentDisabled: boolean;
  readonly errorMessage: string | null;
}>();

const emit = defineEmits<{
  (event: 'select-partner', petId: PetId): void;
  (event: 'place-decoration', slotKey: TerrariumSlotKey, decorationKey: string): void;
  (event: 'remove-decoration', slotKey: TerrariumSlotKey): void;
  (event: 'set-background', backgroundKey: TerrariumBackgroundKey): void;
}>();

const activePanel = ref<'equipment' | 'backgrounds' | 'conditions'>('equipment');

const backgrounds = [
  {
    key: 'background.wetland_grotto',
    label: 'Wetland grotto',
    url: wetlandGrottoUrl,
  },
  {
    key: 'background.crystal_hollow',
    label: 'Crystal hollow',
    url: crystalHollowUrl,
  },
  {
    key: 'background.sunscar_basin',
    label: 'Sunscar basin',
    url: sunscarBasinUrl,
  },
  {
    key: 'background.frost_canopy',
    label: 'Frost canopy',
    url: frostCanopyUrl,
  },
] as const;

const selectedBackground = computed(
  () => backgrounds.find((background) => background.key === props.backgroundKey) ?? backgrounds[0],
);
const controlAssets: Readonly<
  Record<string, { readonly url: string; readonly sceneClass: string }>
> = Object.freeze({
  'terrarium.heat_lamp': { url: heatLampUrl, sceneClass: 'heat-lamp' },
  'terrarium.heating_stone': { url: heatingStoneUrl, sceneClass: 'heating-stone' },
  'terrarium.cooling_fan': { url: coolingFanUrl, sceneClass: 'cooling-fan' },
  'terrarium.humidifier': { url: humidifierUrl, sceneClass: 'humidifier' },
  'terrarium.dehumidifier': { url: dehumidifierUrl, sceneClass: 'dehumidifier' },
  'terrarium.dimming_canopy': { url: dimmingCanopyUrl, sceneClass: 'dimming-canopy' },
  'terrarium.daylight_panel': { url: daylightPanelUrl, sceneClass: 'daylight-panel' },
  'terrarium.shallow_water_basin': {
    url: shallowWaterBasinUrl,
    sceneClass: 'shallow-water-basin',
  },
  'terrarium.deep_water_column': {
    url: deepWaterColumnUrl,
    sceneClass: 'deep-water-column',
  },
  'terrarium.pressure_bubbler': {
    url: pressureBubblerUrl,
    sceneClass: 'pressure-bubbler',
  },
});
function controlAssetFor(key: string) {
  return controlAssets[key] ?? null;
}
const installedKeys = computed(() =>
  props.slots.flatMap((slot) => (slot.installedKey ? [slot.installedKey] : [])),
);
const installedControls = computed(() =>
  props.slots.flatMap((slot) => {
    if (!slot.installedKey) return [];
    const asset = controlAssets[slot.installedKey];
    if (!asset) return [];
    return [
      Object.freeze({
        key: slot.installedKey,
        displayName: slot.installedDisplayName ?? slot.displayName,
        slot: slot.key,
        ...asset,
      }),
    ];
  }),
);
const waterLevel = computed(
  () => props.conditions.find((condition) => condition.key === 'water')?.value ?? 0,
);
const creatureClass = computed(() => {
  const species = props.speciesKey.split('.').at(-1) ?? 'partner';
  return [
    `creature--${species}`,
    props.asleep ? 'creature--asleep' : 'creature--awake',
    props.comfortState === 'distressed' || props.comfortState === 'unsettled'
      ? 'creature--uneasy'
      : 'creature--content',
    waterLevel.value >= 650 ? 'creature--aquatic' : '',
  ];
});
const sceneStyle = computed(() => ({ backgroundImage: `url(${selectedBackground.value.url})` }));
const creatureLabel = computed(() => props.nickname?.trim() || props.displayName);
const conditionIcon: Readonly<Record<string, string>> = Object.freeze({
  temperature: '♨',
  humidity: '◌',
  light: '☀',
  water: '≈',
});
const slotIcon: Readonly<Record<TerrariumSlotKey, string>> = Object.freeze({
  temperature: '♨',
  humidity: '◌',
  lighting: '☀',
  water: '≈',
});
</script>

<template>
  <!-- prettier-ignore -->
  <section class="terrarium-console" aria-labelledby="terrarium-heading" data-testid="partner-terrarium-summary">
    <header class="terrarium-hud">
      <div class="terrarium-title-lockup">
        <span class="terrarium-emblem" aria-hidden="true">✦</span>
        <div>
          <p>Personal habitat</p>
          <h2 id="terrarium-heading">Terrarium</h2>
        </div>
      </div>

      <div class="partner-lockup">
        <p class="partner-stage">{{ stage }} partner</p>
        <div class="partner-name-row">
          <h3 data-testid="partner-display-name">{{ creatureLabel }}</h3>
          <span :class="['partner-state-pill', asleep ? 'is-asleep' : '']" data-testid="partner-sleep-state">
            {{ asleep ? 'Asleep' : 'Awake' }}
          </span>
        </div>
        <p class="partner-species">{{ nickname ? displayName : description }}</p>
        <p class="sr-only" data-testid="pet-id">{{ petId }}</p>
        <p class="sr-only">Revision <span data-testid="partner-state-revision">{{ stateRevision }}</span></p>
      </div>

      <div class="comfort-lockup">
        <span class="comfort-ring" :style="{ '--comfort': `${comfortMilli / 10}%` }" aria-hidden="true">
          <span>{{ Math.round(comfortMilli / 10) }}</span>
        </span>
        <div>
          <p>Comfort</p>
          <strong data-testid="terrarium-comfort-state">{{ comfortDisplay }} · {{ comfortMilli }}/1000</strong>
        </div>
      </div>
    </header>

    <div class="raising-slots" aria-label="Raised partners">
      <button
        v-for="candidate in raisingPartners"
        :key="candidate.petId"
        type="button"
        :class="['raising-slot', candidate.selected ? 'is-selected' : '']"
        :disabled="selectionPending || candidate.selected"
        @click="emit('select-partner', candidate.petId)"
      >
        <span class="raising-avatar" aria-hidden="true">{{ candidate.displayName.slice(0, 1) }}</span>
        <span>
          <strong>{{ candidate.nickname || candidate.displayName }}</strong>
          <small>Lv. {{ candidate.level }} · {{ candidate.stage }}</small>
        </span>
      </button>
      <span v-for="slotIndex in Math.max(0, 4 - raisingPartners.length)" :key="`empty-${slotIndex}`" class="raising-slot is-empty">
        <span class="raising-avatar" aria-hidden="true">+</span>
        <span><strong>Empty habitat</strong><small>Raising slot {{ raisingPartners.length + slotIndex }}</small></span>
      </span>
    </div>

    <div class="terrarium-layout">
      <aside class="equipment-panel" aria-label="Functional equipment">
        <div class="panel-heading">
          <div>
            <p>Arrangement mode</p>
            <h3>Equipment</h3>
          </div>
          <span>{{ installedDecorationCount }}/4</span>
        </div>
        <div class="equipment-scroll">
          <article
            v-for="slot in slots"
            :key="slot.key"
            class="equipment-slot"
            :data-testid="`terrarium-slot-${slot.key}`"
          >
            <div class="equipment-slot-heading">
              <span class="slot-icon" aria-hidden="true">{{ slotIcon[slot.key] }}</span>
              <div>
                <strong>{{ slot.displayName }}</strong>
                <small :data-testid="`terrarium-installed-${slot.key}`">{{ slot.installedDisplayName ?? 'Empty slot' }}</small>
              </div>
              <button
                v-if="slot.installedKey"
                type="button"
                class="remove-equipment"
                :disabled="environmentDisabled"
                :data-testid="`terrarium-remove-${slot.key}`"
                :aria-label="`Remove ${slot.installedDisplayName}`"
                @click="emit('remove-decoration', slot.key)"
              >
                ×
              </button>
            </div>
            <div class="equipment-options">
              <button
                v-for="decoration in slot.decorations"
                :key="decoration.key"
                type="button"
                :class="['equipment-option', slot.installedKey === decoration.key ? 'is-installed' : '']"
                :disabled="environmentDisabled || slot.installedKey === decoration.key"
                :data-testid="`terrarium-place-${decoration.key}`"
                :title="decoration.summary"
                @click="emit('place-decoration', slot.key, decoration.key)"
              >
                <img
                  v-if="controlAssetFor(decoration.key)"
                  :src="controlAssetFor(decoration.key)?.url ?? ''"
                  alt=""
                  class="equipment-option-image"
                />
                <span class="equipment-option-copy">
                  <strong>{{ decoration.displayName }}</strong>
                  <small>{{ decoration.summary }}</small>
                </span>
              </button>
            </div>
          </article>
        </div>
      </aside>

      <div class="terrarium-stage-wrap">
        <div class="terrarium-glass">
          <div class="terrarium-scene" :style="sceneStyle">
            <div class="scene-vignette" aria-hidden="true"></div>
            <TerrariumParticles :background-key="backgroundKey" />
            <img
              v-for="control in installedControls"
              :key="control.key"
              :src="control.url"
              :alt="control.displayName"
              :class="['scene-control', `scene-control--${control.slot}`, `scene-control--${control.sceneClass}`]"
            />
            <div v-if="waterLevel >= 500" class="scene-water" :style="{ opacity: Math.min(0.92, waterLevel / 1000) }" aria-hidden="true"></div>

            <span
              v-for="item in wasteItems"
              :key="item.id"
              :class="[
                'scene-waste',
                `scene-waste--${item.freshness}`,
                `scene-waste--variant-${item.visualVariant % 4}`,
              ]"
              :style="{
                left: `${item.positionXMilli / 10}%`,
                top: `${item.positionYMilli / 10}%`,
              }"
              :title="`${item.displayName} · ${item.freshness}`"
              :data-testid="`terrarium-waste-${item.sequence}`"
              :aria-label="`${item.displayName}, ${item.freshness}`"
            >
              <span aria-hidden="true"></span>
            </span>

            <div class="scene-status-strip">
              <span>{{ selectedBackground.label }}</span>
              <span>{{ installedKeys.length }} active objects</span>
              <span>{{ new Date(lastStateAt).toLocaleTimeString() }}</span>
            </div>

            <dl class="scene-metrics">
              <div v-for="metric in metrics" :key="metric.label">
                <dt>{{ metric.label }}</dt>
                <dd :data-testid="`partner-${metric.label.toLowerCase()}`">{{ metric.value }}</dd>
                <span aria-hidden="true"><span :style="{ width: `${metric.value / 10}%` }"></span></span>
              </div>
            </dl>

            <div class="creature-anchor" :class="creatureClass" :aria-label="`${creatureLabel} in its terrarium`">
              <span class="creature-shadow" aria-hidden="true"></span>
              <div class="creature-tail" aria-hidden="true"></div>
              <div class="creature-body" aria-hidden="true"><span class="creature-core"></span></div>
              <div class="creature-head" aria-hidden="true">
                <span class="creature-ear ear-left"></span><span class="creature-ear ear-right"></span>
                <span class="creature-eye eye-left"></span><span class="creature-eye eye-right"></span>
                <span class="creature-mouth"></span>
              </div>
              <span v-if="asleep" class="sleep-particle" aria-hidden="true">z</span>
              <strong>{{ creatureLabel }}</strong>
            </div>

            <div class="scene-hint">
              <span class="scene-hint-dot" aria-hidden="true"></span>
              Sprite motion reacts to sleep, water, and comfort.
            </div>
          </div>
        </div>

        <div class="quick-actions" aria-label="Habitat actions">
          <a href="#food-heading"><span aria-hidden="true">◈</span><strong>Feed</strong><small>Choose a meal</small></a>
          <a href="#training-heading"><span aria-hidden="true">✦</span><strong>Train</strong><small>Start minigame</small></a>
          <a href="#partner-care-actions"><span aria-hidden="true">✋</span><strong>Care</strong><small>Clean or rest</small></a>
          <button type="button" @click="activePanel = 'conditions'"><span aria-hidden="true">◎</span><strong>Inspect</strong><small>Open conditions</small></button>
        </div>
      </div>

      <aside class="conditions-panel" aria-label="Terrarium conditions">
        <div class="panel-heading">
          <div><p>Live environment</p><h3>Conditions</h3></div>
          <span :class="`comfort-${comfortState}`">●</span>
        </div>
        <dl class="condition-list">
          <div v-for="condition in conditions" :key="condition.key" :data-testid="`terrarium-condition-${condition.key}`">
            <dt><span aria-hidden="true">{{ conditionIcon[condition.key] ?? '•' }}</span>{{ condition.label }}</dt>
            <dd>{{ Math.round(condition.value / 10) }}%</dd>
            <span class="condition-track" aria-hidden="true"><span :style="{ width: `${condition.value / 10}%` }"></span></span>
          </div>
        </dl>
        <dl class="environment-facts">
          <div><dt>Species preference</dt><dd data-testid="terrarium-preference">{{ preferenceDisplayName }}</dd></div>
          <div><dt>Functional objects</dt><dd data-testid="terrarium-decoration-count">{{ installedDecorationCount }} / 4</dd></div>
          <div>
            <dt>Sanitation</dt>
            <dd data-testid="terrarium-sanitation-state">
              {{ sanitationState }} · {{ activeWasteCount }} remains
            </dd>
          </div>
          <div>
            <dt>Hygiene pressure</dt>
            <dd data-testid="terrarium-sanitation-hygiene-rate">
              {{ Math.round(hygieneDecayMultiplierMilli / 10) }}% decay rate
            </dd>
          </div>
          <div><dt>Longevity influence</dt><dd data-testid="terrarium-age-rate">{{ biologicalAgePaceDisplay }}</dd></div>
        </dl>
        <p v-if="needsCleaning" class="sanitation-warning" data-testid="terrarium-needs-cleaning">
          Wash the partner to clean both the creature and its terrarium. Sanitation does not create a Care Mistake.
        </p>
        <p v-if="environmentPending" class="saving-state">Synchronizing habitat…</p>
        <p v-if="errorMessage" class="error-state" role="alert" data-testid="environment-error">{{ errorMessage }}</p>
      </aside>
    </div>

    <div class="terrarium-dock">
      <div class="dock-tabs" role="tablist" aria-label="Terrarium tools">
        <button type="button" :class="{ 'is-active': activePanel === 'equipment' }" @click="activePanel = 'equipment'">⚙ <span>Equipment</span></button>
        <button type="button" :class="{ 'is-active': activePanel === 'backgrounds' }" data-testid="terrarium-tab-backgrounds" @click="activePanel = 'backgrounds'">▧ <span>Background</span></button>
        <button type="button" :class="{ 'is-active': activePanel === 'conditions' }" @click="activePanel = 'conditions'">◎ <span>Conditions</span></button>
      </div>
      <div v-if="activePanel === 'backgrounds'" class="background-picker">
        <button
          v-for="background in backgrounds"
          :key="background.key"
          type="button"
          :class="['background-card', backgroundKey === background.key ? 'is-selected' : '']"
          :disabled="environmentDisabled || backgroundKey === background.key"
          :data-testid="`terrarium-background-${background.key}`"
          :aria-pressed="backgroundKey === background.key"
          @click="emit('set-background', background.key)"
        >
          <img :src="background.url" alt="" />
          <span>{{ background.label }}</span>
        </button>
      </div>
      <div v-else-if="activePanel === 'conditions'" class="mobile-condition-summary">
        <span v-for="condition in conditions" :key="condition.key"><strong>{{ conditionIcon[condition.key] }} {{ condition.label }}</strong>{{ Math.round(condition.value / 10) }}%</span>
      </div>
      <p v-else class="dock-help">Select a functional object on the left. Each category accepts one active object and is resolved by the server.</p>
    </div>
  </section>
</template>

<!-- prettier-ignore -->
<style scoped>
.terrarium-console {
  --panel: rgba(8, 17, 20, 0.92);
  --panel-soft: rgba(13, 27, 28, 0.82);
  --line: rgba(201, 191, 137, 0.24);
  --gold: #d8c786;
  --cyan: #6ce0d4;
  overflow: hidden;
  border: 1px solid rgba(153, 136, 82, 0.48);
  border-radius: 1.65rem;
  background: linear-gradient(145deg, #111b18, #070d0e 65%);
  color: #f5f1dc;
  box-shadow: 0 28px 70px rgba(6, 14, 13, 0.32), inset 0 0 0 1px rgba(255, 255, 255, 0.025);
}
.terrarium-hud { display: grid; grid-template-columns: minmax(12rem, .8fr) minmax(18rem, 1.45fr) minmax(13rem, .75fr); align-items: center; gap: 1rem; min-height: 6.5rem; padding: 1rem 1.25rem; border-bottom: 1px solid var(--line); background: radial-gradient(circle at 50% 0, rgba(53, 112, 94, .26), transparent 48%), rgba(5, 11, 12, .9); }
.terrarium-title-lockup, .comfort-lockup, .partner-name-row { display: flex; align-items: center; gap: .8rem; }
.terrarium-emblem { display: grid; place-items: center; width: 3.45rem; aspect-ratio: 1; border: 1px solid rgba(216, 199, 134, .54); border-radius: 50%; background: radial-gradient(circle, #456f3b, #16271b 68%); color: #d8e790; box-shadow: 0 0 28px rgba(130, 201, 115, .2); font-size: 1.25rem; }
.terrarium-title-lockup p, .partner-stage, .comfort-lockup p, .panel-heading p { margin: 0; color: #89a69f; font-size: .63rem; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; }
.terrarium-title-lockup h2 { margin: .18rem 0 0; font-family: Georgia, serif; font-size: 1.55rem; letter-spacing: .06em; }
.partner-lockup { min-width: 0; padding: .75rem 1.2rem; border-inline: 1px solid var(--line); text-align: center; }
.partner-name-row { justify-content: center; }
.partner-name-row h3 { margin: .18rem 0 0; overflow: hidden; font-family: Georgia, serif; font-size: clamp(1.5rem, 3vw, 2.15rem); text-overflow: ellipsis; white-space: nowrap; }
.partner-state-pill { border: 1px solid rgba(108, 224, 212, .28); border-radius: 999px; background: rgba(54, 134, 123, .16); padding: .28rem .58rem; color: #a7efe8; font-size: .68rem; font-weight: 800; }
.partner-state-pill.is-asleep { border-color: rgba(168, 157, 255, .34); background: rgba(90, 76, 150, .2); color: #d7d1ff; }
.partner-species { margin: .35rem auto 0; max-width: 43rem; overflow: hidden; color: #9fb1ad; font-size: .78rem; text-overflow: ellipsis; white-space: nowrap; }
.comfort-lockup { justify-content: flex-end; }
.comfort-lockup strong { display: block; margin-top: .2rem; font-size: .78rem; }
.comfort-ring { --comfort: 50%; display: grid; place-items: center; width: 3.25rem; aspect-ratio: 1; border-radius: 50%; background: conic-gradient(#85d365 var(--comfort), rgba(255,255,255,.08) 0); box-shadow: 0 0 22px rgba(94, 192, 113, .16); }
.comfort-ring::before { content: ''; grid-area: 1/1; width: 2.55rem; aspect-ratio: 1; border-radius: 50%; background: #10191a; }
.comfort-ring span { z-index: 1; grid-area: 1/1; font-size: .8rem; font-weight: 900; }
.raising-slots { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .55rem; padding: .65rem 1rem; border-bottom: 1px solid var(--line); background: rgba(9, 18, 18, .8); }
.raising-slot { display: flex; align-items: center; gap: .55rem; min-width: 0; border: 1px solid rgba(255,255,255,.07); border-radius: .9rem; background: rgba(255,255,255,.025); padding: .48rem .65rem; color: #cbd5d1; text-align: left; transition: .18s ease; }
button.raising-slot:hover:not(:disabled) { border-color: rgba(108,224,212,.45); background: rgba(108,224,212,.08); }
.raising-slot.is-selected { border-color: rgba(132,208,112,.52); background: rgba(86,139,72,.16); color: #f6f7de; }
.raising-slot.is-empty { opacity: .45; }
.raising-avatar { display: grid; flex: 0 0 auto; place-items: center; width: 2rem; aspect-ratio: 1; border-radius: .65rem; background: linear-gradient(145deg, #325b4d, #182924); color: #cbefc5; font-family: Georgia, serif; font-weight: 900; }
.raising-slot span:last-child { min-width: 0; }
.raising-slot strong, .raising-slot small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.raising-slot strong { font-size: .74rem; }
.raising-slot small { margin-top: .12rem; color: #788f89; font-size: .61rem; }
.terrarium-layout { display: grid; grid-template-columns: minmax(14rem, 18rem) minmax(0, 1fr) minmax(13rem, 16rem); min-height: 39rem; }
.equipment-panel, .conditions-panel { min-width: 0; background: var(--panel); }
.equipment-panel { border-right: 1px solid var(--line); }
.conditions-panel { border-left: 1px solid var(--line); padding-bottom: 1rem; }
.panel-heading { display: flex; align-items: center; justify-content: space-between; min-height: 4rem; padding: .9rem 1rem; border-bottom: 1px solid var(--line); }
.panel-heading h3 { margin: .15rem 0 0; font-size: .98rem; }
.panel-heading > span { color: var(--gold); font-size: .78rem; font-weight: 900; }
.equipment-scroll { max-height: 35rem; overflow: auto; padding: .7rem; scrollbar-color: rgba(108,224,212,.24) transparent; scrollbar-width: thin; }
.equipment-slot { margin-bottom: .65rem; border: 1px solid rgba(255,255,255,.07); border-radius: .9rem; background: rgba(255,255,255,.025); padding: .65rem; }
.equipment-slot-heading { display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: center; gap: .55rem; }
.slot-icon { display: grid; place-items: center; width: 2rem; aspect-ratio: 1; border-radius: .6rem; background: rgba(108,224,212,.09); color: var(--cyan); }
.equipment-slot-heading strong, .equipment-slot-heading small { display: block; }
.equipment-slot-heading strong { font-size: .73rem; }
.equipment-slot-heading small { margin-top: .12rem; overflow: hidden; color: #7f9690; font-size: .61rem; text-overflow: ellipsis; white-space: nowrap; }
.remove-equipment { width: 1.7rem; aspect-ratio: 1; border: 1px solid rgba(255,255,255,.12); border-radius: .5rem; background: transparent; color: #aebbb7; }
.equipment-options { display: grid; gap: .35rem; margin-top: .55rem; }
.equipment-option { display:grid; grid-template-columns:3.35rem minmax(0,1fr); align-items:center; gap:.55rem; width: 100%; border: 1px solid transparent; border-radius: .65rem; background: rgba(255,255,255,.035); padding: .35rem .48rem; color: #c7d1cd; text-align: left; transition: .16s ease; }
.equipment-option:hover:not(:disabled) { border-color: rgba(108,224,212,.32); background: rgba(108,224,212,.07); }
.equipment-option.is-installed { border-color: rgba(128,207,104,.45); background: rgba(91,151,72,.12); color: #edffdf; }
.equipment-option-image { width:3.35rem; height:3.35rem; object-fit:contain; filter:drop-shadow(0 .35rem .4rem rgba(0,0,0,.32)); }
.equipment-option-copy, .equipment-option-copy small { display: block; min-width:0; }
.equipment-option-copy strong { display:block; font-size: .68rem; font-weight: 800; }
.equipment-option-copy small { display: -webkit-box; margin-top: .18rem; overflow: hidden; color: #748983; font-size: .57rem; line-height: 1.35; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.terrarium-stage-wrap { display: flex; min-width: 0; flex-direction: column; background: #071011; }
.terrarium-glass { flex: 1; min-height: 31rem; padding: .75rem; background: linear-gradient(180deg, rgba(255,255,255,.04), transparent); }
.terrarium-scene { position: relative; height: 100%; min-height: 31rem; overflow: hidden; border: 1px solid rgba(155, 229, 218, .2); border-radius: 2.2rem; background-position: center; background-size: cover; box-shadow: inset 0 0 75px rgba(3, 12, 14, .76), inset 0 0 0 8px rgba(129, 198, 187, .03); isolation: isolate; }
.scene-vignette { position: absolute; inset: 0; z-index: 8; pointer-events: none; background: radial-gradient(circle at 50% 45%, transparent 35%, rgba(2,7,8,.72) 112%), linear-gradient(180deg, rgba(159,233,221,.06), transparent 18%, transparent 75%, rgba(0,0,0,.42)); }
.scene-status-strip { position: absolute; z-index: 12; top: 1rem; left: 1rem; display: flex; flex-wrap: wrap; gap: .4rem; }
.scene-status-strip span { border: 1px solid rgba(255,255,255,.12); border-radius: 999px; background: rgba(4,10,12,.63); padding: .32rem .56rem; color: #c7d6d2; font-size: .6rem; backdrop-filter: blur(8px); }
.scene-metrics { position:absolute; z-index:12; top:3.65rem; right:1rem; display:grid; width:min(12rem,32%); gap:.38rem; margin:0; border:1px solid rgba(255,255,255,.1); border-radius:.8rem; background:rgba(3,10,11,.54); padding:.55rem; backdrop-filter:blur(7px); }
.scene-metrics > div { display:grid; grid-template-columns:1fr auto; gap:.18rem .5rem; align-items:center; }.scene-metrics dt { color:#9db0aa; font-size:.54rem; letter-spacing:.06em; text-transform:uppercase; }.scene-metrics dd { margin:0; color:#f0f5e9; font-size:.62rem; font-weight:900; }.scene-metrics > div > span { grid-column:1/-1; height:.18rem; overflow:hidden; border-radius:999px; background:rgba(255,255,255,.08); }.scene-metrics > div > span > span { display:block; height:100%; border-radius:inherit; background:linear-gradient(90deg,#4baeb1,#94d278); }
.scene-control { position:absolute; z-index:var(--scene-control-z,6); top:var(--scene-control-top,auto); right:var(--scene-control-right,auto); bottom:var(--scene-control-bottom,auto); left:var(--scene-control-left,auto); width:var(--scene-control-width); height:var(--scene-control-height); pointer-events:none; object-fit:contain; object-position:var(--scene-control-object-position,center); opacity:var(--scene-control-opacity,1); filter:drop-shadow(0 1.1rem 1.1rem rgba(0,0,0,.42)); transform:scale(var(--scene-control-scale,1)); transform-origin:var(--scene-control-origin,50% 100%); }
.scene-control--heat-lamp { --scene-control-placement:ceiling; --scene-control-top:-4%; --scene-control-left:2%; --scene-control-width:34%; --scene-control-height:48%; --scene-control-object-position:top left; --scene-control-origin:50% 0; }
.scene-control--heating-stone { --scene-control-placement:ground; --scene-control-right:8%; --scene-control-bottom:8%; --scene-control-width:29%; --scene-control-height:27%; }
.scene-control--cooling-fan { --scene-control-placement:ground; --scene-control-top:22%; --scene-control-right:2%; --scene-control-width:25%; --scene-control-height:39%; }
.scene-control--humidifier, .scene-control--dehumidifier { --scene-control-placement:ground; --scene-control-right:3%; --scene-control-bottom:9%; --scene-control-width:23%; --scene-control-height:32%; }
.scene-control--dimming-canopy { --scene-control-placement:ground; --scene-control-left:1%; --scene-control-bottom:8%; --scene-control-width:35%; --scene-control-height:37%; }
.scene-control--daylight-panel { --scene-control-placement:ceiling; --scene-control-top:-13%; --scene-control-left:25%; --scene-control-width:50%; --scene-control-height:47%; --scene-control-object-position:top center; --scene-control-origin:50% 0; --scene-control-z:5; --scene-control-opacity:.96; }
.scene-control--shallow-water-basin { --scene-control-placement:ground; --scene-control-right:2%; --scene-control-bottom:-2%; --scene-control-width:42%; --scene-control-height:31%; }
.scene-control--pressure-bubbler { --scene-control-placement:water; --scene-control-right:2%; --scene-control-bottom:-2%; --scene-control-width:42%; --scene-control-height:31%; }
.scene-control--deep-water-column { --scene-control-placement:water; --scene-control-right:0; --scene-control-bottom:-2%; --scene-control-width:44%; --scene-control-height:42%; }
.scene-water { position: absolute; z-index: 2; right: -6%; bottom: -8%; width: 58%; height: 31%; border-radius: 55% 0 0; background: radial-gradient(ellipse at 50% 0, rgba(107,236,226,.52), rgba(13,80,91,.84) 45%, rgba(4,32,45,.96)); box-shadow: inset 0 8px 14px rgba(185,255,246,.16); }
.scene-waste { position:absolute; z-index:7; width:1.55rem; height:1rem; pointer-events:auto; transform:translate(-50%,-50%); filter:drop-shadow(0 .28rem .22rem rgba(0,0,0,.45)); }
.scene-waste > span { display:block; position:relative; width:100%; height:100%; border:1px solid rgba(62,46,28,.42); border-radius:48% 58% 44% 55%; background:radial-gradient(circle at 34% 28%,#9c8b62 0 9%,#67583b 31%,#3d3528 72%); box-shadow:inset -.18rem -.22rem .28rem rgba(18,15,11,.38); transform:rotate(-5deg); }
.scene-waste > span::before,.scene-waste > span::after { content:''; position:absolute; border-radius:50%; background:inherit; box-shadow:inherit; }
.scene-waste > span::before { width:.68rem; height:.58rem; top:-.24rem; left:.24rem; }
.scene-waste > span::after { width:.5rem; height:.42rem; top:-.36rem; right:.22rem; }
.scene-waste--stale { opacity:.9; filter:drop-shadow(0 .28rem .22rem rgba(0,0,0,.5)) saturate(.72); }
.scene-waste--decomposing { opacity:.8; filter:drop-shadow(0 .28rem .22rem rgba(0,0,0,.55)) saturate(.45); }
.scene-waste--decomposing::after { content:''; position:absolute; inset:-.45rem; border-radius:50%; background:radial-gradient(circle,rgba(129,155,92,.18),transparent 67%); animation:waste-haze 2.8s ease-in-out infinite; }
.scene-waste--variant-1 { transform:translate(-50%,-50%) scale(.88) rotate(9deg); }
.scene-waste--variant-2 { transform:translate(-50%,-50%) scale(1.12) rotate(-12deg); }
.scene-waste--variant-3 { transform:translate(-50%,-50%) scale(.96) rotate(18deg); }
.creature-anchor { --creature-a: #8dd5b7; --creature-b: #385b5d; --creature-c: #d9f5be; position: absolute; z-index: 10; bottom: 12%; left: 44%; width: 9rem; height: 9rem; transform-origin: 50% 100%; animation: creature-idle 3.8s ease-in-out infinite; }
.creature-anchor > strong { position: absolute; top: calc(100% + .25rem); left: 50%; transform: translateX(-50%); border: 1px solid rgba(255,255,255,.12); border-radius: 999px; background: rgba(3,10,11,.68); padding: .25rem .55rem; color: #eef8ed; font-size: .65rem; white-space: nowrap; backdrop-filter: blur(5px); }
.creature-shadow { position: absolute; right: 8%; bottom: .3rem; left: 8%; height: 1.35rem; border-radius: 50%; background: rgba(0,0,0,.43); filter: blur(5px); }
.creature-body { position: absolute; bottom: 1.1rem; left: 2.35rem; width: 5.3rem; height: 4.3rem; border: .3rem solid rgba(14,36,34,.38); border-radius: 50% 50% 42% 42%; background: linear-gradient(145deg, var(--creature-c), var(--creature-a) 55%, var(--creature-b)); box-shadow: inset -.65rem -.5rem 1.1rem rgba(14,35,39,.24), 0 1rem 1.8rem rgba(0,0,0,.25); }
.creature-core { position: absolute; right: 1.45rem; bottom: .65rem; width: 1.25rem; aspect-ratio: 1; border-radius: 50%; background: #ffd978; box-shadow: 0 0 18px rgba(255,195,82,.8); }
.creature-head { position: absolute; top: .7rem; left: 1.3rem; width: 5.8rem; height: 5.1rem; border: .28rem solid rgba(14,36,34,.38); border-radius: 50% 52% 46% 48%; background: linear-gradient(145deg, #f0f6cf, var(--creature-a) 68%, var(--creature-b)); box-shadow: inset -.55rem -.45rem 1rem rgba(14,35,39,.2); }
.creature-ear { position: absolute; z-index: -1; top: -.8rem; width: 2.25rem; height: 3.2rem; border: .22rem solid rgba(14,36,34,.35); background: linear-gradient(var(--creature-c), var(--creature-b)); }
.ear-left { left: -.8rem; border-radius: 85% 20% 70% 25%; transform: rotate(-34deg); }
.ear-right { right: -.8rem; border-radius: 20% 85% 25% 70%; transform: rotate(34deg); }
.creature-eye { position: absolute; top: 2rem; width: 1.15rem; height: 1.38rem; border: .2rem solid #d9f7f2; border-radius: 50%; background: #101d2d; box-shadow: inset 0 0 0 .23rem #347e8f; }
.eye-left { left: 1rem; }.eye-right { right: 1rem; }
.creature-mouth { position: absolute; top: 3.75rem; left: 2.55rem; width: .8rem; height: .3rem; border-bottom: .14rem solid #29423d; border-radius: 50%; }
.creature-tail { position: absolute; z-index: -1; right: -.25rem; bottom: 1.65rem; width: 4.2rem; height: 2rem; border: .3rem solid rgba(14,36,34,.34); border-radius: 20% 90% 70% 30%; background: linear-gradient(90deg, var(--creature-a), var(--creature-b)); transform: rotate(16deg); transform-origin: 0 50%; animation: tail 2.8s ease-in-out infinite; }
.creature--cinderlyn { --creature-a:#e79658; --creature-b:#522e2b; --creature-c:#f3d48a; }.creature--mirebit { --creature-a:#779e72; --creature-b:#3f5353; --creature-c:#c5d890; }.creature--rampartusk { --creature-a:#b9794e; --creature-b:#453a36; --creature-c:#e8c27c; }.creature--patchmire { --creature-a:#8fa77b; --creature-b:#4f5260; --creature-c:#ddd89b; }.creature--tidecoil { --creature-a:#58aab0; --creature-b:#29495c; --creature-c:#a7e4cf; }.creature--veilwing { --creature-a:#8c8bb5; --creature-b:#393a5d; --creature-c:#cdd3e7; }.creature--kilnkin { --creature-a:#d8834e; --creature-b:#5d3430; --creature-c:#efc56b; }.creature--gravemaw { --creature-a:#9b6952; --creature-b:#43342f; --creature-c:#d2a56b; }.creature--skyribbon { --creature-a:#78b8c8; --creature-b:#42577a; --creature-c:#d0e8d6; }.creature--bastiora { --creature-a:#a28b64; --creature-b:#394a47; --creature-c:#e5d59c; }.creature--kernox { --creature-a:#a65d57; --creature-b:#403443; --creature-c:#e2b378; }.creature--hearthloom { --creature-a:#76a68e; --creature-b:#3e4c48; --creature-c:#d7dca8; }
.creature--asleep { animation: creature-sleep 4.8s ease-in-out infinite; }.creature--asleep .creature-eye { height: .25rem; top: 2.75rem; border: 0; border-bottom: .18rem solid #21342f; border-radius: 50%; background: transparent; box-shadow: none; }.creature--uneasy { animation: creature-uneasy .38s ease-in-out infinite alternate; }.creature--aquatic:not(.creature--asleep) { animation-name: creature-aquatic; }
.sleep-particle { position: absolute; top: -.5rem; right: .4rem; color: #d8d2ff; font: 900 1.25rem Georgia, serif; animation: sleep-z 2.8s ease-in-out infinite; }
.scene-hint { position: absolute; z-index: 12; right: 1rem; bottom: 1rem; display: flex; align-items: center; gap: .4rem; border: 1px solid rgba(255,255,255,.1); border-radius: 999px; background: rgba(3,10,11,.58); padding: .35rem .6rem; color: #a9bbb6; font-size: .58rem; backdrop-filter: blur(6px); }
.scene-hint-dot { width: .42rem; aspect-ratio: 1; border-radius: 50%; background: #8dd76d; box-shadow: 0 0 9px #8dd76d; }
.quick-actions { display: grid; grid-template-columns: repeat(4, 1fr); gap: .45rem; min-height: 5.8rem; padding: .65rem; border-top: 1px solid var(--line); background: rgba(7,14,15,.92); }
.quick-actions a, .quick-actions button { display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto auto; column-gap: .55rem; align-content: center; border: 1px solid rgba(255,255,255,.07); border-radius: .85rem; background: rgba(255,255,255,.025); padding: .52rem .62rem; color: #d3ded9; text-align: left; text-decoration: none; }
.quick-actions a:hover, .quick-actions button:hover { border-color: rgba(108,224,212,.3); background: rgba(108,224,212,.06); }
.quick-actions > * > span { grid-row: 1/3; align-self: center; color: var(--cyan); font-size: 1.05rem; }.quick-actions strong { font-size: .7rem; }.quick-actions small { color: #728882; font-size: .56rem; }
.condition-list, .environment-facts { margin: 0; padding: .75rem; }
.condition-list > div { display: grid; grid-template-columns: 1fr auto; gap: .35rem .7rem; padding: .72rem 0; border-bottom: 1px solid rgba(255,255,255,.06); }
.condition-list dt { display: flex; align-items: center; gap: .45rem; color: #9dafaa; font-size: .67rem; }.condition-list dt span { color: var(--cyan); font-size: .85rem; }.condition-list dd { margin: 0; font-size: .75rem; font-weight: 900; }
.condition-track { grid-column: 1/-1; height: .3rem; overflow: hidden; border-radius: 999px; background: rgba(255,255,255,.07); }.condition-track span { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #2d9fb0, #70d8ab); box-shadow: 0 0 8px rgba(90,218,193,.32); }
.environment-facts { display: grid; gap: .55rem; padding-top: 0; }.environment-facts > div { border: 1px solid rgba(255,255,255,.06); border-radius: .72rem; background: rgba(255,255,255,.025); padding: .65rem; }.environment-facts dt { color: #718680; font-size: .58rem; text-transform: uppercase; }.environment-facts dd { margin: .25rem 0 0; font-size: .66rem; font-weight: 800; line-height: 1.35; }
.comfort-thriving, .comfort-comfortable { color: #8ed46f !important; }.comfort-unsettled { color: #f2c65f !important; }.comfort-distressed { color: #f17565 !important; }
.saving-state, .error-state, .sanitation-warning { margin: .45rem .75rem 0; border-radius: .7rem; padding: .6rem; font-size: .64rem; }.saving-state { background: rgba(68,165,143,.12); color: #8ce0cf; }.error-state { background: rgba(181,66,66,.14); color: #ffaaa1; }.sanitation-warning { border:1px solid rgba(216,199,134,.18); background:rgba(145,119,57,.12); color:#e6d89b; line-height:1.45; }
.terrarium-dock { border-top: 1px solid var(--line); background: #080f10; }
.dock-tabs { display: flex; justify-content: center; gap: .35rem; padding: .55rem; }.dock-tabs button { border: 1px solid transparent; border-radius: .75rem; background: transparent; padding: .5rem .8rem; color: #748883; font-size: .67rem; font-weight: 800; }.dock-tabs button.is-active { border-color: rgba(108,224,212,.22); background: rgba(108,224,212,.08); color: #b7f3eb; }.dock-tabs span { margin-left: .28rem; }
.background-picker { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: .55rem; padding: 0 .8rem .8rem; }.background-card { position: relative; min-height: 5.3rem; overflow: hidden; border: 1px solid rgba(255,255,255,.08); border-radius: .75rem; background: #111; padding: 0; }.background-card img { width: 100%; height: 100%; min-height: 5.3rem; object-fit: cover; opacity: .7; }.background-card span { position: absolute; inset: auto .35rem .35rem; border-radius: .45rem; background: rgba(3,8,9,.7); padding: .26rem; color: #e4eee9; font-size: .59rem; font-weight: 800; }.background-card.is-selected { border-color: #88d56e; box-shadow: 0 0 0 1px #88d56e, 0 0 18px rgba(112,196,91,.18); }
.mobile-condition-summary { display: none; }.dock-help { margin: 0; padding: 0 .8rem .8rem; color: #758984; font-size: .65rem; text-align: center; }
@keyframes creature-idle { 0%,100% { transform:translateY(0) rotate(-1deg); } 50% { transform:translateY(-.35rem) rotate(1deg); } } @keyframes creature-aquatic { 0%,100% { transform:translateY(0) rotate(-2deg); } 50% { transform:translateY(-.7rem) rotate(2deg); } } @keyframes creature-sleep { 0%,100% { transform:scaleY(.92) translateY(.25rem); } 50% { transform:scaleY(.88) translateY(.35rem); } } @keyframes creature-uneasy { from { transform:translateX(-.12rem) rotate(-1deg); } to { transform:translateX(.12rem) rotate(1deg); } } @keyframes tail { 0%,100% { transform:rotate(12deg); } 50% { transform:rotate(24deg); } } @keyframes sleep-z { 0% { opacity:0; transform:translateY(.5rem) scale(.7); } 45% { opacity:1; } 100% { opacity:0; transform:translateY(-2rem) translateX(.8rem) scale(1.1); } } @keyframes waste-haze { 0%,100% { opacity:.35; transform:scale(.85); } 50% { opacity:.72; transform:scale(1.18); } }
@media (max-width: 1180px) { .terrarium-layout { grid-template-columns: minmax(13rem, 16rem) minmax(0,1fr); }.conditions-panel { display:none; }.terrarium-glass, .terrarium-scene { min-height: 29rem; }.mobile-condition-summary { display:grid; grid-template-columns:repeat(4,1fr); gap:.45rem; padding:0 .8rem .8rem; }.mobile-condition-summary span { border:1px solid rgba(255,255,255,.06); border-radius:.65rem; background:rgba(255,255,255,.025); padding:.55rem; color:#9cafaa; font-size:.6rem; }.mobile-condition-summary strong { display:block; margin-bottom:.2rem; color:#dce7e2; } }
@media (max-width: 820px) { .terrarium-console { border-radius:1.2rem; }.terrarium-hud { grid-template-columns:1fr auto; }.terrarium-title-lockup { display:none; }.partner-lockup { padding:.35rem .8rem; border-left:0; text-align:left; }.partner-name-row { justify-content:flex-start; }.partner-species { max-width:55vw; margin-left:0; }.comfort-lockup p, .comfort-lockup strong { display:none; }.raising-slots { grid-template-columns:repeat(4,minmax(4rem,1fr)); overflow-x:auto; }.raising-slot { justify-content:center; padding:.42rem; }.raising-slot span:last-child { display:none; }.terrarium-layout { display:flex; flex-direction:column; }.terrarium-stage-wrap { order:1; }.equipment-panel { order:2; border-top:1px solid var(--line); border-right:0; }.equipment-scroll { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); max-height:none; overflow:visible; }.equipment-panel .panel-heading { display:none; }.terrarium-glass, .terrarium-scene { min-height:27rem; }.quick-actions { grid-template-columns:repeat(4,minmax(0,1fr)); }.quick-actions a, .quick-actions button { display:flex; flex-direction:column; align-items:center; gap:.18rem; padding:.45rem .2rem; text-align:center; }.quick-actions > * > span { font-size:1rem; }.quick-actions small { display:none; }.background-picker { grid-template-columns:repeat(2,minmax(0,1fr)); }.creature-anchor { left:38%; transform:scale(.9); }.scene-control--heat-lamp { left:-4%; width:42%; }.scene-control--daylight-panel { left:24%; width:48%; }.scene-control--cooling-fan { right:-3%; width:31%; }.scene-control--dimming-canopy { left:-4%; width:42%; } }
@media (max-width: 520px) { .terrarium-hud { min-height:5.2rem; padding:.65rem; }.partner-name-row h3 { font-size:1.35rem; }.partner-species { display:none; }.comfort-ring { width:2.8rem; }.raising-slots { padding:.45rem .55rem; }.terrarium-glass { min-height:23rem; padding:.45rem; }.terrarium-scene { min-height:23rem; border-radius:1.45rem; }.equipment-scroll { grid-template-columns:1fr; padding:.55rem; }.scene-status-strip span:nth-child(n+2), .scene-hint { display:none; }.scene-metrics { top:3.2rem; right:.55rem; width:7rem; }.scene-metrics > div:nth-child(n+3) { display:none; }.creature-anchor { bottom:14%; left:31%; transform:scale(.78); }.quick-actions { min-height:4.5rem; }.mobile-condition-summary { grid-template-columns:repeat(2,1fr); }.dock-tabs button { flex:1; padding:.48rem .25rem; }.dock-tabs span { display:block; margin:.15rem 0 0; }.background-picker { grid-template-columns:repeat(2,1fr); }.equipment-option small { -webkit-line-clamp:1; } }
@media (prefers-reduced-motion: reduce) { .creature-anchor, .creature-tail, .sleep-particle, .scene-waste--decomposing::after { animation:none !important; } }
</style>
