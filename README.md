# PixiJS Particle System

PixiJS 8 particle runtime, a private playground, and a visual editor.

Runtime applications load effect JSON. The playground is a developer host that plays those configs through the particle API. The editor authors the JSON.

See [roadmap.md](roadmap.md) for milestones and locked decisions.

## Layout

| Path | Package | Purpose |
| --- | --- | --- |
| `packages/particles` | `pixi-particle-graph` | Load effect JSON and play particles in a PixiJS 8 application. |
| `apps/playground` | private | Play presets and exported JSON through the runtime API. |
| `apps/editor` | private | Author emitters, behaviors, and event graphs, then export JSON. |

The current version is `0.8.0-beta.1` open beta. The public runtime package name is `pixi-particle-graph`. The editor is an app, not a published package.

## Requirements

- Node.js 20 or later
- npm 10 or later

## Setup

```sh
npm install
npm run dev
npm run dev:editor
```

`npm run dev` starts the playground at `http://localhost:5173/`. `npm run dev:editor` starts the editor at `http://localhost:5174/`. `npm run build` typechecks and builds every workspace. `npm run check` runs TypeScript and Svelte checks. `npm test` runs unit tests.

## Runtime quick start

```ts
import { ParticleEffect, getPreset } from "pixi-particle-graph";

const effect = new ParticleEffect({
  texture,
  frames: { circle: texture },
  config: getPreset("fountain"),
  autoUpdate: true,
});
app.stage.addChild(effect.view);
```

The host supplies the PixiJS `Texture`. After the npm publish, install with `npm install pixi-particle-graph@beta pixi.js`. See [docs/runtime.md](docs/runtime.md), [docs/json.md](docs/json.md), [docs/behaviors.md](docs/behaviors.md), [docs/editor.md](docs/editor.md), and [docs/authoring.md](docs/authoring.md).

## Live apps

- Playground: [https://ulasbinici.github.io/pixi-particle-system/playground/](https://ulasbinici.github.io/pixi-particle-system/playground/)
- Editor: [https://ulasbinici.github.io/pixi-particle-system/editor/](https://ulasbinici.github.io/pixi-particle-system/editor/)
- Playground on Vercel: [https://pixi-particle-playground.vercel.app](https://pixi-particle-playground.vercel.app)
- Editor on Vercel: [https://pixi-particle-editor.vercel.app](https://pixi-particle-editor.vercel.app)

## Playground

Open the playground to edit effect JSON on the left and play it on the right. Choose a preset from the searchable picker, then click the stage to move the emitter. Firework chains a rocket death into a burst. Lagoon, Rose, and Aurora are looping firework shows with a rocket trail, petals, heart, embers, and twinkles. Built-in presets load the bundled `particle-vfx` multi-pack atlas and use its named frames. Pause, Restart, and Run are on the toolbar. Use this app to test runtime configs the way a game would.

## Editor

Open the editor to build a graph, preview it in a floating window or docked around the canvas, and export editor or runtime JSON. Connect emitters from an event port: birth, death, interval, lifetime, or trigger. Upload a local image, sprite sheet, or TexturePacker Pixi atlas JSON with its image when a texture behavior needs custom frames.

## Git

Work lands on `dev`. `main` holds tagged versions. Each approved release is tagged. The current tag is `v0.8.0-beta.1`.

## Status

The current release is `0.8.0-beta.1` open beta. The runtime can play single emitters and event graphs. The editor app can author those graphs and export JSON. Hosted playground and editor builds are listed above. The npm package is not published yet.
