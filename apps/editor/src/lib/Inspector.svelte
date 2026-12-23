<script lang="ts">
  import { GripVertical, Plus, Trash2 } from "@lucide/svelte";
  import { getBehavior, type EventKind } from "@pixi-fx/particles";
  import { behaviorChoices, createBehavior } from "./behaviors";
  import { behaviorIcon } from "./behaviorIcons";
  import AssetPanel from "./AssetPanel.svelte";
  import BehaviorFields from "./BehaviorFields.svelte";
  import { frameNames, syncBehaviorFrames } from "./assets";
  import { linkId } from "./document";
  import type { EditorDocument } from "./types";

  let {
    document = $bindable(),
    selectedNodeId,
    selectedEdgeId,
    focusedBehavior,
    focusKey,
    dock = "right",
    onChange,
  }: {
    document: EditorDocument;
    selectedNodeId: string | null;
    selectedEdgeId: string | null;
    focusedBehavior: string | null;
    focusKey: number;
    dock?: "left" | "right";
    onChange: () => void;
  } = $props();

  const events: EventKind[] = ["birth", "death", "interval", "lifetime", "trigger"];
  const choices = $derived(behaviorChoices());
  const frames = $derived(frameNames(document.assets));
  const node = $derived(
    document.effect.nodes.find((item) => item.id === selectedNodeId) ?? null,
  );
  const layout = $derived(
    document.layout.find((item) => item.id === selectedNodeId) ?? null,
  );
  const linkIndex = $derived(
    (document.effect.links ?? []).findIndex(
      (link, index) => linkId(link, index) === selectedEdgeId,
    ),
  );
  const link = $derived.by(() => {
    if (linkIndex < 0) return null;
    return document.effect.links?.[linkIndex] ?? null;
  });

  let addType = $state("speed");
  let dragIndex = $state<number | null>(null);
  let overIndex = $state<number | null>(null);

  function usedTypes() {
    return new Set(node?.emitter.behaviors.map((behavior) => behavior.type) ?? []);
  }

  function addBehavior() {
    if (!node) return;
    const definition = getBehavior(addType);
    if (!definition) return;
    if (usedTypes().has(addType)) return;
    if (definition.group) {
      node.emitter.behaviors = node.emitter.behaviors.filter((behavior) => {
        const current = getBehavior(behavior.type);
        return current?.group !== definition.group;
      });
    }
    const next = createBehavior(addType);
    if (next.type === "texture") next.frame = frames[0] ?? "";
    if (
      next.type === "textureRandom" ||
      next.type === "textureOrdered" ||
      next.type === "animatedSingle" ||
      next.type === "animatedRandom"
    ) {
      const selected = frames.length ? [...frames] : ["circle"];
      if ("frames" in next) next.frames = selected;
    }
    node.emitter.behaviors.push(next);
    onChange();
  }

  function reorderBehavior(from: number, to: number) {
    if (!node || from === to) return;
    const behaviors = node.emitter.behaviors;
    if (from < 0 || to < 0 || from >= behaviors.length || to >= behaviors.length) return;
    const [item] = behaviors.splice(from, 1);
    behaviors.splice(to, 0, item);
    onChange();
  }

  function startReorder(index: number, event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    dragIndex = index;
    overIndex = index;
    const onMove = (next: PointerEvent) => {
      const target = window.document
        .elementFromPoint(next.clientX, next.clientY)
        ?.closest("[data-behavior-index]");
      if (target instanceof HTMLElement && target.dataset.behaviorIndex)
        overIndex = Number(target.dataset.behaviorIndex);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (dragIndex !== null && overIndex !== null) reorderBehavior(dragIndex, overIndex);
      dragIndex = null;
      overIndex = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function removeBehavior(index: number) {
    if (!node) return;
    node.emitter.behaviors.splice(index, 1);
    onChange();
  }

  function setEvent(next: EventKind) {
    if (!link) return;
    link.event = next;
    if (next === "interval" && !(link.interval && link.interval > 0)) link.interval = 0.25;
    if (next === "lifetime" && link.at === undefined) link.at = 1;
    onChange();
  }

  function inherit() {
    if (!link) return undefined;
    link.inherit ??= {};
    return link.inherit;
  }

  function focusSection(section: HTMLElement) {
    focusKey;
    section.scrollIntoView({ block: "nearest" });
    const field = section.querySelector<HTMLElement>(
      "input:not([disabled]), select, textarea",
    );
    (field ?? section).focus({ preventScroll: true });
  }
</script>

<aside class={{ left: dock === "left" }}>
  <AssetPanel
    bind:assets={document.assets}
    onChange={() => {
      syncBehaviorFrames(document);
      onChange();
    }}
  />
  {#if link}
    <h2>Link</h2>
    <p>{link.from} → {link.to}</p>
    <label>
      Event
      <select value={link.event} onchange={(event) => setEvent(event.currentTarget.value as EventKind)}>
        {#each events as event (event)}
          <option value={event}>{event}</option>
        {/each}
      </select>
    </label>
    <label>
      Delay
      <input
        type="number"
        step="any"
        value={link.delay ?? 0}
        oninput={(event) => {
          link.delay = Number(event.currentTarget.value);
          onChange();
        }}
      />
    </label>
    <label>
      Count
      <input
        type="number"
        value={link.count ?? 1}
        oninput={(event) => {
          link.count = Number(event.currentTarget.value);
          onChange();
        }}
      />
    </label>
    <label>
      Probability
      <input
        type="number"
        min="0"
        max="1"
        step="0.01"
        value={link.probability ?? 1}
        oninput={(event) => {
          link.probability = Number(event.currentTarget.value);
          onChange();
        }}
      />
    </label>
    {#if link.event === "interval"}
      <label>
        Interval
        <input
          type="number"
          step="any"
          value={link.interval ?? 0.25}
          oninput={(event) => {
            link.interval = Number(event.currentTarget.value);
            onChange();
          }}
        />
      </label>
    {/if}
    {#if link.event === "lifetime"}
      <label>
        At
        <input
          type="number"
          min="0"
          max="1"
          step="0.01"
          value={link.at ?? 1}
          oninput={(event) => {
            link.at = Number(event.currentTarget.value);
            onChange();
          }}
        />
      </label>
    {/if}
    {#if link.event === "trigger"}
      <label>
        Trigger
        <input
          type="text"
          value={link.trigger ?? ""}
          oninput={(event) => {
            link.trigger = event.currentTarget.value;
            onChange();
          }}
        />
      </label>
    {/if}
    <label>
      Inherit velocity
      <input
        type="number"
        min="0"
        step="0.01"
        value={link.inherit?.velocity ?? 0}
        oninput={(event) => {
          inherit()!.velocity = Number(event.currentTarget.value);
          onChange();
        }}
      />
    </label>
    <label class="check">
      <input
        type="checkbox"
        checked={Boolean(link.inherit?.color)}
        onchange={(event) => {
          inherit()!.color = event.currentTarget.checked;
          onChange();
        }}
      />
      Inherit color
    </label>
    <label class="check">
      <input
        type="checkbox"
        checked={Boolean(link.inherit?.scale)}
        onchange={(event) => {
          inherit()!.scale = event.currentTarget.checked;
          onChange();
        }}
      />
      Inherit scale
    </label>
    <label class="check">
      <input
        type="checkbox"
        checked={Boolean(link.inherit?.rotation)}
        onchange={(event) => {
          inherit()!.rotation = event.currentTarget.checked;
          onChange();
        }}
      />
      Inherit rotation
    </label>
  {:else if node && layout}
    <h2>Emitter</h2>
    <label>
      Name
      <input
        type="text"
        value={layout.label}
        oninput={(event) => {
          layout.label = event.currentTarget.value;
          onChange();
        }}
      />
    </label>
    <label>
      Lifetime min
      <input
        type="number"
        step="any"
        value={node.emitter.lifetime.min}
        oninput={(event) => {
          node.emitter.lifetime.min = Number(event.currentTarget.value);
          onChange();
        }}
      />
    </label>
    <label>
      Lifetime max
      <input
        type="number"
        step="any"
        value={node.emitter.lifetime.max}
        oninput={(event) => {
          node.emitter.lifetime.max = Number(event.currentTarget.value);
          onChange();
        }}
      />
    </label>
    <label>
      Rate
      <input
        type="number"
        step="any"
        value={node.emitter.rate}
        oninput={(event) => {
          node.emitter.rate = Number(event.currentTarget.value);
          onChange();
        }}
      />
    </label>
    <label>
      Burst
      <input
        type="number"
        value={node.emitter.burst}
        oninput={(event) => {
          node.emitter.burst = Number(event.currentTarget.value);
          onChange();
        }}
      />
    </label>
    <label>
      Max particles
      <input
        type="number"
        value={node.emitter.maxParticles}
        oninput={(event) => {
          node.emitter.maxParticles = Number(event.currentTarget.value);
          onChange();
        }}
      />
    </label>
    <label>
      Emitter lifetime
      <input
        type="number"
        step="any"
        value={node.emitter.emitterLifetime}
        oninput={(event) => {
          node.emitter.emitterLifetime = Number(event.currentTarget.value);
          onChange();
        }}
      />
    </label>
    <label>
      Seed
      <input
        type="number"
        value={node.emitter.seed}
        oninput={(event) => {
          node.emitter.seed = Number(event.currentTarget.value);
          onChange();
        }}
      />
    </label>

    <h3>Behaviors</h3>
    <div class="add">
      <select bind:value={addType}>
        {#each choices as choice (choice.type)}
          <option value={choice.type}>{choice.title}</option>
        {/each}
      </select>
      <button class="icon" type="button" title="Add behavior" aria-label="Add behavior" onclick={addBehavior}>
        <Plus size={14} />
      </button>
    </div>
    {#each node.emitter.behaviors as behavior, index (behavior.type)}
      {const Icon = $derived(behaviorIcon(behavior.type))}
      {const title = $derived(getBehavior(behavior.type)?.editor.title ?? behavior.type)}
      <section
        class={{
          focused: focusedBehavior === behavior.type,
          dragging: dragIndex === index,
          over: overIndex === index && dragIndex !== index,
        }}
        data-behavior-index={index}
        tabindex="-1"
        {@attach focusedBehavior === behavior.type ? focusSection : undefined}
      >
        <header>
          <strong>
            <button
              class="icon grip"
              type="button"
              title="Drag to reorder"
              aria-label="Drag to reorder {title}"
              onpointerdown={(event) => startReorder(index, event)}
            >
              <GripVertical size={14} />
            </button>
            <Icon size={13} />
            {title}
          </strong>
          <div>
            <button
              class="icon"
              type="button"
              title="Remove behavior"
              aria-label="Remove behavior"
              onclick={() => removeBehavior(index)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </header>
        <BehaviorFields
          bind:behavior={node.emitter.behaviors[index]}
          frameNames={frames}
          {onChange}
        />
      </section>
    {/each}
  {:else}
    <h2>Effect</h2>
    <label>
      Name
      <input
        type="text"
        value={document.name}
        oninput={(event) => {
          document.name = event.currentTarget.value;
          onChange();
        }}
      />
    </label>
    <p>Select an emitter or a link to edit it.</p>
  {/if}
</aside>

<style>
  aside {
    display: grid;
    align-content: start;
    gap: 0.4rem;
    padding: 0.7rem 0.75rem 1rem;
    overflow: auto;
    overflow-x: hidden;
    scrollbar-gutter: stable;
    min-height: 0;
    min-width: 0;
    border-left: 1px solid #354052;
    background: #1b1e25;
    color: #e1e8f4;
    font-size: 13px;
  }

  aside.left {
    border-left: 0;
    border-right: 1px solid #354052;
  }

  h2,
  h3,
  p,
  section {
    margin: 0;
  }

  h2,
  h3 {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #a5b3c8;
  }

  h3 {
    margin-top: 0.35rem;
  }

  p {
    color: #a5b3c8;
  }

  label,
  .add,
  header {
    display: grid;
    grid-template-columns: 8rem minmax(0, 1fr);
    align-items: center;
    gap: 0.45rem;
  }

  label {
    color: #a5b3c8;
  }

  .check {
    grid-template-columns: auto 1fr;
  }

  .add,
  header {
    grid-template-columns: 1fr auto;
  }

  header strong {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 13px;
    font-weight: 600;
    color: #cdd6e7;
  }

  header div {
    display: flex;
    gap: 0.2rem;
  }

  section {
    display: grid;
    gap: 0.4rem;
    padding: 0.45rem 0.5rem 0.55rem;
    border: 1px solid #354052;
    border-radius: 6px;
    background: #1d2330;
  }

  section.focused {
    border-color: #6ee6c6;
    box-shadow: 0 0 0 1px #6ee6c655;
  }

  section.dragging {
    opacity: 0.55;
  }

  section.over {
    border-color: #c3a0ff;
  }

  button.grip {
    cursor: grab;
    color: #9eb0c8;
  }

  button.grip:active {
    cursor: grabbing;
  }

  input,
  select,
  button {
    border: 1px solid #3a4a63;
    background: #121925;
    color: #e1e8f4;
    border-radius: 5px;
    padding: 0.2rem 0.45rem;
    min-width: 0;
    max-width: 100%;
    height: 28px;
    font: inherit;
  }

  input,
  select {
    width: 100%;
  }

  input:focus,
  select:focus {
    outline: none;
    border-color: #6ee6c6;
  }

  button {
    cursor: pointer;
  }

  button.icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    background: transparent;
  }

  button.icon:hover {
    background: #2a3344;
  }
</style>
