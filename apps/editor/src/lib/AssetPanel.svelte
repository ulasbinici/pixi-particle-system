<script lang="ts">
  import { ImagePlus, RotateCcw } from "@lucide/svelte";
  import {
    defaultAssets,
    imageSize,
    readImageFile,
    sliceGrid,
  } from "./assets";
  import type { EditorAssets } from "./types";

  let {
    assets = $bindable(),
    onChange,
  }: {
    assets: EditorAssets;
    onChange: () => void;
  } = $props();

  let columns = $state(1);
  let rows = $state(1);
  let fileInput: HTMLInputElement | undefined;

  function captureFileInput(node: HTMLInputElement) {
    fileInput = node;
    return () => {
      fileInput = undefined;
    };
  }

  async function upload(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    const image = await readImageFile(file);
    const size = await imageSize(image);
    columns = 1;
    rows = 1;
    assets.image = image;
    assets.frames = [
      {
        name: file.name.replace(/\.[^.]+$/, "") || "image",
        x: 0,
        y: 0,
        width: size.width,
        height: size.height,
      },
    ];
    onChange();
  }

  async function slice() {
    if (!assets.image) return;
    const size = await imageSize(assets.image);
    assets.frames = sliceGrid(size.width, size.height, columns, rows);
    onChange();
  }

  function reset() {
    const next = defaultAssets();
    assets.image = next.image;
    assets.frames = next.frames;
    columns = 1;
    rows = 1;
    onChange();
  }
</script>

<section class="assets">
  <header>
    <h3>Assets</h3>
    <div>
      <button
        class="icon"
        type="button"
        title="Upload image or sprite sheet"
        aria-label="Upload image or sprite sheet"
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
  </header>
  <p>
    {assets.image
      ? "Uploaded atlas. Slice a sprite sheet, then pick frames on texture behaviors."
      : "Built-in atlas. Upload a local image or sprite sheet to replace it."}
  </p>
  {#if assets.image}
    <img src={assets.image} alt="Uploaded atlas" />
    <div class="slice">
      <label>
        Columns
        <input type="number" min="1" bind:value={columns} />
      </label>
      <label>
        Rows
        <input type="number" min="1" bind:value={rows} />
      </label>
      <button type="button" onclick={() => void slice()}>Slice sheet</button>
    </div>
  {/if}
  <ul>
    {#each assets.frames as frame, index (index)}
      <li>
        <input
          type="text"
          value={frame.name}
          oninput={(event) => {
            frame.name = event.currentTarget.value;
            onChange();
          }}
        />
        <span>{frame.width}×{frame.height}</span>
      </li>
    {/each}
  </ul>
  <input
    {@attach captureFileInput}
    class="file"
    type="file"
    accept="image/*"
    onchange={(event) => void upload(event)}
  />
</section>

<style>
  .assets {
    display: grid;
    gap: 0.4rem;
    padding-bottom: 0.45rem;
    border-bottom: 1px solid #354052;
  }

  header,
  .slice,
  li {
    display: grid;
    align-items: center;
    gap: 0.35rem;
  }

  header {
    grid-template-columns: 1fr auto;
  }

  header div {
    display: flex;
    gap: 0.2rem;
  }

  h3,
  p,
  ul {
    margin: 0;
  }

  h3 {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #a5b3c8;
  }

  p,
  span {
    color: #a5b3c8;
    font-size: 12px;
  }

  img {
    width: 100%;
    max-height: 96px;
    object-fit: contain;
    background: #121925;
    border: 1px solid #354052;
    border-radius: 5px;
  }

  .slice {
    grid-template-columns: 1fr 1fr auto;
  }

  label {
    display: grid;
    gap: 0.2rem;
    color: #a5b3c8;
    font-size: 12px;
  }

  ul {
    display: grid;
    gap: 0.25rem;
    padding: 0;
    list-style: none;
    max-height: 9rem;
    overflow: auto;
  }

  li {
    grid-template-columns: minmax(0, 1fr) auto;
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

  .file {
    display: none;
  }
</style>
