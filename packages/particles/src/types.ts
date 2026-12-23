export type NumberRange = {
  min: number;
  max: number;
};

export type Stop<T> = {
  time: number;
  value: T;
};

export type BlendMode = "normal" | "add" | "multiply" | "screen";

export type Behavior =
  | { type: "spawnPoint" }
  | { type: "spawnRect"; width: number; height: number }
  | { type: "spawnCircle"; radius: number }
  | { type: "spawnRing"; minRadius: number; maxRadius: number }
  | { type: "spawnBurst"; radius?: number; startAngle?: number }
  | { type: "speed"; min: number; max: number; angle: number; spread: number }
  | { type: "acceleration"; x: number; y: number }
  | {
      type: "rotation";
      startMin: number;
      startMax: number;
      speedMin: number;
      speedMax: number;
    }
  | { type: "color"; stops: Stop<string>[] }
  | { type: "alpha"; stops: Stop<number>[] }
  | { type: "scale"; stops: Stop<number>[]; minMultiplier?: number }
  | { type: "blend"; mode: BlendMode }
  | { type: "texture"; frame?: string };

export type EmitterConfig = {
  lifetime: NumberRange;
  rate: number;
  burst: number;
  maxParticles: number;
  emitterLifetime: number;
  seed: number;
  behaviors: Behavior[];
};

export type EffectConfig = {
  version: 1;
  name: string;
  emitter: EmitterConfig;
};

export type ParticleState = {
  alive: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  age: number;
  lifetime: number;
  rotation: number;
  spin: number;
  size: number;
  sizeMultiplier: number;
  alpha: number;
  tint: number;
  seed: number;
  index: number;
};
