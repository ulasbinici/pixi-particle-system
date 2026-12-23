<script lang="ts">
  import {
    ArrowLeft,
    ChevronDown,
    ChevronUp,
    Image,
    ImagePlus,
    Images,
    LayoutGrid,
    List,
    RotateCcw,
  } from "@lucide/svelte";
  import {
    BUILTIN_FRAME_SIZE,
    activateAsset,
    assetFilesFromDrop,
    importAssetFiles,
    packedFrameSize,
    resetAssets,
    sliceSource,
    syncActiveAtlas,
  } from "./assets";
  import type { EditorAssetSource, EditorAssets, EditorAtlasFrame } from "./types";

  let {
    assets = $bindable(),
    onChange,
    embedded = false,
    collapsed = false,
    onToggle,
  }: {
    assets: EditorAssets;
    onChange: () => void;
    embedded?: boolean;
    collapsed?: boolean;
    onToggle?: () => void;
  } = $props();

  let view = $state<"thumb" | "list">("thumb");
  let openId = $state<string | null>(null);
  let columns = $state(1);
  let rows = $state(1);
  let dropping = $state(false);
  let thumbSize = $state(72);
  let fileInput: HTMLInputElement | undefined;
  let builtinThumb = $state("");

  const THUMB_MIN = 48;
  const THUMB_MAX = 160;

  const openSource = $derived(assets.sources.find((source) => source.id === openId) ?? null);

  function captureFileInput(node: HTMLInputElement) {
    fileInput = node;
    return () => {
      fileInput = undefined;
    };
  }

  function paintBuiltin(node: HTMLCanvasElement) {
    const canvas = node;
    canvas.width = BUILTIN_FRAME_SIZE * 9;
    canvas.height = BUILTIN_FRAME_SIZE;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#ffffff";
    context.beginPath();
    context.arc(16, 16, 14, 0, Math.PI * 2);
    context.fill();
    context.fillRect(40, 4, 24, 24);
    context.beginPath();
    context.moveTo(80, 4);
    context.lineTo(92, 16);
    context.lineTo(80, 28);
    context.lineTo(68, 16);
    context.closePath();
    context.fill();
    context.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const outer = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      const inner = outer + Math.PI / 5;
      const ox = 112 + Math.cos(outer) * 14;
      const oy = 16 + Math.sin(outer) * 14;
      const ix = 112 + Math.cos(inner) * 6;
      const iy = 16 + Math.sin(inner) * 6;
      if (i === 0) context.moveTo(ox, oy);
      else context.lineTo(ox, oy);
      context.lineTo(ix, iy);
    }
    context.closePath();
    context.fill();
    context.fillStyle = "#ffd56a";
    context.beginPath();
    context.ellipse(144, 16, 12, 14, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.ellipse(176, 16, 8, 14, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.ellipse(208, 16, 4, 14, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#ffe7a3";
    context.beginPath();
    context.ellipse(240, 16, 8, 14, 0, 0, Math.PI * 2);
    context.fill();
    const shine = context.createRadialGradient(272, 16, 0, 272, 16, 15);
    shine.addColorStop(0, "rgba(255, 255, 255, 1)");
    shine.addColorStop(0.35, "rgba(255, 255, 255, 0.4)");
    shine.addColorStop(1, "rgba(255, 255, 255, 0)");
    context.fillStyle = shine;
    context.beginPath();
    context.arc(272, 16, 15, 0, Math.PI * 2);
    context.fill();
    builtinThumb = canvas.toDataURL();
  }

  function sourceImage(source: EditorAssetSource) {
    return source.image ?? builtinThumb;
  }

  function changed() {
    syncActiveAtlas(assets);
    onChange();
  }

  async function importFiles(files: File[]) {
    if (!files.length) return;
    const imported = await importAssetFiles(assets, files);
    if (!imported.length) return;
    openId = null;
    if (collapsed) onToggle?.();
    changed();
  }

  async function upload(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const files = [...(input.files ?? [])];
    input.value = "";
    await importFiles(files);
  }

  function onDragOver(event: DragEvent) {
    if (![...(event.dataTransfer?.types ?? [])].includes("Files")) return;
    event.preventDefault();
    dropping = true;
  }

  function onDragLeave(event: DragEvent) {
    if (event.currentTarget === event.target) dropping = false;
  }

  async function onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    dropping = false;
    await importFiles(assetFilesFromDrop(event));
  }

  function selectSource(source: EditorAssetSource) {
    activateAsset(assets, source.id);
    onChange();
  }

  function openAsset(source: EditorAssetSource) {
    selectSource(source);
    openId = source.id;
    columns = 1;
    rows = 1;
  }

  function slice() {
    if (!openSource) return;
    sliceSource(openSource, columns, rows);
    changed();
  }

  function reset() {
    resetAssets(assets);
    openId = null;
    columns = 1;
    rows = 1;
    onChange();
  }

  function renameFrame(frame: EditorAtlasFrame, name: string) {
    frame.name = name;
    changed();
  }

  function sizeLabel(width: number, height: number) {
    return `${width}×${height}`;
  }

  function clampThumbSize(value: number) {
    return Math.min(THUMB_MAX, Math.max(THUMB_MIN, value));
  }

  function captureThumbWheel(node: HTMLElement) {
    const onWheel = (event: WheelEvent) => {
      if (view !== "thumb" || collapsed) return;
      if (!(event.target instanceof Element) || !event.target.closest(".browser")) return;
      event.preventDefault();
      thumbSize = clampThumbSize(thumbSize + (event.deltaY < 0 ? 8 : -8));
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }

  function frameStyle(source: EditorAssetSource, frame: EditorAtlasFrame) {
    const image = sourceImage(source);
    if (!image) return "";
    const packed = packedFrameSize(frame);
    const x = source.width === packed.width ? 0 : (frame.x / (source.width - packed.width)) * 100;
    const y = source.height === packed.height ? 0 : (frame.y / (source.height - packed.height)) * 100;
    return [
      `background-image:url(${image})`,
      "background-repeat:no-repeat",
      `background-position:${x}% ${y}%`,
      `background-size:${(source.width / packed.width) * 100}% ${(source.height / packed.height) * 100}%`,
    ].join(";");
  }
</script>

<canvas class="hidden" width="288" height="32" {@attach paintBuiltin}></canvas>

<div
  class={{ assets: true, dropping, collapsed, embedded }}
  role="group"
  aria-label="Assets"
  style:--thumb-size="{thumbSize}px"
  {@attach captureThumbWheel}
  ondragover={onDragOver}
  ondragleave={onDragLeave}
  ondrop={(event) => void onDrop(event)}
>
  <header>
    {#if embedded}
      <button
        class="collapse"
        type="button"
        aria-expanded={!collapsed}
        title={collapsed ? "Expand assets" : "Collapse assets"}
        onclick={() => onToggle?.()}
      >
        {#if collapsed}
          <ChevronUp size={15} />
        {:else}
          <ChevronDown size={15} />
        {/if}
        {#if collapsed || !openSource}
          Assets
        {/if}
      </button>
    {/if}
    {#if openSource && !collapsed}
      <button
        class="icon"
        type="button"
        title="Back to assets"
        aria-label="Back to assets"
        onclick={() => (openId = null)}
      >
        <ArrowLeft size={14} />
      </button>
      <h3>{openSource.name}</h3>
    {:else if !embedded}
      <h3>Assets</h3>
    {:else}
      <span class="grow"></span>
    {/if}
  </header>

  {#if !collapsed && openSource}
    {#if openSource.image}
      <div class="slice">
        <label>
          Columns
          <input type="number" min="1" bind:value={columns} />
        </label>
        <label>
          Rows
          <input type="number" min="1" bind:value={rows} />
        </label>
        <button type="button" onclick={slice}>Slice sheet</button>
      </div>
    {/if}
    <div class={{ browser: true, list: view === "list" }}>
      {#each openSource.frames as frame, index (index)}
        <div class="item">
          <span class="thumb-wrap">
            <span
              class={["thumb", "frame", { rotated: Boolean(frame.rotated) }]}
              style={frameStyle(openSource, frame)}
            ></span>
            <span class="badge" title="Frame" aria-hidden="true">
              <Image size={11} />
            </span>
          </span>
          <span class="caption">
            <input
              type="text"
              value={frame.name}
              title={frame.name}
              oninput={(event) => renameFrame(frame, event.currentTarget.value)}
            />
            <span class="meta">{sizeLabel(frame.width, frame.height)}</span>
          </span>
        </div>
      {/each}
    </div>
  {:else if !collapsed}
    <div class={{ browser: true, list: view === "list" }}>
      {#each assets.sources as source (source.id)}
        <button
          class={["item", { active: assets.activeId === source.id }]}
          type="button"
          title="Double-click to open frames"
          aria-label="{source.name}, {source.kind === 'sheet' ? 'sprite sheet' : 'image'}, {sizeLabel(source.width, source.height)}"
          onclick={() => selectSource(source)}
          ondblclick={() => openAsset(source)}
        >
          <span class="thumb-wrap">
            {#if sourceImage(source)}
              <img
                class={["thumb", { sheet: source.kind === "sheet" }]}
                src={sourceImage(source)}
                alt=""
              />
            {:else}
              <span class="thumb empty"></span>
            {/if}
            <span
              class="badge"
              title={source.kind === "sheet" ? "Sprite sheet" : "Image"}
              aria-hidden="true"
            >
              {#if source.kind === "sheet"}
                <Images size={11} />
              {:else}
                <Image size={11} />
              {/if}
            </span>
          </span>
          <span class="caption">
            <span class="name" title={source.name}>{source.name}</span>
            <span class="meta">{sizeLabel(source.width, source.height)}</span>
          </span>
        </button>
      {/each}
    </div>
    <p class="hint">Drop an image, sprite sheet, or Pixi atlas JSON with its image.</p>
  {/if}

  {#if !collapsed}
    <div class="tools" role="toolbar" aria-label="Asset tools">
      <button
        class={["icon", { active: view === "thumb" }]}
        type="button"
        title="Thumbnail view"
        aria-label="Thumbnail view"
        onclick={() => (view = "thumb")}
      >
        <LayoutGrid size={14} />
      </button>
      <button
        class={["icon", { active: view === "list" }]}
        type="button"
        title="List view"
        aria-label="List view"
        onclick={() => (view = "list")}
      >
        <List size={14} />
      </button>
      <button
        class="icon"
        type="button"
        title="Upload image, sprite sheet, or Pixi atlas"
        aria-label="Upload image, sprite sheet, or Pixi atlas"
        onclick={() => fileInput?.click()}
      >
        <ImagePlus size={14} />
      </button>
      <button
        class="icon"
        type="button"
        title="Reset built-in atlas"
        aria-label="Reset built-in atlas"
        onclick={reset}
      >
        <RotateCcw size={14} />
      </button>
    </div>
  {/if}

  <input
    {@attach captureFileInput}
    class="file"
    type="file"
    accept="image/*,.json,application/json"
    multiple
    onchange={(event) => void upload(event)}
  />
</div>

<style>
  .hidden {
    display: none;
  }

  .assets {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    min-height: 0;
    padding: 0.45rem 0.55rem 0.5rem;
    overflow: hidden;
    background: #1b1e25;
  }

  .assets.dropping {
    outline: 1px dashed #65e6c1;
    outline-offset: -4px;
  }

  .assets.embedded {
    padding: 0;
    gap: 0;
  }

  .assets.embedded header {
    height: 32px;
    padding: 0 0.7rem;
    border-bottom: 1px solid #354052;
  }

  .assets.embedded .slice,
  .assets.embedded .browser {
    margin-left: 0.55rem;
    margin-right: 0.55rem;
  }

  .assets.embedded .slice {
    margin-top: 0.4rem;
  }

  .assets.embedded .browser {
    margin-top: 0.4rem;
    margin-bottom: 0.4rem;
  }

  header,
  .slice,
  .tools {
    display: flex;
    align-items: center;
    gap: 0.3rem;
  }

  header {
    justify-content: flex-start;
    align-items: center;
    min-height: 32px;
  }

  .tools {
    position: absolute;
    right: 0.55rem;
    bottom: 0.55rem;
    z-index: 3;
    max-width: calc(100% - 1.1rem);
    padding: 0.2rem;
    border: 1px solid #354052;
    border-radius: 8px;
    background: #1b1e25;
    box-shadow: 0 8px 18px rgb(0 0 0 / 0.35);
  }

  .collapse {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    height: 28px;
    padding: 0;
    border: 0;
    background: transparent;
    color: #a5b3c8;
  }

  .grow {
    flex: 1;
  }

  h3,
  p {
    margin: 0;
  }

  h3 {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #a5b3c8;
  }

  .browser {
    display: grid;
    flex: 1;
    grid-template-columns: repeat(
      auto-fill,
      minmax(max(8rem, calc(var(--thumb-size) + 20px)), max(9.25rem, calc(var(--thumb-size) + 56px)))
    );
    align-content: start;
    align-items: stretch;
    gap: 0.4rem;
    min-height: 0;
    overflow: auto;
  }

  .browser.list {
    grid-template-columns: minmax(0, 1fr);
  }

  .item {
    display: grid;
    grid-template-rows: var(--thumb-size) auto;
    gap: 0.2rem;
    min-width: 0;
    height: 100%;
    padding: 0.3rem;
    border: 1px solid #354052;
    border-radius: 6px;
    background: #121925;
    color: inherit;
    text-align: left;
  }

  button.item {
    height: 100%;
    align-items: stretch;
    white-space: normal;
    cursor: pointer;
  }

  .item.active {
    border-color: #65e6c1;
  }

  .browser.list .item {
    grid-template-columns: 28px minmax(0, 1fr);
    grid-template-rows: auto;
    align-items: center;
    height: auto;
  }

  .thumb-wrap {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 0;
    height: var(--thumb-size);
    overflow: hidden;
    background: #0d121a;
    border-radius: 4px;
  }

  .browser.list .thumb-wrap {
    width: 28px;
    height: 28px;
  }

  .caption {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-width: 0;
  }

  .caption input {
    flex: 1;
    min-width: 0;
  }

  .badge {
    position: absolute;
    right: 4px;
    bottom: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    border-radius: 4px;
    background: rgb(16 20 28 / 0.86);
    color: #e1e8f4;
    pointer-events: none;
  }

  .browser.list .badge {
    right: 1px;
    bottom: 1px;
    width: 12px;
    height: 12px;
  }

  .thumb {
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center;
    background: transparent;
    border-radius: 4px;
    image-rendering: pixelated;
  }

  .thumb.sheet {
    width: 100%;
    height: 100%;
    max-height: none;
    min-height: 0;
  }

  .browser.list .thumb,
  .browser.list .thumb.sheet {
    width: 28px;
    height: 28px;
    min-height: 0;
    max-height: 28px;
  }

  .thumb.frame {
    display: block;
    background-repeat: no-repeat;
    image-rendering: pixelated;
  }

  .thumb.frame.rotated {
    position: absolute;
    left: 50%;
    top: 50%;
    width: min(100%, var(--thumb-size));
    height: min(100%, var(--thumb-size));
    transform: translate(-50%, -50%) rotate(-90deg);
  }

  .browser.list .thumb.frame.rotated {
    width: 28px;
    height: 28px;
  }

  .thumb.empty {
    display: block;
    background: #0d121a;
  }

  .hint {
    position: absolute;
    left: 0.55rem;
    bottom: 0.45rem;
    z-index: 2;
    max-width: calc(100% - 11.5rem);
    margin: 0;
    overflow: hidden;
    color: #a5b3c8;
    font-size: 12px;
    line-height: 1.2;
    white-space: nowrap;
    text-overflow: ellipsis;
    pointer-events: none;
  }

  .name,
  .meta {
    color: #a5b3c8;
    font-size: 12px;
  }

  .name,
  .meta {
    overflow: hidden;
    white-space: nowrap;
    text-align: left;
  }

  .name {
    flex: 1;
    min-width: 0;
    text-overflow: ellipsis;
    color: #e1e8f4;
  }

  .meta {
    flex: 0 0 auto;
  }

  .slice {
    display: grid;
    grid-template-columns: 1fr 1fr auto;
  }

  label {
    display: grid;
    gap: 0.15rem;
    color: #a5b3c8;
    font-size: 12px;
  }

  input,
  button {
    border: 1px solid #3a4a63;
    background: #121925;
    color: #e1e8f4;
    border-radius: 5px;
    padding: 0.2rem 0.45rem;
    min-width: 0;
    height: 28px;
    font: inherit;
  }

  button {
    cursor: pointer;
  }

  button.icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    padding: 0;
    background: transparent;
  }

  button.icon.active {
    border-color: #65e6c1;
    color: #65e6c1;
  }

  .file {
    display: none;
  }
</style>
