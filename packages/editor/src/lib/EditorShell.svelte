<script lang="ts">
  import { getPreset, presets, type PresetName } from "@pixi-fx/particles";
  import type { Connection, Edge, Node } from "@xyflow/svelte";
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
  let previewMode = $state<PreviewMode>("graph");
  let playing = $state(true);
  let restartKey = $state(0);
  let count = $state(0);
  let error = $state("");
  let fitKey = $state(0);
  let nodes = $state.raw<Node<EmitterNodeData>[]>([]);
  let edges = $state.raw<Edge[]>([]);
  let fileInput: HTMLInputElement | undefined;

  const presetNames = Object.keys(presets) as PresetName[];
  const preview = $derived(previewConfig(document, previewMode, selectedNodeId));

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
    restartKey += 1;
    fitKey += 1;
    syncFlow();
    error = "";
  }

  function connect(connection: Connection) {
    if (!connection.source || !connection.target) return;
    try {
      addLink(document, connection.source, connection.target);
      selectedEdgeId = null;
      selectedNodeId = connection.target;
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

  syncFlow();
</script>

<section class="shell">
  <div class="top">
    <header>
      <div>
        <h1>{title}</h1>
        <p>Author emitters, connect events, then export runtime JSON.</p>
      </div>
      <strong>{count} particles</strong>
    </header>

    <div class="toolbar">
      <input
        type="text"
        value={document.name}
        oninput={(event) => {
          document.name = event.currentTarget.value;
          changed();
        }}
      />
      <button
        type="button"
        onclick={() => {
          selectedNodeId = addEmitter(document);
          selectedEdgeId = null;
          changed();
        }}
      >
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
      <button type="button" onclick={() => fileInput?.click()}>Import</button>
      <button type="button" onclick={() => downloadJson(`${document.name}.editor.json`, document)}>
        Export editor
      </button>
      <button
        type="button"
        onclick={() => downloadJson(`${document.name}.json`, toRuntimeEffect(document))}
      >
        Export runtime
      </button>
      <button type="button" onclick={() => (previewMode = "selected")}>Preview selected</button>
      <button type="button" onclick={() => (previewMode = "graph")}>Preview graph</button>
      <button type="button" onclick={() => (playing = !playing)}>{playing ? "Pause" : "Play"}</button>
      <button
        type="button"
        onclick={() => {
          playing = true;
          restartKey += 1;
        }}
      >
        Restart
      </button>
      <input
        {@attach captureFileInput}
        class="file"
        type="file"
        accept="application/json"
        onchange={importFile}
      />
    </div>

    {#if error}
      <p class="error">{error}</p>
    {/if}
  </div>

  <div class="body">
    <GraphCanvas
      bind:nodes
      bind:edges
      onConnect={connect}
      onDelete={deleted}
      onBeforeDelete={beforeDelete}
      onSelection={({ nodes: nextNodes, edges: nextEdges }) => {
        selectedEdgeId = nextEdges[0]?.id ?? null;
        selectedNodeId = nextEdges.length ? null : (nextNodes[0]?.id ?? selectedNodeId);
      }}
      onMoveNodes={(moved) => {
        applyNodePositions(
          document,
          moved.map((node) => ({ id: node.id, x: node.position.x, y: node.position.y })),
        );
      }}
      {fitKey}
    />
    <div class="side">
      <Inspector bind:document {selectedNodeId} {selectedEdgeId} onChange={changed} />
      <div class="preview">
        <PreviewStage
          config={preview}
          {playing}
          {restartKey}
          onCount={(value) => (count = value)}
          onError={(message) => (error = message)}
        />
      </div>
    </div>
  </div>
</section>

<style>
  .shell {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    height: 100%;
    min-height: 100dvh;
    background: #10141c;
    color: #e8eef8;
  }

  .top {
    display: grid;
  }

  header,
  .toolbar {
    display: flex;
    justify-content: space-between;
    gap: 0.75rem;
    align-items: center;
    padding: 0.85rem 1.1rem;
  }

  h1,
  p {
    margin: 0;
  }

  header p,
  .error {
    color: #9db0c9;
    margin-top: 0.3rem;
  }

  .toolbar {
    justify-content: flex-start;
    flex-wrap: wrap;
    border-top: 1px solid #243044;
    border-bottom: 1px solid #243044;
  }

  .body {
    display: grid;
    grid-template-columns: 1fr 22rem;
    min-height: 0;
    overflow: hidden;
  }

  .side {
    display: grid;
    grid-template-rows: minmax(0, 1fr) 16rem;
    min-height: 0;
  }

  .preview {
    border-top: 1px solid #243044;
    min-height: 0;
  }

  button,
  select,
  input[type="text"] {
    border: 1px solid #3a4a63;
    background: #1a2230;
    color: inherit;
    border-radius: 999px;
    padding: 0.4rem 0.85rem;
  }

  button {
    cursor: pointer;
  }

  .file {
    display: none;
  }

  .error {
    margin: 0;
    padding: 0.5rem 1.1rem;
    color: #ffb4a8;
  }
</style>
