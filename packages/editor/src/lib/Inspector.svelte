<script lang="ts">
  import { getBehavior, type EventKind } from "@pixi-fx/particles";
  import { behaviorChoices, createBehavior } from "./behaviors";
  import BehaviorFields from "./BehaviorFields.svelte";
  import { linkId } from "./document";
  import type { EditorDocument } from "./types";

  let {
    document = $bindable(),
    selectedNodeId,
    selectedEdgeId,
    onChange,
  }: {
    document: EditorDocument;
    selectedNodeId: string | null;
    selectedEdgeId: string | null;
    onChange: () => void;
  } = $props();

  const events: EventKind[] = ["birth", "death", "interval", "lifetime", "trigger"];
  const choices = $derived(behaviorChoices());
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
    node.emitter.behaviors.push(createBehavior(addType));
    onChange();
  }

  function moveBehavior(index: number, offset: number) {
    if (!node) return;
    const next = index + offset;
    if (next < 0 || next >= node.emitter.behaviors.length) return;
    const behaviors = node.emitter.behaviors;
    [behaviors[index], behaviors[next]] = [behaviors[next], behaviors[index]];
    onChange();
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
</script>

<aside>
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
      <button type="button" onclick={addBehavior}>Add</button>
    </div>
    {#each node.emitter.behaviors as behavior, index (behavior.type + index)}
      <section>
        <header>
          <strong>{getBehavior(behavior.type)?.editor.title ?? behavior.type}</strong>
          <div>
            <button type="button" onclick={() => moveBehavior(index, -1)}>Up</button>
            <button type="button" onclick={() => moveBehavior(index, 1)}>Down</button>
            <button type="button" onclick={() => removeBehavior(index)}>Remove</button>
          </div>
        </header>
        <BehaviorFields bind:behavior={node.emitter.behaviors[index]} {onChange} />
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
    gap: 0.65rem;
    padding: 0.9rem;
    overflow: auto;
    overflow-x: hidden;
    min-height: 0;
    min-width: 0;
    border-left: 1px solid #243044;
    background: #141b27;
  }

  h2,
  h3,
  p,
  section {
    margin: 0;
  }

  label,
  .add,
  section,
  header {
    display: grid;
    gap: 0.3rem;
  }

  .check {
    grid-template-columns: auto 1fr;
    align-items: center;
  }

  .add,
  header {
    grid-template-columns: 1fr auto;
    align-items: center;
  }

  header div {
    display: flex;
    gap: 0.25rem;
  }

  section {
    padding: 0.65rem;
    border: 1px solid #243044;
    border-radius: 0.55rem;
  }

  input,
  select,
  button {
    border: 1px solid #3a4a63;
    background: #121925;
    color: inherit;
    border-radius: 0.4rem;
    padding: 0.3rem 0.45rem;
    min-width: 0;
    max-width: 100%;
  }

  input,
  select {
    width: 100%;
  }

  button {
    cursor: pointer;
  }
</style>
