<script lang="ts">
  import {
    Download,
    Eye,
    FileJson,
    GripVertical,
    PanelBottom,
    PanelLeft,
    PanelRight,
    PanelTop,
    Pause,
    PictureInPicture2,
    Play,
    Plus,
    RotateCcw,
    Upload,
    X,
  } from "@lucide/svelte";
  import { getPreset, presets, type EventKind, type PresetName } from "pixi-particle-graph";
  import type { Connection, Edge, Node } from "@xyflow/svelte";
  import AssetPanel from "./AssetPanel.svelte";
  import FloatWindow from "./FloatWindow.svelte";
  import GraphCanvas from "./GraphCanvas.svelte";
  import Inspector from "./Inspector.svelte";
  import PreviewStage from "./PreviewStage.svelte";
  import {
    addEmitter,
    addLink,
    addPreset,
    applyNodePositions,
    copyEmitter,
    createEmptyDocument,
    documentFromRuntime,
    documentFromUnknown,
    downloadJson,
    duplicateEmitter,
    pasteEmitter,
    previewConfig,
    removeLinks,
    removeNodes,
    toRuntimeEffect,
  } from "./document";
  import { edgesFromDocument, nodesFromDocument, type EmitterNodeData } from "./flow";
  import {
    assetFilesFromDrop,
    importAssetFiles,
    normalizeAssets,
    syncBehaviorFrames,
  } from "./assets";
  import { ensureBundledAtlas } from "./bundledAtlases";
  import { readSpawn, spawnBehavior, writeSpawn, type SpawnShape } from "./spawnShape";
  import {
    loadLayoutPrefs,
    saveLayoutPrefs,
    type PreviewPlace,
  } from "./layoutPrefs";
  import type {
    EditorDocument,
    EmitterClipboard,
    FlowPoint,
    PreviewMode,
    PreviewTab,
  } from "./types";

  let { title = "Particle Editor" }: { title?: string } = $props();

  const INSPECTOR_MIN = 320;
  const INSPECTOR_MAX = 800;
  const ASSETS_MIN = 140;
  const ASSETS_MAX = 480;
  const savedLayout = loadLayoutPrefs();

  let document = $state<EditorDocument>(createEmptyDocument());
  let selectedNodeId = $state<string | null>("emitter");
  let selectedEdgeId = $state<string | null>(null);
  let focusedBehavior = $state<string | null>(null);
  let focusKey = $state(0);
  let previewMode = $state<PreviewMode>("graph");
  let previewTab = $state<PreviewTab>("preview");
  let showGizmos = $state(true);
  let previewOpen = $state(savedLayout.previewOpen);
  let previewPlace = $state<PreviewPlace>(savedLayout.previewPlace);
  let playing = $state(true);
  let restartKey = $state(0);
  let count = $state(0);
  let error = $state("");
  let fitKey = $state(0);
  let nodes = $state.raw<Node<EmitterNodeData>[]>([]);
  let edges = $state.raw<Edge[]>([]);
  let fileInput: HTMLInputElement | undefined;
  let bodyEl: HTMLDivElement | undefined;
  let workspaceEl: HTMLDivElement | undefined;
  let inspectorDock = $state<"left" | "right">(savedLayout.inspectorDock);
  let inspectorWidth = $state(
    typeof window === "undefined"
      ? savedLayout.inspectorWidth
      : clampInspectorWidth(savedLayout.inspectorWidth),
  );
  let previewSize = $state(savedLayout.previewSize);
  let assetsCollapsed = $state(savedLayout.assetsCollapsed);
  let assetsHeight = $state(
    typeof window === "undefined"
      ? savedLayout.assetsHeight
      : clampAssetsHeight(savedLayout.assetsHeight),
  );
  let floatLeft = $state(savedLayout.float.left);
  let floatTop = $state(savedLayout.float.top);
  let floatWidth = $state(savedLayout.float.width);
  let floatHeight = $state(savedLayout.float.height);
  let floatCollapsed = $state(savedLayout.float.collapsed);
  let docking = $state(false);
  let clipboard = $state<EmitterClipboard | null>(null);

  const presetNames = Object.keys(presets) as PresetName[];
  const preview = $derived(previewConfig(document, previewMode, selectedNodeId));
  const runtimeJson = $derived(JSON.stringify(toRuntimeEffect(document), null, 2));
  const spawnNode = $derived(
    document.effect.nodes.find((item) => item.id === selectedNodeId) ??
      document.effect.nodes[0],
  );
  const spawn = $derived(readSpawn(spawnBehavior(spawnNode?.emitter.behaviors ?? [])));
  const previewDocked = $derived(previewOpen && previewPlace !== "float");
  const previewSide = $derived(previewPlace === "left" || previewPlace === "right");
  const events = new Set<EventKind>(["birth", "death", "interval", "lifetime", "trigger"]);
  const presetChoices = presetNames.map((id) => ({ id, name: presets[id].name }));
  const canDeleteNode = $derived(document.effect.nodes.length > 1);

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
    document.assets = normalizeAssets(next.assets);
    selectedNodeId = next.effect.nodes[0]?.id ?? null;
    selectedEdgeId = null;
    focusedBehavior = null;
    restartKey += 1;
    fitKey += 1;
    syncFlow();
    error = "";
  }

  async function loadRuntimePreset(name: PresetName) {
    try {
      const next = documentFromRuntime(getPreset(name));
      await ensureBundledAtlas(next.assets, next.effect);
      loadDocument(next);
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Could not load preset";
    }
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

  function captureBody(node: HTMLDivElement) {
    bodyEl = node;
    return () => {
      bodyEl = undefined;
    };
  }

  function persistLayout() {
    saveLayoutPrefs({
      inspectorDock,
      inspectorWidth,
      previewOpen,
      previewPlace,
      previewSize,
      assetsCollapsed,
      assetsHeight,
      float: {
        left: floatLeft,
        top: floatTop,
        width: floatWidth,
        height: floatHeight,
        collapsed: floatCollapsed,
      },
    });
  }

  function captureWorkspace(node: HTMLDivElement) {
    workspaceEl = node;
    if (previewPlace !== "float") {
      previewSize = clampPreviewSize(previewSize, previewPlace);
      persistLayout();
    }
    return () => {
      workspaceEl = undefined;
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
      persistLayout();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function clampAssetsHeight(height: number) {
    const max = Math.min(ASSETS_MAX, Math.max(ASSETS_MIN, window.innerHeight - 220));
    return Math.max(ASSETS_MIN, Math.min(height, max));
  }

  function toggleAssets() {
    assetsCollapsed = !assetsCollapsed;
    persistLayout();
    fitKey += 1;
  }

  function startAssetsResize(event: PointerEvent) {
    if (event.button !== 0 || assetsCollapsed) return;
    event.preventDefault();
    const startY = event.clientY;
    const startHeight = assetsHeight;
    const onMove = (next: PointerEvent) => {
      assetsHeight = clampAssetsHeight(startHeight + (startY - next.clientY));
    };
    const onUp = () => {
      persistLayout();
      fitKey += 1;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  async function importDroppedImages(event: DragEvent) {
    const files = assetFilesFromDrop(event);
    if (!files.length) return;
    event.preventDefault();
    await importAssetFiles(document.assets, files);
    syncBehaviorFrames(document);
    assetsCollapsed = false;
    persistLayout();
    changed();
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
      persistLayout();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function workspaceRect() {
    return (workspaceEl ?? bodyEl)?.getBoundingClientRect();
  }

  function defaultPreviewSize(place: PreviewPlace) {
    const rect = workspaceRect();
    if (!rect) return place === "top" || place === "bottom" ? 280 : 360;
    return Math.round((place === "top" || place === "bottom" ? rect.height : rect.width) / 2);
  }

  function clampPreviewSize(size: number, place: PreviewPlace) {
    const rect = workspaceRect();
    const span = rect ? (place === "top" || place === "bottom" ? rect.height : rect.width) : 800;
    return Math.max(180, Math.min(size, Math.max(180, span - 180)));
  }

  function placePreview(place: PreviewPlace) {
    const layoutChanged = !previewOpen || previewPlace !== place;
    if (place !== "float" && (previewPlace === "float" || previewSide !== (place === "left" || place === "right")))
      previewSize = defaultPreviewSize(place);
    previewPlace = place;
    previewOpen = true;
    persistLayout();
    if (layoutChanged) fitKey += 1;
  }

  function openPreview() {
    if (previewOpen) return;
    previewOpen = true;
    persistLayout();
    fitKey += 1;
  }

  function closePreview() {
    if (!previewOpen) return;
    previewOpen = false;
    persistLayout();
    fitKey += 1;
  }

  function startPreviewResize(event: PointerEvent) {
    if (event.button !== 0 || previewPlace === "float") return;
    event.preventDefault();
    const vertical = previewPlace === "left" || previewPlace === "right";
    const start = vertical ? event.clientX : event.clientY;
    const startSize = previewSize;
    const onMove = (next: PointerEvent) => {
      const delta = vertical ? next.clientX - start : next.clientY - start;
      const signed =
        previewPlace === "left" || previewPlace === "top" ? startSize + delta : startSize - delta;
      previewSize = clampPreviewSize(signed, previewPlace);
    };
    const onUp = () => {
      persistLayout();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function updateSpawn(shape: SpawnShape) {
    const behavior = spawnBehavior(spawnNode?.emitter.behaviors ?? []);
    if (!behavior) return;
    writeSpawn(behavior, shape);
    changed();
  }

  function focusBehavior(nodeId: string, behaviorType: string) {
    selectedNodeId = nodeId;
    selectedEdgeId = null;
    focusedBehavior = behaviorType;
    focusKey += 1;
    syncFlow();
  }

  function selectEmitter(id: string) {
    selectedNodeId = id;
    selectedEdgeId = null;
    focusedBehavior = null;
    syncFlow();
  }

  function placeCreated(id: string) {
    selectedNodeId = id;
    selectedEdgeId = null;
    focusedBehavior = null;
    changed();
  }

  function addEmitterAt(position?: FlowPoint) {
    placeCreated(addEmitter(document, position ?? {}));
  }

  async function addPresetAt(name: PresetName, position: FlowPoint) {
    try {
      await ensureBundledAtlas(document.assets, getPreset(name));
      const created = addPreset(document, name, position);
      syncBehaviorFrames(document);
      placeCreated(created[0] ?? document.effect.nodes[0].id);
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Could not add preset";
      syncFlow();
    }
  }

  function copySelected(id = selectedNodeId) {
    if (!id) return;
    clipboard = copyEmitter(document, id);
  }

  function pasteAt(position?: FlowPoint) {
    if (!clipboard) return;
    placeCreated(pasteEmitter(document, clipboard, position));
  }

  function duplicateSelected(id = selectedNodeId) {
    if (!id) return;
    clipboard = copyEmitter(document, id);
    placeCreated(duplicateEmitter(document, id));
  }

  function deleteSelected(id = selectedNodeId) {
    if (!id) return;
    if (!beforeDelete({ nodes: [{ id } as Node], edges: [] })) return;
    deleted({ nodes: [{ id } as Node], edges: [] });
  }

  function cutSelected(id = selectedNodeId) {
    if (!id) return;
    copySelected(id);
    deleteSelected(id);
  }

  function isTypingTarget(target: EventTarget | null) {
    return (
      target instanceof HTMLElement &&
      Boolean(target.closest("input, textarea, select, [contenteditable='true']"))
    );
  }

  function onEditorKey(event: KeyboardEvent) {
    if (isTypingTarget(event.target)) return;
    const key = event.key.toLowerCase();
    if (!(event.ctrlKey || event.metaKey)) return;
    if (key === "c" && selectedNodeId) {
      event.preventDefault();
      copySelected(selectedNodeId);
    } else if (key === "v" && clipboard) {
      event.preventDefault();
      pasteAt();
    } else if (key === "d" && selectedNodeId) {
      event.preventDefault();
      duplicateSelected(selectedNodeId);
    } else if (key === "x" && selectedNodeId) {
      event.preventDefault();
      cutSelected(selectedNodeId);
    }
  }

  syncFlow();
</script>

<svelte:window
  onresize={() => {
    inspectorWidth = clampInspectorWidth(inspectorWidth);
    assetsHeight = clampAssetsHeight(assetsHeight);
    if (previewPlace !== "float") {
      previewSize = clampPreviewSize(previewSize, previewPlace);
    }
    persistLayout();
  }}
  onkeydown={onEditorKey}
  ondragover={(event) => {
    if ([...(event.dataTransfer?.types ?? [])].includes("Files")) event.preventDefault();
  }}
  ondrop={(event) => void importDroppedImages(event)}
/>

{#snippet previewBody()}
  <div class="preview">
    <div class="preview-toolbar">
      <label class="check">
        <input type="checkbox" bind:checked={showGizmos} />
        Show gizmos
      </label>
      {#if previewTab === "preview"}
        <span class="sep"></span>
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
      {/if}
      {#if previewDocked}
        <div class="dock-actions">
          <button
            class={["icon", { active: previewPlace === "left" }]}
            type="button"
            title="Dock preview left"
            aria-label="Dock preview left"
            onclick={() => placePreview("left")}
          >
            <PanelLeft size={15} />
          </button>
          <button
            class={["icon", { active: previewPlace === "right" }]}
            type="button"
            title="Dock preview right"
            aria-label="Dock preview right"
            onclick={() => placePreview("right")}
          >
            <PanelRight size={15} />
          </button>
          <button
            class={["icon", { active: previewPlace === "top" }]}
            type="button"
            title="Dock preview top"
            aria-label="Dock preview top"
            onclick={() => placePreview("top")}
          >
            <PanelTop size={15} />
          </button>
          <button
            class={["icon", { active: previewPlace === "bottom" }]}
            type="button"
            title="Dock preview bottom"
            aria-label="Dock preview bottom"
            onclick={() => placePreview("bottom")}
          >
            <PanelBottom size={15} />
          </button>
          <button
            class="icon"
            type="button"
            title="Float preview"
            aria-label="Float preview"
            onclick={() => placePreview("float")}
          >
            <PictureInPicture2 size={15} />
          </button>
          <button
            class="icon"
            type="button"
            title="Close preview"
            aria-label="Close preview"
            onclick={closePreview}
          >
            <X size={15} />
          </button>
        </div>
      {/if}
    </div>
    <div class="preview-tabs" role="tablist" aria-label="Preview panels">
      <button
        type="button"
        role="tab"
        aria-selected={previewTab === "preview"}
        class={{ active: previewTab === "preview" }}
        onclick={() => (previewTab = "preview")}
      >
        Preview
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={previewTab === "json"}
        class={{ active: previewTab === "json" }}
        onclick={() => (previewTab = "json")}
      >
        Runtime JSON
      </button>
    </div>
    <div class="preview-content" role="tabpanel">
      <div class="preview-live" hidden={previewTab !== "preview"}>
        <PreviewStage
          config={preview}
          assets={document.assets}
          {playing}
          {restartKey}
          {spawn}
          {showGizmos}
          onCount={(value) => (count = value)}
          onError={(message) => (error = message)}
          onSpawn={updateSpawn}
        />
      </div>
      {#if previewTab === "json"}
        <pre class="runtime-json">{runtimeJson}</pre>
      {/if}
    </div>
  </div>
{/snippet}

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
    <span class="grow"></span>
    <button type="button" class="preview-toggle" onclick={openPreview}>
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
    {@attach captureBody}
    class={[
      "body",
      {
        "dock-left": inspectorDock === "left",
        docking,
      },
    ]}
    style:--inspector-width="{inspectorWidth}px"
    style:--preview-size="{previewSize}px"
  >
    {#snippet canvas()}
      <div class="canvas-pane">
        <div class="canvas-bar">
          <button
            type="button"
            onclick={() => {
              addEmitterAt();
              fitKey += 1;
            }}
          >
            <Plus size={15} />
            Add emitter
          </button>
          <select
            onchange={(event) => {
              const name = event.currentTarget.value as PresetName | "";
              if (!name) return;
              void loadRuntimePreset(name);
              event.currentTarget.value = "";
            }}
          >
            <option value="">Load preset</option>
            {#each presetNames as name (name)}
              {const presetLabel = presets[name].name}
              <option value={name}>{presetLabel}</option>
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
        </div>
        <div class="canvas-flow">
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
          onSelectNode={selectEmitter}
          onAddEmitter={addEmitterAt}
          onAddPreset={addPresetAt}
          onPaste={pasteAt}
          onCopyNode={copySelected}
          onDuplicateNode={duplicateSelected}
          onCutNode={cutSelected}
          onDeleteNode={deleteSelected}
          canPaste={clipboard !== null}
          {canDeleteNode}
          presets={presetChoices}
          onMoveNodes={(moved) => {
            applyNodePositions(
              document,
              moved.map((node) => ({ id: node.id, x: node.position.x, y: node.position.y })),
            );
          }}
          {fitKey}
        />
        </div>
      </div>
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
    {#snippet previewPane()}
      <div
        class={[
          "preview-dock",
          {
            left: previewPlace === "left",
            right: previewPlace === "right",
            top: previewPlace === "top",
            bottom: previewPlace === "bottom",
          },
        ]}
      >
        {@render previewBody()}
        <button
          class="preview-resize"
          type="button"
          aria-label="Resize preview"
          onpointerdown={startPreviewResize}
        ></button>
      </div>
    {/snippet}
    {#snippet workspace()}
      <div
        {@attach captureWorkspace}
        class={["workspace", { "row-top": previewDocked && previewPlace === "top", "row-bottom": previewDocked && previewPlace === "bottom" }]}
      >
        {#if previewDocked && previewPlace === "top"}
          {@render previewPane()}
        {/if}
        <div
          class={[
            "stage-row",
            {
              "col-left": previewDocked && previewPlace === "left",
              "col-right": previewDocked && previewPlace === "right",
            },
          ]}
        >
          {#if previewDocked && previewPlace === "left"}
            {@render previewPane()}
          {/if}
          {@render canvas()}
          {#if previewDocked && previewPlace === "right"}
            {@render previewPane()}
          {/if}
        </div>
        {#if previewDocked && previewPlace === "bottom"}
          {@render previewPane()}
        {/if}
      </div>
    {/snippet}
    {#if inspectorDock === "left"}
      {@render inspector()}
      {@render workspace()}
    {:else}
      {@render workspace()}
      {@render inspector()}
    {/if}
  </div>
  <div
    class={["assets-footer", { collapsed: assetsCollapsed }]}
    style:--assets-height="{assetsHeight}px"
  >
    {#if !assetsCollapsed}
      <button
        class="assets-resize"
        type="button"
        aria-label="Resize assets panel"
        onpointerdown={startAssetsResize}
      ></button>
    {/if}
    <div class={["assets-pane", { collapsed: assetsCollapsed }]}>
      <AssetPanel
        bind:assets={document.assets}
        embedded
        collapsed={assetsCollapsed}
        onToggle={toggleAssets}
        onChange={() => {
          syncBehaviorFrames(document);
          changed();
        }}
      />
    </div>
  </div>
</section>

{#if previewOpen && previewPlace === "float"}
  <FloatWindow
    title="Preview"
    bind:open={previewOpen}
    bind:left={floatLeft}
    bind:top={floatTop}
    bind:width={floatWidth}
    bind:height={floatHeight}
    bind:collapsed={floatCollapsed}
    onclose={() => {
      persistLayout();
      fitKey += 1;
    }}
    onchange={persistLayout}
  >
    {#snippet actions()}
      <button
        type="button"
        title="Dock preview left"
        aria-label="Dock preview left"
        onclick={() => placePreview("left")}
      >
        <PanelLeft size={16} />
      </button>
      <button
        type="button"
        title="Dock preview right"
        aria-label="Dock preview right"
        onclick={() => placePreview("right")}
      >
        <PanelRight size={16} />
      </button>
      <button
        type="button"
        title="Dock preview top"
        aria-label="Dock preview top"
        onclick={() => placePreview("top")}
      >
        <PanelTop size={16} />
      </button>
      <button
        type="button"
        title="Dock preview bottom"
        aria-label="Dock preview bottom"
        onclick={() => placePreview("bottom")}
      >
        <PanelBottom size={16} />
      </button>
    {/snippet}
    {@render previewBody()}
  </FloatWindow>
{/if}

<style>
  .shell {
    display: flex;
    flex-direction: column;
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
    flex: 1;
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

  .workspace,
  .stage-row,
  .canvas-pane,
  .canvas-flow {
    min-width: 0;
    min-height: 0;
    overflow: hidden;
  }

  .workspace,
  .stage-row {
    height: 100%;
  }

  .canvas-pane {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    background: #10141c;
  }

  .canvas-bar {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    min-width: 0;
    height: 33px;
    padding: 0 0.45rem;
    overflow-x: auto;
    overflow-y: hidden;
    border-bottom: 1px solid #354052;
    background: #1b1e25;
  }

  .canvas-flow {
    height: 100%;
  }

  .workspace {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
  }

  .workspace.row-top {
    grid-template-rows: var(--preview-size) minmax(0, 1fr);
  }

  .workspace.row-bottom {
    grid-template-rows: minmax(0, 1fr) var(--preview-size);
  }

  .stage-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
  }

  .stage-row.col-left {
    grid-template-columns: var(--preview-size) minmax(0, 1fr);
  }

  .stage-row.col-right {
    grid-template-columns: minmax(0, 1fr) var(--preview-size);
  }

  .inspector-dock {
    position: relative;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    height: 100%;
    min-width: 0;
    min-height: 0;
    background: #1b1e25;
  }

  .assets-footer {
    position: relative;
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    flex: 0 0 auto;
    min-width: 0;
    background: #1b1e25;
    border-top: 1px solid #354052;
  }

  .assets-footer.collapsed {
    grid-template-rows: 32px;
  }

  .assets-pane {
    height: var(--assets-height);
    min-height: 0;
    overflow: hidden;
  }

  .assets-pane.collapsed {
    height: 32px;
  }

  .assets-pane :global(.assets) {
    height: 100%;
  }

  .assets-resize {
    position: absolute;
    top: -4px;
    left: 0;
    z-index: 4;
    width: 100%;
    height: 9px;
    min-height: 9px;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    cursor: ns-resize;
  }

  .assets-resize::after {
    content: "";
    position: absolute;
    left: 50%;
    top: 3px;
    width: 30px;
    height: 3px;
    margin-left: -15px;
    border-radius: 99px;
    background: #586276;
  }

  .assets-resize:hover::after {
    background: #65e6c1;
  }

  .preview-dock {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
    height: 100%;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
    background: #1b1e25;
  }

  .preview-dock.left {
    border-right: 1px solid #354052;
  }

  .preview-dock.right {
    border-left: 1px solid #354052;
  }

  .preview-dock.top {
    border-bottom: 1px solid #354052;
  }

  .preview-dock.bottom {
    border-top: 1px solid #354052;
  }

  .dock-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.15rem;
    flex: 0 0 auto;
    margin-left: auto;
  }

  .dock-actions .icon {
    width: 28px;
    height: 28px;
    flex: 0 0 auto;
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

  .resize,
  .preview-resize {
    position: absolute;
    z-index: 3;
    height: auto;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    touch-action: none;
  }

  .resize {
    top: 0;
    bottom: 0;
    width: 9px;
    cursor: ew-resize;
  }

  .body:not(.dock-left) .resize {
    left: 0;
    transform: translateX(-4px);
  }

  .body.dock-left .resize {
    right: 0;
    transform: translateX(4px);
  }

  .preview-resize {
    cursor: ew-resize;
  }

  .preview-dock.left .preview-resize,
  .preview-dock.right .preview-resize {
    top: 0;
    bottom: 0;
    width: 9px;
  }

  .preview-dock.left .preview-resize {
    right: 0;
    transform: translateX(4px);
  }

  .preview-dock.right .preview-resize {
    left: 0;
    transform: translateX(-4px);
  }

  .preview-dock.top .preview-resize,
  .preview-dock.bottom .preview-resize {
    left: 0;
    right: 0;
    height: 9px;
    cursor: ns-resize;
  }

  .preview-dock.top .preview-resize {
    bottom: 0;
    transform: translateY(4px);
  }

  .preview-dock.bottom .preview-resize {
    top: 0;
    transform: translateY(-4px);
  }

  .resize::after,
  .preview-resize::after {
    content: "";
    position: absolute;
    border-radius: 3px;
    background: #586276;
  }

  .resize::after {
    inset: calc(50% - 15px) 3px;
  }

  .preview-dock.left .preview-resize::after,
  .preview-dock.right .preview-resize::after {
    inset: 8px 3px;
  }

  .preview-dock.top .preview-resize::after,
  .preview-dock.bottom .preview-resize::after {
    inset: 3px 8px;
  }

  .resize:hover::after,
  .resize:focus-visible::after,
  .preview-resize:hover::after,
  .preview-resize:focus-visible::after {
    background: #6ee6c6;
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
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto minmax(0, 1fr);
    height: 100%;
    min-width: 0;
    min-height: 0;
  }

  .preview-tabs {
    display: flex;
    align-items: flex-end;
    gap: 0.15rem;
    min-width: 0;
    padding: 0.3rem 0.45rem 0;
    background: #171b24;
    border-bottom: 1px solid #2c3444;
  }

  .preview-tabs button {
    height: 28px;
    padding: 0 0.7rem;
    border: 1px solid transparent;
    border-bottom: 0;
    border-radius: 6px 6px 0 0;
    background: transparent;
    color: #9db0c9;
  }

  .preview-tabs button:hover {
    background: #222836;
    color: #e1e8f4;
  }

  .preview-tabs button.active {
    margin-bottom: -1px;
    border-color: #2c3444;
    background: #0d1118;
    color: #e1e8f4;
  }

  .preview-toolbar {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    min-width: 0;
    min-height: 36px;
    padding: 0.15rem 0.4rem;
    overflow-x: auto;
    overflow-y: hidden;
    border-bottom: 1px solid #2c3444;
    background: #171b24;
  }

  .preview-toolbar .check {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    flex: 0 0 auto;
    color: #d5deec;
    white-space: nowrap;
    cursor: pointer;
  }

  .preview-toolbar .dock-actions {
    position: sticky;
    right: 0;
    padding-left: 0.35rem;
    background: #171b24;
  }

  .preview-toolbar code {
    flex: 0 0 auto;
    color: #9db0c9;
    font-size: 0.75rem;
    white-space: nowrap;
  }

  .preview-content,
  .preview-live {
    min-width: 0;
    min-height: 0;
  }

  .preview-content {
    position: relative;
  }

  .preview-live {
    height: 100%;
  }

  .preview-live[hidden] {
    display: none;
  }

  .runtime-json {
    margin: 0;
    height: 100%;
    overflow: auto;
    padding: 0.75rem 0.85rem;
    background: #0d1118;
    color: #d7e4f5;
    font: 12.5px/1.5 Consolas, "Cascadia Code", monospace;
    white-space: pre;
  }
</style>
