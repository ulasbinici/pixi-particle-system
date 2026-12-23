# Effect JSON

Runtime documents use version `1`. Layout data belongs in a later editor document and is omitted here.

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
