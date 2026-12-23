<script lang="ts">
  import { EditorShell } from "@pixi-fx/particle-editor";
  import { presets, type PresetName } from "@pixi-fx/particles";
  import ParticleStage from "./ParticleStage.svelte";

  const names = Object.keys(presets) as PresetName[];
  let tab = $state<"playground" | "editor">("playground");
  let preset = $state<PresetName>("fountain");
  let playing = $state(true);
  let count = $state(0);
  let stageKey = $state(0);

  function choose(name: PresetName) {
    preset = name;
    playing = true;
    stageKey += 1;
  }
</script>

<main class={{ editor: tab === "editor" }}>
  <nav>
    <button class={{ active: tab === "playground" }} onclick={() => (tab = "playground")}>
      Playground
    </button>
    <button class={{ active: tab === "editor" }} onclick={() => (tab = "editor")}>Editor</button>
  </nav>

  {#if tab === "editor"}
    <EditorShell />
  {:else}
    <header>
      <div>
        <h1>Particle Playground</h1>
        <p>Click the stage to move the emitter. Explosion and Firework retrigger on click. Sparks and Coins use atlas frames.</p>
      </div>
      <strong>{count} particles</strong>
    </header>

    <div class="toolbar">
      {#each names as name (name)}
        <button class={{ active: preset === name }} onclick={() => choose(name)}>
          {presets[name].name}
        </button>
      {/each}
      <button onclick={() => (playing = !playing)}>{playing ? "Pause" : "Play"}</button>
      <button
        onclick={() => {
          playing = true;
          stageKey += 1;
        }}
      >
        Restart
      </button>
    </div>

    {#key stageKey}
      <ParticleStage {preset} {playing} onCount={(value) => (count = value)} />
    {/key}
  {/if}
</main>

<style>
  main {
    display: grid;
    grid-template-rows: auto auto auto 1fr;
    height: 100%;
    min-height: 100%;
  }

  main.editor {
    grid-template-rows: auto minmax(0, 1fr);
    overflow: hidden;
  }

  main.editor :global(.shell) {
    min-height: 0;
    height: 100%;
  }

  nav,
  header,
  .toolbar {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    align-items: center;
    padding: 1rem 1.25rem;
  }

  nav {
    justify-content: flex-start;
    border-bottom: 1px solid #243044;
  }

  h1,
  p {
    margin: 0;
  }

  p {
    color: #9db0c9;
    margin-top: 0.35rem;
  }

  .toolbar {
    justify-content: flex-start;
    flex-wrap: wrap;
    border-top: 1px solid #243044;
    border-bottom: 1px solid #243044;
  }

  button {
    border: 1px solid #3a4a63;
    background: #1a2230;
    color: inherit;
    border-radius: 999px;
    padding: 0.4rem 0.85rem;
    cursor: pointer;
  }

  button.active {
    background: #d7ecff;
    color: #102033;
  }
</style>
