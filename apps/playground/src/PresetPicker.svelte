<script lang="ts">
  import { presets, type PresetName } from "pixi-particle-graph";

  let {
    value,
    onChoose,
  }: {
    value: PresetName;
    onChoose: (name: PresetName) => void;
  } = $props();

  const names = Object.keys(presets) as PresetName[];
  const groups: { label: string; names: PresetName[] }[] = [
    { label: "Motion", names: ["trail", "sparks"] },
    { label: "Weather", names: ["rain", "snow"] },
    { label: "Water", names: ["fountain", "bubble", "bubbleSpray", "bubbleStream"] },
    { label: "Fire", names: ["campfire", "flame", "flameUneven"] },
    { label: "Smoke", names: ["smoke", "cartoonSmoke", "cartoonSmokeBlast", "gas"] },
    { label: "Celebration", names: ["coins", "firework", "lagoon", "rose", "aurora"] },
    { label: "Impact", names: ["explosion", "explosion2", "explosion3", "megamanDeath"] },
  ];

  let open = $state(false);
  let query = $state("");
  let highlight = $state(0);
  let root: HTMLDivElement | undefined;

  const groupedNames = new Set(groups.flatMap((group) => group.names));
  const extraNames = names.filter((name) => !groupedNames.has(name));
  const catalog = extraNames.length ? [...groups, { label: "More", names: extraNames }] : groups;

  const visible = $derived.by(() => {
    const needle = query.trim().toLowerCase();
    return catalog
      .map((group) => ({
        label: group.label,
        names: group.names.filter((name) => {
          if (!needle) return true;
          return (
            presets[name].name.toLowerCase().includes(needle) ||
            name.toLowerCase().includes(needle) ||
            group.label.toLowerCase().includes(needle)
          );
        }),
      }))
      .filter((group) => group.names.length);
  });

  const flat = $derived(visible.flatMap((group) => group.names));

  function captureRoot(node: HTMLDivElement) {
    root = node;
    return () => {
      root = undefined;
    };
  }

  function captureSearch(node: HTMLInputElement) {
    node.focus();
  }

  function close() {
    open = false;
    query = "";
    highlight = 0;
  }

  function choose(name: PresetName) {
    onChoose(name);
    close();
  }

  function step(delta: number) {
    const index = names.indexOf(value);
    const next = names[(index + delta + names.length) % names.length];
    onChoose(next);
  }

  function moveHighlight(delta: number) {
    if (!flat.length) return;
    highlight = (highlight + delta + flat.length) % flat.length;
  }

  function onWindowPointer(event: PointerEvent) {
    if (!open || !root) return;
    if (event.target instanceof Node && root.contains(event.target)) return;
    close();
  }

  function onTriggerKey(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open = true;
    }
  }

  function onSearchKey(event: KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveHighlight(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveHighlight(-1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const name = flat[highlight];
      if (name) choose(name);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }
</script>

<svelte:window onpointerdown={onWindowPointer} />

<div class="picker" {@attach captureRoot}>
  <button type="button" class="step" title="Previous preset" aria-label="Previous preset" onclick={() => step(-1)}>
    ‹
  </button>
  <button
    type="button"
    class="trigger"
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-label="Choose preset"
    onclick={() => (open ? close() : (open = true))}
    onkeydown={onTriggerKey}
  >
    <span>{presets[value].name}</span>
    <span class="chevron" aria-hidden="true"></span>
  </button>
  <button type="button" class="step" title="Next preset" aria-label="Next preset" onclick={() => step(1)}>
    ›
  </button>

  {#if open}
    <div class="menu" role="listbox" aria-label="Presets">
      <input
        {@attach captureSearch}
        type="search"
        placeholder="Search presets"
        aria-label="Search presets"
        value={query}
        oninput={(event) => {
          query = event.currentTarget.value;
          highlight = 0;
        }}
        onkeydown={onSearchKey}
      />
      <div class="list">
        {#each visible as group (group.label)}
          <p>{group.label}</p>
          {#each group.names as name (name)}
            <button
              type="button"
              role="option"
              aria-selected={value === name}
              class={{ active: value === name, highlight: flat[highlight] === name }}
              onpointerenter={() => (highlight = flat.indexOf(name))}
              onclick={() => choose(name)}
            >
              {presets[name].name}
            </button>
          {/each}
        {/each}
        {#if !flat.length}
          <p class="empty">No matching presets</p>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .picker {
    position: relative;
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .step,
  .trigger,
  .list button {
    border: 1px solid #3a4a63;
    background: #1a2230;
    color: inherit;
    cursor: pointer;
    font: inherit;
  }

  .step {
    width: 28px;
    height: 28px;
    padding: 0;
    border-radius: 8px;
    line-height: 1;
  }

  .trigger {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.7rem;
    min-width: 168px;
    height: 28px;
    padding: 0 0.7rem;
    border-radius: 8px;
  }

  .trigger span:first-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .chevron {
    width: 0.45rem;
    height: 0.45rem;
    border-right: 1.5px solid #9db0c9;
    border-bottom: 1.5px solid #9db0c9;
    transform: translateY(-1px) rotate(45deg);
  }

  .trigger[aria-expanded="true"] .chevron {
    transform: translateY(2px) rotate(225deg);
  }

  .menu {
    position: absolute;
    top: calc(100% + 6px);
    left: 32px;
    z-index: 8;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    width: 240px;
    max-height: min(420px, calc(100vh - 72px));
    overflow: hidden;
    border: 1px solid #354052;
    border-radius: 10px;
    background: #151b26;
    box-shadow: 0 16px 40px #0008;
  }

  input {
    margin: 0.5rem;
    padding: 0.4rem 0.55rem;
    border: 1px solid #3a4a63;
    border-radius: 7px;
    background: #0d1118;
    color: inherit;
    font: inherit;
  }

  input:focus {
    outline: 1px solid #6ee6c6;
  }

  .list {
    overflow: auto;
    padding: 0 0.4rem 0.45rem;
  }

  .list p {
    margin: 0.45rem 0.4rem 0.2rem;
    color: #8ea0b8;
    font-size: 11px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .list button {
    display: block;
    width: 100%;
    padding: 0.38rem 0.55rem;
    border: 0;
    border-radius: 7px;
    background: transparent;
    text-align: left;
  }

  .list button.highlight,
  .list button:hover {
    background: #243044;
  }

  .list button.active {
    background: #d7ecff;
    color: #102033;
  }

  .empty {
    text-transform: none;
    letter-spacing: 0;
  }
</style>
