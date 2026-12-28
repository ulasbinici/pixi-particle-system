import { ensureBuiltinBehaviors } from "./behaviors.js";

ensureBuiltinBehaviors();

export { ParticleEffect } from "./effect.js";
export type { ParticleEffectOptions } from "./effect.js";
export { Emitter } from "./emitter.js";
export { ParticleGraph } from "./graph.js";
export { normalizeEffect } from "./graph-config.js";
export { defaultEffect, defaultEmitter, cloneEffect } from "./defaults.js";
export { presets, getPreset } from "./presets.js";
export type { PresetName } from "./presets.js";
export { checkEffect, checkEmitter, isEffectConfig } from "./validate.js";
export {
  getBehavior,
  getBehaviorEditor,
  hasBehavior,
  listBehaviors,
  registerBehavior,
} from "./registry.js";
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
  EffectLink,
  EffectNode,
  EmitterConfig,
  EventKind,
  GraphEffectConfig,
  InheritConfig,
  NumberRange,
  ParticleState,
  SingleEffectConfig,
  SpawnContext,
  SpawnOrigin,
  Stop,
} from "./types.js";

export const particlesVersion = "0.8.0-beta.1";
