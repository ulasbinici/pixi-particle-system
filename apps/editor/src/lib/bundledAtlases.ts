import type { Behavior, EffectConfig, PresetName } from "pixi-particle-graph";
import { activateAsset, BUILTIN_ASSET_ID, importAssetFiles, importVfxAtlas } from "./assets";
import type { EditorAssets } from "./types";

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

const ATLAS_FILES = {
  bouble: { image: "bouble-particles.png", json: "bouble-particles.json" },
  particles: { image: "particles.png", json: "particles.json" },
  fx: { image: "fx-particles.png", json: "fx-particles.json" },
} as const;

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

export function bundledAtlasFor(config: EffectConfig): "bouble" | "particles" | "fx" | "vfx" | null {
  const names = namedFrames(config);
  for (const name of names) {
    if (name.includes("/")) return "vfx";
    if (FX_FRAMES.has(name)) return "fx";
    if (BOUBLE_FRAMES.has(name)) return "bouble";
    if (PARTICLE_FRAMES.has(name)) return "particles";
  }
  return null;
}

async function fileFromUrl(url: string, name: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${name}`);
  const blob = await response.blob();
  return new File([blob], name, { type: blob.type });
}

export async function ensureBundledAtlas(assets: EditorAssets, config: EffectConfig) {
  const kind = bundledAtlasFor(config);
  if (!kind) {
    if (assets.sources.some((source) => source.id === BUILTIN_ASSET_ID))
      activateAsset(assets, BUILTIN_ASSET_ID);
    return;
  }
  if (kind === "vfx") {
    const existing = assets.sources.find((source) => source.name === "particle-vfx");
    if (existing) {
      activateAsset(assets, existing.id);
      return;
    }
    await importVfxAtlas(assets);
    return;
  }
  const { image: imageName, json: jsonName } = ATLAS_FILES[kind];
  const existing = assets.sources.find((source) => source.name === imageName.replace(/\.png$/, ""));
  if (existing) {
    activateAsset(assets, existing.id);
    return;
  }
  const files = await Promise.all([
    fileFromUrl(`${import.meta.env.BASE_URL}assets/${imageName}`, imageName),
    fileFromUrl(`${import.meta.env.BASE_URL}assets/${jsonName}`, jsonName),
  ]);
  await importAssetFiles(assets, files);
}

export function bundledAtlasForPreset(name: PresetName) {
  void name;
  return "vfx";
}
