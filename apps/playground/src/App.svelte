<script lang="ts">
  import { EditorShell } from "@pixi-fx/particle-editor";
  import { particlesVersion } from "@pixi-fx/particles";
</script>

<main>
  <EditorShell />
  <p>Runtime package version {particlesVersion}.</p>
</main>

<style>
  main {
    display: grid;
    gap: 1rem;
    max-width: 48rem;
    margin: 0 auto;
    padding: 3rem 1.5rem;
  }

  p {
    margin: 0;
    color: #9db0c9;
  }
</style>
