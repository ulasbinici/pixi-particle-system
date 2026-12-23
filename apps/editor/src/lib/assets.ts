import type { EditorAssets, EditorAtlasFrame, EditorDocument } from "./types";

export const BUILTIN_FRAME_SIZE = 32;

export const BUILTIN_FRAMES: EditorAtlasFrame[] = [
  { name: "circle", x: 0, y: 0, width: 32, height: 32 },
  { name: "square", x: 32, y: 0, width: 32, height: 32 },
  { name: "diamond", x: 64, y: 0, width: 32, height: 32 },
  { name: "star", x: 96, y: 0, width: 32, height: 32 },
  { name: "coin0", x: 128, y: 0, width: 32, height: 32 },
  { name: "coin1", x: 160, y: 0, width: 32, height: 32 },
  { name: "coin2", x: 192, y: 0, width: 32, height: 32 },
  { name: "coin3", x: 224, y: 0, width: 32, height: 32 },
];

export function defaultAssets(): EditorAssets {
  return {
    image: null,
    frames: BUILTIN_FRAMES.map((frame) => ({ ...frame })),
  };
}

export function frameNames(assets: EditorAssets | undefined) {
  const frames = assets?.frames?.length ? assets.frames : BUILTIN_FRAMES;
  return frames.map((frame) => frame.name);
}

export function normalizeAssets(value: unknown): EditorAssets {
  if (!value || typeof value !== "object") return defaultAssets();
  const assets = value as EditorAssets;
  const frames = Array.isArray(assets.frames)
    ? assets.frames.filter(
        (frame) =>
          frame &&
          typeof frame.name === "string" &&
          frame.name &&
          Number.isFinite(frame.x) &&
          Number.isFinite(frame.y) &&
          Number.isFinite(frame.width) &&
          Number.isFinite(frame.height) &&
          frame.width > 0 &&
          frame.height > 0,
      )
    : [];
  return {
    image: typeof assets.image === "string" && assets.image ? assets.image : null,
    frames: frames.length ? frames : defaultAssets().frames,
  };
}

export function sliceGrid(
  width: number,
  height: number,
  columns: number,
  rows: number,
): EditorAtlasFrame[] {
  const cols = Math.max(1, Math.floor(columns));
  const rowCount = Math.max(1, Math.floor(rows));
  const frameWidth = Math.max(1, Math.floor(width / cols));
  const frameHeight = Math.max(1, Math.floor(height / rowCount));
  const frames: EditorAtlasFrame[] = [];
  for (let row = 0; row < rowCount; row += 1) {
    for (let column = 0; column < cols; column += 1) {
      frames.push({
        name: `frame${frames.length}`,
        x: column * frameWidth,
        y: row * frameHeight,
        width: frameWidth,
        height: frameHeight,
      });
    }
  }
  return frames;
}

export function syncBehaviorFrames(document: EditorDocument) {
  const names = new Set(frameNames(document.assets));
  const fallback = frameNames(document.assets)[0] ?? "";
  for (const node of document.effect.nodes) {
    for (const behavior of node.emitter.behaviors) {
      if (behavior.type === "texture") {
        const frame = behavior.frame;
        if (typeof frame === "string" && frame && !names.has(frame))
          behavior.frame = fallback;
      }
      if (
        behavior.type === "textureRandom" ||
        behavior.type === "textureOrdered" ||
        behavior.type === "animatedSingle" ||
        behavior.type === "animatedRandom"
      ) {
        const current = behavior.frames;
        if (Array.isArray(current)) {
          const next = current.filter(
            (name): name is string => typeof name === "string" && names.has(name),
          );
          behavior.frames = next.length ? next : fallback ? [fallback] : [];
        }
      }
    }
  }
}

export function readImageFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read image"));
    };
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(file);
  });
}

export function imageSize(src: string) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => reject(new Error("Could not load image"));
    image.src = src;
  });
}
