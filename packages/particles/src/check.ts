import { parseColor } from "./color.js";
import type { NumberRange, Stop } from "./types.js";

export function fail(message: string): never {
  throw new Error(message);
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function checkRange(range: NumberRange, label: string) {
  if (!range || !isFiniteNumber(range.min) || !isFiniteNumber(range.max))
    fail(`Invalid ${label}`);
  if (range.min > range.max) fail(`${label} min cannot exceed max`);
}

export function checkStops<T>(
  stops: Stop<T>[],
  label: string,
  checkValue: (value: T) => void,
) {
  if (!Array.isArray(stops) || stops.length < 2 || stops.length > 32)
    fail(`Invalid ${label} stops`);
  let last = -1;
  for (const stop of stops) {
    if (!stop || !isFiniteNumber(stop.time) || stop.time < 0 || stop.time > 1)
      fail(`Invalid ${label} stop time`);
    if (stop.time <= last) fail(`${label} stop times must increase`);
    checkValue(stop.value);
    last = stop.time;
  }
  if (stops[0].time !== 0 || last !== 1) fail(`${label} stops must start at 0 and end at 1`);
}

export function checkFrameList(frames: unknown, label: string) {
  if (!Array.isArray(frames) || frames.length < 1 || frames.length > 64)
    fail(`Invalid ${label} frames`);
  for (const frame of frames) {
    if (typeof frame !== "string" || !frame.trim()) fail(`Invalid ${label} frame`);
  }
}

export function checkColorStops(stops: Stop<string>[]) {
  checkStops(stops, "color", (value) => {
    if (typeof value !== "string") fail("Invalid color stop");
    parseColor(value);
  });
}
