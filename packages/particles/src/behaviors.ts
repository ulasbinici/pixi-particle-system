import { registerAppearanceBehaviors } from "./behaviors/appearance.js";
import { registerMotionBehaviors } from "./behaviors/motion.js";
import { registerSpawnBehaviors } from "./behaviors/spawn.js";
import { registerTextureBehaviors } from "./behaviors/texture.js";
import { getBehavior } from "./registry.js";
import type { Behavior, BehaviorInstance, BlendMode, ParticleState } from "./types.js";

let builtinsReady = false;

export function ensureBuiltinBehaviors() {
  if (builtinsReady) return;
  registerSpawnBehaviors();
  registerMotionBehaviors();
  registerAppearanceBehaviors();
  registerTextureBehaviors();
  builtinsReady = true;
}

export type CompiledBehaviors = {
  blend: BlendMode;
  spawn: (
    particle: ParticleState,
    random: () => number,
    waveIndex: number,
    waveCount: number,
  ) => void;
  update: (particle: ParticleState, delta: number) => void;
  recycle: (particle: ParticleState) => void;
};

export function compileBehaviors(behaviors: Behavior[]): CompiledBehaviors {
  ensureBuiltinBehaviors();
  const instances: BehaviorInstance[] = behaviors
    .map((config) => {
      const definition = getBehavior(config.type);
      if (!definition) throw new Error(`Unknown behavior: ${config.type}`);
      return definition.create(config);
    })
    .sort((a, b) => a.order - b.order);

  const blend = instances.find((instance) => instance.blend)?.blend ?? "normal";

  return {
    blend,
    spawn(particle, random, waveIndex, waveCount) {
      const context = { random, waveIndex, waveCount };
      for (const instance of instances) instance.init?.(particle, context);
    },
    update(particle, delta) {
      particle.vx += particle.ax * delta;
      particle.vy += particle.ay * delta;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.rotation += particle.spin * delta;
      for (const instance of instances) instance.update?.(particle, delta);
    },
    recycle(particle) {
      for (const instance of instances) instance.recycle?.(particle);
    },
  };
}
