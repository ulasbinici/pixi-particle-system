# @pixi-fx/particles

PixiJS 8 particle runtime.

See [docs/runtime.md](../../docs/runtime.md), [docs/json.md](../../docs/json.md), and [docs/behaviors.md](../../docs/behaviors.md).

```ts
import { ParticleEffect, getPreset } from "@pixi-fx/particles";

const effect = new ParticleEffect({
  texture,
  frames: { circle: texture },
  config: getPreset("fountain"),
  autoUpdate: true,
});
app.stage.addChild(effect.view);
```

The host supplies `pixi.js` and `Texture` instances.
