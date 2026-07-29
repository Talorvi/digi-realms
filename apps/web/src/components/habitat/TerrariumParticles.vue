<script setup lang="ts">
import type { TerrariumBackgroundKey } from '@digital-realms/contracts';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

type ParticleShape = 'orb' | 'spark' | 'ember' | 'flake';

interface ParticleTheme {
  readonly colors: readonly string[];
  readonly radius: readonly [number, number];
  readonly alpha: readonly [number, number];
  readonly glow: readonly [number, number];
  readonly velocityX: readonly [number, number];
  readonly velocityY: readonly [number, number];
  readonly drift: readonly [number, number];
  readonly lifetime: readonly [number, number];
  readonly twinkleSpeed: readonly [number, number];
  readonly densityMultiplier: number;
  readonly shapes: readonly (readonly [ParticleShape, number])[];
  readonly outlineAlpha?: readonly [number, number];
  readonly coreBoost?: number;
  readonly sceneSpawnRatio?: readonly [number, number];
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  velocityX: number;
  velocityY: number;
  baseAlpha: number;
  phase: number;
  twinkleSpeed: number;
  driftAmplitude: number;
  driftPhase: number;
  driftSpeed: number;
  glowMultiplier: number;
  age: number;
  lifetime: number;
  color: string;
  shape: ParticleShape;
  outlineAlpha: number;
  coreBoost: number;
}

const props = defineProps<{
  readonly backgroundKey: TerrariumBackgroundKey;
}>();

const canvas = ref<HTMLCanvasElement | null>(null);

function defineTheme(theme: ParticleTheme): ParticleTheme {
  return Object.freeze(theme);
}

const wetlandTheme = defineTheme({
  colors: ['125, 255, 205', '196, 244, 167', '255, 226, 128'],
  radius: [1.15, 2.9],
  alpha: [0.34, 0.82],
  glow: [5.5, 9],
  velocityX: [-1.5, 1.5],
  velocityY: [-8.5, -2.5],
  drift: [1.5, 5],
  lifetime: [22, 38],
  twinkleSpeed: [0.65, 1.55],
  densityMultiplier: 1.08,
  shapes: [
    ['orb', 0.84],
    ['spark', 0.16],
  ],
  sceneSpawnRatio: [0.08, 0.98],
});

const particleThemes: Partial<Record<TerrariumBackgroundKey, ParticleTheme>> = Object.freeze({
  'background.wetland_grotto': wetlandTheme,
  'background.crystal_hollow': defineTheme({
    colors: ['116, 240, 255', '175, 142, 255', '213, 235, 255'],
    radius: [1.2, 3.1],
    alpha: [0.36, 0.86],
    glow: [7.5, 12],
    velocityX: [-1.2, 1.2],
    velocityY: [-7, -2],
    drift: [0.6, 2.6],
    lifetime: [10, 20],
    twinkleSpeed: [1.1, 2.3],
    densityMultiplier: 0.95,
    shapes: [
      ['spark', 0.78],
      ['orb', 0.22],
    ],
  }),
  'background.sunscar_basin': defineTheme({
    colors: ['255, 210, 105', '255, 150, 72', '255, 103, 61'],
    radius: [1.25, 3.25],
    alpha: [0.36, 0.9],
    glow: [8, 14],
    velocityX: [-2.5, 2.5],
    velocityY: [-20, -8],
    drift: [1, 4],
    lifetime: [7, 15],
    twinkleSpeed: [1.2, 2.5],
    densityMultiplier: 0.82,
    shapes: [
      ['ember', 0.82],
      ['orb', 0.18],
    ],
  }),
  'background.frost_canopy': defineTheme({
    colors: ['238, 252, 255', '185, 232, 255', '255, 255, 255'],
    radius: [2.1, 5.2],
    alpha: [0.52, 0.98],
    glow: [9, 15],
    velocityX: [-2.5, 2.5],
    velocityY: [4, 10],
    drift: [1.4, 4.8],
    lifetime: [15, 28],
    twinkleSpeed: [0.35, 0.9],
    densityMultiplier: 1.28,
    shapes: [
      ['flake', 0.86],
      ['orb', 0.14],
    ],
    outlineAlpha: [0.18, 0.34],
    coreBoost: 0.22,
  }),
});

const activeTheme = computed(() => particleThemes[props.backgroundKey] ?? wetlandTheme);

let particles: Particle[] = [];
let animationFrame = 0;
let resizeObserver: ResizeObserver | null = null;
let motionQuery: MediaQueryList | null = null;
let context: CanvasRenderingContext2D | null = null;
let width = 0;
let height = 0;
let lastFrameAt = 0;
let reducedMotion = false;

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function chooseShape(theme: ParticleTheme): ParticleShape {
  const roll = Math.random();
  let cursor = 0;

  for (const [shape, weight] of theme.shapes) {
    cursor += weight;
    if (roll <= cursor) return shape;
  }

  return theme.shapes.at(-1)?.[0] ?? 'orb';
}

function createParticle(initial: boolean): Particle {
  const theme = activeTheme.value;
  const velocityY = randomBetween(...theme.velocityY);
  const margin = Math.max(16, height * 0.08);
  const sceneSpawnRatio = theme.sceneSpawnRatio;
  const spawnY =
    !initial && sceneSpawnRatio
      ? randomBetween(height * sceneSpawnRatio[0], height * sceneSpawnRatio[1])
      : velocityY >= 0
        ? randomBetween(-margin, -4)
        : randomBetween(height + 4, height + margin);

  return {
    x: randomBetween(0, width),
    y: initial ? randomBetween(0, height) : spawnY,
    radius: randomBetween(...theme.radius),
    velocityX: randomBetween(...theme.velocityX),
    velocityY,
    baseAlpha: randomBetween(...theme.alpha),
    phase: randomBetween(0, Math.PI * 2),
    twinkleSpeed: randomBetween(...theme.twinkleSpeed),
    driftAmplitude: randomBetween(...theme.drift),
    driftPhase: randomBetween(0, Math.PI * 2),
    driftSpeed: randomBetween(0.35, 1.15),
    glowMultiplier: randomBetween(...theme.glow),
    age: initial ? randomBetween(0, theme.lifetime[1]) : 0,
    lifetime: randomBetween(...theme.lifetime),
    color: theme.colors[Math.floor(Math.random() * theme.colors.length)] ?? theme.colors[0]!,
    shape: chooseShape(theme),
    outlineAlpha: theme.outlineAlpha ? randomBetween(...theme.outlineAlpha) : 0,
    coreBoost: theme.coreBoost ?? 0,
  };
}

function desiredParticleCount(): number {
  const baseCount = Math.min(62, Math.max(26, (width * height) / 10_500));
  return Math.round(baseCount * activeTheme.value.densityMultiplier);
}

function reconcileParticleCount(initial: boolean): void {
  const desiredCount = desiredParticleCount();

  if (initial && particles.length > desiredCount) {
    particles = particles.slice(0, desiredCount);
  }

  while (particles.length < desiredCount) {
    particles.push(createParticle(initial));
  }
}

function resizeCanvas(): void {
  const element = canvas.value;
  if (!element) return;

  const previousWidth = width;
  const previousHeight = height;
  const bounds = element.getBoundingClientRect();
  width = Math.max(1, bounds.width);
  height = Math.max(1, bounds.height);

  if (previousWidth > 0 && previousHeight > 0) {
    const scaleX = width / previousWidth;
    const scaleY = height / previousHeight;
    for (const particle of particles) {
      particle.x *= scaleX;
      particle.y *= scaleY;
    }
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  element.width = Math.round(width * pixelRatio);
  element.height = Math.round(height * pixelRatio);
  context = element.getContext('2d');
  context?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  reconcileParticleCount(true);
  draw();
}

function respawnParticle(index: number): void {
  if (particles.length > desiredParticleCount()) {
    particles.splice(index, 1);
    return;
  }

  particles[index] = createParticle(false);
}

function lifeOpacity(particle: Particle): number {
  const fadeIn = Math.min(1, particle.age / 1.2);
  const fadeOut = Math.min(1, Math.max(0, particle.lifetime - particle.age) / 1.8);
  return fadeIn * fadeOut;
}

function drawOrb(particle: Particle, alpha: number): void {
  if (!context) return;

  context.beginPath();
  context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
  context.fillStyle = `rgba(${particle.color}, ${alpha})`;
  context.fill();

  context.beginPath();
  context.arc(particle.x, particle.y, Math.max(0.45, particle.radius * 0.34), 0, Math.PI * 2);
  context.fillStyle = `rgba(255, 255, 245, ${Math.min(0.92, alpha + 0.24)})`;
  context.fill();
}

function drawSpark(particle: Particle, alpha: number): void {
  if (!context) return;

  const length = particle.radius * 2.25;
  context.strokeStyle = `rgba(${particle.color}, ${alpha})`;
  context.lineWidth = Math.max(0.65, particle.radius * 0.42);
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(particle.x - length, particle.y);
  context.lineTo(particle.x + length, particle.y);
  context.moveTo(particle.x, particle.y - length);
  context.lineTo(particle.x, particle.y + length);
  context.stroke();
  drawOrb({ ...particle, radius: particle.radius * 0.48 }, Math.min(0.95, alpha + 0.12));
}

function drawEmber(particle: Particle, alpha: number): void {
  if (!context) return;

  context.save();
  context.translate(particle.x, particle.y);
  context.rotate(Math.atan2(particle.velocityY, particle.velocityX) + Math.PI / 2);
  context.beginPath();
  context.ellipse(0, 0, particle.radius * 0.72, particle.radius * 1.55, 0, 0, Math.PI * 2);
  context.fillStyle = `rgba(${particle.color}, ${alpha})`;
  context.fill();
  context.restore();
}

function drawFlake(particle: Particle, alpha: number): void {
  if (!context) return;

  const length = particle.radius * 1.85;
  const branchStart = length * 0.48;
  const branchLength = particle.radius * 0.72;

  function traceFlake(): void {
    if (!context) return;

    for (let index = 0; index < 3; index += 1) {
      context.rotate(Math.PI / 3);
      context.beginPath();
      context.moveTo(-length, 0);
      context.lineTo(length, 0);

      for (const direction of [-1, 1]) {
        const branchX = branchStart * direction;
        context.moveTo(branchX, 0);
        context.lineTo(branchX - branchLength * 0.7 * direction, -branchLength * 0.7);
        context.moveTo(branchX, 0);
        context.lineTo(branchX - branchLength * 0.7 * direction, branchLength * 0.7);
      }

      context.stroke();
    }
  }

  context.save();
  context.translate(particle.x, particle.y);
  context.rotate(particle.phase * 0.22);

  if (particle.outlineAlpha > 0) {
    context.globalCompositeOperation = 'source-over';
    context.strokeStyle = `rgba(18, 48, 72, ${particle.outlineAlpha * alpha})`;
    context.lineWidth = Math.max(1.35, particle.radius * 0.52);
    context.lineCap = 'round';
    traceFlake();
  }

  context.globalCompositeOperation = 'lighter';
  context.strokeStyle = `rgba(${particle.color}, ${alpha})`;
  context.lineWidth = Math.max(0.85, particle.radius * 0.34);
  context.lineCap = 'round';
  traceFlake();

  context.beginPath();
  context.arc(0, 0, Math.max(0.65, particle.radius * 0.24), 0, Math.PI * 2);
  context.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha + particle.coreBoost)})`;
  context.fill();

  context.restore();
}

function draw(): void {
  if (!context) return;

  context.clearRect(0, 0, width, height);
  context.save();
  context.globalCompositeOperation = 'lighter';

  for (const particle of particles) {
    const twinkle = 0.72 + Math.sin(particle.phase) * 0.28;
    const alpha = particle.baseAlpha * twinkle * lifeOpacity(particle);
    if (alpha <= 0.01) continue;

    context.shadowColor = `rgba(${particle.color}, ${Math.min(0.98, alpha + 0.24)})`;
    context.shadowBlur = particle.radius * particle.glowMultiplier;

    if (particle.shape === 'spark') {
      drawSpark(particle, alpha);
    } else if (particle.shape === 'ember') {
      drawEmber(particle, alpha);
    } else if (particle.shape === 'flake') {
      drawFlake(particle, alpha);
    } else {
      drawOrb(particle, alpha);
    }
  }

  context.restore();
}

function animate(now: number): void {
  const deltaSeconds = Math.min(0.05, Math.max(0, (now - lastFrameAt) / 1000));
  lastFrameAt = now;

  for (let index = particles.length - 1; index >= 0; index -= 1) {
    const particle = particles[index];
    if (!particle) continue;

    particle.age += deltaSeconds;
    particle.phase += deltaSeconds * particle.twinkleSpeed;
    particle.driftPhase += deltaSeconds * particle.driftSpeed;
    particle.x +=
      (particle.velocityX + Math.sin(particle.driftPhase) * particle.driftAmplitude) * deltaSeconds;
    particle.y += particle.velocityY * deltaSeconds;

    const outsideScene =
      particle.y < -24 || particle.y > height + 24 || particle.x < -24 || particle.x > width + 24;

    if (outsideScene || particle.age >= particle.lifetime) {
      respawnParticle(index);
    }
  }

  reconcileParticleCount(false);
  draw();
  animationFrame = window.requestAnimationFrame(animate);
}

function stopAnimation(): void {
  if (animationFrame) {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  }
}

function startAnimation(): void {
  stopAnimation();
  lastFrameAt = performance.now();

  if (reducedMotion || document.hidden) {
    draw();
    return;
  }

  animationFrame = window.requestAnimationFrame(animate);
}

function handleMotionPreference(event: MediaQueryListEvent | MediaQueryList): void {
  reducedMotion = event.matches;
  startAnimation();
}

function handleVisibilityChange(): void {
  startAnimation();
}

watch(
  () => props.backgroundKey,
  () => {
    if (reducedMotion) {
      particles = [];
      reconcileParticleCount(true);
      draw();
      return;
    }

    for (const particle of particles) {
      particle.lifetime = Math.min(particle.lifetime, particle.age + randomBetween(2.5, 6));
    }
    reconcileParticleCount(false);
  },
);

onMounted(() => {
  const element = canvas.value;
  if (!element) return;

  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  reducedMotion = motionQuery.matches;
  motionQuery.addEventListener('change', handleMotionPreference);

  resizeObserver = new ResizeObserver(resizeCanvas);
  resizeObserver.observe(element);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  resizeCanvas();
  startAnimation();
});

onBeforeUnmount(() => {
  stopAnimation();
  resizeObserver?.disconnect();
  motionQuery?.removeEventListener('change', handleMotionPreference);
  document.removeEventListener('visibilitychange', handleVisibilityChange);
});
</script>

<template>
  <canvas
    ref="canvas"
    class="terrarium-particles"
    :class="{
      'terrarium-particles--wetland': backgroundKey === 'background.wetland_grotto',
      'terrarium-particles--frost': backgroundKey === 'background.frost_canopy',
    }"
    aria-hidden="true"
    data-testid="terrarium-particles"
    :data-particle-theme="backgroundKey"
  ></canvas>
</template>

<style scoped>
.terrarium-particles {
  position: absolute;
  z-index: 2;
  top: 6%;
  left: 7%;
  display: block;
  width: 86%;
  height: 88%;
  pointer-events: none;
  opacity: 0.76;
  mix-blend-mode: screen;
}

.terrarium-particles--wetland {
  top: 2%;
  height: 94%;
}

.terrarium-particles--frost {
  opacity: 0.94;
  mix-blend-mode: normal;
}
</style>
