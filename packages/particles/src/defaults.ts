import type { EffectConfig, EmitterConfig, SingleEffectConfig } from "./types.js";

export const defaultEmitter: EmitterConfig = {
  lifetime: { min: 0.6, max: 1.1 },
  rate: 36,
  burst: 0,
  maxParticles: 400,
  emitterLifetime: -1,
  seed: 1,
  behaviors: [
    { type: "spawnPoint" },
    { type: "speed", min: 80, max: 160, angle: -90, spread: 40 },
    { type: "acceleration", x: 0, y: 120 },
    { type: "rotation", startMin: 0, startMax: 360, speedMin: -90, speedMax: 90 },
    { type: "texture", frame: "circle" },
    {
      type: "color",
      stops: [
        { time: 0, value: "#fff4c2" },
        { time: 1, value: "#ff6a3d" },
      ],
    },
    {
      type: "alpha",
      stops: [
        { time: 0, value: 1 },
        { time: 1, value: 0 },
      ],
    },
    {
      type: "scale",
      stops: [
        { time: 0, value: 18 },
        { time: 1, value: 4 },
      ],
      minMultiplier: 0.7,
    },
    { type: "blend", mode: "add" },
  ],
};

export const defaultEffect: SingleEffectConfig = {
  version: 1,
  name: "Default",
  emitter: defaultEmitter,
};

export function cloneEffect(config: EffectConfig): EffectConfig {
  return structuredClone(config);
}
