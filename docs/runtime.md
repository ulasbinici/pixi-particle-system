# Runtime

`pixi-particle-graph` plays a single emitter or an event graph from JSON.

## Install

```sh
npm install pixi-particle-graph pixi.js
```

The current npm release is the `0.8.0-beta.2` open beta:

```sh
npm install pixi-particle-graph@beta
```

Inside this repository, the playground and editor import the TypeScript source from the workspace.

```ts
import { ParticleEffect, getPreset } from "pixi-particle-graph";
```

The host application supplies `pixi.js` and a `Texture`. The runtime does not load URLs.

## Play an effect

```ts
import { Application, Texture } from "pixi.js";
import { ParticleEffect, getPreset } from "pixi-particle-graph";

const app = new Application();
await app.init({ resizeTo: window });
document.body.appendChild(app.canvas);

const effect = new ParticleEffect({
  texture: Texture.WHITE,
  frames: { circle: Texture.WHITE },
  config: getPreset("fountain"),
  autoUpdate: true,
});

app.stage.addChild(effect.view);
```

`autoUpdate: true` attaches the effect to `Ticker.shared`. Games with their own loop can leave `autoUpdate` false and call `effect.update(deltaSeconds)`.

## Controls

| Member | Purpose |
| --- | --- |
| `effect.view` | Display object to add to the stage. |
| `effect.emit` | Start or stop root emitters. Live particles continue to age. |
| `effect.update(deltaSeconds)` | Advance the simulation. |
| `effect.reset()` | Clear particles and restore the seed. |
| `effect.trigger(name?)` | Fire `trigger` links. |
| `effect.particleCount` | Number of live particles across the graph. |
| `effect.destroy()` | Detach the ticker and release the renderer. |

`effect.emitter` is the first root emitter. Graph documents may contain several emitters.

## Coordinates

Positive Y points down. Angle `0` points right. Angle `-90` points up. Angles are degrees.

## Events

Birth, death, interval, lifetime, and trigger links can spawn another emitter. Interval events fire from each live source particle. See [json.md](json.md).

## Texture frames

Pass `frames` when a texture behavior names atlas regions. All frames must share the default texture source. See [behaviors.md](behaviors.md).

## Custom behaviors

Call `registerBehavior` before creating an effect that uses the new type. See [behaviors.md](behaviors.md).
