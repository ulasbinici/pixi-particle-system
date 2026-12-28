<script lang="ts">
  import { Handle, Position, type NodeProps } from "@xyflow/svelte";
  import type { EventKind } from "pixi-particle-graph";
  import { behaviorIcon } from "./behaviorIcons";
  import { getEditorUi } from "./editorUi";
  import type { EmitterNodeData } from "./flow";

  let { id, data, selected }: NodeProps & { data: EmitterNodeData } = $props();

  const events: EventKind[] = ["birth", "death", "interval", "lifetime", "trigger"];
  const ui = getEditorUi();

  function focusBehavior(type: string, event: MouseEvent) {
    event.stopPropagation();
    ui.focusBehavior(id, type);
  }
</script>

<article class={{ focused: selected, root: data.root }}>
  <header>
    <strong>{data.label}</strong>
    <small>{data.root ? "ROOT" : "EMITTER"}</small>
  </header>
  <div class="metrics">
    <div title={data.rateTitle}>Rate<b>{data.rate}</b></div>
    <div title={String(data.burst)}>Burst<b>{data.burst}</b></div>
    <div title={data.lifetimeTitle}>Life<b>{data.lifetime}</b></div>
  </div>
  <div class="stack">
    <div class="title">
      Behaviors <span>{data.behaviors.length}</span>
    </div>
    {#each data.behaviors as behavior (behavior.type)}
      {const Icon = $derived(behaviorIcon(behavior.type))}
      <button
        class="row nodrag nopan"
        type="button"
        title="Edit {behavior.title}"
        onclick={(event) => focusBehavior(behavior.type, event)}
      >
        <Icon size={15} />
        <span>{behavior.title}</span>
      </button>
    {/each}
  </div>
  <div class="ports">
    {#each events as event, index (event)}
      <div class="port">
        {#if index === 0}
          <Handle type="target" position={Position.Left} id="in" />
          <span>In</span>
        {/if}
        <b>On {event}</b>
        <Handle type="source" position={Position.Right} id={event} />
      </div>
    {/each}
  </div>
</article>

<style>
  article {
    --accent: #c3a0ff;
    width: 238px;
    border-radius: 12px;
    background: #1d2330;
    color: #e1e8f4;
    border: 1px solid #465066;
    box-shadow: 0 8px 26px #0005;
    font-size: 13px;
  }

  article.root {
    --accent: #6ee6c6;
  }

  article.focused {
    border-color: var(--accent);
    box-shadow:
      0 0 0 3px color-mix(in srgb, var(--accent) 16%, transparent),
      0 10px 30px #0005;
  }

  header,
  .metrics {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  header {
    padding: 12px;
    background: color-mix(in srgb, var(--accent) 10%, #1d2330);
    color: var(--accent);
    border-radius: 11px 11px 0 0;
  }

  strong {
    font-size: 14px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  small {
    margin-left: auto;
    letter-spacing: 0.07em;
    font-size: 9px;
  }

  .metrics {
    padding: 11px 15px;
    justify-content: space-between;
    color: #a5b3c8;
    font-size: 12px;
  }

  .metrics > div {
    min-width: 0;
    flex: 1 1 0;
  }

  .metrics b {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: #eff4fd;
    font: 14px monospace;
    margin-top: 3px;
  }

  b {
    display: block;
    color: #eff4fd;
    font: 14px monospace;
    margin-top: 3px;
  }

  .stack {
    padding: 8px 8px 10px;
    border-top: 1px solid #354052;
  }

  .title {
    display: flex;
    align-items: center;
    color: #9baabe;
    margin: 0 4px 4px;
  }

  .title span {
    margin-left: auto;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 7px;
    width: 100%;
    height: 28px;
    padding: 0 6px;
    font-size: 13px;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: #cdd6e7;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .row:hover,
  .row:focus-visible {
    background: #2a3344;
    color: #f3f6fc;
  }

  .row :global(svg) {
    flex: none;
    color: #9eb0c8;
  }

  .ports {
    border-top: 1px solid #354052;
    padding: 7px 0;
    background: #181e29;
    border-radius: 0 0 11px 11px;
  }

  .port {
    position: relative;
    height: 21px;
    display: flex;
    align-items: center;
    color: #b8c8df;
    padding: 0 14px;
  }

  .port b {
    flex: none;
    font-weight: 400;
    margin: 0 0 0 auto;
    color: #cdd6e7;
    font-size: 11px;
    font-family: inherit;
  }

  .port span {
    margin: 0;
  }

  .port :global(.svelte-flow__handle) {
    height: 11px;
    width: 11px;
    border: 2px solid #151a24;
    background: #b79afa;
    box-shadow: 0 0 0 1px #b79afa;
  }

  .port :global(.target) {
    background: #6ee6c6;
    box-shadow: 0 0 0 1px #6ee6c6;
  }
</style>
