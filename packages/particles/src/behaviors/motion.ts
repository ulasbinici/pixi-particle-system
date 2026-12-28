import { fail, isFiniteNumber } from "../check.js";
import { mix } from "../random.js";
import { registerBehavior } from "../registry.js";
import type { Behavior, BehaviorDefinition } from "../types.js";

const DEG = Math.PI / 180;

function asRecord(config: Behavior) {
  return config as Record<string, unknown>;
}

const speed: BehaviorDefinition = {
  type: "speed",
  order: 10,
  editor: {
    title: "Speed",
    category: "motion",
    fields: [
      { name: "min", kind: "number", label: "Min", default: 80 },
      { name: "max", kind: "number", label: "Max", default: 160 },
      { name: "angle", kind: "number", label: "Angle", default: -90 },
      { name: "spread", kind: "number", label: "Spread", default: 40 },
    ],
  },
  validate(config) {
    const value = asRecord(config);
    if (
      !isFiniteNumber(value.min) ||
      !isFiniteNumber(value.max) ||
      value.min > value.max ||
      !isFiniteNumber(value.angle) ||
      !isFiniteNumber(value.spread)
    )
      fail("Invalid speed");
  },
  create(config) {
    const value = config as Extract<Behavior, { type: "speed" }>;
    return {
      type: "speed",
      order: 10,
      init(particle, context) {
        const direction = (value.angle + (context.random() - 0.5) * value.spread) * DEG;
        const magnitude = mix(value.min, value.max, context.random());
        particle.vx = Math.cos(direction) * magnitude;
        particle.vy = Math.sin(direction) * magnitude;
      },
    };
  },
};

const acceleration: BehaviorDefinition = {
  type: "acceleration",
  order: 11,
  editor: {
    title: "Acceleration",
    category: "motion",
    fields: [
      { name: "x", kind: "number", label: "X", default: 0 },
      { name: "y", kind: "number", label: "Y", default: 120 },
    ],
  },
  validate(config) {
    const value = asRecord(config);
    if (!isFiniteNumber(value.x) || !isFiniteNumber(value.y)) fail("Invalid acceleration");
  },
  create(config) {
    const value = config as Extract<Behavior, { type: "acceleration" }>;
    return {
      type: "acceleration",
      order: 11,
      init(particle) {
        particle.ax = value.x;
        particle.ay = value.y;
      },
    };
  },
};

const rotation: BehaviorDefinition = {
  type: "rotation",
  order: 12,
  editor: {
    title: "Rotation",
    category: "motion",
    fields: [
      { name: "startMin", kind: "number", label: "Start Min", default: 0 },
      { name: "startMax", kind: "number", label: "Start Max", default: 360 },
      { name: "speedMin", kind: "number", label: "Speed Min", default: -90 },
      { name: "speedMax", kind: "number", label: "Speed Max", default: 90 },
    ],
  },
  validate(config) {
    const value = asRecord(config);
    if (
      !isFiniteNumber(value.startMin) ||
      !isFiniteNumber(value.startMax) ||
      !isFiniteNumber(value.speedMin) ||
      !isFiniteNumber(value.speedMax)
    )
      fail("Invalid rotation");
  },
  create(config) {
    const value = config as Extract<Behavior, { type: "rotation" }>;
    return {
      type: "rotation",
      order: 12,
      init(particle, context) {
        particle.rotation = mix(value.startMin, value.startMax, context.random()) * DEG;
        particle.spin = mix(value.speedMin, value.speedMax, context.random()) * DEG;
      },
    };
  },
};

export function registerMotionBehaviors() {
  registerBehavior(speed);
  registerBehavior(acceleration);
  registerBehavior(rotation);
}
