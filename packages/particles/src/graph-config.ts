import type {
  EffectConfig,
  EffectLink,
  EffectNode,
  EmitterConfig,
  GraphEffectConfig,
} from "./types.js";

export function isEmitterConfig(value: unknown): value is EmitterConfig {
  return Boolean(
    value &&
      typeof value === "object" &&
      "lifetime" in value &&
      "behaviors" in value &&
      !("version" in value),
  );
}

export function isGraphEffect(config: EffectConfig): config is GraphEffectConfig {
  return "nodes" in config && Array.isArray(config.nodes);
}

export function normalizeEffect(config: EffectConfig | EmitterConfig): {
  name: string;
  nodes: EffectNode[];
  links: EffectLink[];
  roots: string[];
} {
  if (isEmitterConfig(config)) {
    return {
      name: "Emitter",
      nodes: [{ id: "emitter", emitter: config }],
      links: [],
      roots: ["emitter"],
    };
  }
  if (isGraphEffect(config)) {
    const links = config.links ?? [];
    return {
      name: config.name,
      nodes: config.nodes,
      links,
      roots: config.roots?.length ? config.roots : rootNodeIds(config.nodes, links),
    };
  }
  return {
    name: config.name,
    nodes: [{ id: "emitter", emitter: config.emitter }],
    links: [],
    roots: ["emitter"],
  };
}

export function rootNodeIds(nodes: EffectNode[], links: EffectLink[]) {
  const incoming = new Set(links.map((link) => link.to));
  return nodes.filter((node) => !incoming.has(node.id)).map((node) => node.id);
}
