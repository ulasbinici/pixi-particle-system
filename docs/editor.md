# Editor

`@pixi-fx/particle-editor` authors the same effect data the runtime plays. The editor document stores layout. Runtime JSON omits layout.

## Host the editor

```svelte
<script lang="ts">
  import { EditorShell } from "@pixi-fx/particle-editor";
</script>

<EditorShell />
```

The host must provide Svelte 5 and PixiJS 8. Importing the editor also loads the runtime package, which registers the built-in behaviors.

## Documents

An editor document looks like this:

```json
{
  "kind": "particle-editor",
  "version": 1,
  "name": "Fountain",
  "effect": {
    "version": 1,
    "name": "Fountain",
    "nodes": [{ "id": "emitter", "emitter": {} }],
    "links": []
  },
  "layout": [{ "id": "emitter", "x": 120, "y": 120, "label": "Emitter" }]
}
```

Import accepts an editor document, a single-emitter runtime effect, or a graph runtime effect. Export editor writes the authoring document. Export runtime writes a single emitter when the graph has one node and no links. Otherwise it writes graph JSON.

## Canvas

Each node is an emitter. Drag from the right handle to the left handle of another node to create a death link. Select a node or a link to edit it in the inspector. Backspace or Delete removes the selection. The graph always keeps at least one emitter. Cycles are rejected.

## Inspector

The inspector edits emitter lifetime, rate, burst, max particles, emitter lifetime, and seed. The behavior stack uses the metadata from `registerBehavior`, including custom behaviors registered before the editor loads. Spawn and texture behaviors stay exclusive: adding one replaces the previous behavior in that group.

Link fields cover event, delay, count, probability, interval, lifetime position, trigger name, and inheritance.

## Preview

Preview selected plays only the selected emitter. Preview graph plays the full effect, including event links. The preview generates a small atlas so frame names such as `circle`, `star`, and `coin0` work without extra assets. Click the preview to move the emitter.
