<script lang="ts">
  import { Application, Graphics, Rectangle, Texture } from "pixi.js";
  import { ParticleEffect, type EffectConfig } from "@pixi-fx/particles";

  let {
    config,
    playing,
    restartKey,
    onCount,
    onError,
  }: {
    config: EffectConfig;
    playing: boolean;
    restartKey: number;
    onCount?: (count: number) => void;
    onError?: (message: string) => void;
  } = $props();

  const FRAME = 32;

  function slice(source: Texture["source"], index: number) {
    return new Texture({
      source,
      frame: new Rectangle(index * FRAME, 0, FRAME, FRAME),
    });
  }

  function mountStage(host: HTMLDivElement) {
    const app = new Application();
    let effect: ParticleEffect | undefined;
    let atlas: Texture | undefined;
    let alive = true;
    let observer: ResizeObserver | undefined;
    const name = config.name ?? "";
    const once = /explosion/i.test(name) || /^firework$/i.test(name);
    const snow = /snow/i.test(name);
    const fireworkShow = /^(lagoon|rose|aurora|firework)$/i.test(name);

    const tick = () => {
      if (!alive || !effect) return;
      effect.emit = playing && !once ? true : effect.emit;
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

      const brush = new Graphics()
        .circle(16, 16, 14)
        .fill(0xffffff)
        .rect(40, 4, 24, 24)
        .fill(0xffffff)
        .poly([80, 4, 92, 16, 80, 28, 68, 16])
        .fill(0xffffff)
        .star(112, 16, 5, 14, 6)
        .fill(0xffffff)
        .ellipse(144, 16, 12, 14)
        .fill(0xffd56a)
        .ellipse(176, 16, 8, 14)
        .fill(0xffd56a)
        .ellipse(208, 16, 4, 14)
        .fill(0xffd56a)
        .ellipse(240, 16, 8, 14)
        .fill(0xffe7a3)
        .circle(272, 16, 15)
        .fill({ color: 0xffffff, alpha: 0.18 })
        .circle(272, 16, 10)
        .fill({ color: 0xffffff, alpha: 0.4 })
        .circle(272, 16, 5)
        .fill({ color: 0xffffff, alpha: 1 });
      atlas = app.renderer.generateTexture({
        target: brush,
        frame: new Rectangle(0, 0, FRAME * 9, FRAME),
        resolution: 1,
      });
      brush.destroy();

      const frames = {
        circle: slice(atlas.source, 0),
        square: slice(atlas.source, 1),
        diamond: slice(atlas.source, 2),
        star: slice(atlas.source, 3),
        coin0: slice(atlas.source, 4),
        coin1: slice(atlas.source, 5),
        coin2: slice(atlas.source, 6),
        coin3: slice(atlas.source, 7),
        shine: slice(atlas.source, 8),
      };

      const place = () => {
        if (!effect) return;
        effect.view.position.set(
          app.screen.width / 2,
          snow ? 24 : fireworkShow ? app.screen.height * 0.78 : once ? app.screen.height * 0.5 : app.screen.height * 0.72,
        );
      };

      const boot = () => {
        effect?.destroy();
        try {
          effect = new ParticleEffect({
            texture: frames.circle,
            frames,
            config,
            autoUpdate: false,
            emit: playing,
          });
          app.stage.addChild(effect.view);
          place();
          onError?.("");
        } catch (error) {
          effect = undefined;
          onError?.(error instanceof Error ? error.message : "Preview failed");
        }
      };

      boot();
      app.renderer.on("resize", place);
      observer = new ResizeObserver(() => app.queueResize());
      observer.observe(host);
      app.ticker.add(tick);

      host.onclick = (event) => {
        if (!effect) return;
        const rect = app.canvas.getBoundingClientRect();
        effect.view.position.set(event.clientX - rect.left, event.clientY - rect.top);
        if (once) {
          effect.reset();
          effect.emit = true;
        }
      };
    };

    void start();

    return () => {
      alive = false;
      observer?.disconnect();
      if (app.renderer) app.ticker.remove(tick);
      effect?.destroy();
      if (app.renderer) app.destroy(true);
      atlas?.destroy(true);
    };
  }
</script>

{#key `${restartKey}:${JSON.stringify(config)}`}
  <div class="stage" {@attach mountStage}></div>
{/key}

<style>
  .stage {
    width: 100%;
    height: 100%;
    min-height: 0;
    overflow: hidden;
  }

  .stage :global(canvas) {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
