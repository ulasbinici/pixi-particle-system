<script lang="ts">
  import {
    Background,
    Controls,
    SvelteFlow,
    type Connection,
    type Edge,
    type Node,
    type Viewport,
  } from "@xyflow/svelte";
  import "@xyflow/svelte/style.css";
  import type { PresetName } from "pixi-particle-graph";
  import CanvasMenu from "./CanvasMenu.svelte";
  import EmitterNode from "./EmitterNode.svelte";
  import FitView from "./FitView.svelte";
  import { setEditorUi } from "./editorUi";
  import type { EmitterNodeData } from "./flow";
  import type { FlowPoint } from "./types";

  type PresetChoice = {
    id: PresetName;
    name: string;
  };

  type CanvasMenuState = {
    kind: "pane" | "node";
    x: number;
    y: number;
    flow: FlowPoint;
    nodeId: string | null;
  };

  let {
    nodes = $bindable(),
    edges = $bindable(),
    onConnect,
    onDelete,
    onBeforeDelete,
    onSelection,
    onMoveNodes,
    onFocusBehavior,
    onSelectNode,
    onAddEmitter,
    onAddPreset,
    onPaste,
    onCopyNode,
    onDuplicateNode,
    onCutNode,
    onDeleteNode,
    canPaste,
    canDeleteNode,
    presets,
    fitKey,
  }: {
    nodes: Node<EmitterNodeData>[];
    edges: Edge[];
    onConnect: (connection: Connection) => void;
    onDelete: (payload: { nodes: Node[]; edges: Edge[] }) => void;
    onBeforeDelete: (payload: { nodes: Node[]; edges: Edge[] }) => boolean;
    onSelection: (payload: { nodes: Node[]; edges: Edge[] }) => void;
    onMoveNodes: (nodes: Node[]) => void;
    onFocusBehavior: (nodeId: string, behaviorType: string) => void;
    onSelectNode: (nodeId: string) => void;
    onAddEmitter: (position: FlowPoint) => void;
    onAddPreset: (name: PresetName, position: FlowPoint) => void;
    onPaste: (position: FlowPoint) => void;
    onCopyNode: (nodeId: string) => void;
    onDuplicateNode: (nodeId: string) => void;
    onCutNode: (nodeId: string) => void;
    onDeleteNode: (nodeId: string) => void;
    canPaste: boolean;
    canDeleteNode: boolean;
    presets: PresetChoice[];
    fitKey: number;
  } = $props();

  const nodeTypes = { emitter: EmitterNode };
  const fitViewOptions = { padding: 0.35, maxZoom: 1.25 };
  let canvasEl: HTMLDivElement | undefined;
  let menu = $state<CanvasMenuState | null>(null);
  let viewport = $state<Viewport>({ x: 0, y: 0, zoom: 1 });

  setEditorUi({
    focusBehavior(nodeId, behaviorType) {
      onFocusBehavior(nodeId, behaviorType);
    },
  });

  function captureCanvas(node: HTMLDivElement) {
    canvasEl = node;
    return () => {
      if (canvasEl === node) canvasEl = undefined;
    };
  }

  function flowPoint(event: MouseEvent): FlowPoint {
    const rect = canvasEl?.getBoundingClientRect();
    const zoom = viewport.zoom || 1;
    return {
      x: (event.clientX - (rect?.left ?? 0) - viewport.x) / zoom,
      y: (event.clientY - (rect?.top ?? 0) - viewport.y) / zoom,
    };
  }

  function menuPoint(event: MouseEvent) {
    const rect = canvasEl?.getBoundingClientRect();
    const width = 188;
    const height = 220;
    const left = event.clientX - (rect?.left ?? 0);
    const top = event.clientY - (rect?.top ?? 0);
    return {
      x: Math.max(8, Math.min(left, (rect?.width ?? left) - width - 8)),
      y: Math.max(8, Math.min(top, (rect?.height ?? top) - height - 8)),
    };
  }

  function openPaneMenu(event: MouseEvent) {
    event.preventDefault();
    const point = menuPoint(event);
    menu = {
      kind: "pane",
      x: point.x,
      y: point.y,
      flow: flowPoint(event),
      nodeId: null,
    };
  }

  function openNodeMenu(nodeId: string, event: MouseEvent) {
    event.preventDefault();
    onSelectNode(nodeId);
    const point = menuPoint(event);
    menu = {
      kind: "node",
      x: point.x,
      y: point.y,
      flow: flowPoint(event),
      nodeId,
    };
  }
</script>

<div class="canvas" {@attach captureCanvas}>
  <SvelteFlow
    bind:nodes
    bind:edges
    bind:viewport
    {nodeTypes}
    fitView
    {fitViewOptions}
    deleteKey={["Backspace", "Delete"]}
    onconnect={onConnect}
    ondelete={onDelete}
    onbeforedelete={async (payload) => onBeforeDelete(payload)}
    onselectionchange={onSelection}
    onnodedragstop={({ nodes: moved }) => onMoveNodes(moved)}
    onpaneclick={() => (menu = null)}
    onpanecontextmenu={({ event }) => openPaneMenu(event)}
    onnodecontextmenu={({ node, event }) => openNodeMenu(node.id, event)}
  >
    <Background bgColor="#10141c" patternColor="#2a3344" gap={22} />
    <Controls {fitViewOptions} />
    <FitView {fitKey} {fitViewOptions} />
  </SvelteFlow>
  {#if menu}
    <CanvasMenu
      x={menu.x}
      y={menu.y}
      kind={menu.kind}
      {canPaste}
      canDelete={canDeleteNode}
      {presets}
      onAddEmitter={() => onAddEmitter(menu!.flow)}
      onAddPreset={(name) => onAddPreset(name, menu!.flow)}
      onPaste={() => onPaste(menu!.flow)}
      onCopy={() => menu?.nodeId && onCopyNode(menu.nodeId)}
      onDuplicate={() => menu?.nodeId && onDuplicateNode(menu.nodeId)}
      onCut={() => menu?.nodeId && onCutNode(menu.nodeId)}
      onDelete={() => menu?.nodeId && onDeleteNode(menu.nodeId)}
      onClose={() => (menu = null)}
    />
  {/if}
</div>

<style>
  .canvas {
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 0;
    overflow: hidden;
    background: #10141c;
  }

  .canvas :global(.svelte-flow) {
    background: #10141c;
  }

  .canvas :global(.svelte-flow__edge-text) {
    font-size: 11px;
  }
</style>
