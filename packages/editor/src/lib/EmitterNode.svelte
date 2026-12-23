<script lang="ts">
  import { Handle, Position, type NodeProps } from "@xyflow/svelte";
  import type { EmitterNodeData } from "./flow";

  let { data, selected }: NodeProps & { data: EmitterNodeData } = $props();
</script>

<div class={["node", { selected }]}>
  <Handle type="target" position={Position.Left} />
  <strong>{data.label}</strong>
  <span>{data.summary}</span>
  <Handle type="source" position={Position.Right} />
</div>

<style>
  .node {
    min-width: 9.5rem;
    padding: 0.7rem 0.85rem;
    border: 1px solid #3a4a63;
    border-radius: 0.7rem;
    background: #1a2230;
    color: #e8eef8;
    display: grid;
    gap: 0.2rem;
  }

  .node.selected {
    border-color: #d7ecff;
    box-shadow: 0 0 0 1px #d7ecff;
  }

  span {
    color: #9db0c9;
    font-size: 0.75rem;
  }
</style>
