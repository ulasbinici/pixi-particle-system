# Effect JSON

Runtime documents use version `1`. Layout data belongs in the editor document and is omitted here. See [editor.md](editor.md).

A document may describe one emitter or a graph of emitters connected by events.

## Single emitter

```json
{
  "version": 1,
  "name": "Fountain",
  "emitter": {
    "lifetime": { "min": 0.9, "max": 1.4 },
    "rate": 70,
    "burst": 0,
    "maxParticles": 500,
    "emitterLifetime": -1,
    "seed": 21,
    "behaviors": [
      { "type": "spawnRect", "width": 12, "height": 4 },
      { "type": "speed", "min": 220, "max": 320, "angle": -90, "spread": 28 },
      { "type": "acceleration", "x": 0, "y": 420 },
      { "type": "texture", "frame": "circle" },
      {
        "type": "color",
        "stops": [
          { "time": 0, "value": "#d7f6ff" },
          { "time": 1, "value": "#4d7cff" }
        ]
      }
    ]
  }
}
```

## Graph

```json
{
  "version": 1,
  "name": "Firework",
  "nodes": [
    { "id": "rocket", "emitter": { "lifetime": { "min": 0.7, "max": 0.7 }, "rate": 0, "burst": 1, "maxParticles": 4, "emitterLifetime": 0.05, "seed": 77, "behaviors": [{ "type": "spawnPoint" }] } },
    { "id": "burst", "emitter": { "lifetime": { "min": 0.45, "max": 0.85 }, "rate": 0, "burst": 0, "maxParticles": 80, "emitterLifetime": -1, "seed": 78, "behaviors": [{ "type": "spawnBurst", "radius": 2 }] } }
  ],
  "links": [
    { "from": "rocket", "to": "burst", "event": "death", "count": 48, "inherit": { "velocity": 0.2 } }
  ]
}
```

Nodes with no incoming links are roots and emit on their own rate and burst. Other nodes spawn only when an event fires. Optional `roots` can name the starting nodes explicitly.

## Emitter fields

| Field | Meaning |
| --- | --- |
| `lifetime` | Particle lifetime range in seconds. |
| `rate` | Particles spawned per second. |
| `burst` | Extra particles spawned at the start. |
| `maxParticles` | Live particle cap. Extra births are skipped. |
| `emitterLifetime` | Seconds to keep emitting. `-1` means unlimited. |
| `seed` | Integer seed for repeatable playback. |
| `behaviors` | Spawn, motion, texture, and appearance stack. |

## Link fields

| Field | Meaning |
| --- | --- |
| `from`, `to` | Node ids. |
| `event` | `birth`, `death`, `interval`, `lifetime`, or `trigger`. |
| `delay` | Seconds to wait before spawning. Default `0`. |
| `count` | Particles spawned on the target. Default `1`. |
| `probability` | Chance from `0` to `1`. Default `1`. |
| `interval` | Seconds between `interval` events on each live source particle. |
| `at` | Normalized lifetime for a `lifetime` event. Default `1`. |
| `trigger` | Optional name matched by `effect.trigger(name)`. |
| `inherit` | Optional `velocity`, `color`, `scale`, and `rotation`. |

Child particles spawn at the source particle position. Interval events fire from each live source particle as that particle ages, so a rocket can leave a trail. `inherit.velocity` adds that fraction of the parent velocity.

Graphs cannot contain cycles. Every node must be reachable from a root.

## Behaviors

Use at most one spawn behavior and at most one texture behavior. Custom types are valid after `registerBehavior`.

| Type | Fields |
| --- | --- |
| `spawnPoint` | none |
| `spawnRect` | `width`, `height` |
| `spawnCircle` | `radius` |
| `spawnRing` | `minRadius`, `maxRadius` |
| `spawnBurst` | optional `radius`, `startAngle` |
| `speed` | `min`, `max`, `angle`, `spread` |
| `acceleration` | `x`, `y` |
| `rotation` | `startMin`, `startMax`, `speedMin`, `speedMax` |
| `color` | `stops` with hex colors |
| `alpha` | `stops` with values from 0 to 1 |
| `scale` | `stops` in pixels, optional `minMultiplier` |
| `blend` | `normal`, `add`, `multiply`, or `screen` |
| `texture` | optional `frame` name |
| `textureRandom` | `frames` |
| `textureOrdered` | `frames` |
| `animatedSingle` | `frames`, optional `fps`, optional `loop` |
| `animatedRandom` | `frames`, optional `fps`, optional `loop` |

Color, alpha, and scale stops must start at time `0` and end at time `1`. Animation `fps` defaults to `12`. `loop` defaults to `true`.
