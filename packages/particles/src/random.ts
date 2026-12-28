import type { NumberRange } from "./types.js";

/** Mulberry32 generator. The same seed always produces the same sequence. */
export function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mix(min: number, max: number, t: number) {
  return min + (max - min) * t;
}

export function rangeValue(range: NumberRange, t: number) {
  return mix(range.min, range.max, t);
}
