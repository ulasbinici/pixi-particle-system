import type { EmitterConfig, GraphEffectConfig } from "@pixi-fx/particles";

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
};

export type EditorAssets = {
  image: string | null;
  frames: EditorAtlasFrame[];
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
