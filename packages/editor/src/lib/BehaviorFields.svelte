<script lang="ts">
  import { getBehaviorEditor, type Behavior, type Stop } from "@pixi-fx/particles";

  let { behavior = $bindable(), onChange }: { behavior: Behavior; onChange: () => void } = $props();

  const editor = $derived(getBehaviorEditor(behavior.type));
  const record = $derived(behavior as Record<string, unknown>);

  function numberValue(name: string) {
    const value = record[name];
    return typeof value === "number" ? value : 0;
  }

  function stringValue(name: string) {
    const value = record[name];
    return typeof value === "string" ? value : "";
  }

  function booleanValue(name: string) {
    return Boolean(record[name]);
  }

  function listValue(name: string) {
    const value = record[name];
    return Array.isArray(value) ? value.join(", ") : "";
  }

  function stopsValue(name: string) {
    const value = record[name];
    return Array.isArray(value) ? (value as Stop<string | number>[]) : [];
  }

  function setField(name: string, value: unknown) {
    record[name] = value;
    onChange();
  }

  function setList(name: string, text: string) {
    record[name] = text
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    onChange();
  }

  function addStop(name: string, kind: "colorStops" | "numberStops") {
    const stops = stopsValue(name);
    const last = stops[stops.length - 1];
    const next = {
      time: last ? Math.min(1, Number((last.time / 2 + 0.5).toFixed(2))) : 0.5,
      value: kind === "colorStops" ? "#ffffff" : 0.5,
    };
    if (stops.length >= 2) stops.splice(stops.length - 1, 0, next);
    else record[name] = [{ time: 0, value: next.value }, { time: 1, value: next.value }];
    onChange();
  }

  function removeStop(name: string, index: number) {
    const stops = stopsValue(name);
    if (stops.length <= 2 || index === 0 || index === stops.length - 1) return;
    stops.splice(index, 1);
    onChange();
  }
</script>

{#if editor}
  <div class="fields">
    {#each editor.fields as field (field.name)}
      {#if field.kind === "number"}
        <label>
          {field.label}
          <input
            type="number"
            step="any"
            value={numberValue(field.name)}
            oninput={(event) => setField(field.name, Number(event.currentTarget.value))}
          />
        </label>
      {:else if field.kind === "boolean"}
        <label class="check">
          <input
            type="checkbox"
            checked={booleanValue(field.name)}
            onchange={(event) => setField(field.name, event.currentTarget.checked)}
          />
          {field.label}
        </label>
      {:else if field.kind === "string"}
        <label>
          {field.label}
          <input
            type="text"
            value={stringValue(field.name)}
            oninput={(event) => setField(field.name, event.currentTarget.value)}
          />
        </label>
      {:else if field.kind === "select"}
        <label>
          {field.label}
          <select
            value={stringValue(field.name)}
            onchange={(event) => setField(field.name, event.currentTarget.value)}
          >
            {#each field.options as option (option)}
              <option value={option}>{option}</option>
            {/each}
          </select>
        </label>
      {:else if field.kind === "stringList"}
        <label>
          {field.label}
          <input
            type="text"
            value={listValue(field.name)}
            oninput={(event) => setList(field.name, event.currentTarget.value)}
          />
        </label>
      {:else}
        <div class="stops">
          <div class="stops-head">
            <span>{field.label}</span>
            <button type="button" onclick={() => addStop(field.name, field.kind)}>Add stop</button>
          </div>
          {#each stopsValue(field.name) as stop, index (index)}
            <div class="stop">
              <input
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={stop.time}
                disabled={index === 0 || index === stopsValue(field.name).length - 1}
                oninput={(event) => {
                  stop.time = Number(event.currentTarget.value);
                  onChange();
                }}
              />
              {#if field.kind === "colorStops"}
                <input
                  type="color"
                  value={String(stop.value)}
                  oninput={(event) => {
                    stop.value = event.currentTarget.value;
                    onChange();
                  }}
                />
              {:else}
                <input
                  type="number"
                  step="any"
                  value={Number(stop.value)}
                  oninput={(event) => {
                    stop.value = Number(event.currentTarget.value);
                    onChange();
                  }}
                />
              {/if}
              <button type="button" onclick={() => removeStop(field.name, index)}>Remove</button>
            </div>
          {/each}
        </div>
      {/if}
    {/each}
  </div>
{:else}
  <p>No editor fields are registered for {behavior.type}.</p>
{/if}

<style>
  .fields,
  .stops {
    display: grid;
    gap: 0.55rem;
  }

  label,
  .stops-head,
  .stop {
    display: grid;
    gap: 0.3rem;
  }

  .check {
    grid-template-columns: auto 1fr;
    align-items: center;
  }

  .stops-head,
  .stop {
    grid-template-columns: 1fr auto;
    align-items: center;
  }

  .stop {
    grid-template-columns: 4.5rem 1fr auto;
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
