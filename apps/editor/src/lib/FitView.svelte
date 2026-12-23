<script lang="ts">
  import { useSvelteFlow } from "@xyflow/svelte";

  let {
    fitKey,
    fitViewOptions,
  }: {
    fitKey: number;
    fitViewOptions: { padding: number; maxZoom: number };
  } = $props();
  const { fitView } = useSvelteFlow();

  function syncFit(_node: HTMLElement) {
    fitKey;
    const options = fitViewOptions;
    const frame = requestAnimationFrame(() => {
      void fitView(options);
    });
    return () => cancelAnimationFrame(frame);
  }
</script>

<span hidden {@attach syncFit}></span>
