<script lang="ts">
  import { ChevronDown, GripHorizontal, Minus, X } from "@lucide/svelte";
  import type { Snippet } from "svelte";

  let {
    title,
    open = $bindable(true),
    children,
  }: {
    title: string;
    open?: boolean;
    children: Snippet;
  } = $props();

  let width = $state(460);
  let height = $state(380);
  let left = $state(28);
  let top = $state(typeof window === "undefined" ? 96 : Math.max(88, window.innerHeight - 420));
  let collapsed = $state(false);

  function clamp() {
    left = Math.max(8, Math.min(left, window.innerWidth - 140));
    top = Math.max(8, Math.min(top, window.innerHeight - 48));
    width = Math.max(300, Math.min(width, window.innerWidth - 16));
    height = Math.max(240, Math.min(height, window.innerHeight - 16));
  }

  function move(event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    const startX = event.clientX;
    const startY = event.clientY;
    const originLeft = left;
    const originTop = top;
    const onMove = (next: PointerEvent) => {
      left = originLeft + next.clientX - startX;
      top = originTop + next.clientY - startY;
      clamp();
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function resize(event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startY = event.clientY;
    const originWidth = width;
    const originHeight = height;
    const onMove = (next: PointerEvent) => {
      width = originWidth + next.clientX - startX;
      height = originHeight + next.clientY - startY;
      clamp();
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }
</script>

<svelte:window onresize={clamp} />

{#if open}
  <div
    class="floating"
    style:left="{left}px"
    style:top="{top}px"
    style:width="{width}px"
    style:height="{collapsed ? 40 : height}px"
  >
    <div class="title">
      <button class="grip" type="button" title="Move panel" onpointerdown={move}>
        <GripHorizontal size={16} />
        {title}
      </button>
      <button
        class="icon"
        type="button"
        title={collapsed ? "Expand panel" : "Collapse panel"}
        aria-label={collapsed ? "Expand panel" : "Collapse panel"}
        onclick={() => (collapsed = !collapsed)}
      >
        {#if collapsed}
          <ChevronDown size={16} />
        {:else}
          <Minus size={16} />
        {/if}
      </button>
      <button
        class="icon"
        type="button"
        title="Close panel"
        aria-label="Close panel"
        onclick={() => (open = false)}
      >
        <X size={16} />
      </button>
    </div>
    <div class="content" hidden={collapsed}>
      {@render children()}
    </div>
    {#if !collapsed}
      <button class="resize" type="button" aria-label="Resize preview" onpointerdown={resize}
      ></button>
    {/if}
  </div>
{/if}

<style>
  .floating {
    position: fixed;
    z-index: 20;
    display: flex;
    flex-direction: column;
    border: 1px solid #424b5a;
    border-radius: 10px;
    background: #1c2029;
    box-shadow: 0 10px 38px #0009;
    overflow: hidden;
  }

  .title {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    height: 40px;
    padding: 0 0.55rem;
    background: #252b36;
    border-bottom: 1px solid #323641;
  }

  .grip {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    flex: 1;
    margin-right: auto;
    border: 0;
    background: transparent;
    color: #65e6c1;
    font-size: 13px;
    font-weight: 600;
    text-align: left;
    cursor: grab;
    user-select: none;
    touch-action: none;
    padding: 0.2rem 0;
  }

  .content {
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }

  button {
    border: 1px solid #3a4a63;
    background: #1a2230;
    color: inherit;
    border-radius: 6px;
    padding: 0.2rem 0.55rem;
    cursor: pointer;
  }

  button.icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
  }

  .resize {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 16px;
    height: 16px;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: linear-gradient(135deg, transparent 50%, #8aa0bd 50%);
    cursor: nwse-resize;
  }
</style>
