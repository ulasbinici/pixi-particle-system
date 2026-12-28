import type { EmitterConfig, GraphEffectConfig } from "pixi-particle-graph";

export type EditorNodeLayout = {
  id: string;
  x: number;
  y: number;
  label: string;
};

export type EditorAtlasFrame = {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotated?: boolean;
};

export type EditorAssetKind = "image" | "sheet";

export type EditorAssetSource = {
  id: string;
  name: string;
  kind: EditorAssetKind;
  image: string | null;
  width: number;
  height: number;
  frames: EditorAtlasFrame[];
};

export type EditorAssets = {
  image: string | null;
  frames: EditorAtlasFrame[];
  sources: EditorAssetSource[];
  activeId: string;
};

export type EditorDocument = {
  kind: "particle-editor";
  version: 1;
  name: string;
  effect: GraphEffectConfig;
  layout: EditorNodeLayout[];
  assets: EditorAssets;
};

export type PreviewMode = "selected" | "graph";
export type PreviewTab = "preview" | "json";

export type EmitterClipboard = {
  kind: "particle-emitter";
  label: string;
  emitter: EmitterConfig;
};

export type FlowPoint = {
  x: number;
  y: number;
};
