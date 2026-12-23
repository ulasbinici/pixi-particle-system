import { describe, expect, it } from "vitest";
import { defaultEffect } from "./defaults";
import { Emitter } from "./emitter";
import { checkEffect } from "./validate";

describe("effect validation", () => {
  it("accepts the default effect", () => {
    expect(() => checkEffect(defaultEffect)).not.toThrow();
  });

  it("rejects an unknown behavior", () => {
    const config = structuredClone(defaultEffect);
    config.emitter.behaviors.push({ type: "spawnPoint" });
    expect(() => checkEffect(config)).toThrow(/Duplicate|spawn/);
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
});
