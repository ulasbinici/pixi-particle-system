<script lang="ts">
  import {
    Download,
    Eye,
    FileJson,
    GripVertical,
    Pause,
    Play,
    Plus,
    RotateCcw,
    Upload,
  } from "@lucide/svelte";
  import { getPreset, presets, type EventKind, type PresetName } from "@pixi-fx/particles";
  import type { Connection, Edge, Node } from "@xyflow/svelte";
  import FloatWindow from "./FloatWindow.svelte";
  import GraphCanvas from "./GraphCanvas.svelte";
  import Inspector from "./Inspector.svelte";
  import PreviewStage from "./PreviewStage.svelte";
  import {
    addEmitter,
    addLink,
    applyNodePositions,
    createEmptyDocument,
    documentFromRuntime,
    documentFromUnknown,
    downloadJson,
    previewConfig,
    removeLinks,
    removeNodes,
    toRuntimeEffect,
  } from "./document";
  import { edgesFromDocument, nodesFromDocument, type EmitterNodeData } from "./flow";
  import type { EditorDocument, PreviewMode } from "./types";

  let { title = "Particle Editor" }: { title?: string } = $props();

  let document = $state<EditorDocument>(createEmptyDocument());
  let selectedNodeId = $state<string | null>("emitter");
  let selectedEdgeId = $state<string | null>(null);
  let focusedBehavior = $state<string | null>(null);
  let focusKey = $state(0);
  let previewMode = $state<PreviewMode>("graph");
  let previewOpen = $state(true);
  let playing = $state(true);
  let restartKey = $state(0);
  let count = $state(0);
  let error = $state("");
  let fitKey = $state(0);
  let nodes = $state.raw<Node<EmitterNodeData>[]>([]);
  let edges = $state.raw<Edge[]>([]);
  let fileInput: HTMLInputElement | undefined;
  let inspectorDock = $state<"left" | "right">("right");
  let inspectorWidth = $state(320);
  let docking = $state(false);

  const INSPECTOR_MIN = 320;
  const INSPECTOR_MAX = 800;
  const presetNames = Object.keys(presets) as PresetName[];
  const preview = $derived(previewConfig(document, previewMode, selectedNodeId));
  const events = new Set<EventKind>(["birth", "death", "interval", "lifetime", "trigger"]);

  function syncFlow() {
    nodes = nodesFromDocument(document, selectedNodeId);
    edges = edgesFromDocument(document, selectedEdgeId);
  }

  function changed() {
    document.effect.name = document.name;
    syncFlow();
    error = "";
  }

  function loadDocument(next: EditorDocument) {
    document = next;
    selectedNodeId = next.effect.nodes[0]?.id ?? null;
    selectedEdgeId = null;
    focusedBehavior = null;
    restartKey += 1;
    fitKey += 1;
    syncFlow();
    error = "";
  }

  function connect(connection: Connection) {
    if (!connection.source || !connection.target) return;
    const event = connection.sourceHandle as EventKind;
    if (!events.has(event)) {
      error = "Connect from an event port";
      syncFlow();
      return;
    }
    try {
      addLink(document, connection.source, connection.target, event);
      selectedEdgeId = null;
      selectedNodeId = connection.target;
      focusedBehavior = null;
      changed();
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Could not connect emitters";
      syncFlow();
    }
  }

  function beforeDelete({ nodes: deleting }: { nodes: Node[]; edges: Edge[] }) {
    if (document.effect.nodes.length - deleting.length < 1) {
      error = "Keep at least one emitter";
      return false;
    }
    return true;
  }

  function deleted({ nodes: goneNodes, edges: goneEdges }: { nodes: Node[]; edges: Edge[] }) {
    try {
      if (goneNodes.length) removeNodes(document, goneNodes.map((node) => node.id));
      if (goneEdges.length) removeLinks(document, goneEdges.map((edge) => edge.id));
      if (selectedNodeId && !document.effect.nodes.some((node) => node.id === selectedNodeId))
        selectedNodeId = document.effect.nodes[0]?.id ?? null;
      selectedEdgeId = null;
      changed();
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Could not delete";
      syncFlow();
    }
  }

  async function importFile(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      loadDocument(documentFromUnknown(JSON.parse(await file.text())));
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Could not import JSON";
    }
  }

  function captureFileInput(node: HTMLInputElement) {
    fileInput = node;
    return () => {
      fileInput = undefined;
    };
  }

  function clampInspectorWidth(width: number) {
    const max = Math.min(INSPECTOR_MAX, Math.max(INSPECTOR_MIN, window.innerWidth - 360));
    return Math.max(INSPECTOR_MIN, Math.min(width, max));
  }

  function startInspectorResize(event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = inspectorWidth;
    const onMove = (next: PointerEvent) => {
      const delta = inspectorDock === "right" ? startX - next.clientX : next.clientX - startX;
      inspectorWidth = clampInspectorWidth(startWidth + delta);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function startInspectorDock(event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    docking = true;
    const onMove = (next: PointerEvent) => {
      inspectorDock = next.clientX < window.innerWidth / 2 ? "left" : "right";
    };
    const onUp = () => {
      docking = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function focusBehavior(nodeId: string, behaviorType: string) {
    selectedNodeId = nodeId;
    selectedEdgeId = null;
    focusedBehavior = behaviorType;
    focusKey += 1;
    syncFlow();
  }

  syncFlow();
</script>

<svelte:window
  onresize={() => {
    inspectorWidth = clampInspectorWidth(inspectorWidth);
  }}
/>

<section class="shell">
  <header>
    <strong>{title}</strong>
    <input
      class="name"
      type="text"
      value={document.name}
      oninput={(event) => {
        document.name = event.currentTarget.value;
        changed();
      }}
    />
    <span class="sep"></span>
    <button
      type="button"
      onclick={() => {
        selectedNodeId = addEmitter(document);
        selectedEdgeId = null;
        focusedBehavior = null;
        fitKey += 1;
        changed();
      }}
    >
      <Plus size={15} />
      Add emitter
    </button>
    <select
      onchange={(event) => {
        const name = event.currentTarget.value as PresetName | "";
        if (!name) return;
        loadDocument(documentFromRuntime(getPreset(name)));
        event.currentTarget.value = "";
      }}
    >
      <option value="">Load preset</option>
      {#each presetNames as name (name)}
        <option value={name}>{presets[name].name}</option>
      {/each}
    </select>
    <span class="sep"></span>
    <button type="button" onclick={() => fileInput?.click()}>
      <Upload size={15} />
      Import
    </button>
    <button type="button" onclick={() => downloadJson(`${document.name}.editor.json`, document)}>
      <FileJson size={15} />
      Export editor
    </button>
    <button
      type="button"
      onclick={() => downloadJson(`${document.name}.json`, toRuntimeEffect(document))}
    >
      <Download size={15} />
      Export runtime
    </button>
    <span class="grow"></span>
    <button type="button" class="preview-toggle" onclick={() => (previewOpen = true)}>
      <Eye size={15} />
      Preview
    </button>
    <input
      {@attach captureFileInput}
      class="file"
      type="file"
      accept="application/json"
      onchange={importFile}
    />
  </header>

  {#if error}
    <p class="error">{error}</p>
  {/if}

  <div
    class={["body", { "dock-left": inspectorDock === "left", docking }]}
    style:--inspector-width="{inspectorWidth}px"
  >
    {#snippet canvas()}
      <GraphCanvas
        bind:nodes
        bind:edges
        onConnect={connect}
        onDelete={deleted}
        onBeforeDelete={beforeDelete}
        onSelection={({ nodes: nextNodes, edges: nextEdges }) => {
          const nextEdgeId = nextEdges[0]?.id ?? null;
          const nextNodeId = nextEdges.length ? null : (nextNodes[0]?.id ?? selectedNodeId);
          if (nextNodeId !== selectedNodeId || nextEdgeId) focusedBehavior = null;
          selectedEdgeId = nextEdgeId;
          selectedNodeId = nextNodeId;
        }}
        onFocusBehavior={focusBehavior}
        onMoveNodes={(moved) => {
          applyNodePositions(
            document,
            moved.map((node) => ({ id: node.id, x: node.position.x, y: node.position.y })),
          );
        }}
        {fitKey}
      />
    {/snippet}
    {#snippet inspector()}
      <div class="inspector-dock">
        <button
          class="dock-bar"
          type="button"
          title="Drag to dock left or right"
          aria-label="Drag inspector to dock left or right"
          onpointerdown={startInspectorDock}
        >
          <GripVertical size={15} />
          Inspector
        </button>
        <button
          class="resize"
          type="button"
          aria-label="Resize inspector"
          onpointerdown={startInspectorResize}
        ></button>
        <Inspector
          bind:document
          {selectedNodeId}
          {selectedEdgeId}
          {focusedBehavior}
          {focusKey}
          dock={inspectorDock}
          onChange={changed}
        />
      </div>
    {/snippet}
    {#if inspectorDock === "left"}
      {@render inspector()}
      {@render canvas()}
    {:else}
      {@render canvas()}
      {@render inspector()}
    {/if}
  </div>
</section>

<FloatWindow title="Preview" bind:open={previewOpen}>
  <div class="preview">
    <div class="preview-bar">
      <button type="button" class={{ active: previewMode === "graph" }} onclick={() => (previewMode = "graph")}>
        Graph
      </button>
      <button
        type="button"
        class={{ active: previewMode === "selected" }}
        onclick={() => (previewMode = "selected")}
      >
        Solo
      </button>
      <code>{count} live</code>
      <button
        class="icon"
        type="button"
        title={playing ? "Pause" : "Play"}
        aria-label={playing ? "Pause" : "Play"}
        onclick={() => (playing = !playing)}
      >
        {#if playing}
          <Pause size={15} />
        {:else}
          <Play size={15} />
        {/if}
      </button>
      <button
        class="icon"
        type="button"
        title="Restart"
        aria-label="Restart"
        onclick={() => {
          playing = true;
          restartKey += 1;
        }}
      >
        <RotateCcw size={15} />
      </button>
    </div>
    <PreviewStage
      config={preview}
      {playing}
      {restartKey}
      onCount={(value) => (count = value)}
      onError={(message) => (error = message)}
    />
  </div>
</FloatWindow>

<style>
  .shell {
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr);
    height: 100%;
    background: #10141c;
    color: #e1e8f4;
    font-size: 13px;
  }

  header {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    height: 46px;
    padding: 0 0.7rem;
    background: #1b1e25;
    border-bottom: 1px solid #354052;
  }

  header strong {
    margin-right: 0.25rem;
    font-size: 14px;
    font-weight: 600;
    letter-spacing: 0;
    white-space: nowrap;
  }

  .name {
    width: 9.5rem;
    border-color: transparent;
    background: transparent;
  }

  .name:hover,
  .name:focus {
    background: #121925;
    border-color: #3a4a63;
  }

  .sep {
    width: 1px;
    height: 18px;
    margin: 0 0.25rem;
    background: #354052;
  }

  .grow {
    flex: 1;
  }

  .body {
    display: grid;
    grid-template-columns: 1fr var(--inspector-width);
    min-height: 0;
    overflow: hidden;
  }

  .body.dock-left {
    grid-template-columns: var(--inspector-width) 1fr;
  }

  .body.docking {
    cursor: grabbing;
  }

  .inspector-dock {
    position: relative;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    min-width: 0;
    min-height: 0;
    background: #1b1e25;
  }

  .dock-bar {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    width: 100%;
    height: 32px;
    padding: 0 0.65rem;
    border: 0;
    border-bottom: 1px solid #354052;
    border-radius: 0;
    background: #1b1e25;
    color: #a5b3c8;
    font: inherit;
    cursor: grab;
    user-select: none;
    touch-action: none;
  }

  .dock-bar:active {
    cursor: grabbing;
  }

  .resize {
    position: absolute;
    top: 0;
    bottom: 0;
    z-index: 2;
    width: 6px;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    cursor: ew-resize;
  }

  .body:not(.dock-left) .resize {
    left: 0;
  }

  .body.dock-left .resize {
    right: 0;
  }

  .resize:hover,
  .resize:focus-visible {
    background: #6ee6c655;
  }

  button,
  select,
  input[type="text"] {
    border: 1px solid transparent;
    background: transparent;
    color: inherit;
    border-radius: 5px;
    padding: 0 0.45rem;
    height: 32px;
    font: inherit;
    font-size: 13px;
  }

  select {
    background: #121925;
    border-color: #3a4a63;
    max-width: 9.5rem;
  }

  button {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    cursor: pointer;
    white-space: nowrap;
  }

  button:hover,
  select:hover {
    background: #2a3344;
  }

  button.icon {
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 0;
  }

  button.active,
  button.preview-toggle {
    background: #243044;
  }

  button.preview-toggle:hover {
    background: #2a3344;
  }

  .file {
    display: none;
  }

  .error {
    margin: 0;
    padding: 0.45rem 0.8rem;
    color: #ffb4a8;
  }

  .preview {
    display: grid;
    grid-template-rows: auto 1fr;
    height: 100%;
  }

  .preview-bar {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.4rem 0.55rem;
    border-bottom: 1px solid #2c3444;
  }

  .preview-bar code {
    margin-right: auto;
    color: #9db0c9;
    font-size: 0.75rem;
  }
</style>
