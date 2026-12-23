import {
  Particle,
  ParticleContainer,
  Rectangle,
  type Texture,
} from "pixi.js";
import type { BlendMode, ParticleState } from "./types";

export class ParticleRenderer {
  readonly view: ParticleContainer<Particle>;
  private readonly pool: Particle[] = [];
  private readonly texture: Texture;

  constructor(texture: Texture, blend: BlendMode) {
    this.texture = texture;
    this.view = new ParticleContainer<Particle>({
      texture,
      dynamicProperties: {
        position: true,
        rotation: true,
        vertex: true,
        color: true,
      },
    });
    this.view.blendMode = blend;
    this.view.boundsArea = new Rectangle(-4096, -4096, 8192, 8192);
  }

  sync(states: ParticleState[]) {
    let live = 0;
    for (const state of states) {
      if (!state.alive) continue;
      const particle = this.ensure(live);
      const size = Math.max(state.size, 0);
      particle.texture = this.texture;
      particle.x = state.x;
      particle.y = state.y;
      particle.rotation = state.rotation;
      particle.anchorX = 0.5;
      particle.anchorY = 0.5;
      particle.scaleX = size / Math.max(1, this.texture.width);
      particle.scaleY = size / Math.max(1, this.texture.height);
      particle.tint = state.tint;
      particle.alpha = state.alpha;
      live += 1;
    }
    for (let i = live; i < this.pool.length; i++) this.pool[i].alpha = 0;
  }

  destroy() {
    this.view.destroy();
    this.pool.length = 0;
  }

  private ensure(index: number) {
    if (!this.pool[index]) {
      const particle = new Particle({
        texture: this.texture,
        anchorX: 0.5,
        anchorY: 0.5,
      });
      this.pool[index] = particle;
      this.view.addParticle(particle);
    }
    return this.pool[index];
  }
}
