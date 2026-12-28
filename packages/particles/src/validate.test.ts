import { describe, expect, it } from "vitest";
import { ensureBuiltinBehaviors } from "./behaviors.js";
import { defaultEffect } from "./defaults.js";
import { Emitter } from "./emitter.js";
import { getPreset } from "./presets.js";
import { getBehaviorEditor, listBehaviors, registerBehavior } from "./registry.js";
import { checkEffect } from "./validate.js";

ensureBuiltinBehaviors();

describe("effect validation", () => {
  it("accepts the default effect", () => {
    expect(() => checkEffect(defaultEffect)).not.toThrow();
    expect(defaultEffect.emitter.behaviors).toContainEqual({
      type: "texture",
      frame: "circle",
    });
  });

  it("rejects a duplicate spawn behavior", () => {
    const config = structuredClone(defaultEffect);
    config.emitter.behaviors.push({ type: "spawnPoint" });
    expect(() => checkEffect(config)).toThrow(/Duplicate|spawn/);
  });

  it("rejects an unknown behavior", () => {
    const config = structuredClone(defaultEffect);
    config.emitter.behaviors.push({ type: "wind" });
    expect(() => checkEffect(config)).toThrow(/Unknown behavior/);
  });

  it("accepts a registered custom behavior", () => {
    registerBehavior({
      type: "wind",
      order: 15,
      editor: {
        title: "Wind",
        category: "custom",
        fields: [{ name: "x", kind: "number", label: "X", default: 0 }],
      },
      validate(config) {
        if (typeof (config as { x?: unknown }).x !== "number")
          throw new Error("Invalid wind");
      },
      create(config) {
        const x = (config as { x: number }).x;
        return {
          type: "wind",
          order: 15,
          update(particle, delta) {
            particle.x += x * delta;
          },
        };
      },
    });

    const config = structuredClone(defaultEffect);
    config.emitter.behaviors.push({ type: "wind", x: 40 });
    expect(() => checkEffect(config)).not.toThrow();
    expect(getBehaviorEditor("wind")?.title).toBe("Wind");
  });
});

describe("behavior registry", () => {
  it("lists built-in behaviors with editor metadata", () => {
    const types = listBehaviors().map((behavior) => behavior.type);
    expect(types).toContain("spawnPoint");
    expect(types).toContain("textureRandom");
    expect(types).toContain("animatedSingle");
    expect(getBehaviorEditor("speed")?.fields.some((field) => field.name === "angle")).toBe(
      true,
    );
  });
});

describe("emitter playback", () => {
  it("spawns particles over time and recycles them after lifetime", () => {
    const emitter = new Emitter({
      lifetime: { min: 0.4, max: 0.4 },
      rate: 10,
      burst: 0,
      maxParticles: 20,
      emitterLifetime: -1,
      seed: 7,
      behaviors: [{ type: "spawnPoint" }],
    });
    emitter.update(0.3);
    expect(emitter.liveCount).toBeGreaterThan(0);
    emitter.emit = false;
    emitter.update(0.5);
    expect(emitter.liveCount).toBe(0);
  });

  it("respects maxParticles", () => {
    const emitter = new Emitter({
      lifetime: { min: 2, max: 2 },
      rate: 100,
      burst: 0,
      maxParticles: 5,
      emitterLifetime: -1,
      seed: 3,
      behaviors: [{ type: "spawnPoint" }],
    });
    emitter.update(1);
    expect(emitter.liveCount).toBe(5);
  });

  it("keeps newly spawned burst particles at age 0", () => {
    const emitter = new Emitter({
      lifetime: { min: 0.5, max: 0.5 },
      rate: 0,
      burst: 8,
      maxParticles: 16,
      emitterLifetime: 0.05,
      seed: 5,
      behaviors: [{ type: "spawnBurst", radius: 4 }],
    });
    emitter.update(0.2);
    const live = emitter.particles.filter((particle) => particle.alive);
    expect(live).toHaveLength(8);
    expect(live.every((particle) => particle.age === 0)).toBe(true);
  });

  it("replays the same seed", () => {
    const config = {
      lifetime: { min: 1, max: 1 },
      rate: 8,
      burst: 4,
      maxParticles: 40,
      emitterLifetime: -1,
      seed: 99,
      behaviors: [
        { type: "spawnCircle" as const, radius: 20 },
        { type: "speed" as const, min: 10, max: 40, angle: -90, spread: 50 },
      ],
    };
    const a = new Emitter(config);
    const b = new Emitter(config);
    a.update(0.4);
    b.update(0.4);
    expect(a.particles.filter((p) => p.alive).map((p) => [p.x, p.y, p.vx, p.vy])).toEqual(
      b.particles.filter((p) => p.alive).map((p) => [p.x, p.y, p.vx, p.vy]),
    );
  });

  it("assigns random, ordered, and animated frames", () => {
    const random = new Emitter({
      lifetime: { min: 2, max: 2 },
      rate: 0,
      burst: 8,
      maxParticles: 8,
      emitterLifetime: 0.05,
      seed: 12,
      behaviors: [
        { type: "spawnPoint" },
        { type: "textureRandom", frames: ["circle", "square"] },
      ],
    });
    random.update(0.01);
    const randomFrames = new Set(
      random.particles.filter((particle) => particle.alive).map((particle) => particle.frame),
    );
    expect(randomFrames.size).toBeGreaterThan(1);

    const ordered = new Emitter({
      lifetime: { min: 2, max: 2 },
      rate: 0,
      burst: 4,
      maxParticles: 4,
      emitterLifetime: 0.05,
      seed: 12,
      behaviors: [
        { type: "spawnPoint" },
        { type: "textureOrdered", frames: ["a", "b"] },
      ],
    });
    ordered.update(0.01);
    expect(
      ordered.particles.filter((particle) => particle.alive).map((particle) => particle.frame),
    ).toEqual(["a", "b", "a", "b"]);

    const animated = new Emitter({
      lifetime: { min: 1, max: 1 },
      rate: 0,
      burst: 1,
      maxParticles: 1,
      emitterLifetime: 0.05,
      seed: 12,
      behaviors: [
        { type: "spawnPoint" },
        { type: "animatedSingle", frames: ["coin0", "coin1", "coin2"], fps: 10, loop: true },
      ],
    });
    animated.update(0.01);
    expect(animated.particles[0].frame).toBe("coin0");
    animated.update(0.15);
    expect(animated.particles[0].frame).toBe("coin1");
  });

  it("lets a custom behavior move particles", () => {
    registerBehavior(
      {
        type: "nudge",
        order: 50,
        editor: { title: "Nudge", category: "custom", fields: [] },
        validate() {},
        create() {
          return {
            type: "nudge",
            order: 50,
            update(particle) {
              particle.x += 5;
            },
          };
        },
      },
      { overwrite: true },
    );

    const emitter = new Emitter({
      lifetime: { min: 1, max: 1 },
      rate: 0,
      burst: 1,
      maxParticles: 1,
      emitterLifetime: 0.05,
      seed: 1,
      behaviors: [{ type: "spawnPoint" }, { type: "nudge" }],
    });
    emitter.update(0.1);
    expect(emitter.particles[0].age).toBe(0);
    emitter.update(0.1);
    expect(emitter.particles[0].x).toBe(5);
  });

  it("accepts the sparks and coins presets", () => {
    expect(() => checkEffect(getPreset("sparks"))).not.toThrow();
    expect(() => checkEffect(getPreset("coins"))).not.toThrow();
    expect(() => checkEffect(getPreset("firework"))).not.toThrow();
    expect(() => checkEffect(getPreset("lagoon"))).not.toThrow();
    expect(() => checkEffect(getPreset("rose"))).not.toThrow();
    expect(() => checkEffect(getPreset("aurora"))).not.toThrow();
    expect(() => checkEffect(getPreset("bubble"))).not.toThrow();
    expect(() => checkEffect(getPreset("rain"))).not.toThrow();
    expect(() => checkEffect(getPreset("campfire"))).not.toThrow();
    expect(() => checkEffect(getPreset("flame"))).not.toThrow();
    expect(() => checkEffect(getPreset("smoke"))).not.toThrow();
    expect(() => checkEffect(getPreset("cartoonSmoke"))).not.toThrow();
    expect(() => checkEffect(getPreset("cartoonSmokeBlast"))).not.toThrow();
    expect(() => checkEffect(getPreset("gas"))).not.toThrow();
    expect(() => checkEffect(getPreset("bubbleSpray"))).not.toThrow();
    expect(() => checkEffect(getPreset("bubbleStream"))).not.toThrow();
    expect(() => checkEffect(getPreset("explosion2"))).not.toThrow();
    expect(() => checkEffect(getPreset("explosion3"))).not.toThrow();
    expect(() => checkEffect(getPreset("megamanDeath"))).not.toThrow();
    expect(() => checkEffect(getPreset("flameUneven"))).not.toThrow();
  });
});
