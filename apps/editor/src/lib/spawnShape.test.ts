import { describe, expect, it } from "vitest";
import { readSpawn, spawnBehavior, writeSpawn } from "./spawnShape";

describe("spawn shapes", () => {
  it("reads and writes a ring spawn", () => {
    const behavior = { type: "spawnRing", minRadius: 8, maxRadius: 24 };
    expect(spawnBehavior([behavior])?.type).toBe("spawnRing");
    expect(readSpawn(behavior)).toEqual({
      kind: "ring",
      minRadius: 8,
      maxRadius: 24,
    });
    writeSpawn(behavior, { kind: "ring", minRadius: 12, maxRadius: 30 });
    expect(behavior).toMatchObject({ minRadius: 12, maxRadius: 30 });
  });

  it("reads a rectangle spawn", () => {
    expect(readSpawn({ type: "spawnRect", width: 40, height: 8 })).toEqual({
      kind: "rect",
      width: 40,
      height: 8,
    });
  });
});
