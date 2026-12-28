import { ensureBuiltinBehaviors } from "./behaviors.js";
import { checkRange, fail, isFiniteNumber } from "./check.js";
import { isGraphEffect, rootNodeIds } from "./graph-config.js";
import { getBehavior } from "./registry.js";
import type {
  Behavior,
  EffectConfig,
  EffectLink,
  EffectNode,
  EmitterConfig,
  EventKind,
} from "./types.js";

const EVENTS = new Set<EventKind>(["birth", "death", "interval", "lifetime", "trigger"]);

function checkBehavior(behavior: Behavior) {
  if (!behavior || typeof behavior !== "object" || typeof behavior.type !== "string")
    fail("Invalid behavior");
  const definition = getBehavior(behavior.type);
  if (!definition) fail(`Unknown behavior: ${behavior.type}`);
  definition.validate(behavior);
  return definition;
}

export function checkEmitter(config: EmitterConfig) {
  ensureBuiltinBehaviors();
  if (!config || typeof config !== "object") fail("Invalid emitter");
  checkRange(config.lifetime, "lifetime");
  if (config.lifetime.min <= 0) fail("lifetime min must be > 0");
  if (!isFiniteNumber(config.rate) || config.rate < 0) fail("Invalid rate");
  if (!Number.isInteger(config.burst) || config.burst < 0) fail("Invalid burst");
  if (!Number.isInteger(config.maxParticles) || config.maxParticles < 1)
    fail("Invalid maxParticles");
  if (!isFiniteNumber(config.emitterLifetime)) fail("Invalid emitterLifetime");
  if (!Number.isInteger(config.seed)) fail("Invalid seed");
  if (!Array.isArray(config.behaviors)) fail("Invalid behaviors");
  const seen = new Set<string>();
  const groups = new Set<string>();
  for (const behavior of config.behaviors) {
    const definition = checkBehavior(behavior);
    if (seen.has(behavior.type)) fail(`Duplicate behavior: ${behavior.type}`);
    seen.add(behavior.type);
    if (definition.group) {
      if (groups.has(definition.group))
        fail(`Use only one ${definition.group} behavior`);
      groups.add(definition.group);
    }
  }
}

function checkLink(link: EffectLink, ids: Set<string>) {
  if (!link || typeof link !== "object") fail("Invalid link");
  if (!ids.has(link.from) || !ids.has(link.to)) fail("Link references an unknown node");
  if (!EVENTS.has(link.event)) fail(`Unknown event: ${link.event}`);
  if (link.delay !== undefined && (!isFiniteNumber(link.delay) || link.delay < 0))
    fail("Invalid link delay");
  if (link.count !== undefined && (!Number.isInteger(link.count) || link.count < 1))
    fail("Invalid link count");
  if (
    link.probability !== undefined &&
    (!isFiniteNumber(link.probability) || link.probability < 0 || link.probability > 1)
  )
    fail("Invalid link probability");
  if (link.event === "interval" && (!isFiniteNumber(link.interval) || (link.interval ?? 0) <= 0))
    fail("Interval links need interval > 0");
  if (link.event === "lifetime") {
    const at = link.at ?? 1;
    if (!isFiniteNumber(at) || at < 0 || at > 1) fail("Lifetime links need at between 0 and 1");
  }
  if (link.trigger !== undefined && (typeof link.trigger !== "string" || !link.trigger.trim()))
    fail("Invalid trigger name");
  if (link.inherit) {
    const inherit = link.inherit;
    if (
      inherit.velocity !== undefined &&
      (!isFiniteNumber(inherit.velocity) || inherit.velocity < 0)
    )
      fail("Invalid inherit velocity");
    for (const key of ["color", "scale", "rotation"] as const) {
      if (inherit[key] !== undefined && typeof inherit[key] !== "boolean")
        fail(`Invalid inherit ${key}`);
    }
  }
}

function checkGraphShape(nodes: EffectNode[], links: EffectLink[], roots?: string[]) {
  if (!Array.isArray(nodes) || nodes.length < 1) fail("Graph needs at least one node");
  const ids = new Set<string>();
  for (const node of nodes) {
    if (!node || typeof node.id !== "string" || !node.id.trim()) fail("Invalid node id");
    if (ids.has(node.id)) fail(`Duplicate node: ${node.id}`);
    ids.add(node.id);
    checkEmitter(node.emitter);
  }
  if (!Array.isArray(links)) fail("Invalid links");
  for (const link of links) checkLink(link, ids);

  const outgoing = new Map<string, string[]>();
  for (const id of ids) outgoing.set(id, []);
  for (const link of links) outgoing.get(link.from)?.push(link.to);

  const visiting = new Set<string>();
  const visited = new Set<string>();
  const walk = (id: string) => {
    if (visiting.has(id)) fail("Graph contains a cycle");
    if (visited.has(id)) return;
    visiting.add(id);
    for (const next of outgoing.get(id) ?? []) walk(next);
    visiting.delete(id);
    visited.add(id);
  };
  for (const id of ids) walk(id);

  const start = roots?.length ? roots : rootNodeIds(nodes, links);
  if (start.length < 1) fail("Graph has no root emitter");
  for (const root of start) {
    if (!ids.has(root)) fail(`Unknown root node: ${root}`);
  }
  const reachable = new Set<string>();
  const visit = (id: string) => {
    if (reachable.has(id)) return;
    reachable.add(id);
    for (const next of outgoing.get(id) ?? []) visit(next);
  };
  for (const root of start) visit(root);
  for (const id of ids) {
    if (!reachable.has(id)) fail(`Unreachable node: ${id}`);
  }
}

export function checkEffect(config: EffectConfig) {
  if (!config || typeof config !== "object") fail("Invalid effect");
  if (config.version !== 1) fail("Unsupported effect version");
  if (typeof config.name !== "string" || !config.name.trim()) fail("Invalid effect name");
  if (isGraphEffect(config)) {
    checkGraphShape(config.nodes, config.links ?? [], config.roots);
    return;
  }
  if (!("emitter" in config) || !config.emitter) fail("Effect needs an emitter or nodes");
  checkEmitter(config.emitter);
}

export function isEffectConfig(value: unknown): value is EffectConfig {
  try {
    checkEffect(value as EffectConfig);
    return true;
  } catch {
    return false;
  }
}
