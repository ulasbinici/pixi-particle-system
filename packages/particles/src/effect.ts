import { Container, Ticker, type Texture } from "pixi.js";
import { Emitter } from "./emitter";
import { ParticleRenderer } from "./renderer";
import type { EffectConfig, EmitterConfig } from "./types";
import { checkEffect, checkEmitter } from "./validate";

export type ParticleEffectOptions = {
  texture: Texture;
  frames?: Record<string, Texture>;
  config: EffectConfig | EmitterConfig;
  autoUpdate?: boolean;
  emit?: boolean;
};

function asEmitterConfig(config: EffectConfig | EmitterConfig): EmitterConfig {
  if ("emitter" in config) {
    checkEffect(config);
    return config.emitter;
  }
  checkEmitter(config);
  return config;
}

export class ParticleEffect {
  readonly view = new Container();
  readonly emitter: Emitter;
  private readonly renderer: ParticleRenderer;
  private readonly onTick = (ticker: Ticker) => {
    this.update(ticker.deltaMS * 0.001);
  };
  private _autoUpdate = false;
  private destroyed = false;

  constructor(options: ParticleEffectOptions) {
    const config = asEmitterConfig(options.config);
    this.emitter = new Emitter(config);
    this.emitter.emit = options.emit ?? true;
    this.renderer = new ParticleRenderer(
      options.texture,
      this.emitter.blend,
      options.frames,
    );
    this.view.addChild(this.renderer.view);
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
    return this.emitter.emit;
  }

  set emit(value: boolean) {
    this.emitter.emit = value;
  }

  get particleCount() {
    return this.emitter.liveCount;
  }

  update(deltaSeconds: number) {
    if (this.destroyed) return;
    this.emitter.update(deltaSeconds);
    this.renderer.sync(this.emitter.particles);
  }

  reset() {
    this.emitter.reset();
    this.renderer.sync(this.emitter.particles);
  }

  destroy() {
    if (this.destroyed) return;
    this.autoUpdate = false;
    this.renderer.destroy();
    this.view.destroy({ children: true });
    this.destroyed = true;
  }
}
