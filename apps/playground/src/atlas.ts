import { Rectangle, Texture } from "pixi.js";
import type { Behavior, EffectConfig } from "pixi-particle-graph";

export type AtlasKind = "builtin" | "bouble" | "particles" | "fx" | "vfx";

function assetUrl(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}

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
    if (name.includes("/")) return "vfx";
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

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

async function loadJson(src: string) {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`Could not load ${src}`);
  return response.json() as Promise<unknown>;
}

function texturesFromFrames(source: Texture["source"], frames: AtlasFrame[], offsetY = 0) {
  const map: Record<string, Texture> = {};
  const owned: Texture[] = [];
  for (const frame of frames) {
    const packed = frame.rotated
      ? { width: frame.height, height: frame.width }
      : { width: frame.width, height: frame.height };
    const texture = new Texture({
      source,
      frame: new Rectangle(frame.x, frame.y + offsetY, packed.width, packed.height),
      rotate: frame.rotated ? 2 : 0,
    });
    map[frame.name] = texture;
    owned.push(texture);
  }
  return { map, owned };
}

async function loadVfxAtlas() {
  const [data0, data1, image0, image1] = await Promise.all([
    loadJson(assetUrl("assets/particle-vfx-0.json")),
    loadJson(assetUrl("assets/particle-vfx-1.json")),
    loadImage(assetUrl("assets/particle-vfx-0.png")),
    loadImage(assetUrl("assets/particle-vfx-1.png")),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(image0.naturalWidth, image1.naturalWidth);
  canvas.height = image0.naturalHeight + image1.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not stitch the particle VFX atlas");
  context.drawImage(image0, 0, 0);
  context.drawImage(image1, 0, image0.naturalHeight);
  const atlas = Texture.from(canvas);
  const first = texturesFromFrames(atlas.source, readFrames(data0));
  const second = texturesFromFrames(atlas.source, readFrames(data1), image0.naturalHeight);
  const frames = { ...first.map, ...second.map };
  const owned = [...first.owned, ...second.owned];
  if (!owned.length) throw new Error("Atlas vfx has no frames");
  return { atlas, frames, owned };
}

export async function loadNamedAtlas(kind: Exclude<AtlasKind, "builtin">) {
  if (kind === "vfx") return loadVfxAtlas();
  const base =
    kind === "bouble"
      ? assetUrl("assets/bouble-particles")
      : kind === "fx"
        ? assetUrl("assets/fx-particles")
        : assetUrl("assets/particles");
  const data = await loadJson(`${base}.json`);
  const image = await loadImage(`${base}.png`);
  const atlas = Texture.from(image);
  const sliced = texturesFromFrames(atlas.source, readFrames(data));
  if (!sliced.owned.length) throw new Error(`Atlas ${kind} has no frames`);
  return { atlas, frames: sliced.map, owned: sliced.owned };
}
