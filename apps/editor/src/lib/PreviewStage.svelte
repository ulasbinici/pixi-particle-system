<script lang="ts">
  import { Maximize2, ZoomIn, ZoomOut } from "@lucide/svelte";
  import { Application, Graphics, Rectangle, Texture } from "pixi.js";
  import { ParticleEffect, type EffectConfig } from "pixi-particle-graph";
  import { BUILTIN_FRAME_SIZE, defaultAssets, packedFrameSize } from "./assets";
  import SpawnGizmo from "./SpawnGizmo.svelte";
  import type { SpawnShape } from "./spawnShape";
  import type { EditorAssets, EditorAtlasFrame } from "./types";

  let {
    config,
    assets = defaultAssets(),
    playing,
    restartKey,
    spawn = { kind: "point" },
    showGizmos = true,
    onCount,
    onError,
    onSpawn,
  }: {
    config: EffectConfig;
    assets?: EditorAssets;
    playing: boolean;
    restartKey: number;
    spawn?: SpawnShape;
    showGizmos?: boolean;
    onCount?: (count: number) => void;
    onError?: (message: string) => void;
    onSpawn?: (shape: SpawnShape) => void;
  } = $props();

  let zoom = $state(1);
  let originX = $state(0);
  let originY = $state(0);
  let placed = $state(false);
  let stageWidth = $state(0);
  let stageHeight = $state(0);
  let wrapEl = $state<HTMLDivElement>();
  let scaleView: ((value: number) => void) | undefined;

  function captureWrap(node: HTMLDivElement) {
    wrapEl = node;
    return () => {
      wrapEl = undefined;
    };
  }

  function sliceBuiltin(source: Texture["source"], index: number) {
    return new Texture({
      source,
      frame: new Rectangle(index * BUILTIN_FRAME_SIZE, 0, BUILTIN_FRAME_SIZE, BUILTIN_FRAME_SIZE),
    });
  }

  function textureFromFrame(source: Texture["source"], frame: EditorAtlasFrame) {
    const packed = packedFrameSize(frame);
    return new Texture({
      source,
      frame: new Rectangle(frame.x, frame.y, packed.width, packed.height),
      rotate: frame.rotated ? 2 : 0,
    });
  }

  function setZoom(next: number) {
    zoom = Math.max(0.25, Math.min(4, Number(next.toFixed(2))));
    scaleView?.(zoom);
  }

  function mountStage(host: HTMLDivElement) {
    const app = new Application();
    let effect: ParticleEffect | undefined;
    let atlas: Texture | undefined;
    let owned: Texture[] = [];
    let frames: Record<string, Texture> = {};
    let textureKey = "";
    let alive = true;
    let generation = 0;
    let lastSync = "";
    let syncing = false;
    let observer: ResizeObserver | undefined;
    let resolveReady: (() => void) | undefined;
    const ready = new Promise<void>((resolve) => {
      resolveReady = resolve;
    });

    scaleView = (value) => {
      effect?.view.scale.set(value);
    };

    const place = () => {
      if (!app.screen.width) return;
      originX = Math.max(16, Math.min(originX, app.screen.width - 16));
      originY = Math.max(16, Math.min(originY, app.screen.height - 16));
      effect?.view.position.set(originX, originY);
      effect?.view.scale.set(zoom);
    };

    const textureKeyFor = (nextAssets: EditorAssets) => {
      const first = nextAssets.frames[0]?.name ?? "";
      const last = nextAssets.frames[nextAssets.frames.length - 1]?.name ?? "";
      return `${nextAssets.activeId}:${nextAssets.image?.length ?? 0}:${nextAssets.frames.length}:${first}:${last}`;
    };

    const destroyAtlas = (bundle: { atlas?: Texture; owned: Texture[] }) => {
      for (const texture of bundle.owned) texture.destroy();
      bundle.atlas?.destroy(true);
    };

    const clearTextures = () => {
      destroyAtlas({ atlas, owned });
      owned = [];
      frames = {};
      atlas = undefined;
      textureKey = "";
    };

    const createTextures = async (nextAssets: EditorAssets) => {
      const key = textureKeyFor(nextAssets);
      if (nextAssets.image) {
        const image = new Image();
        image.src = nextAssets.image;
        await image.decode();
        const nextAtlas = Texture.from(image);
        const nextFrames: Record<string, Texture> = {};
        const nextOwned: Texture[] = [];
        for (const frame of nextAssets.frames) {
          const texture = textureFromFrame(nextAtlas.source, frame);
          nextFrames[frame.name] = texture;
          nextOwned.push(texture);
        }
        return { key, atlas: nextAtlas, frames: nextFrames, owned: nextOwned };
      }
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
      const nextAtlas = app.renderer.generateTexture({
        target: brush,
        frame: new Rectangle(0, 0, BUILTIN_FRAME_SIZE * 9, BUILTIN_FRAME_SIZE),
        resolution: 1,
      });
      brush.destroy();
      const nextFrames = {
        circle: sliceBuiltin(nextAtlas.source, 0),
        square: sliceBuiltin(nextAtlas.source, 1),
        diamond: sliceBuiltin(nextAtlas.source, 2),
        star: sliceBuiltin(nextAtlas.source, 3),
        coin0: sliceBuiltin(nextAtlas.source, 4),
        coin1: sliceBuiltin(nextAtlas.source, 5),
        coin2: sliceBuiltin(nextAtlas.source, 6),
        coin3: sliceBuiltin(nextAtlas.source, 7),
        shine: sliceBuiltin(nextAtlas.source, 8),
      };
      return {
        key,
        atlas: nextAtlas,
        frames: nextFrames,
        owned: Object.values(nextFrames),
      };
    };

    const boot = (nextConfig: EffectConfig, nextAssets: EditorAssets) => {
      effect?.destroy();
      effect = undefined;
      try {
        const texture = frames[nextAssets.frames[0]?.name] ?? Object.values(frames)[0];
        if (!texture) throw new Error("Atlas has no frames");
        effect = new ParticleEffect({
          texture,
          frames,
          config: nextConfig,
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

    const syncKey = () => `${restartKey}:${JSON.stringify(config)}:${textureKeyFor(assets)}`;

    const refresh = async () => {
      const key = syncKey();
      if (syncing || key === lastSync) return;
      syncing = true;
      const token = ++generation;
      const nextConfig = JSON.parse(JSON.stringify(config)) as EffectConfig;
      const nextAssets: EditorAssets = {
        image: assets.image,
        frames: assets.frames.map((frame) => ({ ...frame })),
        sources: [],
        activeId: assets.activeId,
      };
      try {
        await ready;
        if (!alive || token !== generation) return;
        if (textureKeyFor(nextAssets) !== textureKey || !Object.keys(frames).length) {
          const loaded = await createTextures(nextAssets);
          if (!alive || token !== generation) {
            destroyAtlas(loaded);
            return;
          }
          effect?.destroy();
          effect = undefined;
          clearTextures();
          atlas = loaded.atlas;
          frames = loaded.frames;
          owned = loaded.owned;
          textureKey = loaded.key;
        }
        boot(nextConfig, nextAssets);
        lastSync = key;
      } catch (error) {
        lastSync = key;
        onError?.(error instanceof Error ? error.message : "Preview failed");
      } finally {
        syncing = false;
        if (alive && syncKey() !== lastSync) void refresh();
      }
    };

    const tick = () => {
      if (!alive) return;
      try {
        if (syncKey() !== lastSync) void refresh();
        if (!effect) return;
        effect.emit = playing;
        if (playing) effect.update(Math.min(0.05, app.ticker.deltaMS * 0.001));
        onCount?.(effect.particleCount);
      } catch (error) {
        effect?.destroy();
        effect = undefined;
        onError?.(error instanceof Error ? error.message : "Preview failed");
      }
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
      if (!placed) {
        originX = app.screen.width / 2;
        originY = app.screen.height * 0.62;
        placed = true;
      }
      const measure = () => {
        stageWidth = Math.round(host.clientWidth);
        stageHeight = Math.round(host.clientHeight);
      };
      measure();
      app.renderer.on("resize", () => {
        place();
        measure();
      });
      observer = new ResizeObserver(() => {
        app.queueResize();
        measure();
      });
      observer.observe(host);
      app.ticker.add(tick);
      host.onclick = (event) => {
        const rect = host.getBoundingClientRect();
        originX = event.clientX - rect.left;
        originY = event.clientY - rect.top;
        effect?.view.position.set(originX, originY);
      };
      host.onwheel = (event) => {
        event.preventDefault();
        setZoom(zoom * (event.deltaY > 0 ? 0.9 : 1.1));
      };
      resolveReady?.();
      void refresh();
    };

    void start();

    return () => {
      alive = false;
      generation += 1;
      scaleView = undefined;
      observer?.disconnect();
      host.onwheel = null;
      host.onclick = null;
      if (app.renderer) app.ticker.remove(tick);
      effect?.destroy();
      if (app.renderer) app.destroy(true);
      clearTextures();
    };
  }
</script>

<div class="wrap" {@attach captureWrap}>
  <div class="stage" {@attach mountStage}></div>
  {#if placed && showGizmos}
    <SpawnGizmo
      {originX}
      {originY}
      {zoom}
      shape={spawn}
      host={wrapEl}
      onChange={(next) => onSpawn?.(next)}
    />
  {/if}
  {#if stageWidth && stageHeight}
    <code class="size">{stageWidth}×{stageHeight}</code>
  {/if}
  <div class="zoom">
    <button type="button" title="Zoom out" aria-label="Zoom out" onclick={() => setZoom(zoom / 1.2)}>
      <ZoomOut size={14} />
    </button>
    <button type="button" title="Reset zoom" aria-label="Reset zoom" onclick={() => setZoom(1)}>
      <Maximize2 size={14} />
    </button>
    <button type="button" title="Zoom in" aria-label="Zoom in" onclick={() => setZoom(zoom * 1.2)}>
      <ZoomIn size={14} />
    </button>
    <code>{Math.round(zoom * 100)}%</code>
  </div>
</div>

<style>
  .wrap {
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 0;
  }

  .stage {
    width: 100%;
    height: 100%;
    min-height: 0;
  }

  .stage :global(canvas) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .size {
    position: absolute;
    left: 8px;
    bottom: 8px;
    z-index: 3;
    padding: 0.2rem 0.4rem;
    border: 1px solid #354052;
    border-radius: 6px;
    background: #1b1e25cc;
    color: #9db0c9;
    font-size: 11px;
    pointer-events: none;
  }

  .zoom {
    position: absolute;
    right: 8px;
    bottom: 8px;
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 0.2rem;
    padding: 0.2rem;
    border: 1px solid #354052;
    border-radius: 6px;
    background: #1b1e25cc;
  }

  .zoom button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    padding: 0;
    border: 0;
    border-radius: 4px;
    background: transparent;
    color: #e1e8f4;
    cursor: pointer;
  }

  .zoom button:hover {
    background: #2a3344;
  }

  .zoom code {
    min-width: 2.6rem;
    color: #9db0c9;
    font-size: 11px;
    text-align: center;
  }
</style>
