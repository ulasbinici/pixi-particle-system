import { compileBehaviors, type CompiledBehaviors } from "./behaviors.js";
import { createParticle, resetParticle } from "./particle.js";
import { createRandom, rangeValue } from "./random.js";
import type { EmitterConfig, InheritConfig, ParticleState, SpawnOrigin } from "./types.js";
import { checkEmitter } from "./validate.js";

export class Emitter {
  readonly particles: ParticleState[] = [];
  readonly config: EmitterConfig;
  emit = true;
  autoEmit = true;
  onSpawn?: (particle: ParticleState) => void;
  onDeath?: (particle: ParticleState) => void;
  onLifetime?: (particle: ParticleState, at: number) => void;
  onInterval?: (particle: ParticleState, interval: number) => void;
  lifetimeMarks: number[] = [];
  intervalMarks: number[] = [];
  private readonly behaviors: CompiledBehaviors;
  private random: () => number;
  private spawnTimer = 0;
  private elapsed = 0;
  private nextIndex = 0;
  private burstDone = false;
  private readonly firedLifetime = new Map<ParticleState, Set<number>>();

  constructor(config: EmitterConfig) {
    checkEmitter(config);
    this.config = structuredClone(config);
    this.behaviors = compileBehaviors(this.config.behaviors);
    this.random = createRandom(this.config.seed);
  }

  get blend() {
    return this.behaviors.blend;
  }

  get liveCount() {
    return this.particles.reduce((count, particle) => count + (particle.alive ? 1 : 0), 0);
  }

  reset() {
    for (const particle of this.particles) resetParticle(particle);
    this.random = createRandom(this.config.seed);
    this.spawnTimer = 0;
    this.elapsed = 0;
    this.nextIndex = 0;
    this.burstDone = false;
    this.emit = true;
    this.firedLifetime.clear();
  }

  update(deltaSeconds: number) {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0)
      throw new Error("deltaSeconds must be a finite number >= 0");

    this.elapsed += deltaSeconds;

    for (const particle of this.particles) {
      if (!particle.alive) continue;
      particle.age += deltaSeconds;
      this.emitLifetime(particle);
      this.emitInterval(particle, deltaSeconds);
      if (particle.age >= particle.lifetime) {
        this.onDeath?.(particle);
        this.behaviors.recycle(particle);
        this.firedLifetime.delete(particle);
        resetParticle(particle);
        continue;
      }
      this.behaviors.update(particle, deltaSeconds);
    }

    if (this.emit && this.autoEmit) {
      if (!this.burstDone && this.config.burst > 0) {
        this.spawnWave(this.config.burst);
        this.burstDone = true;
      }
      if (this.config.rate > 0) {
        this.spawnTimer += deltaSeconds;
        const interval = 1 / this.config.rate;
        while (this.spawnTimer >= interval) {
          this.spawnWave(1);
          this.spawnTimer -= interval;
        }
      }
    }

    if (this.config.emitterLifetime >= 0 && this.elapsed >= this.config.emitterLifetime)
      this.emit = false;
  }

  spawnWave(count: number, origin?: SpawnOrigin, inherit?: InheritConfig) {
    for (let i = 0; i < count; i++) this.spawnOne(i, count, origin, inherit);
  }

  private emitInterval(particle: ParticleState, deltaSeconds: number) {
    if (!this.onInterval || this.intervalMarks.length === 0) return;
    const previous = particle.age - deltaSeconds;
    for (const interval of this.intervalMarks) {
      if (interval <= 0) continue;
      const before = Math.floor((previous + 1e-9) / interval);
      const after = Math.floor((particle.age + 1e-9) / interval);
      for (let step = before; step < after; step += 1) this.onInterval(particle, interval);
    }
  }

  private emitLifetime(particle: ParticleState) {
    if (!this.onLifetime || this.lifetimeMarks.length === 0) return;
    const time = particle.lifetime > 0 ? particle.age / particle.lifetime : 1;
    let fired = this.firedLifetime.get(particle);
    if (!fired) {
      fired = new Set();
      this.firedLifetime.set(particle, fired);
    }
    for (const at of this.lifetimeMarks) {
      if (time >= at && !fired.has(at)) {
        fired.add(at);
        this.onLifetime(particle, at);
      }
    }
  }

  private spawnOne(
    waveIndex: number,
    waveCount: number,
    origin?: SpawnOrigin,
    inherit?: InheritConfig,
  ) {
    if (this.liveCount >= this.config.maxParticles) return;
    const particle = this.particles.find((item) => !item.alive) ?? this.alloc();
    resetParticle(particle);
    particle.alive = true;
    particle.seed = (this.config.seed + this.nextIndex) | 0;
    particle.index = this.nextIndex++;
    particle.lifetime = rangeValue(this.config.lifetime, this.random());
    this.behaviors.spawn(particle, this.random, waveIndex, waveCount);
    if (origin) {
      particle.x += origin.x;
      particle.y += origin.y;
      if (inherit?.velocity) {
        particle.vx += origin.vx * inherit.velocity;
        particle.vy += origin.vy * inherit.velocity;
      }
      if (inherit?.color) particle.tint = origin.tint;
      if (inherit?.scale) particle.size = origin.size;
      if (inherit?.rotation) particle.rotation = origin.rotation;
    }
    this.onSpawn?.(particle);
  }

  private alloc() {
    const particle = createParticle();
    this.particles.push(particle);
    return particle;
  }
}
