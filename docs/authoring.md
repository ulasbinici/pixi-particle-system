# Authoring guide

Use the editor to build an effect, then play the exported runtime JSON in a game or in the playground.

## Open the apps

- Editor: [https://ulasbinici.github.io/pixi-particle-system/editor/](https://ulasbinici.github.io/pixi-particle-system/editor/) or [http://localhost:5174/](http://localhost:5174/) after `npm run dev:editor`
- Playground: [https://ulasbinici.github.io/pixi-particle-system/playground/](https://ulasbinici.github.io/pixi-particle-system/playground/) or [http://localhost:5173/](http://localhost:5173/) after `npm run dev`

## Build an effect

1. Open the editor.
2. Load a preset, or add an emitter.
3. Select a node and edit lifetime, rate, burst, and the behavior stack.
4. Drag from an event port to another emitter to spawn that emitter on birth, death, interval, lifetime, or trigger.
5. Upload an image, sprite sheet, or TexturePacker Pixi atlas when a texture behavior needs custom frames.
6. Preview the graph, or solo the selected emitter.
7. Export runtime JSON for playback. Export editor JSON when you want to keep node positions and assets.

Runtime JSON stores frame names. The host supplies the matching `Texture` instances.

## Play exported JSON

Paste the runtime JSON into the playground and press Run. A game can load the same document with `ParticleEffect`. See [runtime.md](runtime.md) and [json.md](json.md).

## Coordinates

Positive Y points down. Angle `0` points right. Angle `-90` points up.
