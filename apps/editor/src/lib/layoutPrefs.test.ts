import { describe, expect, it } from "vitest";
import {
  LAYOUT_PREFS_KEY,
  defaultLayoutPrefs,
  loadLayoutPrefs,
  normalizeLayoutPrefs,
  saveLayoutPrefs,
} from "./layoutPrefs";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    getItem(key: string) {
      return data[key] ?? null;
    },
    setItem(key: string, value: string) {
      data[key] = value;
    },
  };
}

describe("editor layout prefs", () => {
  it("falls back to defaults for missing or invalid storage", () => {
    expect(loadLayoutPrefs(memoryStorage())).toEqual(defaultLayoutPrefs());
    expect(loadLayoutPrefs(memoryStorage({ [LAYOUT_PREFS_KEY]: "{bad" }))).toEqual(
      defaultLayoutPrefs(),
    );
  });

  it("keeps a saved dock layout and rejects unknown places", () => {
    const saved = normalizeLayoutPrefs({
      inspectorDock: "left",
      inspectorWidth: 480,
      previewOpen: false,
      previewPlace: "right",
      previewSize: 420,
      assetsCollapsed: false,
      assetsHeight: 260,
      float: { left: 40, top: 90, width: 500, height: 360, collapsed: true },
    });
    expect(saved).toMatchObject({
      inspectorDock: "left",
      inspectorWidth: 480,
      previewOpen: false,
      previewPlace: "right",
      previewSize: 420,
      assetsCollapsed: false,
      assetsHeight: 260,
    });
    expect(normalizeLayoutPrefs({ previewPlace: "center" }).previewPlace).toBe("float");
  });

  it("round-trips layout prefs through storage", () => {
    const storage = memoryStorage();
    const prefs = normalizeLayoutPrefs({
      inspectorDock: "left",
      previewPlace: "bottom",
      previewSize: 280,
    });
    saveLayoutPrefs(prefs, storage);
    expect(loadLayoutPrefs(storage)).toEqual(prefs);
  });
});
