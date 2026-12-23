<script lang="ts">
  import { Application, Graphics } from "pixi.js";
  import {
    ParticleEffect,
    getPreset,
    type PresetName,
  } from "@pixi-fx/particles";

  let {
    preset,
    playing,
    onCount,
  }: {
    preset: PresetName;
    playing: boolean;
    onCount?: (count: number) => void;
  } = $props();

  function mountStage(host: HTMLDivElement) {
    const app = new Application();
    let effect: ParticleEffect | undefined;
    let alive = true;
    const tick = () => {
      if (!alive || !effect) return;
      effect.emit = playing && preset !== "explosion" ? true : effect.emit;
      if (playing) effect.update(Math.min(0.05, app.ticker.deltaMS * 0.001));
      onCount?.(effect.particleCount);
    };

    const start = async () => {
      await app.init({
        resizeTo: host,
        background: "#0d1118",
        antialias: true,
        autoDensity: true,
        resolution: window.devicePixelRatio,
      });
      if (!alive) {
        app.destroy(true);
        return;
      }
      host.appendChild(app.canvas);

      const brush = new Graphics().circle(16, 16, 16).fill(0xffffff);
      const texture = app.renderer.generateTexture({ target: brush });
      brush.destroy();

      const place = () => {
        if (!effect) return;
        const snow = preset === "snow";
        const explosion = preset === "explosion";
        effect.view.position.set(
          app.screen.width / 2,
          snow ? 24 : explosion ? app.screen.height * 0.5 : app.screen.height * 0.72,
        );
      };

      const boot = () => {
        effect?.destroy();
        effect = new ParticleEffect({
          texture,
          config: getPreset(preset),
          autoUpdate: false,
          emit: playing,
        });
        app.stage.addChild(effect.view);
        place();
      };

      boot();
      app.renderer.on("resize", place);

      app.ticker.add(tick);

      host.onclick = (event) => {
        if (!effect) return;
        const rect = app.canvas.getBoundingClientRect();
        effect.view.position.set(event.clientX - rect.left, event.clientY - rect.top);
        if (preset === "explosion") {
          effect.reset();
          effect.emit = true;
        }
      };
    };

    void start();

    return () => {
      alive = false;
      if (app.renderer) app.ticker.remove(tick);
      effect?.destroy();
      if (app.renderer) app.destroy(true);
    };
  }
</script>

<div class="stage" {@attach mountStage}></div>

<style>
  .stage {
    width: 100%;
    height: 100%;
    min-height: 28rem;
  }

  .stage :global(canvas) {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
