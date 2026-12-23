# Editor

The editor app authors the same effect data the runtime plays. The editor document stores layout. Runtime JSON omits layout.

## Run the editor

```sh
npm install
npm run dev:editor
```

The editor runs at `http://localhost:5174/`. It is a private Vite app under `apps/editor`. Playback of exported configs belongs in the playground.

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

Each node is an emitter. The left port receives a trigger. The right ports emit birth, death, interval, lifetime, and trigger. Drag from an event port to another emitter's input to create that event link. Select a node or a link to edit it in the inspector. Backspace or Delete removes the selection. The graph always keeps at least one emitter. Cycles are rejected.

## Inspector

The inspector edits emitter lifetime, rate, burst, max particles, emitter lifetime, and seed. The behavior stack uses the metadata from `registerBehavior`, including custom behaviors registered before the editor loads. Spawn and texture behaviors stay exclusive: adding one replaces the previous behavior in that group. Drag a behavior grip to change its place in the inspector and node list. Built-in playback still compiles behaviors by each type's `order`; list order is stored in JSON and breaks ties when two behaviors share the same compile order.

Drag the inspector bar to dock the panel on the left or right. Drag the inner edge to resize it. The default width is the minimum; the panel can grow up to 2.5 times that width.

Link fields cover event, delay, count, probability, interval, lifetime position, trigger name, and inheritance.

## Preview

Preview opens in a floating window. Drag the title bar to move it, and drag the corner to resize it. Graph plays the full effect, including event links. Solo plays only the selected emitter. The preview generates a small atlas so frame names such as `circle`, `star`, and `coin0` work without extra assets. Click the preview to move the emitter.
