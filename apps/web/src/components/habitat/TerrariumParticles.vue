<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

interface Particle {
  x: number;
  y: number;
  radius: number;
  velocityX: number;
  velocityY: number;
  baseAlpha: number;
  phase: number;
  twinkleSpeed: number;
  color: string;
}

const canvas = ref<HTMLCanvasElement | null>(null);

const particleColors = ['131, 255, 220', '255, 233, 150', '174, 235, 212'] as const;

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

function createParticle(initial: boolean): Particle {
  return {
    x: randomBetween(0, width),
    y: initial ? randomBetween(0, height) : height + randomBetween(4, Math.max(12, height * 0.16)),
    radius: randomBetween(0.55, 1.65),
    velocityX: randomBetween(-3.2, 3.2),
    velocityY: randomBetween(5.5, 16),
    baseAlpha: randomBetween(0.22, 0.72),
    phase: randomBetween(0, Math.PI * 2),
    twinkleSpeed: randomBetween(0.7, 1.8),
    color: particleColors[Math.floor(Math.random() * particleColors.length)] ?? particleColors[0],
  };
}

function desiredParticleCount(): number {
  return Math.round(Math.min(58, Math.max(24, (width * height) / 11_500)));
}

function rebuildParticles(): void {
  const desiredCount = desiredParticleCount();

  if (particles.length > desiredCount) {
    particles = particles.slice(0, desiredCount);
  }

  while (particles.length < desiredCount) {
    particles.push(createParticle(true));
  }
}

function resizeCanvas(): void {
  const element = canvas.value;
  if (!element) return;

  const bounds = element.getBoundingClientRect();
  width = Math.max(1, bounds.width);
  height = Math.max(1, bounds.height);

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  element.width = Math.round(width * pixelRatio);
  element.height = Math.round(height * pixelRatio);
  context = element.getContext('2d');
  context?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  rebuildParticles();
  draw();
}

function respawnParticle(particle: Particle): void {
  const replacement = createParticle(false);
  Object.assign(particle, replacement);
}

function draw(): void {
  if (!context) return;

  context.clearRect(0, 0, width, height);
  context.save();
  context.globalCompositeOperation = 'lighter';

  for (const particle of particles) {
    const twinkle = 0.72 + Math.sin(particle.phase) * 0.28;
    const alpha = particle.baseAlpha * twinkle;

    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fillStyle = `rgba(${particle.color}, ${alpha})`;
    context.shadowColor = `rgba(${particle.color}, ${Math.min(0.9, alpha + 0.18)})`;
    context.shadowBlur = particle.radius * 5;
    context.fill();
  }

  context.restore();
}

function animate(now: number): void {
  const deltaSeconds = Math.min(0.05, Math.max(0, (now - lastFrameAt) / 1000));
  lastFrameAt = now;

  for (const particle of particles) {
    particle.phase += deltaSeconds * particle.twinkleSpeed;
    particle.x += particle.velocityX * deltaSeconds;
    particle.y -= particle.velocityY * deltaSeconds;

    if (particle.y < -12 || particle.x < -16 || particle.x > width + 16) {
      respawnParticle(particle);
    }
  }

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
    aria-hidden="true"
    data-testid="terrarium-particles"
  ></canvas>
</template>

<style scoped>
.terrarium-particles {
  position: absolute;
  z-index: 2;
  top: 8%;
  left: 10%;
  display: block;
  width: 80%;
  height: 84%;
  pointer-events: none;
  opacity: 0.62;
  mix-blend-mode: screen;
}
</style>
