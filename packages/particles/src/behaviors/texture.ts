import { checkFrameList, fail, isFiniteNumber } from "../check.js";
import { registerBehavior } from "../registry.js";
import type { Behavior, BehaviorDefinition } from "../types.js";

function asRecord(config: Behavior) {
  return config as Record<string, unknown>;
}

function checkFps(value: unknown) {
  if (value !== undefined && (!isFiniteNumber(value) || value <= 0)) fail("Invalid animation fps");
}

function checkLoop(value: unknown) {
  if (value !== undefined && typeof value !== "boolean") fail("Invalid animation loop");
}

function frameAt(frames: string[], age: number, fps: number, loop: boolean, offset: number) {
  const last = frames.length - 1;
  const index = Math.floor(age * fps) + offset;
  if (loop) return frames[((index % frames.length) + frames.length) % frames.length];
  return frames[Math.min(last, Math.max(0, index))];
}

const texture: BehaviorDefinition = {
  type: "texture",
  order: 20,
  group: "texture",
  editor: {
    title: "Texture",
    category: "texture",
    fields: [{ name: "frame", kind: "string", label: "Frame" }],
  },
  validate(config) {
    const frame = asRecord(config).frame;
    if (frame !== undefined && typeof frame !== "string") fail("Invalid texture frame");
  },
  create(config) {
    const frame = (config as Extract<Behavior, { type: "texture" }>).frame ?? "";
    return {
      type: "texture",
      order: 20,
      init(particle) {
        particle.frame = frame;
      },
    };
  },
};

const textureRandom: BehaviorDefinition = {
  type: "textureRandom",
  order: 20,
  group: "texture",
  editor: {
    title: "Random Texture",
    category: "texture",
    fields: [{ name: "frames", kind: "stringList", label: "Frames" }],
  },
  validate(config) {
    checkFrameList(asRecord(config).frames, "textureRandom");
  },
  create(config) {
    const frames = (config as Extract<Behavior, { type: "textureRandom" }>).frames;
    return {
      type: "textureRandom",
      order: 20,
      init(particle, context) {
        particle.frame = frames[Math.floor(context.random() * frames.length)] ?? frames[0];
      },
    };
  },
};

const textureOrdered: BehaviorDefinition = {
  type: "textureOrdered",
  order: 20,
  group: "texture",
  editor: {
    title: "Ordered Texture",
    category: "texture",
    fields: [{ name: "frames", kind: "stringList", label: "Frames" }],
  },
  validate(config) {
    checkFrameList(asRecord(config).frames, "textureOrdered");
  },
  create(config) {
    const frames = (config as Extract<Behavior, { type: "textureOrdered" }>).frames;
    return {
      type: "textureOrdered",
      order: 20,
      init(particle) {
        particle.frame = frames[particle.index % frames.length];
      },
    };
  },
};

function animatedDefinition(
  type: "animatedSingle" | "animatedRandom",
  title: string,
): BehaviorDefinition {
  return {
    type,
    order: 20,
    group: "texture",
    editor: {
      title,
      category: "texture",
      fields: [
        { name: "frames", kind: "stringList", label: "Frames" },
        { name: "fps", kind: "number", label: "FPS", default: 12 },
        { name: "loop", kind: "boolean", label: "Loop", default: true },
      ],
    },
    validate(config) {
      const value = asRecord(config);
      checkFrameList(value.frames, type);
      checkFps(value.fps);
      checkLoop(value.loop);
    },
    create(config) {
      const value = config as Extract<Behavior, { type: "animatedSingle" | "animatedRandom" }>;
      const fps = value.fps ?? 12;
      const loop = value.loop ?? true;
      const offsets = new WeakMap<object, number>();
      const apply = (particle: { age: number; frame: string }) => {
        particle.frame = frameAt(value.frames, particle.age, fps, loop, offsets.get(particle) ?? 0);
      };
      return {
        type,
        order: 20,
        init(particle, context) {
          const offset =
            type === "animatedRandom"
              ? Math.floor(context.random() * value.frames.length)
              : 0;
          offsets.set(particle, offset);
          apply(particle);
        },
        update: apply,
      };
    },
  };
}

export function registerTextureBehaviors() {
  registerBehavior(texture);
  registerBehavior(textureRandom);
  registerBehavior(textureOrdered);
  registerBehavior(animatedDefinition("animatedSingle", "Animated Texture"));
  registerBehavior(animatedDefinition("animatedRandom", "Random Animated Texture"));
}
