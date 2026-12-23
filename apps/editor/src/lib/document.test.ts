import { describe, expect, it } from "vitest";
import { getPreset } from "@pixi-fx/particles";
import {
  addEmitter,
  addLink,
  addPreset,
  copyEmitter,
  createEmptyDocument,
  documentFromRuntime,
  documentFromUnknown,
  duplicateEmitter,
  pasteEmitter,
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

  it("keeps atlas frames on the editor document and omits them from runtime JSON", () => {
    const document = createEmptyDocument();
    expect(document.assets.frames.map((frame) => frame.name)).toContain("circle");
    expect(document.effect.nodes[0].emitter.behaviors).toContainEqual({
      type: "texture",
      frame: "circle",
    });
    expect(toRuntimeEffect(document)).not.toHaveProperty("assets");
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

  it("places a new emitter at the requested canvas point", () => {
    const document = createEmptyDocument();
    const id = addEmitter(document, { x: 240, y: 180 });
    expect(document.layout.find((item) => item.id === id)).toMatchObject({
      x: 240,
      y: 180,
    });
  });

  it("copies, pastes, and duplicates an emitter", () => {
    const document = createEmptyDocument();
    document.effect.nodes[0].emitter.rate = 12;
    const clip = copyEmitter(document, "emitter");
    const pasted = pasteEmitter(document, clip, { x: 300, y: 220 });
    const duplicated = duplicateEmitter(document, "emitter");
    expect(document.effect.nodes).toHaveLength(3);
    expect(document.effect.nodes.find((node) => node.id === pasted)?.emitter.rate).toBe(12);
    expect(document.layout.find((item) => item.id === pasted)).toMatchObject({
      x: 300,
      y: 220,
      label: "Emitter copy",
    });
    expect(document.layout.find((item) => item.id === duplicated)).toMatchObject({
      x: 160,
      y: 160,
      label: "Emitter copy",
    });
  });

  it("adds a preset graph without replacing the current emitters", () => {
    const document = createEmptyDocument();
    const created = addPreset(document, "firework", { x: 80, y: 90 });
    expect(created).toHaveLength(2);
    expect(document.effect.nodes).toHaveLength(3);
    expect(document.effect.links).toHaveLength(1);
    expect(document.effect.links?.[0]).toMatchObject({
      from: created[0],
      to: created[1],
      event: "death",
      count: 48,
    });
    expect(document.layout.find((item) => item.id === created[0])).toMatchObject({
      x: 80,
      y: 90,
      label: "Rocket",
    });
    expect(toRuntimeEffect(document)).toHaveProperty("nodes");
  });
});
