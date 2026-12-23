import { mixColor, parseColor, sampleStops } from "./color";
import { mix } from "./random";
import type { Behavior, BlendMode, ParticleState } from "./types";

const DEG = Math.PI / 180;

export type CompiledBehaviors = {
  blend: BlendMode;
  frame?: string;
  spawn: (particle: ParticleState, random: () => number, waveIndex: number, waveCount: number) => void;
  update: (particle: ParticleState, delta: number) => void;
};

function find<T extends Behavior["type"]>(behaviors: Behavior[], type: T) {
  return behaviors.find((behavior) => behavior.type === type) as
    | Extract<Behavior, { type: T }>
    | undefined;
}

export function compileBehaviors(behaviors: Behavior[]): CompiledBehaviors {
  const spawnRect = find(behaviors, "spawnRect");
  const spawnCircle = find(behaviors, "spawnCircle");
  const spawnRing = find(behaviors, "spawnRing");
  const spawnBurst = find(behaviors, "spawnBurst");
  const speed = find(behaviors, "speed");
  const acceleration = find(behaviors, "acceleration");
  const rotation = find(behaviors, "rotation");
  const color = find(behaviors, "color");
  const alpha = find(behaviors, "alpha");
  const scale = find(behaviors, "scale");
  const blend = find(behaviors, "blend")?.mode ?? "normal";
  const frame = find(behaviors, "texture")?.frame;
  const colorStops = color?.stops.map((stop) => ({
    time: stop.time,
    value: parseColor(stop.value),
  }));

  return {
    blend,
    frame,
    spawn(particle, random, waveIndex, waveCount) {
      if (spawnRect) {
        particle.x = (random() - 0.5) * spawnRect.width;
        particle.y = (random() - 0.5) * spawnRect.height;
      } else if (spawnCircle) {
        const angle = random() * Math.PI * 2;
        const radius = Math.sqrt(random()) * spawnCircle.radius;
        particle.x = Math.cos(angle) * radius;
        particle.y = Math.sin(angle) * radius;
      } else if (spawnRing) {
        const angle = random() * Math.PI * 2;
        const radius = mix(spawnRing.minRadius, spawnRing.maxRadius, random());
        particle.x = Math.cos(angle) * radius;
        particle.y = Math.sin(angle) * radius;
      } else if (spawnBurst) {
        const count = Math.max(1, waveCount);
        const start = (spawnBurst.startAngle ?? 0) * DEG;
        const angle = start + (waveIndex / count) * Math.PI * 2;
        const radius = spawnBurst.radius ?? 0;
        particle.x = Math.cos(angle) * radius;
        particle.y = Math.sin(angle) * radius;
      }

      if (speed) {
        const direction = (speed.angle + (random() - 0.5) * speed.spread) * DEG;
        const magnitude = mix(speed.min, speed.max, random());
        particle.vx = Math.cos(direction) * magnitude;
        particle.vy = Math.sin(direction) * magnitude;
      }

      if (acceleration) {
        particle.ax = acceleration.x;
        particle.ay = acceleration.y;
      }

      if (rotation) {
        particle.rotation = mix(rotation.startMin, rotation.startMax, random()) * DEG;
        particle.spin = mix(rotation.speedMin, rotation.speedMax, random()) * DEG;
      }

      if (scale) {
        particle.sizeMultiplier = mix(scale.minMultiplier ?? 1, 1, random());
      }

      applyAppearance(particle, 0);
    },
    update(particle, delta) {
      particle.vx += particle.ax * delta;
      particle.vy += particle.ay * delta;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.rotation += particle.spin * delta;
      applyAppearance(particle, Math.min(1, particle.age / particle.lifetime));
    },
  };

  function applyAppearance(particle: ParticleState, time: number) {
    if (colorStops) particle.tint = sampleStops(colorStops, time, mixColor);
    if (alpha) particle.alpha = sampleStops(alpha.stops, time, mix);
    if (scale)
      particle.size =
        sampleStops(scale.stops, time, mix) * particle.sizeMultiplier;
  }
}
