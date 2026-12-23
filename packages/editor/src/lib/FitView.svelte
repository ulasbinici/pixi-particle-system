<script lang="ts">
  import { useSvelteFlow } from "@xyflow/svelte";

  let { fitKey }: { fitKey: number } = $props();
  const { fitView } = useSvelteFlow();

  $effect(() => {
    fitKey;
    const frame = requestAnimationFrame(() => {
      void fitView({ padding: 0.35 });
    });
    return () => cancelAnimationFrame(frame);
  });
</script>
