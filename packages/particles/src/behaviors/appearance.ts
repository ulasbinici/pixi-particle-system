import { checkColorStops, checkStops, fail, isFiniteNumber } from "../check.js";
import { mixColor, parseColor, sampleStops } from "../color.js";
import { mix } from "../random.js";
import { registerBehavior } from "../registry.js";
import type { Behavior, BehaviorDefinition, BlendMode, Stop } from "../types.js";

const BLEND = new Set<BlendMode>(["normal", "add", "multiply", "screen"]);

function asRecord(config: Behavior) {
  return config as Record<string, unknown>;
}

function lifetimeTime(age: number, lifetime: number) {
  return Math.min(1, age / lifetime);
}

const color: BehaviorDefinition = {
  type: "color",
  order: 30,
  editor: {
    title: "Color",
    category: "appearance",
    fields: [{ name: "stops", kind: "colorStops", label: "Stops" }],
  },
  validate(config) {
    checkColorStops(asRecord(config).stops as Stop<string>[]);
  },
  create(config) {
    const stops = (config as Extract<Behavior, { type: "color" }>).stops.map((stop) => ({
      time: stop.time,
      value: parseColor(stop.value),
    }));
    const apply = (particle: { age: number; lifetime: number; tint: number }) => {
      particle.tint = sampleStops(stops, lifetimeTime(particle.age, particle.lifetime), mixColor);
    };
    return {
      type: "color",
      order: 30,
      init: apply,
      update: apply,
    };
  },
};

const alpha: BehaviorDefinition = {
  type: "alpha",
  order: 31,
  editor: {
    title: "Alpha",
    category: "appearance",
    fields: [{ name: "stops", kind: "numberStops", label: "Stops" }],
  },
  validate(config) {
    checkStops(asRecord(config).stops as Stop<number>[], "alpha", (value) => {
      if (!isFiniteNumber(value) || value < 0 || value > 1) fail("Invalid alpha stop");
    });
  },
  create(config) {
    const stops = (config as Extract<Behavior, { type: "alpha" }>).stops;
    const apply = (particle: { age: number; lifetime: number; alpha: number }) => {
      particle.alpha = sampleStops(stops, lifetimeTime(particle.age, particle.lifetime), mix);
    };
    return {
      type: "alpha",
      order: 31,
      init: apply,
      update: apply,
    };
  },
};

const scale: BehaviorDefinition = {
  type: "scale",
  order: 32,
  editor: {
    title: "Scale",
    category: "appearance",
    fields: [
      { name: "stops", kind: "numberStops", label: "Stops" },
      { name: "minMultiplier", kind: "number", label: "Min Multiplier", default: 1 },
    ],
  },
  validate(config) {
    const value = asRecord(config);
    checkStops(value.stops as Stop<number>[], "scale", (stop) => {
      if (!isFiniteNumber(stop) || stop < 0) fail("Invalid scale stop");
    });
    if (
      value.minMultiplier !== undefined &&
      (!isFiniteNumber(value.minMultiplier) ||
        value.minMultiplier < 0 ||
        value.minMultiplier > 1)
    )
      fail("Invalid scale minMultiplier");
  },
  create(config) {
    const value = config as Extract<Behavior, { type: "scale" }>;
    const apply = (particle: {
      age: number;
      lifetime: number;
      size: number;
      sizeMultiplier: number;
    }) => {
      particle.size =
        sampleStops(value.stops, lifetimeTime(particle.age, particle.lifetime), mix) *
        particle.sizeMultiplier;
    };
    return {
      type: "scale",
      order: 32,
      init(particle, context) {
        particle.sizeMultiplier = mix(value.minMultiplier ?? 1, 1, context.random());
        apply(particle);
      },
      update: apply,
    };
  },
};

const blend: BehaviorDefinition = {
  type: "blend",
  order: 40,
  editor: {
    title: "Blend",
    category: "appearance",
    fields: [
      {
        name: "mode",
        kind: "select",
        label: "Mode",
        options: ["normal", "add", "multiply", "screen"],
        default: "normal",
      },
    ],
  },
  validate(config) {
    if (!BLEND.has(asRecord(config).mode as BlendMode)) fail("Invalid blend mode");
  },
  create(config) {
    const mode = (config as Extract<Behavior, { type: "blend" }>).mode;
    return { type: "blend", order: 40, blend: mode };
  },
};

export function registerAppearanceBehaviors() {
  registerBehavior(color);
  registerBehavior(alpha);
  registerBehavior(scale);
  registerBehavior(blend);
}
