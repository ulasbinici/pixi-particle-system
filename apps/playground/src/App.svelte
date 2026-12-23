<script lang="ts">
  import {
    checkEffect,
    getPreset,
    isEffectConfig,
    presets,
    type EffectConfig,
    type PresetName,
  } from "@pixi-fx/particles";
  import ParticleStage from "./ParticleStage.svelte";
  import { usageSource } from "./usage";

  const names = Object.keys(presets) as PresetName[];
  let preset = $state<PresetName>("fountain");
  let tab = $state<"json" | "usage">("json");
  let source = $state(JSON.stringify(getPreset("fountain"), null, 2));
  let config = $state<EffectConfig>(getPreset("fountain"));
  let playing = $state(true);
  let count = $state(0);
  let restartKey = $state(0);
  let error = $state("");
  let split = $state(46);

  const usage = $derived(usageSource(config));
  const playConfig = $derived(JSON.parse(JSON.stringify(config)) as EffectConfig);

  function choose(name: PresetName) {
    preset = name;
    config = getPreset(name);
    source = JSON.stringify(config, null, 2);
    playing = true;
    error = "";
    restartKey += 1;
  }

  function run() {
    try {
      const parsed = JSON.parse(source) as unknown;
      if (!isEffectConfig(parsed)) throw new Error("JSON is not a particle effect");
      checkEffect(parsed);
      config = parsed;
      playing = true;
      error = "";
      restartKey += 1;
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Could not run JSON";
    }
  }

  function startSplit(event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    const onMove = (next: PointerEvent) => {
      split = Math.max(28, Math.min(72, (next.clientX / window.innerWidth) * 100));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }
</script>

<main>
  <header>
    <strong>Particle Playground</strong>
    <div class="presets">
      {#each names as name (name)}
        <button type="button" class={{ active: preset === name }} onclick={() => choose(name)}>
          {presets[name].name}
        </button>
      {/each}
    </div>
    <span class="grow"></span>
    <code>{count} particles</code>
    <button type="button" onclick={() => (playing = !playing)}>{playing ? "Pause" : "Play"}</button>
    <button
      type="button"
      onclick={() => {
        playing = true;
        restartKey += 1;
      }}
    >
      Restart
    </button>
    <button type="button" class="run" onclick={run}>Run</button>
  </header>

  <div class="workspace" style:--split="{split}%">
    <section class="code">
      <div class="tabs">
        <button type="button" class={{ active: tab === "json" }} onclick={() => (tab = "json")}>JSON</button>
        <button type="button" class={{ active: tab === "usage" }} onclick={() => (tab = "usage")}>Usage</button>
        <span>Edit the effect JSON, then Run. Ctrl+Enter also runs.</span>
      </div>
      {#if tab === "json"}
        <textarea
          spellcheck="false"
          value={source}
          oninput={(event) => (source = event.currentTarget.value)}
          onkeydown={(event) => {
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
              event.preventDefault();
              run();
            }
          }}
        ></textarea>
      {:else}
        <pre>{usage}</pre>
      {/if}
      {#if error}
        <p class="error">{error}</p>
      {/if}
    </section>
    <button
      class="divider"
      type="button"
      aria-label="Resize code and preview"
      title="Drag to resize"
      onpointerdown={startSplit}
    ></button>
    <section class="preview">
      <ParticleStage config={playConfig} {playing} {restartKey} onCount={(value) => (count = value)} onError={(message) => (error = message)} />
    </section>
  </div>
</main>

<style>
  main {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    height: 100%;
    overflow: hidden;
    background: #10141c;
  }

  header {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 46px;
    padding: 0.4rem 0.75rem;
    border-bottom: 1px solid #243044;
  }

  header strong {
    margin-right: 0.4rem;
    white-space: nowrap;
  }

  .presets {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }

  .grow {
    flex: 1;
  }

  code {
    color: #9db0c9;
    font-size: 12px;
  }

  .workspace {
    display: grid;
    grid-template-columns: var(--split) 9px minmax(0, 1fr);
    min-height: 0;
  }

  .code,
  .preview {
    min-width: 0;
    min-height: 0;
  }

  .code {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    background: #0d1118;
    border-right: 1px solid #243044;
  }

  .tabs {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.35rem 0.55rem;
    border-bottom: 1px solid #243044;
    color: #9db0c9;
    font-size: 12px;
  }

  .tabs span {
    margin-left: auto;
  }

  textarea,
  pre {
    margin: 0;
    padding: 0.85rem 1rem;
    border: 0;
    overflow: auto;
    background: transparent;
    color: #d7e4f5;
    font: 12.5px/1.5 Consolas, "Cascadia Code", monospace;
    resize: none;
    tab-size: 2;
  }

  textarea:focus {
    outline: none;
  }

  .divider {
    position: relative;
    z-index: 2;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    cursor: col-resize;
    touch-action: none;
  }

  .divider::after {
    content: "";
    position: absolute;
    inset: calc(50% - 15px) 3px;
    border-radius: 3px;
    background: #586276;
  }

  .divider:hover::after,
  .divider:focus-visible::after {
    background: #6ee6c6;
  }

  button {
    border: 1px solid #3a4a63;
    background: #1a2230;
    color: inherit;
    border-radius: 999px;
    padding: 0.28rem 0.7rem;
    cursor: pointer;
    font: inherit;
  }

  button.active,
  button.run {
    background: #d7ecff;
    color: #102033;
  }

  .error {
    margin: 0;
    padding: 0.45rem 0.75rem;
    color: #ffb4a8;
    border-top: 1px solid #243044;
  }
</style>
