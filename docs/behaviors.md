# Behaviors

An emitter owns a stack of behaviors. Each behavior has a `type` and the fields that type needs. The runtime compiles that stack through a registry, so built-in and custom behaviors share the same JSON shape.

```json
{ "type": "speed", "min": 80, "max": 160, "angle": -90, "spread": 40 }
```

Importing `pixi-particle-graph` registers the built-in behaviors. Use at most one spawn behavior and at most one texture behavior.

## Custom behaviors

Register a behavior before loading an effect that uses it.

```ts
import { registerBehavior, type ParticleState } from "pixi-particle-graph";

registerBehavior({
  type: "wind",
  order: 15,
  editor: {
    title: "Wind",
    category: "custom",
    fields: [{ name: "x", kind: "number", label: "X", default: 0 }],
  },
  validate(config) {
    if (typeof (config as { x?: unknown }).x !== "number")
      throw new Error("Invalid wind");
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

| Field | Purpose |
| --- | --- |
| `type` | Unique name stored in JSON. |
| `order` | Compile order. Spawn uses `0`. Motion uses `10`–`12`. Texture uses `20`. Appearance uses `30`–`32`. |
| `group` | Optional exclusive group. Built-in spawn and texture behaviors use this. |
| `editor` | Title, category, and fields for the later inspector. |
| `validate` | Throw if the JSON config is invalid. |
| `create` | Return `init`, `update`, and optional `recycle` hooks over `ParticleState`. |

`init` runs when a particle is born. `update` runs after the core motion step. Custom behaviors run at playback time even if the editor does not yet know their fields. The editor metadata lets a later inspector build a form without hard-coding every type.

`listBehaviors()` returns the registered definitions. `getBehaviorEditor(type)` returns one inspector description. Register custom behaviors before the editor loads so the inspector can build their fields.

## Texture frames

`ParticleContainer` draws from one texture source. Random and animated particles therefore use named frames from a host-supplied atlas.

```ts
const effect = new ParticleEffect({
  texture: frames.circle,
  frames,
  config,
});
```

Every frame must share `texture.source`. A particle with an empty `frame` draws the default `texture`. The default emitter and the built-in presets that use the circle frame list `{ "type": "texture", "frame": "circle" }`.

| Type | Fields |
| --- | --- |
| `texture` | optional `frame` |
| `textureRandom` | `frames` |
| `textureOrdered` | `frames`, chosen by particle index |
| `animatedSingle` | `frames`, optional `fps` and `loop` |
| `animatedRandom` | `frames`, optional `fps` and `loop`, random start frame |
