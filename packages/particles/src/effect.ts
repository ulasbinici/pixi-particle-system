import { Container, Ticker, type Texture } from "pixi.js";
import type { Emitter } from "./emitter.js";
import { ParticleGraph } from "./graph.js";
import { ParticleRenderer } from "./renderer.js";
import type { EffectConfig, EmitterConfig } from "./types.js";

export type ParticleEffectOptions = {
  texture: Texture;
  frames?: Record<string, Texture>;
  config: EffectConfig | EmitterConfig;
  autoUpdate?: boolean;
  emit?: boolean;
};

export class ParticleEffect {
  readonly view = new Container();
  readonly graph: ParticleGraph;
  readonly emitter: Emitter;
  private readonly renderers: ParticleRenderer[] = [];
  private readonly onTick = (ticker: Ticker) => {
    this.update(ticker.deltaMS * 0.001);
  };
  private _autoUpdate = false;
  private destroyed = false;

  constructor(options: ParticleEffectOptions) {
    this.graph = new ParticleGraph(options.config);
    this.emitter = this.graph.emitter;
    this.graph.emit = options.emit ?? true;
    for (const emitter of this.graph.nodes.values()) {
      const renderer = new ParticleRenderer(
        options.texture,
        emitter.blend,
        options.frames,
      );
      this.renderers.push(renderer);
      this.view.addChild(renderer.view);
    }
    this.view.label = "ParticleEffect";
    this.autoUpdate = options.autoUpdate ?? false;
  }

  get autoUpdate() {
    return this._autoUpdate;
  }

  set autoUpdate(value: boolean) {
    if (this.destroyed) return;
    if (this._autoUpdate && !value) Ticker.shared.remove(this.onTick, this);
    if (!this._autoUpdate && value) Ticker.shared.add(this.onTick, this);
    this._autoUpdate = value;
  }

  get emit() {
    return this.graph.emit;
  }

  set emit(value: boolean) {
    this.graph.emit = value;
  }

  get particleCount() {
    return this.graph.particleCount;
  }

  update(deltaSeconds: number) {
    if (this.destroyed) return;
    this.graph.update(deltaSeconds);
    this.sync();
  }

  reset() {
    this.graph.reset();
    this.sync();
  }

  trigger(name?: string) {
    this.graph.trigger(name);
    this.sync();
  }

  destroy() {
    if (this.destroyed) return;
    this.autoUpdate = false;
    for (const renderer of this.renderers) renderer.destroy();
    this.view.destroy({ children: true });
    this.destroyed = true;
  }

  private sync() {
    let index = 0;
    for (const emitter of this.graph.nodes.values()) {
      this.renderers[index]?.sync(emitter.particles);
      index += 1;
    }
  }
}
