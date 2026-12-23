import { describe, expect, it } from "vitest";
import {
  activateAsset,
  defaultAssets,
  normalizeAssets,
  parsePixiAtlas,
  sliceSource,
} from "./assets";

describe("editor assets", () => {
  it("migrates a legacy atlas into sources", () => {
    const assets = normalizeAssets({
      image: "data:image/png;base64,abc",
      frames: [{ name: "spark", x: 0, y: 0, width: 16, height: 16 }],
    });
    expect(assets.sources.some((source) => source.id === "builtin")).toBe(true);
    expect(assets.image).toBe("data:image/png;base64,abc");
    expect(assets.frames[0]?.name).toBe("spark");
  });

  it("slices a source into a sheet and keeps the active atlas in sync", () => {
    const assets = defaultAssets();
    const source = assets.sources[0];
    sliceSource(source, 4, 2);
    activateAsset(assets, source.id);
    expect(source.kind).toBe("sheet");
    expect(assets.frames).toHaveLength(8);
  });

  it("parses a TexturePacker Pixi hash atlas and keeps rotated frames", () => {
    const atlas = parsePixiAtlas({
      frames: {
        "dot_coral.png": {
          frame: { x: 385, y: 1, w: 51, h: 51 },
          rotated: false,
        },
        fleck_coral: {
          frame: { x: 597, y: 1, w: 50, h: 41 },
          rotated: true,
        },
      },
      meta: {
        image: "particles.png?v=8270b5a12fe9",
        size: { w: 768, h: 58 },
      },
    });
    expect(atlas?.image).toBe("particles.png");
    expect(atlas?.width).toBe(768);
    expect(atlas?.frames).toEqual([
      { name: "dot_coral", x: 385, y: 1, width: 51, height: 51 },
      { name: "fleck_coral", x: 597, y: 1, width: 50, height: 41, rotated: true },
    ]);
  });

  it("parses a TexturePacker Pixi array atlas", () => {
    const atlas = parsePixiAtlas({
      frames: [
        {
          filename: "spark_gold",
          frame: { x: 51, y: 1, w: 48, h: 56 },
          rotated: false,
        },
      ],
      meta: { image: "particles.png", size: { w: 768, h: 58 } },
    });
    expect(atlas?.frames[0]?.name).toBe("spark_gold");
  });

  it("ignores editor documents when parsing atlas JSON", () => {
    expect(parsePixiAtlas({ kind: "particle-editor", frames: {} })).toBeNull();
  });
});
