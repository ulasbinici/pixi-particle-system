import type {
  EditorAssetSource,
  EditorAssets,
  EditorAtlasFrame,
  EditorDocument,
} from "./types";

export const BUILTIN_FRAME_SIZE = 32;
export const BUILTIN_ASSET_ID = "builtin";

export const BUILTIN_FRAMES: EditorAtlasFrame[] = [
  { name: "circle", x: 0, y: 0, width: 32, height: 32 },
  { name: "square", x: 32, y: 0, width: 32, height: 32 },
  { name: "diamond", x: 64, y: 0, width: 32, height: 32 },
  { name: "star", x: 96, y: 0, width: 32, height: 32 },
  { name: "coin0", x: 128, y: 0, width: 32, height: 32 },
  { name: "coin1", x: 160, y: 0, width: 32, height: 32 },
  { name: "coin2", x: 192, y: 0, width: 32, height: 32 },
  { name: "coin3", x: 224, y: 0, width: 32, height: 32 },
  { name: "shine", x: 256, y: 0, width: 32, height: 32 },
];

function cloneFrames(frames: EditorAtlasFrame[]) {
  return frames.map((frame) => ({
    name: frame.name,
    x: frame.x,
    y: frame.y,
    width: frame.width,
    height: frame.height,
    ...(frame.rotated ? { rotated: true } : {}),
  }));
}

export function packedFrameSize(frame: EditorAtlasFrame) {
  return frame.rotated
    ? { width: frame.height, height: frame.width }
    : { width: frame.width, height: frame.height };
}

export function builtinSource(): EditorAssetSource {
  return {
    id: BUILTIN_ASSET_ID,
    name: "Built-in atlas",
    kind: "sheet",
    image: null,
    width: BUILTIN_FRAME_SIZE * BUILTIN_FRAMES.length,
    height: BUILTIN_FRAME_SIZE,
    frames: cloneFrames(BUILTIN_FRAMES),
  };
}

export function defaultAssets(): EditorAssets {
  const source = builtinSource();
  return {
    image: null,
    frames: cloneFrames(source.frames),
    sources: [source],
    activeId: source.id,
  };
}

export function frameNames(assets: EditorAssets | undefined) {
  const frames = assets?.frames?.length ? assets.frames : BUILTIN_FRAMES;
  return frames.map((frame) => frame.name);
}

function validFrame(frame: unknown): frame is EditorAtlasFrame {
  if (!frame || typeof frame !== "object") return false;
  const item = frame as EditorAtlasFrame;
  return (
    typeof item.name === "string" &&
    Boolean(item.name) &&
    Number.isFinite(item.x) &&
    Number.isFinite(item.y) &&
    Number.isFinite(item.width) &&
    Number.isFinite(item.height) &&
    item.width > 0 &&
    item.height > 0 &&
    (item.rotated === undefined || typeof item.rotated === "boolean")
  );
}

function normalizeFrames(value: unknown, fallback: EditorAtlasFrame[]) {
  const frames = Array.isArray(value) ? value.filter(validFrame) : [];
  return frames.length ? cloneFrames(frames) : cloneFrames(fallback);
}

function normalizeSource(value: unknown, index: number): EditorAssetSource | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Partial<EditorAssetSource>;
  const frames = normalizeFrames(source.frames, []);
  if (!frames.length) return null;
  const image = typeof source.image === "string" && source.image ? source.image : null;
  const width = Number.isFinite(source.width) ? Math.max(1, Number(source.width)) : frames[0].width;
  const height = Number.isFinite(source.height)
    ? Math.max(1, Number(source.height))
    : frames[0].height;
  return {
    id: typeof source.id === "string" && source.id ? source.id : `asset-${index + 1}`,
    name: typeof source.name === "string" && source.name ? source.name : `Asset ${index + 1}`,
    kind: source.kind === "sheet" || frames.length > 1 ? "sheet" : "image",
    image,
    width,
    height,
    frames,
  };
}

export function activeSource(assets: EditorAssets) {
  return assets.sources.find((source) => source.id === assets.activeId) ?? assets.sources[0];
}

export function syncActiveAtlas(assets: EditorAssets) {
  const source = activeSource(assets) ?? builtinSource();
  assets.activeId = source.id;
  assets.image = source.image;
  assets.frames = source.frames;
}

export function activateAsset(assets: EditorAssets, id: string) {
  if (!assets.sources.some((source) => source.id === id)) return;
  assets.activeId = id;
  syncActiveAtlas(assets);
}

export function normalizeAssets(value: unknown): EditorAssets {
  if (!value || typeof value !== "object") return defaultAssets();
  const assets = value as Partial<EditorAssets>;
  const sources = Array.isArray(assets.sources)
    ? assets.sources
        .map((source, index) => normalizeSource(source, index))
        .filter((source): source is EditorAssetSource => Boolean(source))
    : [];
  if (!sources.length) {
    const frames = normalizeFrames(assets.frames, defaultAssets().frames);
    const image = typeof assets.image === "string" && assets.image ? assets.image : null;
    if (!image && frames.every((frame, index) => frame.name === BUILTIN_FRAMES[index]?.name)) {
      return defaultAssets();
    }
    sources.push({
      id: image ? "uploaded" : BUILTIN_ASSET_ID,
      name: image ? "Uploaded atlas" : "Built-in atlas",
      kind: frames.length > 1 ? "sheet" : "image",
      image,
      width: Math.max(...frames.map((frame) => frame.x + frame.width)),
      height: Math.max(...frames.map((frame) => frame.y + frame.height)),
      frames,
    });
  }
  if (!sources.some((source) => source.id === BUILTIN_ASSET_ID) && !sources.some((s) => !s.image)) {
    sources.unshift(builtinSource());
  }
  const next: EditorAssets = {
    image: null,
    frames: [],
    sources,
    activeId:
      typeof assets.activeId === "string" && sources.some((source) => source.id === assets.activeId)
        ? assets.activeId
        : (sources.find((source) => source.image)?.id ?? sources[0].id),
  };
  syncActiveAtlas(next);
  return next;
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

export function sliceSource(source: EditorAssetSource, columns: number, rows: number) {
  source.frames = sliceGrid(source.width, source.height, columns, rows);
  source.kind = source.frames.length > 1 ? "sheet" : "image";
}

export function nextAssetId(assets: EditorAssets) {
  let index = assets.sources.length + 1;
  while (assets.sources.some((source) => source.id === `asset-${index}`)) index += 1;
  return `asset-${index}`;
}

export function uniqueAssetName(assets: EditorAssets, name: string) {
  const base = name.trim() || "image";
  if (!assets.sources.some((source) => source.name === base)) return base;
  let index = 2;
  while (assets.sources.some((source) => source.name === `${base} ${index}`)) index += 1;
  return `${base} ${index}`;
}

export type PixiAtlas = {
  image: string | null;
  width: number | null;
  height: number | null;
  frames: EditorAtlasFrame[];
};

function fileName(path: string) {
  const clean = path.split("?")[0]?.replace(/\\/g, "/") ?? path;
  return clean.slice(clean.lastIndexOf("/") + 1);
}

function atlasFrameName(name: string) {
  return name.replace(/\.(png|jpe?g|webp|gif|bmp)$/i, "") || name;
}

function readAtlasRect(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const rect = value as { x?: unknown; y?: unknown; w?: unknown; h?: unknown };
  const x = Number(rect.x);
  const y = Number(rect.y);
  const width = Number(rect.w);
  const height = Number(rect.h);
  if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return null;
  return { x, y, width, height };
}

function readAtlasFrame(name: string, value: unknown): EditorAtlasFrame | null {
  if (!name || !value || typeof value !== "object") return null;
  const item = value as { frame?: unknown; rotated?: unknown };
  const rect = readAtlasRect(item.frame);
  if (!rect) return null;
  return {
    name: atlasFrameName(name),
    ...rect,
    ...(item.rotated === true ? { rotated: true } : {}),
  };
}

export function parsePixiAtlas(value: unknown): PixiAtlas | null {
  if (!value || typeof value !== "object") return null;
  const data = value as {
    kind?: unknown;
    frames?: unknown;
    meta?: { image?: unknown; size?: { w?: unknown; h?: unknown } };
  };
  if (data.kind === "particle-editor") return null;
  const frames: EditorAtlasFrame[] = [];
  if (Array.isArray(data.frames)) {
    for (const item of data.frames) {
      if (!item || typeof item !== "object") continue;
      const filename =
        typeof (item as { filename?: unknown }).filename === "string"
          ? (item as { filename: string }).filename
          : typeof (item as { name?: unknown }).name === "string"
            ? (item as { name: string }).name
            : "";
      const frame = readAtlasFrame(filename, item);
      if (frame) frames.push(frame);
    }
  } else if (data.frames && typeof data.frames === "object") {
    for (const [name, item] of Object.entries(data.frames as Record<string, unknown>)) {
      const frame = readAtlasFrame(name, item);
      if (frame) frames.push(frame);
    }
  }
  if (!frames.length) return null;
  const width = Number(data.meta?.size?.w);
  const height = Number(data.meta?.size?.h);
  return {
    image: typeof data.meta?.image === "string" ? fileName(data.meta.image) : null,
    width: Number.isFinite(width) && width > 0 ? width : null,
    height: Number.isFinite(height) && height > 0 ? height : null,
    frames,
  };
}

async function readAtlasFile(file: File) {
  try {
    return parsePixiAtlas(JSON.parse(await file.text()));
  } catch {
    return null;
  }
}

async function addImageSource(
  assets: EditorAssets,
  file: File,
  atlas?: PixiAtlas | null,
) {
  const image = await readImageFile(file);
  const size = await imageSize(image);
  const name = uniqueAssetName(assets, file.name.replace(/\.[^.]+$/, "") || "image");
  const frames = atlas?.frames.length
    ? cloneFrames(atlas.frames)
    : [
        {
          name,
          x: 0,
          y: 0,
          width: size.width,
          height: size.height,
        },
      ];
  const source: EditorAssetSource = {
    id: nextAssetId(assets),
    name,
    kind: frames.length > 1 ? "sheet" : "image",
    image,
    width: size.width,
    height: size.height,
    frames,
  };
  assets.sources.push(source);
  return source.id;
}

function isVfxPack(name: string | null | undefined) {
  return name === "particle-vfx-0.png" || name === "particle-vfx-1.png";
}

async function decodeFile(file: File) {
  const image = new Image();
  image.src = await readImageFile(file);
  await image.decode();
  return image;
}

async function stitchVfxPacks(
  packs: { file: File; atlas: PixiAtlas }[],
): Promise<{ file: File; atlas: PixiAtlas }> {
  const ordered = [...packs].sort((left, right) =>
    (left.atlas.image ?? left.file.name).localeCompare(right.atlas.image ?? right.file.name),
  );
  const images = await Promise.all(ordered.map((pack) => decodeFile(pack.file)));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(...images.map((image) => image.naturalWidth));
  canvas.height = images.reduce((sum, image) => sum + image.naturalHeight, 0);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not stitch the particle VFX atlas");
  const frames: EditorAtlasFrame[] = [];
  let offsetY = 0;
  for (let index = 0; index < ordered.length; index += 1) {
    const image = images[index];
    context.drawImage(image, 0, offsetY);
    for (const frame of ordered[index].atlas.frames) {
      frames.push({ ...frame, y: frame.y + offsetY });
    }
    offsetY += image.naturalHeight;
  }
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((next) => {
      if (next) resolve(next);
      else reject(new Error("Could not encode the particle VFX atlas"));
    }, "image/png");
  });
  return {
    file: new File([blob], "particle-vfx.png", { type: "image/png" }),
    atlas: {
      image: "particle-vfx.png",
      width: canvas.width,
      height: canvas.height,
      frames,
    },
  };
}

async function loadPublicFile(name: string) {
  const response = await fetch(`${import.meta.env.BASE_URL}assets/${name}`);
  if (!response.ok) throw new Error(`Could not load ${name}`);
  const blob = await response.blob();
  return new File([blob], name, { type: blob.type || "application/octet-stream" });
}

export async function importVfxAtlas(assets: EditorAssets) {
  const files = await Promise.all([
    loadPublicFile("particle-vfx-0.png"),
    loadPublicFile("particle-vfx-0.json"),
    loadPublicFile("particle-vfx-1.png"),
    loadPublicFile("particle-vfx-1.json"),
  ]);
  return importAssetFiles(assets, files);
}

export async function importAssetFiles(assets: EditorAssets, files: File[]) {
  const images = files.filter(isImageFile);
  const jsonFiles = files.filter(isAtlasJsonFile);
  const imported: string[] = [];
  const used = new Set<File>();
  const atlases: PixiAtlas[] = [];

  for (const file of jsonFiles) {
    const atlas = await readAtlasFile(file);
    if (atlas) atlases.push(atlas);
  }

  const paired: { file: File; atlas: PixiAtlas }[] = [];
  for (const atlas of atlases) {
    const unused = images.filter((file) => !used.has(file));
    const named = atlas.image
      ? unused.find((file) => fileName(file.name).toLowerCase() === atlas.image?.toLowerCase())
      : undefined;
    const match = named ?? (atlases.length === 1 && unused.length === 1 ? unused[0] : undefined);
    if (!match) continue;
    used.add(match);
    paired.push({ file: match, atlas });
  }

  const vfxPacks = paired.filter((pack) => isVfxPack(pack.atlas.image) || isVfxPack(pack.file.name));
  const otherPacks = paired.filter((pack) => !vfxPacks.includes(pack));
  if (vfxPacks.length >= 2) {
    const stitched = await stitchVfxPacks(vfxPacks);
    imported.push(await addImageSource(assets, stitched.file, stitched.atlas));
  } else {
    for (const pack of vfxPacks) {
      imported.push(await addImageSource(assets, pack.file, pack.atlas));
    }
  }

  for (const pack of otherPacks) {
    imported.push(await addImageSource(assets, pack.file, pack.atlas));
  }

  for (const file of images) {
    if (used.has(file)) continue;
    imported.push(await addImageSource(assets, file));
  }

  if (imported.length) activateAsset(assets, imported[imported.length - 1]);
  return imported;
}

export function resetAssets(assets: EditorAssets) {
  const next = defaultAssets();
  assets.image = next.image;
  assets.frames = next.frames;
  assets.sources = next.sources;
  assets.activeId = next.activeId;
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

export function isImageFile(file: File) {
  return file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp)$/i.test(file.name);
}

export function isAtlasJsonFile(file: File) {
  return file.type === "application/json" || file.name.toLowerCase().endsWith(".json");
}

export function imageFilesFromDrop(event: DragEvent) {
  return [...(event.dataTransfer?.files ?? [])].filter(isImageFile);
}

export function assetFilesFromDrop(event: DragEvent) {
  return [...(event.dataTransfer?.files ?? [])].filter(
    (file) => isImageFile(file) || isAtlasJsonFile(file),
  );
}
