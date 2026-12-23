import type { Edge, Node } from "@xyflow/svelte";
import { getBehavior, type Behavior } from "@pixi-fx/particles";
import type { EditorDocument } from "./types";
import { linkId } from "./document";

export type EmitterBehaviorItem = {
  type: string;
  title: string;
};

export type EmitterNodeData = {
  label: string;
  root: boolean;
  rate: number;
  burst: number;
  lifetime: string;
  behaviors: EmitterBehaviorItem[];
};

export function nodesFromDocument(
  document: EditorDocument,
  selectedId: string | null,
): Node<EmitterNodeData>[] {
  const incoming = new Set((document.effect.links ?? []).map((link) => link.to));
  return document.effect.nodes.map((node) => {
    const layout = document.layout.find((item) => item.id === node.id);
    return {
      id: node.id,
      type: "emitter",
      position: { x: layout?.x ?? 80, y: layout?.y ?? 80 },
      data: {
        label: layout?.label ?? node.id,
        root: !incoming.has(node.id),
        rate: node.emitter.rate,
        burst: node.emitter.burst,
        lifetime: `${node.emitter.lifetime.min}-${node.emitter.lifetime.max}s`,
        behaviors: node.emitter.behaviors.map((behavior: Behavior) => ({
          type: behavior.type,
          title: getBehavior(behavior.type)?.editor.title ?? behavior.type,
        })),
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
      sourceHandle: link.event,
      targetHandle: "in",
      label: link.event,
      style: "stroke:#bd9afa",
      interactionWidth: 22,
      labelStyle: "fill:#ddd1ff",
      labelBgStyle: "fill:#252039",
      selected: id === selectedId,
    };
  });
}
