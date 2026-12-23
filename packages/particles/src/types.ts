export type NumberRange = {
  min: number;
  max: number;
};

export type Stop<T> = {
  time: number;
  value: T;
};

export type BlendMode = "normal" | "add" | "multiply" | "screen";

export type BuiltinBehavior =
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
  | { type: "texture"; frame?: string }
  | { type: "textureRandom"; frames: string[] }
  | { type: "textureOrdered"; frames: string[] }
  | { type: "animatedSingle"; frames: string[]; fps?: number; loop?: boolean }
  | { type: "animatedRandom"; frames: string[]; fps?: number; loop?: boolean };

export type CustomBehavior = {
  type: string;
  [key: string]: unknown;
};

export type Behavior = BuiltinBehavior | CustomBehavior;

export type EmitterConfig = {
  lifetime: NumberRange;
  rate: number;
  burst: number;
  maxParticles: number;
  emitterLifetime: number;
  seed: number;
  behaviors: Behavior[];
};

export type EventKind = "birth" | "death" | "interval" | "lifetime" | "trigger";

export type InheritConfig = {
  velocity?: number;
  color?: boolean;
  scale?: boolean;
  rotation?: boolean;
};

export type EffectNode = {
  id: string;
  emitter: EmitterConfig;
};

export type EffectLink = {
  from: string;
  to: string;
  event: EventKind;
  delay?: number;
  count?: number;
  probability?: number;
  interval?: number;
  at?: number;
  trigger?: string;
  inherit?: InheritConfig;
};

export type SingleEffectConfig = {
  version: 1;
  name: string;
  emitter: EmitterConfig;
};

export type GraphEffectConfig = {
  version: 1;
  name: string;
  nodes: EffectNode[];
  links?: EffectLink[];
  roots?: string[];
};

export type EffectConfig = SingleEffectConfig | GraphEffectConfig;

export type SpawnOrigin = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  size: number;
  tint: number;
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
  frame: string;
};

export type SpawnContext = {
  random: () => number;
  waveIndex: number;
  waveCount: number;
};

export type BehaviorGroup = "spawn" | "texture";

export type BehaviorField =
  | { name: string; kind: "number"; label: string; default?: number }
  | { name: string; kind: "boolean"; label: string; default?: boolean }
  | { name: string; kind: "string"; label: string; default?: string }
  | { name: string; kind: "stringList"; label: string }
  | { name: string; kind: "select"; label: string; options: string[]; default?: string }
  | { name: string; kind: "colorStops"; label: string }
  | { name: string; kind: "numberStops"; label: string };

export type BehaviorEditorMeta = {
  title: string;
  category: "spawn" | "motion" | "appearance" | "texture" | "custom";
  fields: BehaviorField[];
};

export type BehaviorInstance = {
  type: string;
  order: number;
  blend?: BlendMode;
  init?: (particle: ParticleState, context: SpawnContext) => void;
  update?: (particle: ParticleState, delta: number) => void;
  recycle?: (particle: ParticleState) => void;
};

export type BehaviorDefinition = {
  type: string;
  order: number;
  group?: BehaviorGroup;
  editor: BehaviorEditorMeta;
  validate: (config: Behavior) => void;
  create: (config: Behavior) => BehaviorInstance;
};
