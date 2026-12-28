import {
  Particle,
  ParticleContainer,
  Rectangle,
  type Texture,
} from "pixi.js";
import type { BlendMode, ParticleState } from "./types.js";

export class ParticleRenderer {
  readonly view: ParticleContainer<Particle>;
  private readonly pool: Particle[] = [];
  private readonly texture: Texture;
  private readonly frames: Record<string, Texture>;

  constructor(texture: Texture, blend: BlendMode, frames: Record<string, Texture> = {}) {
    this.texture = texture;
    this.frames = frames;
    this.assertSharedSource();
    this.view = new ParticleContainer<Particle>({
      texture,
      dynamicProperties: {
        position: true,
        rotation: true,
        vertex: true,
        color: true,
        uvs: true,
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
      const texture = this.resolve(state.frame);
      const size = Math.max(state.size, 0);
      particle.texture = texture;
      particle.x = state.x;
      particle.y = state.y;
      particle.rotation = state.rotation;
      particle.anchorX = 0.5;
      particle.anchorY = 0.5;
      const span = Math.max(1, texture.width, texture.height);
      const scale = size / span;
      particle.scaleX = scale;
      particle.scaleY = scale;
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

  private resolve(frame: string) {
    if (!frame) return this.texture;
    const texture = this.frames[frame];
    if (!texture) throw new Error(`Unknown texture frame: ${frame}`);
    return texture;
  }

  private assertSharedSource() {
    for (const [name, texture] of Object.entries(this.frames)) {
      if (texture.source !== this.texture.source)
        throw new Error(`Texture frame "${name}" must share the host texture source`);
    }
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
