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

`npm run dev` starts the playground. `npm run build` typechecks and builds every workspace. `npm run check` runs TypeScript and Svelte checks.

## Git

Work lands on `dev`. `main` holds published versions. Each approved release is tagged.

## Status

v0.1 establishes the workspace, package boundaries, and documentation. The emitter runtime starts in v0.2.
