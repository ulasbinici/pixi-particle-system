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
  import type { EmitterNodeData } from "./flow";

  let {
    nodes = $bindable(),
    edges = $bindable(),
    onConnect,
    onDelete,
    onBeforeDelete,
    onSelection,
    onMoveNodes,
    fitKey,
  }: {
    nodes: Node<EmitterNodeData>[];
    edges: Edge[];
    onConnect: (connection: Connection) => void;
    onDelete: (payload: { nodes: Node[]; edges: Edge[] }) => void;
    onBeforeDelete: (payload: { nodes: Node[]; edges: Edge[] }) => boolean;
    onSelection: (payload: { nodes: Node[]; edges: Edge[] }) => void;
    onMoveNodes: (nodes: Node[]) => void;
    fitKey: number;
  } = $props();

  const nodeTypes = { emitter: EmitterNode };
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
    <Background />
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
    background: #0d1118;
  }

  .canvas :global(.svelte-flow) {
    background: #0d1118;
  }
</style>
