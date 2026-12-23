# @pixi-fx/particles

PixiJS 8 particle runtime.

See [docs/runtime.md](../../docs/runtime.md) and [docs/json.md](../../docs/json.md).

```ts
import { ParticleEffect, getPreset } from "@pixi-fx/particles";

const effect = new ParticleEffect({
  texture,
  config: getPreset("fountain"),
  autoUpdate: true,
});
app.stage.addChild(effect.view);
```

The host supplies `pixi.js` and `Texture` instances.
