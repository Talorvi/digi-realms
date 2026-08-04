<script setup lang="ts">
import type { TeamBattleSide } from '@digital-realms/contracts';
import Phaser from 'phaser';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';

import type { BattleSpritePresentation } from '../presentation/sprite-catalog';
import { BATTLE_REPLAY_BASE_SLOWDOWN, type BattleReplaySpeed } from '../types';
import { buildTeamBattleRenderFrame, type TeamBattleRenderFrame } from './team-battle-render-model';
import type {
  TeamReplayBeat,
  TeamReplayCombatantState,
  TeamReplayObstacle,
} from './team-battle-types';
import type { TeamBattlefieldDimensions } from './spatial-battlefield';

const props = defineProps<{
  beat: TeamReplayBeat;
  battlefield: TeamBattlefieldDimensions;
  obstacles: readonly TeamReplayObstacle[];
  ownSide: TeamBattleSide;
  sprites: Readonly<Record<string, BattleSpritePresentation>>;
  reducedMotion: boolean;
  playbackProgress: number;
  playbackTick: number;
  segmentDurationMs: number;
  playing: boolean;
  speed: BattleReplaySpeed;
}>();

const host = ref<HTMLElement | null>(null);
const sceneRef = shallowRef<Phaser.Scene | null>(null);
const scaleMetrics = ref({ tileSize: 0, unitDiameter: 0, fieldWidth: 0, fieldHeight: 0 });
const effectCount = ref(0);
const feedbackCount = ref(0);
const shieldedUnitCount = ref(0);
let game: Phaser.Game | null = null;
let rebuildGeneration = 0;

const spriteSignature = computed(() =>
  Object.entries(props.sprites)
    .map(([combatantId, sprite]) => `${combatantId}:${sprite.key}:${sprite.sheetUrl ?? 'fallback'}`)
    .sort()
    .join('|'),
);

function textureKey(sprite: BattleSpritePresentation): string {
  return `battle-unit-${sprite.key}`;
}

function colorForSide(side: TeamBattleSide): number {
  return side === props.ownSide ? 0x2dd4bf : 0xfb7185;
}

function healthRatio(combatant: TeamReplayCombatantState): number {
  if (combatant.maximumHealth <= 0) return 0;
  return Phaser.Math.Clamp(combatant.health / combatant.maximumHealth, 0, 1);
}

function barrierRatio(combatant: TeamReplayCombatantState): number {
  if (combatant.maximumHealth <= 0) return 0;
  return Phaser.Math.Clamp(combatant.barrier / combatant.maximumHealth, 0, 1);
}

function drawArena(scene: Phaser.Scene, frame: TeamBattleRenderFrame): void {
  const { metrics } = frame;
  const graphics = scene.add.graphics().setDepth(0);

  graphics.fillStyle(0x071410, 1);
  graphics.fillRoundedRect(metrics.x, metrics.y, metrics.width, metrics.height, 18);
  graphics.lineStyle(Math.max(1, metrics.tileSize * 0.018), 0x6ee7b7, 0.18);
  graphics.strokeRoundedRect(metrics.x, metrics.y, metrics.width, metrics.height, 18);

  graphics.fillStyle(0x14b8a6, 0.055);
  graphics.fillRect(metrics.x, metrics.y, metrics.width * 0.24, metrics.height);
  graphics.fillStyle(0xf43f5e, 0.045);
  graphics.fillRect(
    metrics.x + metrics.width * 0.76,
    metrics.y,
    metrics.width * 0.24,
    metrics.height,
  );

  graphics.lineStyle(Math.max(1, metrics.tileSize * 0.012), 0xa7f3d0, 0.09);
  for (let x = 1; x < props.battlefield.width; x += 1) {
    const px = metrics.x + x * metrics.tileSize;
    graphics.lineBetween(px, metrics.y, px, metrics.y + metrics.height);
  }
  for (let y = 1; y < props.battlefield.height; y += 1) {
    const py = metrics.y + y * metrics.tileSize;
    graphics.lineBetween(metrics.x, py, metrics.x + metrics.width, py);
  }

  graphics.lineStyle(Math.max(1, metrics.tileSize * 0.022), 0xe2e8f0, 0.16);
  graphics.lineBetween(
    metrics.x + metrics.width / 2,
    metrics.y,
    metrics.x + metrics.width / 2,
    metrics.y + metrics.height,
  );
}

function drawObstacles(scene: Phaser.Scene, frame: TeamBattleRenderFrame): void {
  for (const entry of frame.obstacles) {
    if (entry.effectRadius !== null) {
      const aura = scene.add.graphics().setDepth(1);
      const auraColor =
        entry.obstacle.periodicHealing > 0
          ? 0x4ade80
          : entry.obstacle.periodicDamage > 0
            ? 0xf87171
            : 0x38bdf8;
      aura.fillStyle(auraColor, 0.07);
      aura.fillCircle(entry.center.x, entry.center.y, entry.effectRadius);
      aura.lineStyle(Math.max(1, frame.metrics.tileSize * 0.016), auraColor, 0.34);
      aura.strokeCircle(entry.center.x, entry.center.y, entry.effectRadius);
    }

    const obstacle = scene.add.graphics().setDepth(3);
    const materialColor =
      entry.obstacle.materialClass === 'organic'
        ? 0x3f7651
        : entry.obstacle.materialClass === 'energy'
          ? 0x0e7490
          : entry.obstacle.materialClass === 'constructed'
            ? 0x64748b
            : 0x475569;
    obstacle.fillStyle(0x020617, 0.35);
    obstacle.fillEllipse(
      entry.center.x,
      entry.center.y + entry.radius * 0.28,
      entry.radius * 1.8,
      entry.radius * 0.72,
    );
    obstacle.fillStyle(materialColor, 0.95);
    obstacle.fillCircle(entry.center.x, entry.center.y, entry.radius);
    obstacle.lineStyle(Math.max(1, frame.metrics.tileSize * 0.018), 0xe2e8f0, 0.28);
    obstacle.strokeCircle(entry.center.x, entry.center.y, entry.radius);
  }
}

function drawEffects(scene: Phaser.Scene, frame: TeamBattleRenderFrame): void {
  for (const effect of frame.effects) {
    const { bounds, geometry } = effect;
    const color = colorForSide(effect.side);
    const strokeWidth = Math.max(1, frame.metrics.tileSize * 0.025);
    const effectObject = scene.add.graphics().setDepth(2);
    effectObject.fillStyle(color, geometry.shape === 'battlefield' ? 0.08 : 0.14);
    effectObject.lineStyle(strokeWidth, color, 0.72);

    if ((geometry.shape === 'line' || geometry.shape === 'cone') && effect.origin && effect.end) {
      const deltaX = effect.end.x - effect.origin.x;
      const deltaY = effect.end.y - effect.origin.y;
      const length = Math.max(1, Math.hypot(deltaX, deltaY));
      const normalX = -deltaY / length;
      const normalY = deltaX / length;
      const halfWidth = bounds.height / 2;
      if (geometry.shape === 'line') {
        const points = [
          new Phaser.Math.Vector2(
            effect.origin.x + normalX * halfWidth,
            effect.origin.y + normalY * halfWidth,
          ),
          new Phaser.Math.Vector2(
            effect.end.x + normalX * halfWidth,
            effect.end.y + normalY * halfWidth,
          ),
          new Phaser.Math.Vector2(
            effect.end.x - normalX * halfWidth,
            effect.end.y - normalY * halfWidth,
          ),
          new Phaser.Math.Vector2(
            effect.origin.x - normalX * halfWidth,
            effect.origin.y - normalY * halfWidth,
          ),
        ];
        effectObject.fillPoints(points, true);
        effectObject.strokePoints(points, true, true);
        effectObject.fillCircle(effect.origin.x, effect.origin.y, halfWidth);
        effectObject.fillCircle(effect.end.x, effect.end.y, halfWidth);
        effectObject.strokeCircle(effect.origin.x, effect.origin.y, halfWidth);
        effectObject.strokeCircle(effect.end.x, effect.end.y, halfWidth);
      } else {
        const direction = Math.atan2(deltaY, deltaX);
        const halfAngle = Math.atan2(halfWidth, length);
        effectObject.beginPath();
        effectObject.moveTo(effect.origin.x, effect.origin.y);
        effectObject.arc(
          effect.origin.x,
          effect.origin.y,
          length,
          direction - halfAngle,
          direction + halfAngle,
          false,
        );
        effectObject.closePath();
        effectObject.fillPath();
        effectObject.strokePath();
      }
    } else if (geometry.shape === 'battlefield') {
      effectObject.fillRoundedRect(
        bounds.x - bounds.width / 2,
        bounds.y - bounds.height / 2,
        bounds.width,
        bounds.height,
        Math.max(6, frame.metrics.tileSize * 0.18),
      );
      effectObject.strokeRoundedRect(
        bounds.x - bounds.width / 2,
        bounds.y - bounds.height / 2,
        bounds.width,
        bounds.height,
        Math.max(6, frame.metrics.tileSize * 0.18),
      );
    } else if (geometry.shape === 'ring') {
      effectObject.strokeCircle(bounds.x, bounds.y, bounds.width / 2);
      effectObject.lineStyle(strokeWidth, color, 0.34);
      effectObject.strokeCircle(bounds.x, bounds.y, bounds.width * 0.3);
    } else {
      effectObject.fillCircle(bounds.x, bounds.y, bounds.width / 2);
      effectObject.strokeCircle(bounds.x, bounds.y, bounds.width / 2);
    }

    if (!props.reducedMotion) {
      scene.tweens.add({
        targets: effectObject,
        alpha: { from: 0.32, to: 0.82 },
        duration: 460,
        ease: 'Sine.Out',
        yoyo: true,
        repeat: 1,
      });
    }
  }
}

function drawFeedback(scene: Phaser.Scene, frame: TeamBattleRenderFrame): void {
  const stackByCombatant = new Map<string, number>();
  for (const feedback of frame.feedback) {
    const stack = stackByCombatant.get(feedback.combatantId) ?? 0;
    stackByCombatant.set(feedback.combatantId, stack + 1);
    const color =
      feedback.kind === 'damage'
        ? '#fb7185'
        : feedback.kind === 'healing'
          ? '#4ade80'
          : feedback.kind === 'barrier_gain' || feedback.kind === 'barrier_loss'
            ? '#67e8f9'
            : '#f8fafc';
    const startY =
      feedback.position.y - frame.metrics.unitDiameter * (0.92 + Math.min(stack, 2) * 0.26);
    const text = scene.add
      .text(feedback.position.x, startY, feedback.text, {
        color,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: `${Phaser.Math.Clamp(frame.metrics.unitDiameter * 0.25, 11, 19)}px`,
        fontStyle: '800',
        stroke: '#020617',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setAlpha(props.reducedMotion ? 1 : 0)
      .setDepth(120);

    if (!props.reducedMotion) {
      scene.tweens.add({
        targets: text,
        y: startY - frame.metrics.unitDiameter * 0.58,
        alpha: { from: 1, to: 0 },
        duration: Math.max(80, props.segmentDurationMs * 0.32),
        delay: props.segmentDurationMs * 0.68 + stack * 90,
        onStart: () => text.setAlpha(1),
        ease: 'Cubic.Out',
      });
    }
  }
}

function drawMovements(scene: Phaser.Scene, frame: TeamBattleRenderFrame): void {
  const graphics = scene.add.graphics().setDepth(4);
  for (const movement of frame.movements) {
    graphics.lineStyle(Math.max(2, frame.metrics.tileSize * 0.045), 0x67e8f9, 0.36);
    graphics.lineBetween(movement.from.x, movement.from.y, movement.to.x, movement.to.y);
    graphics.fillStyle(0x67e8f9, 0.72);
    graphics.fillCircle(movement.to.x, movement.to.y, frame.metrics.tileSize * 0.07);
  }
}

function drawProjectiles(scene: Phaser.Scene, frame: TeamBattleRenderFrame): void {
  for (const entry of frame.projectiles) {
    const line = scene.add.graphics().setDepth(10);
    const color = entry.projectile.intercepted ? 0xfbbf24 : 0x67e8f9;
    line.lineStyle(Math.max(1, frame.metrics.tileSize * 0.026), color, 0.35);
    line.lineBetween(entry.from.x, entry.from.y, entry.to.x, entry.to.y);

    const projectile = scene.add
      .circle(entry.from.x, entry.from.y, frame.metrics.projectileDiameter / 2, color, 1)
      .setStrokeStyle(Math.max(1, frame.metrics.tileSize * 0.018), 0xffffff, 0.8)
      .setDepth(18);
    if (props.reducedMotion) {
      projectile.setPosition(entry.to.x, entry.to.y);
    } else {
      scene.tweens.add({
        targets: projectile,
        x: entry.to.x,
        y: entry.to.y,
        duration: Math.max(80, props.segmentDurationMs * 0.94),
        ease: 'Sine.InOut',
      });
    }
  }
}

function addUnitSprite(
  scene: Phaser.Scene,
  combatant: TeamReplayCombatantState,
  diameter: number,
): Phaser.GameObjects.Sprite | Phaser.GameObjects.Arc {
  const presentation = props.sprites[combatant.combatantId];
  if (!presentation?.sheetUrl || !scene.textures.exists(textureKey(presentation))) {
    return scene.add
      .circle(0, 0, diameter * 0.37, colorForSide(combatant.side), 0.9)
      .setStrokeStyle(Math.max(1, diameter * 0.035), 0xf8fafc, 0.7);
  }

  const actorIds = props.beat.actorIds ?? (props.beat.actorId ? [props.beat.actorId] : []);
  const action = actorIds.includes(combatant.combatantId);
  const clip = action && presentation.animations.action ? 'action' : 'idle';
  const animation = presentation.animations[clip] ?? presentation.animations.idle;
  const firstFrame = animation.row * 8;
  const visualDiameter = diameter * Phaser.Math.Clamp(presentation.scale / 3, 0.86, 1.12);
  const sprite = scene.add
    .sprite(0, 0, textureKey(presentation), firstFrame)
    .setDisplaySize(visualDiameter, visualDiameter)
    .setFlipX(combatant.side !== props.ownSide);

  if (!props.reducedMotion && animation.frameCount > 1) {
    const animationKey = `${textureKey(presentation)}-${clip}`;
    if (!scene.anims.exists(animationKey)) {
      scene.anims.create({
        key: animationKey,
        frames: scene.anims.generateFrameNumbers(textureKey(presentation), {
          start: firstFrame,
          end: firstFrame + animation.frameCount - 1,
        }),
        duration: animation.durationMs * BATTLE_REPLAY_BASE_SLOWDOWN,
        repeat: animation.loop ? -1 : 0,
      });
    }
    sprite.play(animationKey);
  }

  return sprite;
}

function drawUnits(scene: Phaser.Scene, frame: TeamBattleRenderFrame): void {
  const duration = Math.max(80, props.segmentDurationMs * 0.94);
  const instant = props.reducedMotion || !props.playing || props.playbackProgress >= 0.999;
  const resolutionDelay = duration * 0.68;
  const resolutionDuration = Math.max(60, duration * 0.32);
  for (const unit of frame.units) {
    const { combatant, beforeCombatant, diameter } = unit;
    const beforeHealth = healthRatio(beforeCombatant);
    const beforeBarrier = barrierRatio(beforeCombatant);
    const color = colorForSide(combatant.side);
    const shadow = scene.add.ellipse(
      0,
      diameter * 0.3,
      diameter * 0.78,
      diameter * 0.24,
      0x000000,
      0.42,
    );
    const selection = scene.add
      .ellipse(
        0,
        diameter * 0.25,
        diameter * 0.88,
        diameter * 0.4,
        color,
        unit.isActor ? 0.2 : 0.06,
      )
      .setStrokeStyle(Math.max(1, diameter * 0.025), color, unit.isActor ? 0.9 : 0.35);
    const sprite = addUnitSprite(scene, combatant, diameter);
    const barWidth = diameter * 0.92;
    const barHeight = Math.max(3, diameter * 0.065);
    const healthBack = scene.add
      .rectangle(-barWidth / 2, -diameter * 0.58, barWidth, barHeight, 0x020617, 0.92)
      .setOrigin(0, 0.5);
    const health = scene.add
      .rectangle(
        -barWidth / 2,
        -diameter * 0.58,
        barWidth,
        barHeight,
        combatant.side === props.ownSide ? 0x34d399 : 0xfb7185,
        1,
      )
      .setOrigin(0, 0.5)
      .setScale(instant ? healthRatio(combatant) : beforeHealth, 1);
    const barrierBarHeight = Math.max(2, barHeight * 0.72);
    const barrierBack = scene.add
      .rectangle(
        -barWidth / 2,
        -diameter * 0.7,
        barWidth,
        barrierBarHeight,
        0x020617,
        (instant ? combatant.barrier : beforeCombatant.barrier) > 0 ? 0.92 : 0,
      )
      .setOrigin(0, 0.5);
    const barrier = scene.add
      .rectangle(
        -barWidth / 2,
        -diameter * 0.7,
        barWidth,
        barrierBarHeight,
        0x67e8f9,
        (instant ? combatant.barrier : beforeCombatant.barrier) > 0 ? 1 : 0,
      )
      .setOrigin(0, 0.5)
      .setScale(instant ? barrierRatio(combatant) : beforeBarrier, 1);
    const denseRoster = frame.units.length > 10;
    const labelText =
      denseRoster && combatant.side !== props.ownSide
        ? `#${String(combatant.ordinal + 1).padStart(2, '0')}`
        : combatant.displayName;
    const label = scene.add
      .text(0, diameter * 0.62, labelText, {
        color: '#f8fafc',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: `${Phaser.Math.Clamp(diameter * (denseRoster ? 0.12 : 0.16), 8, 14)}px`,
        fontStyle: '700',
        stroke: '#020617',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0);

    const container = scene.add
      .container(unit.from.x, unit.from.y, [
        selection,
        shadow,
        sprite,
        healthBack,
        health,
        barrierBack,
        barrier,
        label,
      ])
      .setDepth(20 + unit.to.y);

    if (!instant) {
      scene.tweens.add({
        targets: health,
        scaleX: healthRatio(combatant),
        duration: resolutionDuration,
        delay: resolutionDelay,
        ease: 'Cubic.Out',
      });
      scene.tweens.add({
        targets: barrier,
        scaleX: barrierRatio(combatant),
        alpha: combatant.barrier > 0 ? 1 : 0,
        duration: resolutionDuration,
        delay: resolutionDelay,
        ease: 'Cubic.Out',
      });
      scene.tweens.add({
        targets: barrierBack,
        alpha: combatant.barrier > 0 ? 0.92 : 0,
        duration: resolutionDuration,
        delay: resolutionDelay,
        ease: 'Cubic.Out',
      });
    }

    if (combatant.defeated && (instant || beforeCombatant.defeated)) {
      container.setAlpha(0.42);
      sprite.setAngle(90);
    } else if (combatant.defeated) {
      scene.tweens.add({
        targets: container,
        alpha: 0.42,
        duration: Math.max(80, duration * 0.14),
        delay: duration * 0.86,
        ease: 'Cubic.In',
      });
      scene.tweens.add({
        targets: sprite,
        angle: 90,
        duration: Math.max(100, duration * 0.18),
        delay: duration * 0.82,
        ease: 'Back.In',
      });
    } else if (!props.reducedMotion && unit.isActor) {
      scene.tweens.add({
        targets: selection,
        alpha: { from: 0.25, to: 0.72 },
        scaleX: { from: 0.9, to: 1.12 },
        scaleY: { from: 0.9, to: 1.12 },
        duration: 420,
        yoyo: true,
        repeat: 1,
      });
    }

    if (!props.reducedMotion && unit.isTarget) {
      scene.tweens.add({
        targets: sprite,
        alpha: { from: 1, to: 0.48 },
        duration: 110,
        delay: resolutionDelay,
        yoyo: true,
        repeat: 2,
      });
    }

    if (
      props.reducedMotion ||
      !props.playing ||
      (!unit.isMoving && unit.from.x === unit.to.x && unit.from.y === unit.to.y)
    ) {
      container.setPosition(unit.to.x, unit.to.y);
    } else {
      scene.tweens.add({
        targets: container,
        x: unit.to.x,
        y: unit.to.y,
        duration,
        ease: 'Sine.InOut',
      });
    }
  }
}

function renderScene(scene: Phaser.Scene): void {
  const width = Math.max(1, scene.scale.width);
  const height = Math.max(1, scene.scale.height);
  scene.tweens.killAll();
  scene.children.removeAll(true);

  const frame = buildTeamBattleRenderFrame({
    beat: props.beat,
    battlefield: props.battlefield,
    viewport: { width, height },
    obstacles: props.obstacles,
  });
  scaleMetrics.value = {
    tileSize: frame.metrics.tileSize,
    unitDiameter: frame.metrics.unitDiameter,
    fieldWidth: frame.metrics.width,
    fieldHeight: frame.metrics.height,
  };
  effectCount.value = frame.effects.length;
  feedbackCount.value = frame.feedback.length;
  shieldedUnitCount.value = frame.units.filter((unit) => unit.combatant.barrier > 0).length;

  drawArena(scene, frame);
  drawObstacles(scene, frame);
  drawEffects(scene, frame);
  drawMovements(scene, frame);
  drawProjectiles(scene, frame);
  drawUnits(scene, frame);
  drawFeedback(scene, frame);
}

async function buildGame(): Promise<void> {
  const generation = ++rebuildGeneration;
  game?.destroy(true);
  game = null;
  sceneRef.value = null;
  await nextTick();
  if (!host.value || generation !== rebuildGeneration) return;

  const uniqueSprites = [
    ...new Map(Object.values(props.sprites).map((sprite) => [sprite.key, sprite])).values(),
  ];
  game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: host.value,
    transparent: true,
    backgroundColor: 'rgba(0,0,0,0)',
    render: {
      antialias: true,
      pixelArt: true,
      roundPixels: false,
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
    },
    scene: {
      preload(this: Phaser.Scene) {
        for (const sprite of uniqueSprites) {
          if (!sprite.sheetUrl) continue;
          this.load.spritesheet(textureKey(sprite), sprite.sheetUrl, {
            frameWidth: sprite.frameWidth,
            frameHeight: sprite.frameHeight,
          });
        }
      },
      create(this: Phaser.Scene) {
        if (generation !== rebuildGeneration) return;
        sceneRef.value = this;
        renderScene(this);
        this.tweens.timeScale = props.speed;
        if (!props.playing) this.tweens.pauseAll();
        this.scale.on('resize', () => renderScene(this));
      },
    },
  });
}

watch(
  () =>
    [props.beat, props.battlefield, props.obstacles, props.ownSide, props.reducedMotion] as const,
  () => {
    if (sceneRef.value) renderScene(sceneRef.value);
  },
  { flush: 'post' },
);
watch(
  () => [props.playing, props.speed] as const,
  ([playing, speed]) => {
    const scene = sceneRef.value;
    if (!scene) return;
    scene.tweens.timeScale = speed;
    if (playing) scene.tweens.resumeAll();
    else scene.tweens.pauseAll();
  },
  { flush: 'post' },
);

watch(spriteSignature, () => void buildGame());

onMounted(() => void buildGame());
onBeforeUnmount(() => {
  rebuildGeneration += 1;
  game?.destroy(true);
  game = null;
  sceneRef.value = null;
});
</script>

<template>
  <div
    ref="host"
    class="phaser-battlefield"
    role="img"
    :aria-label="`${battlefield.width} by ${battlefield.height} live top-down battlefield at tick ${Math.floor(playbackTick)}`"
    data-testid="phaser-battlefield"
    data-camera="top-down"
    data-renderer="phaser"
    data-scale-model="tile-unified"
    :data-battlefield-width="battlefield.width"
    :data-battlefield-height="battlefield.height"
    :data-tile-size="scaleMetrics.tileSize.toFixed(3)"
    :data-unit-size="scaleMetrics.unitDiameter.toFixed(3)"
    :data-field-pixel-width="scaleMetrics.fieldWidth.toFixed(3)"
    :data-field-pixel-height="scaleMetrics.fieldHeight.toFixed(3)"
    :data-effect-count="effectCount"
    :data-feedback-count="feedbackCount"
    :data-playback-tick="playbackTick.toFixed(2)"
    :data-playback-progress="playbackProgress.toFixed(3)"
    :data-shielded-unit-count="shieldedUnitCount"
  />
</template>

<style scoped>
.phaser-battlefield {
  width: 100%;
  height: clamp(30rem, 68vh, 52rem);
  min-height: 0;
  overflow: hidden;
  border-radius: 1.25rem;
  background:
    radial-gradient(circle at 50% 50%, rgb(20 184 166 / 0.1), transparent 56%),
    linear-gradient(135deg, #06100e, #081713);
  box-shadow:
    inset 0 0 5rem rgb(0 0 0 / 0.32),
    0 1.5rem 3rem rgb(0 0 0 / 0.34);
}

.phaser-battlefield :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
}

@media (max-width: 760px) {
  .phaser-battlefield {
    height: clamp(25rem, 62vh, 38rem);
    border-radius: 0.9rem;
  }
}
</style>
