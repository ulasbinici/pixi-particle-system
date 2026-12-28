import type { Behavior } from "pixi-particle-graph";

export type SpawnShape =
  | { kind: "point" }
  | { kind: "rect"; width: number; height: number }
  | { kind: "circle"; radius: number }
  | { kind: "ring"; minRadius: number; maxRadius: number }
  | { kind: "burst"; radius: number; startAngle: number };

const SPAWN_TYPES = new Set([
  "spawnPoint",
  "spawnRect",
  "spawnCircle",
  "spawnRing",
  "spawnBurst",
]);

export function spawnBehavior(behaviors: Behavior[]) {
  return behaviors.find((behavior) => SPAWN_TYPES.has(behavior.type));
}

function numberField(behavior: Behavior, name: string, fallback = 0) {
  const value = (behavior as Record<string, unknown>)[name];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function readSpawn(behavior: Behavior | undefined): SpawnShape {
  if (!behavior || behavior.type === "spawnPoint") return { kind: "point" };
  if (behavior.type === "spawnRect")
    return {
      kind: "rect",
      width: numberField(behavior, "width"),
      height: numberField(behavior, "height"),
    };
  if (behavior.type === "spawnCircle")
    return { kind: "circle", radius: numberField(behavior, "radius") };
  if (behavior.type === "spawnRing")
    return {
      kind: "ring",
      minRadius: numberField(behavior, "minRadius"),
      maxRadius: numberField(behavior, "maxRadius"),
    };
  if (behavior.type === "spawnBurst")
    return {
      kind: "burst",
      radius: numberField(behavior, "radius"),
      startAngle: numberField(behavior, "startAngle"),
    };
  return { kind: "point" };
}

export function writeSpawn(behavior: Behavior, shape: SpawnShape) {
  const record = behavior as Record<string, unknown>;
  if (behavior.type === "spawnRect" && shape.kind === "rect") {
    record.width = shape.width;
    record.height = shape.height;
    return;
  }
  if (behavior.type === "spawnCircle" && shape.kind === "circle") {
    record.radius = shape.radius;
    return;
  }
  if (behavior.type === "spawnRing" && shape.kind === "ring") {
    record.minRadius = shape.minRadius;
    record.maxRadius = shape.maxRadius;
    return;
  }
  if (behavior.type === "spawnBurst" && shape.kind === "burst") {
    record.radius = shape.radius;
    record.startAngle = shape.startAngle;
  }
}

export function roundSpawn(value: number) {
  return Math.max(0, Math.round(value * 10) / 10);
}
