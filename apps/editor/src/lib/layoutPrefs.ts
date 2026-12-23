export type PreviewPlace = "float" | "left" | "right" | "top" | "bottom";
export type InspectorDock = "left" | "right";

export type FloatLayout = {
  left: number;
  top: number;
  width: number;
  height: number;
  collapsed: boolean;
};

export type EditorLayoutPrefs = {
  inspectorDock: InspectorDock;
  inspectorWidth: number;
  previewOpen: boolean;
  previewPlace: PreviewPlace;
  previewSize: number;
  assetsCollapsed: boolean;
  assetsHeight: number;
  float: FloatLayout;
};

export const LAYOUT_PREFS_KEY = "pixi-particle-editor.layout";

const PREVIEW_PLACES = new Set<PreviewPlace>(["float", "left", "right", "top", "bottom"]);

type LayoutStorage = Pick<Storage, "getItem" | "setItem">;

function finiteNumber(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function defaultFloatLayout(): FloatLayout {
  const viewportHeight = typeof window === "undefined" ? 900 : window.innerHeight;
  return {
    left: 28,
    top: Math.max(88, viewportHeight - 420),
    width: 460,
    height: 380,
    collapsed: false,
  };
}

export function defaultLayoutPrefs(): EditorLayoutPrefs {
  return {
    inspectorDock: "right",
    inspectorWidth: 320,
    previewOpen: true,
    previewPlace: "float",
    previewSize: 360,
    assetsCollapsed: true,
    assetsHeight: 220,
    float: defaultFloatLayout(),
  };
}

export function normalizeLayoutPrefs(value: unknown): EditorLayoutPrefs {
  const fallback = defaultLayoutPrefs();
  if (!value || typeof value !== "object") return fallback;
  const raw = value as Partial<EditorLayoutPrefs> & { float?: Partial<FloatLayout> };
  const float: Partial<FloatLayout> =
    raw.float && typeof raw.float === "object" ? raw.float : {};
  return {
    inspectorDock: raw.inspectorDock === "left" ? "left" : "right",
    inspectorWidth: finiteNumber(raw.inspectorWidth, fallback.inspectorWidth),
    previewOpen: typeof raw.previewOpen === "boolean" ? raw.previewOpen : fallback.previewOpen,
    previewPlace: PREVIEW_PLACES.has(raw.previewPlace as PreviewPlace)
      ? (raw.previewPlace as PreviewPlace)
      : fallback.previewPlace,
    previewSize: finiteNumber(raw.previewSize, fallback.previewSize),
    assetsCollapsed:
      typeof raw.assetsCollapsed === "boolean" ? raw.assetsCollapsed : fallback.assetsCollapsed,
    assetsHeight: Math.min(480, Math.max(140, finiteNumber(raw.assetsHeight, fallback.assetsHeight))),
    float: {
      left: finiteNumber(float.left, fallback.float.left),
      top: finiteNumber(float.top, fallback.float.top),
      width: finiteNumber(float.width, fallback.float.width),
      height: finiteNumber(float.height, fallback.float.height),
      collapsed: typeof float.collapsed === "boolean" ? float.collapsed : fallback.float.collapsed,
    },
  };
}

export function loadLayoutPrefs(storage: LayoutStorage | null = browserStorage()): EditorLayoutPrefs {
  if (!storage) return defaultLayoutPrefs();
  try {
    const raw = storage.getItem(LAYOUT_PREFS_KEY);
    if (!raw) return defaultLayoutPrefs();
    return normalizeLayoutPrefs(JSON.parse(raw));
  } catch {
    return defaultLayoutPrefs();
  }
}

export function saveLayoutPrefs(
  prefs: EditorLayoutPrefs,
  storage: LayoutStorage | null = browserStorage(),
) {
  if (!storage) return;
  storage.setItem(LAYOUT_PREFS_KEY, JSON.stringify(prefs));
}

function browserStorage(): LayoutStorage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}
