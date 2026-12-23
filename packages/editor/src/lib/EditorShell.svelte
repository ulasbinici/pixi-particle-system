<script lang="ts">
  let { title = "Particle Editor" }: { title?: string } = $props();
</script>

<section>
  <h1>{title}</h1>
  <p>The graph editor lands in a later milestone. This package currently exposes the workspace boundary.</p>
</section>

<style>
  section {
    display: grid;
    gap: 0.75rem;
  }

  h1,
  p {
    margin: 0;
  }
</style>
