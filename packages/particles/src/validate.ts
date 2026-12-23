import { parseColor } from "./color";
import type {
  Behavior,
  EffectConfig,
  EmitterConfig,
  NumberRange,
  Stop,
} from "./types";

const BLEND = new Set(["normal", "add", "multiply", "screen"]);
const SPAWN = new Set([
  "spawnPoint",
  "spawnRect",
  "spawnCircle",
  "spawnRing",
  "spawnBurst",
]);

function fail(message: string): never {
  throw new Error(message);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function checkRange(range: NumberRange, label: string) {
  if (!range || !isFiniteNumber(range.min) || !isFiniteNumber(range.max))
    fail(`Invalid ${label}`);
  if (range.min > range.max) fail(`${label} min cannot exceed max`);
}

function checkStops<T>(
  stops: Stop<T>[],
  label: string,
  checkValue: (value: T) => void,
) {
  if (!Array.isArray(stops) || stops.length < 2 || stops.length > 32)
    fail(`Invalid ${label} stops`);
  let last = -1;
  for (const stop of stops) {
    if (!stop || !isFiniteNumber(stop.time) || stop.time < 0 || stop.time > 1)
      fail(`Invalid ${label} stop time`);
    if (stop.time <= last) fail(`${label} stop times must increase`);
    checkValue(stop.value);
    last = stop.time;
  }
  if (stops[0].time !== 0 || last !== 1) fail(`${label} stops must start at 0 and end at 1`);
}

function checkBehavior(behavior: Behavior) {
  if (!behavior || typeof behavior !== "object" || typeof behavior.type !== "string")
    fail("Invalid behavior");
  switch (behavior.type) {
    case "spawnPoint":
      return;
    case "spawnRect":
      if (!isFiniteNumber(behavior.width) || !isFiniteNumber(behavior.height))
        fail("Invalid spawnRect");
      if (behavior.width < 0 || behavior.height < 0) fail("spawnRect size must be >= 0");
      return;
    case "spawnCircle":
      if (!isFiniteNumber(behavior.radius) || behavior.radius < 0) fail("Invalid spawnCircle");
      return;
    case "spawnRing":
      if (
        !isFiniteNumber(behavior.minRadius) ||
        !isFiniteNumber(behavior.maxRadius) ||
        behavior.minRadius < 0 ||
        behavior.maxRadius < behavior.minRadius
      )
        fail("Invalid spawnRing");
      return;
    case "spawnBurst":
      if (behavior.radius !== undefined && (!isFiniteNumber(behavior.radius) || behavior.radius < 0))
        fail("Invalid spawnBurst radius");
      if (behavior.startAngle !== undefined && !isFiniteNumber(behavior.startAngle))
        fail("Invalid spawnBurst startAngle");
      return;
    case "speed":
      if (
        !isFiniteNumber(behavior.min) ||
        !isFiniteNumber(behavior.max) ||
        behavior.min > behavior.max ||
        !isFiniteNumber(behavior.angle) ||
        !isFiniteNumber(behavior.spread)
      )
        fail("Invalid speed");
      return;
    case "acceleration":
      if (!isFiniteNumber(behavior.x) || !isFiniteNumber(behavior.y))
        fail("Invalid acceleration");
      return;
    case "rotation":
      if (
        !isFiniteNumber(behavior.startMin) ||
        !isFiniteNumber(behavior.startMax) ||
        !isFiniteNumber(behavior.speedMin) ||
        !isFiniteNumber(behavior.speedMax)
      )
        fail("Invalid rotation");
      return;
    case "color":
      checkStops(behavior.stops, "color", (value) => {
        if (typeof value !== "string") fail("Invalid color stop");
        parseColor(value);
      });
      return;
    case "alpha":
      checkStops(behavior.stops, "alpha", (value) => {
        if (!isFiniteNumber(value) || value < 0 || value > 1) fail("Invalid alpha stop");
      });
      return;
    case "scale":
      checkStops(behavior.stops, "scale", (value) => {
        if (!isFiniteNumber(value) || value < 0) fail("Invalid scale stop");
      });
      if (
        behavior.minMultiplier !== undefined &&
        (!isFiniteNumber(behavior.minMultiplier) ||
          behavior.minMultiplier < 0 ||
          behavior.minMultiplier > 1)
      )
        fail("Invalid scale minMultiplier");
      return;
    case "blend":
      if (!BLEND.has(behavior.mode)) fail("Invalid blend mode");
      return;
    case "texture":
      if (behavior.frame !== undefined && typeof behavior.frame !== "string")
        fail("Invalid texture frame");
      return;
    default:
      fail(`Unknown behavior: ${(behavior as Behavior).type}`);
  }
}

export function checkEmitter(config: EmitterConfig) {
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
  let spawnCount = 0;
  for (const behavior of config.behaviors) {
    checkBehavior(behavior);
    if (SPAWN.has(behavior.type)) spawnCount += 1;
    if (seen.has(behavior.type)) fail(`Duplicate behavior: ${behavior.type}`);
    seen.add(behavior.type);
  }
  if (spawnCount > 1) fail("Use only one spawn behavior");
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
