import { ensureBuiltinBehaviors } from "./behaviors";

ensureBuiltinBehaviors();

export { ParticleEffect } from "./effect";
export type { ParticleEffectOptions } from "./effect";
export { Emitter } from "./emitter";
export { ParticleGraph } from "./graph";
export { normalizeEffect } from "./graph-config";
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
} from "./types";

export const particlesVersion = "0.5.0";
