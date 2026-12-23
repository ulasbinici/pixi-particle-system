import { compileBehaviors, type CompiledBehaviors } from "./behaviors";
import { createParticle, resetParticle } from "./particle";
import { createRandom, rangeValue } from "./random";
import type { EmitterConfig, ParticleState } from "./types";
import { checkEmitter } from "./validate";

export class Emitter {
  readonly particles: ParticleState[] = [];
  readonly config: EmitterConfig;
  emit = true;
  private readonly behaviors: CompiledBehaviors;
  private random: () => number;
  private spawnTimer = 0;
  private elapsed = 0;
  private nextIndex = 0;
  private burstDone = false;

  constructor(config: EmitterConfig) {
    checkEmitter(config);
    this.config = structuredClone(config);
    this.behaviors = compileBehaviors(this.config.behaviors);
    this.random = createRandom(this.config.seed);
  }

  get blend() {
    return this.behaviors.blend;
  }

  get frame() {
    return this.behaviors.frame;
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
  }

  update(deltaSeconds: number) {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0)
      throw new Error("deltaSeconds must be a finite number >= 0");

    this.elapsed += deltaSeconds;

    for (const particle of this.particles) {
      if (!particle.alive) continue;
      particle.age += deltaSeconds;
      if (particle.age >= particle.lifetime) {
        resetParticle(particle);
        continue;
      }
      this.behaviors.update(particle, deltaSeconds);
    }

    if (this.emit) {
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

  private spawnWave(count: number) {
    for (let i = 0; i < count; i++) this.spawnOne(i, count);
  }

  private spawnOne(waveIndex: number, waveCount: number) {
    if (this.liveCount >= this.config.maxParticles) return;
    const particle = this.particles.find((item) => !item.alive) ?? this.alloc();
    resetParticle(particle);
    particle.alive = true;
    particle.seed = (this.config.seed + this.nextIndex) | 0;
    particle.index = this.nextIndex++;
    particle.lifetime = rangeValue(this.config.lifetime, this.random());
    this.behaviors.spawn(particle, this.random, waveIndex, waveCount);
  }

  private alloc() {
    const particle = createParticle();
    this.particles.push(particle);
    return particle;
  }
}
