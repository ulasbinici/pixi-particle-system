import { Rectangle, Texture } from "pixi.js";
import type { Behavior, EffectConfig } from "@pixi-fx/particles";

export type AtlasKind = "builtin" | "bouble" | "particles" | "fx";

type AtlasFrame = {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotated?: boolean;
};

const BOUBLE_FRAMES = new Set([
  "berry",
  "bubble",
  "cherry",
  "lemon",
  "mint",
  "ring",
  "token",
]);

const PARTICLE_FRAMES = new Set([
  "dot_coral",
  "dot_gold",
  "dot_lilac",
  "dot_mint",
  "drop_coral",
  "drop_gold",
  "drop_lilac",
  "drop_mint",
  "fleck_coral",
  "fleck_gold",
  "fleck_lilac",
  "fleck_mint",
  "spark_coral",
  "spark_gold",
  "spark_lilac",
  "spark_mint",
]);

const FX_FRAMES = new Set([
  "rain",
  "rain_soft",
  "glow",
  "fire",
  "flame0",
  "flame1",
  "flame2",
  "flame3",
  "smoke",
  "smoke_cartoon",
  "soap",
  "snow",
  "spark",
]);

function namedFrames(config: EffectConfig) {
  const names = new Set<string>();
  const emitters = "nodes" in config ? config.nodes.map((node) => node.emitter) : [config.emitter];
  for (const emitter of emitters) {
    for (const behavior of emitter.behaviors as Behavior[]) {
      if (behavior.type === "texture" && typeof behavior.frame === "string" && behavior.frame)
        names.add(behavior.frame);
      if ("frames" in behavior && Array.isArray(behavior.frames)) {
        for (const frame of behavior.frames) {
          if (typeof frame === "string") names.add(frame);
        }
      }
    }
  }
  return names;
}

export function atlasKindFor(config: EffectConfig): AtlasKind {
  const names = namedFrames(config);
  for (const name of names) {
    if (FX_FRAMES.has(name)) return "fx";
    if (BOUBLE_FRAMES.has(name)) return "bouble";
    if (PARTICLE_FRAMES.has(name)) return "particles";
  }
  return "builtin";
}

function fileName(name: string) {
  return name.replace(/\.(png|jpe?g|webp|gif|bmp)$/i, "") || name;
}

function readFrames(data: unknown): AtlasFrame[] {
  if (!data || typeof data !== "object" || !("frames" in data)) return [];
  const frames = (data as { frames: unknown }).frames;
  const entries = Array.isArray(frames)
    ? frames.map((item) => {
        const record = item as { filename?: string; name?: string };
        return [record.filename ?? record.name ?? "", item] as const;
      })
    : Object.entries((frames ?? {}) as Record<string, unknown>);
  const next: AtlasFrame[] = [];
  for (const [name, item] of entries) {
    if (!name || !item || typeof item !== "object") continue;
    const frame = (item as { frame?: { x?: number; y?: number; w?: number; h?: number }; rotated?: boolean })
      .frame;
    if (!frame) continue;
    const width = Number(frame.w);
    const height = Number(frame.h);
    if (![frame.x, frame.y, width, height].every(Number.isFinite) || width <= 0 || height <= 0)
      continue;
    next.push({
      name: fileName(name),
      x: Number(frame.x),
      y: Number(frame.y),
      width,
      height,
      rotated: (item as { rotated?: boolean }).rotated === true,
    });
  }
  return next;
}

export async function loadNamedAtlas(kind: Exclude<AtlasKind, "builtin">) {
  const base =
    kind === "bouble"
      ? "/assets/bouble-particles"
      : kind === "fx"
        ? "/assets/fx-particles"
        : "/assets/particles";
  const data = await fetch(`${base}.json`).then((response) => {
    if (!response.ok) throw new Error(`Could not load ${base}.json`);
    return response.json() as Promise<unknown>;
  });
  const image = new Image();
  image.src = `${base}.png`;
  await image.decode();
  const atlas = Texture.from(image);
  const frames: Record<string, Texture> = {};
  const owned: Texture[] = [];
  for (const frame of readFrames(data)) {
    const packed = frame.rotated
      ? { width: frame.height, height: frame.width }
      : { width: frame.width, height: frame.height };
    const texture = new Texture({
      source: atlas.source,
      frame: new Rectangle(frame.x, frame.y, packed.width, packed.height),
      rotate: frame.rotated ? 2 : 0,
    });
    frames[frame.name] = texture;
    owned.push(texture);
  }
  if (!owned.length) throw new Error(`Atlas ${kind} has no frames`);
  return { atlas, frames, owned };
}
