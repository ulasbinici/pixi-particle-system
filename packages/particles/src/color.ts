const HEX = /^#?[0-9a-f]{6}$/i;

export function parseColor(value: string) {
  if (!HEX.test(value)) throw new Error(`Invalid color: ${value}`);
  return Number.parseInt(value.replace("#", ""), 16);
}

export function mixColor(a: number, b: number, t: number) {
  let value = 0;
  for (let shift = 0; shift <= 16; shift += 8) {
    const from = (a >> shift) & 255;
    const to = (b >> shift) & 255;
    value |= Math.round(from + (to - from) * t) << shift;
  }
  return value;
}

export function sampleStops<T>(
  stops: { time: number; value: T }[],
  time: number,
  mixValue: (a: T, b: T, t: number) => T,
) {
  if (time <= stops[0].time) return stops[0].value;
  for (let i = 1; i < stops.length; i++) {
    const from = stops[i - 1];
    const to = stops[i];
    if (time <= to.time) {
      const span = to.time - from.time || 1;
      return mixValue(from.value, to.value, (time - from.time) / span);
    }
  }
  return stops[stops.length - 1].value;
}
