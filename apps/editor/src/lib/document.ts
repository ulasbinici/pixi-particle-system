import {
  checkEffect,
  defaultEmitter,
  isEffectConfig,
  normalizeEffect,
  type EffectConfig,
  type EffectLink,
  type EventKind,
  type GraphEffectConfig,
} from "@pixi-fx/particles";
import type { EditorDocument, EditorNodeLayout, PreviewMode } from "./types";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function layoutFor(nodes: { id: string }[], existing: EditorNodeLayout[] = []) {
  return nodes.map((node, index) => {
    const found = existing.find((item) => item.id === node.id);
    return (
      found ?? {
        id: node.id,
        x: 80 + (index % 3) * 280,
        y: 80 + Math.floor(index / 3) * 240,
        label: node.id,
      }
    );
  });
}

export function createEmptyDocument(): EditorDocument {
  return {
    kind: "particle-editor",
    version: 1,
    name: "Untitled",
    effect: {
      version: 1,
      name: "Untitled",
      nodes: [{ id: "emitter", emitter: clone(defaultEmitter) }],
      links: [],
    },
    layout: [{ id: "emitter", x: 120, y: 120, label: "Emitter" }],
  };
}

export function isEditorDocument(value: unknown): value is EditorDocument {
  if (!value || typeof value !== "object") return false;
  const doc = value as EditorDocument;
  return doc.kind === "particle-editor" && doc.version === 1 && Boolean(doc.effect);
}

export function documentFromRuntime(config: EffectConfig): EditorDocument {
  checkEffect(config);
  const graph = normalizeEffect(config);
  const effect: GraphEffectConfig = {
    version: 1,
    name: graph.name,
    nodes: clone(graph.nodes),
    links: clone(graph.links),
  };
  return {
    kind: "particle-editor",
    version: 1,
    name: graph.name,
    effect,
    layout: layoutFor(effect.nodes),
  };
}

export function documentFromUnknown(value: unknown): EditorDocument {
  if (isEditorDocument(value)) {
    checkEffect(value.effect);
    return {
      ...clone(value),
      layout: layoutFor(value.effect.nodes, value.layout),
    };
  }
  if (isEffectConfig(value)) return documentFromRuntime(value);
  throw new Error("File is not an editor document or runtime effect");
}

export function toRuntimeEffect(document: EditorDocument): EffectConfig {
  const effect = clone(document.effect);
  effect.name = document.name;
  const links = effect.links ?? [];
  if (effect.nodes.length === 1 && links.length === 0) {
    return {
      version: 1,
      name: document.name,
      emitter: effect.nodes[0].emitter,
    };
  }
  return effect;
}

export function previewConfig(
  document: EditorDocument,
  mode: PreviewMode,
  selectedId: string | null,
): EffectConfig {
  if (mode === "selected") {
    const node =
      document.effect.nodes.find((item) => item.id === selectedId) ??
      document.effect.nodes[0];
    return {
      version: 1,
      name: document.name,
      emitter: clone(node.emitter),
    };
  }
  return toRuntimeEffect(document);
}

export function nextNodeId(document: EditorDocument) {
  let index = document.effect.nodes.length + 1;
  let id = `emitter-${index}`;
  const ids = new Set(document.effect.nodes.map((node) => node.id));
  while (ids.has(id)) {
    index += 1;
    id = `emitter-${index}`;
  }
  return id;
}

export function addEmitter(document: EditorDocument) {
  const id = nextNodeId(document);
  document.effect.nodes.push({ id, emitter: clone(defaultEmitter) });
  document.layout.push({
    id,
    x: 160 + document.effect.nodes.length * 40,
    y: 140 + document.effect.nodes.length * 30,
    label: id,
  });
  return id;
}

export function removeNodes(document: EditorDocument, ids: string[]) {
  if (document.effect.nodes.length - ids.length < 1)
    throw new Error("Keep at least one emitter");
  const remove = new Set(ids);
  document.effect.nodes = document.effect.nodes.filter((node) => !remove.has(node.id));
  document.effect.links = (document.effect.links ?? []).filter(
    (link) => !remove.has(link.from) && !remove.has(link.to),
  );
  document.layout = document.layout.filter((item) => !remove.has(item.id));
}

const EVENTS = new Set<EventKind>(["birth", "death", "interval", "lifetime", "trigger"]);

export function addLink(
  document: EditorDocument,
  from: string,
  to: string,
  event: EventKind = "death",
) {
  if (from === to) throw new Error("Cannot connect an emitter to itself");
  if (!EVENTS.has(event)) throw new Error(`Unknown event: ${event}`);
  const links = document.effect.links ?? [];
  if (links.some((link) => link.from === from && link.to === to && link.event === event))
    throw new Error("Those emitters already share that event");
  const link: EffectLink = {
    from,
    to,
    event,
    count: 1,
    probability: 1,
    delay: 0,
  };
  if (event === "interval") link.interval = 0.25;
  if (event === "lifetime") link.at = 1;
  document.effect.links = [...links, link];
  try {
    checkEffect(toRuntimeEffect(document));
  } catch (error) {
    document.effect.links = links;
    throw error;
  }
  return link;
}

export function removeLinks(document: EditorDocument, ids: string[]) {
  const remove = new Set(ids);
  document.effect.links = (document.effect.links ?? []).filter(
    (link, index) => !remove.has(linkId(link, index)),
  );
}

export function linkId(link: EffectLink, index: number) {
  return `${link.from}-${link.to}-${link.event}-${index}`;
}

export function applyNodePositions(
  document: EditorDocument,
  positions: { id: string; x: number; y: number }[],
) {
  for (const position of positions) {
    const layout = document.layout.find((item) => item.id === position.id);
    if (!layout) continue;
    layout.x = position.x;
    layout.y = position.y;
  }
}

export function downloadJson(filename: string, value: unknown) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = window.document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
