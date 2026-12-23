import { ensureBuiltinBehaviors } from "./behaviors";
import { checkRange, fail, isFiniteNumber } from "./check";
import { getBehavior } from "./registry";
import type { Behavior, EffectConfig, EmitterConfig } from "./types";

function checkBehavior(behavior: Behavior) {
  if (!behavior || typeof behavior !== "object" || typeof behavior.type !== "string")
    fail("Invalid behavior");
  const definition = getBehavior(behavior.type);
  if (!definition) fail(`Unknown behavior: ${behavior.type}`);
  definition.validate(behavior);
  return definition;
}

export function checkEmitter(config: EmitterConfig) {
  ensureBuiltinBehaviors();
  if (!config || typeof config !== "object") fail("Invalid emitter");
  checkRange(config.lifetime, "lifetime");
  if (config.lifetime.min <= 0) fail("lifetime min must be > 0");
  if (!isFiniteNumber(config.rate) || config.rate < 0) fail("Invalid rate");
  if (!Number.isInteger(config.burst) || config.burst < 0) fail("Invalid burst");
  if (!Number.isInteger(config.maxParticles) || config.maxParticles < 1)
    fail("Invalid maxParticles");
  if (!isFiniteNumber(config.emitterLifetime)) fail("Invalid emitterLifetime");
  if (!Number.isInteger(config.seed)) fail("Invalid seed");
  if (!Array.isArray(config.behaviors)) fail("Invalid behaviors");
  const seen = new Set<string>();
  const groups = new Set<string>();
  for (const behavior of config.behaviors) {
    const definition = checkBehavior(behavior);
    if (seen.has(behavior.type)) fail(`Duplicate behavior: ${behavior.type}`);
    seen.add(behavior.type);
    if (definition.group) {
      if (groups.has(definition.group))
        fail(`Use only one ${definition.group} behavior`);
      groups.add(definition.group);
    }
  }
}

export function checkEffect(config: EffectConfig) {
  if (!config || typeof config !== "object") fail("Invalid effect");
  if (config.version !== 1) fail("Unsupported effect version");
  if (typeof config.name !== "string" || !config.name.trim()) fail("Invalid effect name");
  checkEmitter(config.emitter);
}

export function isEffectConfig(value: unknown): value is EffectConfig {
  try {
    checkEffect(value as EffectConfig);
    return true;
  } catch {
    return false;
  }
}
