import { fail, isFiniteNumber } from "../check.js";
import { mix } from "../random.js";
import { registerBehavior } from "../registry.js";
import type { Behavior, BehaviorDefinition } from "../types.js";

const DEG = Math.PI / 180;

function asRecord(config: Behavior) {
  return config as Record<string, unknown>;
}

const spawnPoint: BehaviorDefinition = {
  type: "spawnPoint",
  order: 0,
  group: "spawn",
  editor: { title: "Spawn Point", category: "spawn", fields: [] },
  validate() {},
  create() {
    return { type: "spawnPoint", order: 0 };
  },
};

const spawnRect: BehaviorDefinition = {
  type: "spawnRect",
  order: 0,
  group: "spawn",
  editor: {
    title: "Spawn Rectangle",
    category: "spawn",
    fields: [
      { name: "width", kind: "number", label: "Width", default: 16 },
      { name: "height", kind: "number", label: "Height", default: 16 },
    ],
  },
  validate(config) {
    const value = asRecord(config);
    if (!isFiniteNumber(value.width) || !isFiniteNumber(value.height)) fail("Invalid spawnRect");
    if (value.width < 0 || value.height < 0) fail("spawnRect size must be >= 0");
  },
  create(config) {
    const { width, height } = config as Extract<Behavior, { type: "spawnRect" }>;
    return {
      type: "spawnRect",
      order: 0,
      init(particle, context) {
        particle.x = (context.random() - 0.5) * width;
        particle.y = (context.random() - 0.5) * height;
      },
    };
  },
};

const spawnCircle: BehaviorDefinition = {
  type: "spawnCircle",
  order: 0,
  group: "spawn",
  editor: {
    title: "Spawn Circle",
    category: "spawn",
    fields: [{ name: "radius", kind: "number", label: "Radius", default: 16 }],
  },
  validate(config) {
    const value = asRecord(config);
    if (!isFiniteNumber(value.radius) || value.radius < 0) fail("Invalid spawnCircle");
  },
  create(config) {
    const { radius } = config as Extract<Behavior, { type: "spawnCircle" }>;
    return {
      type: "spawnCircle",
      order: 0,
      init(particle, context) {
        const angle = context.random() * Math.PI * 2;
        const distance = Math.sqrt(context.random()) * radius;
        particle.x = Math.cos(angle) * distance;
        particle.y = Math.sin(angle) * distance;
      },
    };
  },
};

const spawnRing: BehaviorDefinition = {
  type: "spawnRing",
  order: 0,
  group: "spawn",
  editor: {
    title: "Spawn Ring",
    category: "spawn",
    fields: [
      { name: "minRadius", kind: "number", label: "Min Radius", default: 8 },
      { name: "maxRadius", kind: "number", label: "Max Radius", default: 24 },
    ],
  },
  validate(config) {
    const value = asRecord(config);
    if (
      !isFiniteNumber(value.minRadius) ||
      !isFiniteNumber(value.maxRadius) ||
      value.minRadius < 0 ||
      value.maxRadius < value.minRadius
    )
      fail("Invalid spawnRing");
  },
  create(config) {
    const { minRadius, maxRadius } = config as Extract<Behavior, { type: "spawnRing" }>;
    return {
      type: "spawnRing",
      order: 0,
      init(particle, context) {
        const angle = context.random() * Math.PI * 2;
        const distance = mix(minRadius, maxRadius, context.random());
        particle.x = Math.cos(angle) * distance;
        particle.y = Math.sin(angle) * distance;
      },
    };
  },
};

const spawnBurst: BehaviorDefinition = {
  type: "spawnBurst",
  order: 0,
  group: "spawn",
  editor: {
    title: "Spawn Burst",
    category: "spawn",
    fields: [
      { name: "radius", kind: "number", label: "Radius", default: 0 },
      { name: "startAngle", kind: "number", label: "Start Angle", default: 0 },
    ],
  },
  validate(config) {
    const value = asRecord(config);
    if (value.radius !== undefined && (!isFiniteNumber(value.radius) || value.radius < 0))
      fail("Invalid spawnBurst radius");
    if (value.startAngle !== undefined && !isFiniteNumber(value.startAngle))
      fail("Invalid spawnBurst startAngle");
  },
  create(config) {
    const burst = config as Extract<Behavior, { type: "spawnBurst" }>;
    return {
      type: "spawnBurst",
      order: 0,
      init(particle, context) {
        const count = Math.max(1, context.waveCount);
        const start = (burst.startAngle ?? 0) * DEG;
        const angle = start + (context.waveIndex / count) * Math.PI * 2;
        const radius = burst.radius ?? 0;
        particle.x = Math.cos(angle) * radius;
        particle.y = Math.sin(angle) * radius;
      },
    };
  },
};

export function registerSpawnBehaviors() {
  registerBehavior(spawnPoint);
  registerBehavior(spawnRect);
  registerBehavior(spawnCircle);
  registerBehavior(spawnRing);
  registerBehavior(spawnBurst);
}
