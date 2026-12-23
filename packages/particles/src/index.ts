export { ParticleEffect } from "./effect";
export type { ParticleEffectOptions } from "./effect";
export { Emitter } from "./emitter";
export { defaultEffect, defaultEmitter, cloneEffect } from "./defaults";
export { presets, getPreset } from "./presets";
export type { PresetName } from "./presets";
export { checkEffect, checkEmitter, isEffectConfig } from "./validate";
export type {
  Behavior,
  BlendMode,
  EffectConfig,
  EmitterConfig,
  NumberRange,
  ParticleState,
  Stop,
} from "./types";

export const particlesVersion = "0.3.0";
