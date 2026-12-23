import type { Edge, Node } from "@xyflow/svelte";
import type { EditorDocument } from "./types";
import { linkId } from "./document";

export type EmitterNodeData = {
  label: string;
  summary: string;
};

export function nodesFromDocument(
  document: EditorDocument,
  selectedId: string | null,
): Node<EmitterNodeData>[] {
  return document.effect.nodes.map((node) => {
    const layout = document.layout.find((item) => item.id === node.id);
    return {
      id: node.id,
      type: "emitter",
      position: { x: layout?.x ?? 80, y: layout?.y ?? 80 },
      data: {
        label: layout?.label ?? node.id,
        summary: `${node.emitter.behaviors.length} behaviors`,
      },
      selected: node.id === selectedId,
    };
  });
}

export function edgesFromDocument(
  document: EditorDocument,
  selectedId: string | null,
): Edge[] {
  return (document.effect.links ?? []).map((link, index) => {
    const id = linkId(link, index);
    return {
      id,
      source: link.from,
      target: link.to,
      label: link.event,
      selected: id === selectedId,
    };
  });
}
