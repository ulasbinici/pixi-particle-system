# pixi-particle-graph

PixiJS 8 particle runtime. Load a versioned emitter or event-graph JSON document and play it with `ParticleContainer`.

Current version: `0.8.0-beta.2` open beta.

## Links

- GitHub: [https://github.com/ulasbinici/pixi-particle-system](https://github.com/ulasbinici/pixi-particle-system)
- Editor: [https://ulasbinici.github.io/pixi-particle-system/editor/](https://ulasbinici.github.io/pixi-particle-system/editor/)
- Playground: [https://ulasbinici.github.io/pixi-particle-system/playground/](https://ulasbinici.github.io/pixi-particle-system/playground/)
- Editor on Vercel: [https://pixi-particle-editor.vercel.app](https://pixi-particle-editor.vercel.app)
- Playground on Vercel: [https://pixi-particle-playground.vercel.app](https://pixi-particle-playground.vercel.app)
- Runtime docs: [docs/runtime.md](https://github.com/ulasbinici/pixi-particle-system/blob/dev/docs/runtime.md)
- JSON docs: [docs/json.md](https://github.com/ulasbinici/pixi-particle-system/blob/dev/docs/json.md)
- Behaviors: [docs/behaviors.md](https://github.com/ulasbinici/pixi-particle-system/blob/dev/docs/behaviors.md)
- Authoring: [docs/authoring.md](https://github.com/ulasbinici/pixi-particle-system/blob/dev/docs/authoring.md)
- Editor docs: [docs/editor.md](https://github.com/ulasbinici/pixi-particle-system/blob/dev/docs/editor.md)
- Changelog: [CHANGELOG.md](https://github.com/ulasbinici/pixi-particle-system/blob/dev/CHANGELOG.md)

The editor authors effect JSON. The playground plays that JSON through this runtime. This package does not include the editor UI.

## Install

```sh
npm install pixi-particle-graph@beta pixi.js
```

`pixi.js` `^8.0.0` is a peer dependency. The host supplies `Texture` instances. The runtime does not fetch URLs.

## Quick start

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

`autoUpdate: true` attaches the effect to `Ticker.shared`. A game loop can leave `autoUpdate` false and call `effect.update(deltaSeconds)`.

## Play exported JSON

Author a graph in the editor, export runtime JSON, then load it:

```ts
import { ParticleEffect, checkEffect, type EffectConfig } from "pixi-particle-graph";

const config = checkEffect(exportedJson) as EffectConfig;

const effect = new ParticleEffect({
  texture,
  frames,
  config,
  autoUpdate: true,
});
```

A single-emitter document uses `{ version, name, emitter }`. A graph uses `{ version, name, nodes, links?, roots? }`.

## Graph events

Connect emitters with `birth`, `death`, `interval`, `lifetime`, or `trigger` links. Child particles spawn at the source particle. Interval events fire from each live source particle.

```ts
effect.trigger("explode");
effect.emit = false;
effect.update(1 / 60);
console.log(effect.particleCount);
```

## Custom behaviors

```ts
import { registerBehavior, type ParticleState } from "pixi-particle-graph";

registerBehavior({
  type: "wind",
  order: 15,
  validate(config) {
    if (typeof (config as { x?: unknown }).x !== "number") {
      throw new Error("Invalid wind");
    }
  },
  create(config) {
    const x = (config as { x: number }).x;
    return {
      type: "wind",
      order: 15,
      update(particle: ParticleState, delta: number) {
        particle.x += x * delta;
      },
    };
  },
});
```

Register custom behaviors before creating an effect that uses them.

## Coordinates

Positive Y points down. Angle `0` points right. Angle `-90` points up. Angles are degrees.

## License

MIT
