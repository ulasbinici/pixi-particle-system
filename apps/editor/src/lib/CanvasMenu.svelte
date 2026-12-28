<script lang="ts">
  import {
    ClipboardPaste,
    Copy,
    CopyPlus,
    Plus,
    Scissors,
    Trash2,
  } from "@lucide/svelte";
  import type { PresetName } from "pixi-particle-graph";

  type PresetChoice = {
    id: PresetName;
    name: string;
  };

  let {
    x,
    y,
    kind,
    canPaste,
    canDelete,
    presets,
    onAddEmitter,
    onAddPreset,
    onPaste,
    onCopy,
    onDuplicate,
    onCut,
    onDelete,
    onClose,
  }: {
    x: number;
    y: number;
    kind: "pane" | "node";
    canPaste: boolean;
    canDelete: boolean;
    presets: PresetChoice[];
    onAddEmitter: () => void;
    onAddPreset: (name: PresetName) => void;
    onPaste: () => void;
    onCopy: () => void;
    onDuplicate: () => void;
    onCut: () => void;
    onDelete: () => void;
    onClose: () => void;
  } = $props();

  let presetOpen = $state(false);
  let menuEl: HTMLDivElement | undefined;

  function captureMenu(node: HTMLDivElement) {
    menuEl = node;
    const first = node.querySelector<HTMLButtonElement>("button:not(:disabled)");
    first?.focus();
    return () => {
      if (menuEl === node) menuEl = undefined;
    };
  }

  function run(action: () => void) {
    action();
    onClose();
  }
</script>

<svelte:window
  onpointerdown={(event) => {
    if (menuEl?.contains(event.target as Node)) return;
    onClose();
  }}
  onkeydown={(event) => {
    if (event.key === "Escape") onClose();
  }}
/>

<div
  {@attach captureMenu}
  class="menu"
  role="menu"
  tabindex="-1"
  aria-label={kind === "node" ? "Emitter actions" : "Canvas actions"}
  style:left="{x}px"
  style:top="{y}px"
>
  {#if kind === "pane"}
    <button type="button" role="menuitem" onclick={() => run(onAddEmitter)}>
      <Plus size={14} />
      Add emitter
    </button>
    <button
      type="button"
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={presetOpen}
      onclick={() => (presetOpen = !presetOpen)}
    >
      <CopyPlus size={14} />
      Add preset
    </button>
    {#if presetOpen}
      <div class="submenu" role="menu" aria-label="Presets">
        {#each presets as preset (preset.id)}
          <button
            type="button"
            role="menuitem"
            onclick={() => run(() => onAddPreset(preset.id))}
          >
            {preset.name}
          </button>
        {/each}
      </div>
    {/if}
    <button
      type="button"
      role="menuitem"
      disabled={!canPaste}
      title={canPaste ? "Paste emitter" : "Copy an emitter first"}
      onclick={() => run(onPaste)}
    >
      <ClipboardPaste size={14} />
      Paste
    </button>
  {:else}
    <button type="button" role="menuitem" onclick={() => run(onCopy)}>
      <Copy size={14} />
      Copy
    </button>
    <button type="button" role="menuitem" onclick={() => run(onDuplicate)}>
      <CopyPlus size={14} />
      Duplicate
    </button>
    <button
      type="button"
      role="menuitem"
      disabled={!canDelete}
      title={canDelete ? "Cut emitter" : "Keep at least one emitter"}
      onclick={() => run(onCut)}
    >
      <Scissors size={14} />
      Cut
    </button>
    <button
      type="button"
      role="menuitem"
      disabled={!canPaste}
      title={canPaste ? "Paste emitter" : "Copy an emitter first"}
      onclick={() => run(onPaste)}
    >
      <ClipboardPaste size={14} />
      Paste
    </button>
    <button
      type="button"
      role="menuitem"
      disabled={!canDelete}
      title={canDelete ? "Delete emitter" : "Keep at least one emitter"}
      onclick={() => run(onDelete)}
    >
      <Trash2 size={14} />
      Delete
    </button>
  {/if}
</div>

<style>
  .menu {
    position: absolute;
    z-index: 8;
    display: grid;
    gap: 2px;
    min-width: 168px;
    padding: 6px;
    border: 1px solid #475364;
    border-radius: 8px;
    background: #212632;
    box-shadow: 0 10px 28px #0008;
  }

  .menu button {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 0.45rem;
    width: 100%;
    height: 28px;
    padding: 0 0.5rem;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: #e1e8f4;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .menu button:hover:not(:disabled),
  .menu button:focus-visible {
    background: #2d3648;
  }

  .menu button:disabled {
    color: #7d8aa0;
    cursor: default;
  }

  .submenu {
    display: grid;
    gap: 2px;
    margin: 0 0 2px 1.15rem;
    padding: 2px 0 2px 0.35rem;
    border-left: 1px solid #3b4658;
  }
</style>
