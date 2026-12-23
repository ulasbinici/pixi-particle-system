# Roadmap

This repository will ship a PixiJS 8 particle system and a visual editor. Runtime applications load a JSON effect. The editor authors that JSON. The playground plays configs through the runtime API.

**Current milestone: v0.8 · Open beta**

**Next milestone: first npm publish**

## Product goals

- Provide a PixiJS 8 particle runtime that uses `ParticleContainer` and `Particle`.
- Keep simulation independent of the display object so a later Sprite or Spine renderer can be added.
- Author complex effects as emitter nodes connected by events.
- Export readable, versioned JSON that a game can load without the editor.
- Publish the runtime as an npm package.
- Keep documentation complete enough for community developers to install, author, and play effects.

## Locked decisions

| Topic | Decision |
| --- | --- |
| Independence | The runtime does not depend on Orbit or any editor host. |
| Packages | Runtime package, a private playground app, and a private editor app. |
| Graph model | Each node is an emitter with a behavior stack. Edges are events. |
| Clock | `update(deltaSeconds)` is always available. `autoUpdate` may attach to `Ticker.shared`. |
| Renderer v1 | PixiJS 8 `ParticleContainer`. Particle state stays renderer-agnostic. |
| Physics | Out of scope for the first release. |
| Legacy configs | No importer for older Pixi particle-emitter JSON. |
| Textures | The host supplies `Texture` instances. Packages do not fetch URLs. |
| Behaviors | Built-in and custom behaviors share one registry. JSON stays `{ type, ...fields }`. |
| Language | Source, comments, UI copy, tests, and documentation are English. |
| Git | Work lands on `dev`. `main` holds tagged versions. Each approved release is tagged. |
| Hosting | GitHub Pages and Vercel publish the playground and the editor as separate apps. Pages currently follows `dev`. |

## Layout

| Path | Role |
| --- | --- |
| `packages/particles` | PixiJS 8 runtime. Loads effect JSON and owns emitters, behaviors, pooling, and graph playback. |
| `apps/playground` | Developer host for runtime demos and exported JSON. |
| `apps/editor` | Svelte 5 and Svelte Flow authoring app. Writes editor documents and runtime JSON. |
| `examples/` | Sample effects and integration snippets. |

Temporary npm name: `@pixi-fx/particles`. Confirm the public name before the first publish.

## JSON

Two documents share the same effect data.

- Editor document: effect data plus node positions, names, and other authoring layout.
- Runtime document: emitters, behaviors, links, and version. Layout is omitted.

The schema stays readable by hand. Field names describe the effect, not the editor widgets.

## Milestones

### v0.1 · Repository foundation

Completed.

- Create the npm workspace, TypeScript config, and package boundaries.
- Add `README.md`, this roadmap, license, and ignore rules.
- Initialize git with `main` and `dev`.
- Keep `_draft_example` out of the repository.

### v0.2 · Single emitter runtime

Completed.

- Add effect JSON types, defaults, and validation.
- Implement one emitter with pooling, lifetime, rate, burst, and max particles.
- Drive playback with `update(deltaSeconds)` and optional `autoUpdate`.
- Render with `ParticleContainer`.
- Ship the first behaviors: spawn point, rectangle, circle or ring, burst; speed; acceleration; rotation; color; alpha; scale; blend; single texture and atlas frame.
- Show a live emitter in the playground.

### v0.3 · Runtime API and docs

Completed.

- Document install, texture ownership, ticker usage, and cleanup.
- Add playground presets for trail, fountain, explosion, and snow.
- Cover validation and playback with automated tests.

### v0.4 · Behavior registry and texture frames

Completed.

- Replace the closed behavior union with a registry and `registerBehavior`.
- Move the built-in behaviors onto that registry.
- Add atlas frame, random, ordered, and animated texture behaviors.
- Store editor metadata on each behavior so a later inspector can build forms.
- Play Sparks and Coins in the playground from a host-supplied atlas.

### v0.5 · Event graph runtime

Completed.

- Compile a graph of emitters and event links.
- Support Birth, Death, Interval, Lifetime, and Trigger.
- Apply delay, count, probability, and optional inheritance of velocity, color, scale, and rotation.
- Reject cycles and unreachable nodes during validation.
- Play a chained Firework effect in the playground.

### v0.6 · Editor app

Completed.

- Build the Svelte Flow canvas: pan, zoom, select, connect, and delete.
- Edit emitter settings and the behavior stack in an inspector, including registered custom behaviors.
- Preview the selected emitter and the full graph with PixiJS.
- Import and export editor documents and runtime JSON.
- Keep the playground and editor as separate Vite apps.
- Connect emitters from birth, death, interval, lifetime, and trigger ports.
- Preview the effect in a floating, resizable window, or dock it around the canvas.

### v0.7 · Playground and editor hosting

Completed.

- Serve the playground and editor as separate Vercel projects.
- Publish the current production apps from `dev` until `main` holds a tagged release.
- Add a short authoring guide for community users.

### v0.8 · Open beta

In progress.

- Tag `v0.8.0-beta.1` on `main` as the open beta.
- Keep the npm package unpublished until the public name and schema freeze are confirmed.
- Freeze the v1 JSON schema.
- Publish the runtime package to npm.
- Document versioning, changelog, and upgrade notes.

## Later

These stay out of the first release unless a milestone explicitly pulls them in.

- Sprite renderer and Spine particles
- Path movement and polygonal spawn chains
- Physics bodies and Collision events
- npm provenance, changelog automation, and additional examples

## Documentation checklist

Before the first public release, the repository should include:

- Root `README.md` with install, packages, and quick start
- Runtime API notes
- JSON schema reference
- Behavior registry and custom behavior notes
- Editor usage and export steps in [docs/editor.md](docs/editor.md)
- Playground instructions
- `CHANGELOG.md`
- License

Update this file when a milestone ships or the scope changes. Move finished work into the milestone notes and keep the current and next milestones accurate.
