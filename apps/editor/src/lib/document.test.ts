import { describe, expect, it } from "vitest";
import { getPreset } from "@pixi-fx/particles";
import {
  addEmitter,
  addLink,
  createEmptyDocument,
  documentFromRuntime,
  documentFromUnknown,
  toRuntimeEffect,
} from "./document";

describe("editor documents", () => {
  it("round-trips a single emitter as runtime JSON", () => {
    const document = documentFromRuntime(getPreset("fountain"));
    const runtime = toRuntimeEffect(document);
    expect(runtime).toMatchObject({ version: 1, name: "Fountain" });
    expect("emitter" in runtime).toBe(true);
  });

  it("keeps graph links when exporting Firework", () => {
    const document = documentFromRuntime(getPreset("firework"));
    const runtime = toRuntimeEffect(document);
    expect("nodes" in runtime).toBe(true);
    if ("nodes" in runtime) {
      expect(runtime.nodes).toHaveLength(2);
      expect(runtime.links?.[0]?.event).toBe("death");
    }
  });

  it("imports an editor document and a runtime effect", () => {
    const editor = createEmptyDocument();
    expect(documentFromUnknown(editor).kind).toBe("particle-editor");
    expect(documentFromUnknown(getPreset("snow")).effect.nodes).toHaveLength(1);
  });

  it("adds emitters and death links", () => {
    const document = createEmptyDocument();
    const id = addEmitter(document);
    addLink(document, "emitter", id, "death");
    expect(document.effect.nodes).toHaveLength(2);
    expect(document.effect.links).toHaveLength(1);
    expect(toRuntimeEffect(document)).toHaveProperty("nodes");
  });

  it("allows different events between the same emitters", () => {
    const document = createEmptyDocument();
    const id = addEmitter(document);
    addLink(document, "emitter", id, "death");
    addLink(document, "emitter", id, "interval");
    expect(document.effect.links).toHaveLength(2);
    expect(document.effect.links?.[1]?.interval).toBe(0.25);
  });

  it("rejects a cycle and keeps the previous links", () => {
    const document = createEmptyDocument();
    const id = addEmitter(document);
    addLink(document, "emitter", id, "death");
    expect(() => addLink(document, id, "emitter", "birth")).toThrow(/cycle/);
    expect(document.effect.links).toHaveLength(1);
  });
});
