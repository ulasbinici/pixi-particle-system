# PixiJS Particle System

PixiJS 8 particle runtime and visual editor.

Runtime applications load effect JSON. The editor authors that JSON. The playground hosts both during development.

See [roadmap.md](roadmap.md) for milestones and locked decisions.

## Packages

| Path | Package | Purpose |
| --- | --- | --- |
| `packages/particles` | `@pixi-fx/particles` | Load effect JSON and play particles in a PixiJS 8 application. |
| `packages/editor` | `@pixi-fx/particle-editor` | Author emitters, behaviors, and event graphs, then export JSON. |
| `apps/playground` | private | Develop and preview both packages. |

Package names are temporary until the first npm publish.

## Requirements

- Node.js 20 or later
- npm 10 or later

## Setup

```sh
npm install
npm run dev
```

`npm run dev` starts the playground. `npm run build` typechecks and builds every workspace. `npm run check` runs TypeScript and Svelte checks. `npm test` runs runtime unit tests.

## Runtime quick start

```ts
import { ParticleEffect, getPreset } from "@pixi-fx/particles";

const effect = new ParticleEffect({
  texture,
  config: getPreset("fountain"),
  autoUpdate: true,
});
app.stage.addChild(effect.view);
```

The host supplies the PixiJS `Texture`. See [docs/runtime.md](docs/runtime.md), [docs/json.md](docs/json.md), [docs/behaviors.md](docs/behaviors.md), and [docs/editor.md](docs/editor.md).

## Playground

Open the playground, pick a preset, then click the stage to move the emitter. Firework chains a rocket death into a burst. Sparks and Coins use atlas frames. Pause and Restart are on the toolbar. Switch to the Editor tab to author a graph, preview it, and export JSON.

## Git

Work lands on `dev`. `main` holds published versions. Each approved release is tagged.

## Status

The runtime can play single emitters and event graphs. The editor can author those graphs and export JSON.
