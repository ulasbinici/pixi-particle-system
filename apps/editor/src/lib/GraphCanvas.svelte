<script lang="ts">
  import {
    Background,
    Controls,
    SvelteFlow,
    type Connection,
    type Edge,
    type Node,
  } from "@xyflow/svelte";
  import "@xyflow/svelte/style.css";
  import EmitterNode from "./EmitterNode.svelte";
  import FitView from "./FitView.svelte";
  import { setEditorUi } from "./editorUi";
  import type { EmitterNodeData } from "./flow";

  let {
    nodes = $bindable(),
    edges = $bindable(),
    onConnect,
    onDelete,
    onBeforeDelete,
    onSelection,
    onMoveNodes,
    onFocusBehavior,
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
    fitKey: number;
  } = $props();

  const nodeTypes = { emitter: EmitterNode };

  setEditorUi({
    focusBehavior(nodeId, behaviorType) {
      onFocusBehavior(nodeId, behaviorType);
    },
  });
</script>

<div class="canvas">
  <SvelteFlow
    bind:nodes
    bind:edges
    {nodeTypes}
    fitView
    deleteKey={["Backspace", "Delete"]}
    onconnect={onConnect}
    ondelete={onDelete}
    onbeforedelete={async (payload) => onBeforeDelete(payload)}
    onselectionchange={onSelection}
    onnodedragstop={({ nodes: moved }) => onMoveNodes(moved)}
  >
    <Background bgColor="#10141c" patternColor="#2a3344" gap={22} />
    <Controls />
    <FitView {fitKey} />
  </SvelteFlow>
</div>

<style>
  .canvas {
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
