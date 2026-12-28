import type { ParticleState } from "./types.js";

export function createParticle(): ParticleState {
  return {
    alive: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    ax: 0,
    ay: 0,
    age: 0,
    lifetime: 1,
    rotation: 0,
    spin: 0,
    size: 16,
    sizeMultiplier: 1,
    alpha: 1,
    tint: 0xffffff,
    seed: 0,
    index: 0,
    frame: "",
  };
}

export function resetParticle(particle: ParticleState) {
  particle.alive = false;
  particle.x = 0;
  particle.y = 0;
  particle.vx = 0;
  particle.vy = 0;
  particle.ax = 0;
  particle.ay = 0;
  particle.age = 0;
  particle.lifetime = 1;
  particle.rotation = 0;
  particle.spin = 0;
  particle.size = 16;
  particle.sizeMultiplier = 1;
  particle.alpha = 1;
  particle.tint = 0xffffff;
  particle.seed = 0;
  particle.index = 0;
  particle.frame = "";
}
