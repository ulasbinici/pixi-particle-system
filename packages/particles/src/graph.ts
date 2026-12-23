import { Emitter } from "./emitter";
import { normalizeEffect } from "./graph-config";
import { createRandom } from "./random";
import type {
  EffectConfig,
  EffectLink,
  EmitterConfig,
  ParticleState,
  SpawnOrigin,
} from "./types";
import { checkEffect, checkEmitter } from "./validate";

type PendingEvent = {
  remaining: number;
  link: EffectLink;
  origin: SpawnOrigin;
};

const ORIGIN: SpawnOrigin = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  rotation: 0,
  size: 16,
  tint: 0xffffff,
};

function snapshot(particle: ParticleState): SpawnOrigin {
  return {
    x: particle.x,
    y: particle.y,
    vx: particle.vx,
    vy: particle.vy,
    rotation: particle.rotation,
    size: particle.size,
    tint: particle.tint,
  };
}

export class ParticleGraph {
  readonly nodes = new Map<string, Emitter>();
  readonly roots: string[];
  private readonly links: EffectLink[];
  private readonly pending: PendingEvent[] = [];
  private readonly intervalTimers = new Map<EffectLink, number>();
  private random: () => number;
  private readonly seed: number;
  private emitting = true;

  constructor(config: EffectConfig | EmitterConfig) {
    if ("version" in config) checkEffect(config);
    else checkEmitter(config);
    const graph = normalizeEffect(config);
    this.links = graph.links;
    this.roots = graph.roots;
    this.seed = graph.nodes[0]?.emitter.seed ?? 1;
    this.random = createRandom(this.seed);

    for (const node of graph.nodes) {
      const emitter = new Emitter(node.emitter);
      emitter.autoEmit = this.roots.includes(node.id);
      emitter.lifetimeMarks = this.links
        .filter((link) => link.from === node.id && link.event === "lifetime")
        .map((link) => link.at ?? 1);
      emitter.onSpawn = (particle) => this.fire("birth", node.id, snapshot(particle));
      emitter.onDeath = (particle) => this.fire("death", node.id, snapshot(particle));
      emitter.onLifetime = (particle, at) =>
        this.fire("lifetime", node.id, snapshot(particle), at);
      this.nodes.set(node.id, emitter);
    }

    for (const link of this.links) {
      if (link.event === "interval") this.intervalTimers.set(link, 0);
    }
  }

  get emitter() {
    const root = this.nodes.get(this.roots[0]);
    if (!root) throw new Error("Graph has no root emitter");
    return root;
  }

  get emit() {
    return this.emitting;
  }

  set emit(value: boolean) {
    this.emitting = value;
    for (const id of this.roots) {
      const emitter = this.nodes.get(id);
      if (emitter) emitter.emit = value;
    }
  }

  get particleCount() {
    let count = 0;
    for (const emitter of this.nodes.values()) count += emitter.liveCount;
    return count;
  }

  update(deltaSeconds: number) {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0)
      throw new Error("deltaSeconds must be a finite number >= 0");

    for (const emitter of this.nodes.values()) emitter.update(deltaSeconds);
    this.advanceIntervals(deltaSeconds);
    this.advancePending(deltaSeconds);
    this.flushReady();
  }

  reset() {
    this.pending.length = 0;
    this.random = createRandom(this.seed);
    for (const link of this.intervalTimers.keys()) this.intervalTimers.set(link, 0);
    for (const emitter of this.nodes.values()) emitter.reset();
    this.emit = true;
  }

  trigger(name?: string) {
    for (const link of this.links) {
      if (link.event !== "trigger") continue;
      if (name === undefined) {
        this.queue(link, ORIGIN);
        continue;
      }
      if (link.trigger === name) this.queue(link, ORIGIN);
    }
    this.flushReady();
  }

  private fire(
    event: EffectLink["event"],
    from: string,
    origin: SpawnOrigin,
    at?: number,
  ) {
    for (const link of this.links) {
      if (link.from !== from || link.event !== event) continue;
      if (event === "lifetime" && (link.at ?? 1) !== at) continue;
      this.queue(link, origin);
    }
  }

  private queue(link: EffectLink, origin: SpawnOrigin) {
    const probability = link.probability ?? 1;
    if (probability < 1 && this.random() >= probability) return;
    this.pending.push({ remaining: link.delay ?? 0, link, origin });
  }

  private flushReady() {
    for (let i = 0; i < this.pending.length; ) {
      const item = this.pending[i];
      if (item.remaining > 0) {
        i += 1;
        continue;
      }
      this.pending.splice(i, 1);
      this.spawn(item.link, item.origin);
    }
  }

  private spawn(link: EffectLink, origin: SpawnOrigin) {
    const target = this.nodes.get(link.to);
    if (!target) return;
    target.spawnWave(link.count ?? 1, origin, link.inherit);
  }

  private advanceIntervals(deltaSeconds: number) {
    if (!this.emitting) return;
    for (const [link, elapsed] of this.intervalTimers) {
      const interval = link.interval ?? 0;
      let next = elapsed + deltaSeconds;
      while (next >= interval) {
        this.queue(link, ORIGIN);
        next -= interval;
      }
      this.intervalTimers.set(link, next);
    }
  }

  private advancePending(deltaSeconds: number) {
    for (const item of this.pending) item.remaining -= deltaSeconds;
  }
}
