import type { GraphEffectConfig } from "@pixi-fx/particles";

export type EditorNodeLayout = {
  id: string;
  x: number;
  y: number;
  label: string;
};

export type EditorDocument = {
  kind: "particle-editor";
  version: 1;
  name: string;
  effect: GraphEffectConfig;
  layout: EditorNodeLayout[];
};

export type PreviewMode = "selected" | "graph";
