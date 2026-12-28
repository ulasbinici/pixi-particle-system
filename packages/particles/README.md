# pixi-particle-graph

PixiJS 8 particle runtime. Current version: `0.8.0-beta.1` open beta.

```sh
npm install pixi-particle-graph@beta pixi.js
```

See [docs/runtime.md](../../docs/runtime.md), [docs/json.md](../../docs/json.md), and [docs/behaviors.md](../../docs/behaviors.md).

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

The host supplies `pixi.js` and `Texture` instances.
