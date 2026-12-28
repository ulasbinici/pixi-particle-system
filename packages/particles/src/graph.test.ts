import { describe, expect, it } from "vitest";
import { ParticleGraph } from "./graph.js";
import { getPreset } from "./presets.js";
import type { EmitterConfig, GraphEffectConfig } from "./types.js";
import { checkEffect } from "./validate.js";

const spark = (seed: number, extras: Partial<EmitterConfig> = {}): EmitterConfig => ({
  lifetime: { min: 0.4, max: 0.4 },
  rate: 0,
  burst: 1,
  maxParticles: 16,
  emitterLifetime: 0.05,
  seed,
  behaviors: [{ type: "spawnPoint" }],
  ...extras,
});

function graph(links: GraphEffectConfig["links"], nodes?: GraphEffectConfig["nodes"]): GraphEffectConfig {
  return {
    version: 1,
    name: "Graph",
    nodes: nodes ?? [
      { id: "root", emitter: spark(1) },
      { id: "child", emitter: spark(2, { burst: 0, emitterLifetime: -1, maxParticles: 32 }) },
    ],
    links,
  };
}

describe("graph validation", () => {
  it("accepts a death chain", () => {
    expect(() =>
      checkEffect(
        graph([{ from: "root", to: "child", event: "death", count: 3 }]),
      ),
    ).not.toThrow();
  });

  it("rejects cycles", () => {
    expect(() =>
      checkEffect(
        graph([
          { from: "root", to: "child", event: "death" },
          { from: "child", to: "root", event: "death" },
        ]),
      ),
    ).toThrow(/cycle/i);
  });

  it("rejects unreachable nodes", () => {
    expect(() =>
      checkEffect({
        version: 1,
        name: "Broken",
        nodes: [
          { id: "root", emitter: spark(1) },
          { id: "child", emitter: spark(2, { burst: 0 }) },
          { id: "orphan", emitter: spark(3, { burst: 0 }) },
        ],
        links: [{ from: "root", to: "child", event: "death" }],
        roots: ["root"],
      }),
    ).toThrow(/Unreachable/);
  });

  it("accepts the firework preset", () => {
    expect(() => checkEffect(getPreset("firework"))).not.toThrow();
    expect(() => checkEffect(getPreset("lagoon"))).not.toThrow();
    expect(() => checkEffect(getPreset("rose"))).not.toThrow();
    expect(() => checkEffect(getPreset("aurora"))).not.toThrow();
    expect(() => checkEffect(getPreset("bubble"))).not.toThrow();
    expect(() => checkEffect(getPreset("rain"))).not.toThrow();
    expect(() => checkEffect(getPreset("campfire"))).not.toThrow();
    expect(() => checkEffect(getPreset("smoke"))).not.toThrow();
    expect(() => checkEffect(getPreset("flame"))).not.toThrow();
    expect(() => checkEffect(getPreset("fountain"))).not.toThrow();
    expect(() => checkEffect(getPreset("explosion"))).not.toThrow();
    expect(() => checkEffect(getPreset("coins"))).not.toThrow();
    expect(() => checkEffect(getPreset("cartoonSmokeBlast"))).not.toThrow();
    expect(() => checkEffect(getPreset("gas"))).not.toThrow();
    expect(() => checkEffect(getPreset("bubbleSpray"))).not.toThrow();
    expect(() => checkEffect(getPreset("bubbleStream"))).not.toThrow();
    expect(() => checkEffect(getPreset("explosion2"))).not.toThrow();
    expect(() => checkEffect(getPreset("explosion3"))).not.toThrow();
    expect(() => checkEffect(getPreset("megamanDeath"))).not.toThrow();
    expect(() => checkEffect(getPreset("flameUneven"))).not.toThrow();
  });

  it("spawns interval children at the source particle", () => {
    const player = new ParticleGraph({
      version: 1,
      name: "Trail",
      nodes: [
        {
          id: "root",
          emitter: spark(4, {
            lifetime: { min: 0.5, max: 0.5 },
            behaviors: [
              { type: "spawnPoint" },
              { type: "speed", min: 100, max: 100, angle: 0, spread: 0 },
            ],
          }),
        },
        {
          id: "child",
          emitter: spark(5, { burst: 0, emitterLifetime: -1 }),
        },
      ],
      links: [{ from: "root", to: "child", event: "interval", interval: 0.1, count: 1 }],
    });
    player.update(0.01);
    player.update(0.05);
    player.update(0.06);
    const child = player.nodes.get("child")?.particles.find((particle) => particle.alive);
    expect(child).toBeTruthy();
    expect(child?.x).toBeCloseTo(5);
  });
});

describe("graph playback", () => {
  it("spawns child particles when a parent dies", () => {
    const player = new ParticleGraph(
      graph([{ from: "root", to: "child", event: "death", count: 4 }]),
    );
    player.update(0.01);
    expect(player.nodes.get("root")?.liveCount).toBe(1);
    expect(player.nodes.get("child")?.liveCount).toBe(0);
    player.update(0.5);
    expect(player.nodes.get("root")?.liveCount).toBe(0);
    expect(player.nodes.get("child")?.liveCount).toBe(4);
  });

  it("spawns on birth and respects delay", () => {
    const player = new ParticleGraph(
      graph([{ from: "root", to: "child", event: "birth", count: 2, delay: 0.2 }]),
    );
    player.update(0.01);
    expect(player.nodes.get("child")?.liveCount).toBe(0);
    player.update(0.2);
    expect(player.nodes.get("child")?.liveCount).toBe(2);
  });

  it("fires interval and trigger links", () => {
    const interval = new ParticleGraph(
      graph([{ from: "root", to: "child", event: "interval", interval: 0.25, count: 1 }]),
    );
    interval.update(0.01);
    expect(interval.nodes.get("child")?.liveCount).toBe(0);
    interval.update(0.25);
    expect(interval.nodes.get("child")?.liveCount).toBe(1);

    const triggered = new ParticleGraph(
      graph([{ from: "root", to: "child", event: "trigger", trigger: "boom", count: 3 }]),
    );
    triggered.trigger("boom");
    expect(triggered.nodes.get("child")?.liveCount).toBe(3);
  });

  it("fires a lifetime link before death", () => {
    const player = new ParticleGraph(
      graph([{ from: "root", to: "child", event: "lifetime", at: 0.5, count: 2 }]),
    );
    player.update(0.01);
    player.update(0.21);
    expect(player.nodes.get("child")?.liveCount).toBe(2);
    expect(player.nodes.get("root")?.liveCount).toBe(1);
  });

  it("inherits parent position and velocity", () => {
    const player = new ParticleGraph({
      version: 1,
      name: "Inherit",
      nodes: [
        {
          id: "root",
          emitter: spark(4, {
            behaviors: [
              { type: "spawnPoint" },
              { type: "speed", min: 100, max: 100, angle: 0, spread: 0 },
            ],
          }),
        },
        {
          id: "child",
          emitter: spark(5, { burst: 0, emitterLifetime: -1 }),
        },
      ],
      links: [
        {
          from: "root",
          to: "child",
          event: "death",
          count: 1,
          inherit: { velocity: 1 },
        },
      ],
    });
    player.update(0.01);
    player.update(0.2);
    player.update(0.2);
    const child = player.nodes.get("child")?.particles.find((particle) => particle.alive);
    expect(child).toBeTruthy();
    expect(child?.x).toBeGreaterThan(10);
    expect(child?.vx).toBeGreaterThan(90);
  });

  it("plays the lagoon firework graph", () => {
    const player = new ParticleGraph(getPreset("lagoon"));
    player.update(0.02);
    expect(player.nodes.get("source")?.liveCount).toBe(1);
    player.update(0.04);
    expect(player.nodes.get("trail")?.liveCount).toBeGreaterThan(0);
    player.update(1.4);
    expect(player.nodes.get("petals")?.liveCount).toBe(60);
    expect(player.nodes.get("heart")?.liveCount).toBe(35);
  });

  it("keeps single-emitter playback working", () => {
    const player = new ParticleGraph(spark(9, { burst: 0, rate: 10, emitterLifetime: -1 }));
    player.update(0.3);
    expect(player.particleCount).toBeGreaterThan(0);
  });
});
