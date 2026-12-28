import type { BehaviorDefinition, BehaviorEditorMeta } from "./types.js";

const definitions = new Map<string, BehaviorDefinition>();

export function registerBehavior(
  definition: BehaviorDefinition,
  options?: { overwrite?: boolean },
) {
  if (!definition?.type || typeof definition.type !== "string")
    throw new Error("Behavior definition needs a type");
  if (definitions.has(definition.type) && !options?.overwrite)
    throw new Error(`Behavior already registered: ${definition.type}`);
  definitions.set(definition.type, definition);
}

export function getBehavior(type: string) {
  return definitions.get(type);
}

export function listBehaviors() {
  return [...definitions.values()].sort((a, b) => a.order - b.order || a.type.localeCompare(b.type));
}

export function getBehaviorEditor(type: string): BehaviorEditorMeta | undefined {
  return definitions.get(type)?.editor;
}

export function hasBehavior(type: string) {
  return definitions.has(type);
}
