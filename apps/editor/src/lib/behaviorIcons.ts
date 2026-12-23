import {
  Aperture,
  Circle,
  CircleDot,
  Contrast,
  Crosshair,
  Film,
  Gauge,
  Image,
  Images,
  Layers,
  ListOrdered,
  MoveDown,
  Palette,
  RotateCw,
  Scaling,
  Shuffle,
  Sparkles,
  Square,
} from "@lucide/svelte";

const icons = {
  spawnPoint: Crosshair,
  spawnRect: Square,
  spawnCircle: Circle,
  spawnRing: CircleDot,
  spawnBurst: Sparkles,
  speed: Gauge,
  acceleration: MoveDown,
  rotation: RotateCw,
  color: Palette,
  alpha: Contrast,
  scale: Scaling,
  blend: Layers,
  texture: Image,
  textureRandom: Shuffle,
  textureOrdered: ListOrdered,
  animatedSingle: Film,
  animatedRandom: Images,
} as const;

export function behaviorIcon(type: string) {
  return icons[type as keyof typeof icons] ?? Aperture;
}
