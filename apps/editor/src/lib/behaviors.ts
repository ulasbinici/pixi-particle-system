import {
  getBehaviorEditor,
  listBehaviors,
  type Behavior,
  type BehaviorField,
} from "pixi-particle-graph";

function defaultStops(kind: "colorStops" | "numberStops") {
  if (kind === "colorStops") {
    return [
      { time: 0, value: "#ffffff" },
      { time: 1, value: "#88aaff" },
    ];
  }
  return [
    { time: 0, value: 1 },
    { time: 1, value: 0 },
  ];
}

function defaultField(field: BehaviorField) {
  if (field.kind === "number") return field.default ?? 0;
  if (field.kind === "boolean") return field.default ?? false;
  if (field.kind === "string") return field.default ?? "";
  if (field.kind === "select") return field.default ?? field.options[0] ?? "";
  if (field.kind === "stringList") return ["circle"];
  return defaultStops(field.kind);
}

export function createBehavior(type: string): Behavior {
  const editor = getBehaviorEditor(type);
  const config: Record<string, unknown> = { type };
  for (const field of editor?.fields ?? []) config[field.name] = defaultField(field);
  if (type === "scale") {
    config.stops = [
      { time: 0, value: 16 },
      { time: 1, value: 4 },
    ];
  }
  return config as Behavior;
}

export function behaviorChoices() {
  return listBehaviors().map((definition) => ({
    type: definition.type,
    title: definition.editor.title,
    category: definition.editor.category,
  }));
}
