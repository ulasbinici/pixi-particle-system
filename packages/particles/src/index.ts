import { ensureBuiltinBehaviors } from "./behaviors";

ensureBuiltinBehaviors();

export { ParticleEffect } from "./effect";
export type { ParticleEffectOptions } from "./effect";
export { Emitter } from "./emitter";
export { defaultEffect, defaultEmitter, cloneEffect } from "./defaults";
export { presets, getPreset } from "./presets";
export type { PresetName } from "./presets";
export { checkEffect, checkEmitter, isEffectConfig } from "./validate";
export {
  getBehavior,
  getBehaviorEditor,
  hasBehavior,
  listBehaviors,
  registerBehavior,
} from "./registry";
export type {
  Behavior,
  BehaviorDefinition,
  BehaviorEditorMeta,
  BehaviorField,
  BehaviorInstance,
  BlendMode,
  BuiltinBehavior,
  CustomBehavior,
  EffectConfig,
  EmitterConfig,
  NumberRange,
  ParticleState,
  SpawnContext,
  Stop,
} from "./types";

export const particlesVersion = "0.4.0";
