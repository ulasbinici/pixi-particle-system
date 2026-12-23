import { cloneEffect } from "./defaults";
import type { EffectConfig, EffectNode, EmitterConfig } from "./types";

const FIREWORK_LOOP = 2.68;

function shineEmitter(
  seed: number,
  extras: Partial<EmitterConfig> & Pick<EmitterConfig, "lifetime" | "behaviors">,
): EmitterConfig {
  return {
    rate: 0,
    burst: 0,
    maxParticles: 64,
    emitterLifetime: -1,
    seed,
    ...extras,
  };
}

function fireworkShow(
  name: string,
  seed: number,
  sourceLife: number,
  petalStart: number,
  petalColor: string,
  heartColor: string,
): EffectConfig {
  const nodes: EffectNode[] = [
    {
      id: "source",
      emitter: shineEmitter(seed, {
        lifetime: { min: sourceLife, max: sourceLife },
        burst: 1,
        rate: 1 / FIREWORK_LOOP,
        maxParticles: 4,
        behaviors: [
          { type: "spawnPoint" },
          { type: "speed", min: 583, max: 656, angle: -90, spread: 19 },
          { type: "acceleration", x: 0, y: 298 },
          { type: "texture", frame: "shine" },
          {
            type: "scale",
            stops: [
              { time: 0, value: 48 },
              { time: 1, value: 18 },
            ],
            minMultiplier: 0.8,
          },
          { type: "color", stops: [{ time: 0, value: "#ffe4b9" }, { time: 1, value: "#ffe4b9" }] },
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "trail",
      emitter: shineEmitter(37, {
        lifetime: { min: 0.48, max: 0.48 },
        maxParticles: 240,
        behaviors: [
          { type: "spawnPoint" },
          { type: "speed", min: 14, max: 49, angle: -90, spread: 360 },
          { type: "acceleration", x: 0, y: 130 },
          { type: "texture", frame: "shine" },
          {
            type: "scale",
            stops: [
              { time: 0, value: 21 },
              { time: 1, value: 1 },
            ],
            minMultiplier: 0.8,
          },
          {
            type: "alpha",
            stops: [
              { time: 0, value: 1 },
              { time: 1, value: 0 },
            ],
          },
          { type: "color", stops: [{ time: 0, value: "#ffad5f" }, { time: 1, value: "#ffad5f" }] },
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "petals",
      emitter: shineEmitter(37, {
        lifetime: { min: 1.68, max: 1.68 },
        maxParticles: 80,
        behaviors: [
          { type: "spawnBurst", radius: 3, startAngle: petalStart },
          { type: "speed", min: 187, max: 247, angle: -90, spread: 360 },
          { type: "acceleration", x: 0, y: 152 },
          { type: "texture", frame: "shine" },
          {
            type: "scale",
            stops: [
              { time: 0, value: 38 },
              { time: 0.5, value: 28 },
              { time: 1, value: 2 },
            ],
            minMultiplier: 0.8,
          },
          { type: "color", stops: [{ time: 0, value: petalColor }, { time: 1, value: petalColor }] },
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "heart",
      emitter: shineEmitter(37, {
        lifetime: { min: 1.1, max: 1.1 },
        maxParticles: 48,
        behaviors: [
          { type: "spawnPoint" },
          { type: "speed", min: 50, max: 120, angle: -90, spread: 360 },
          { type: "acceleration", x: 0, y: 150 },
          { type: "texture", frame: "shine" },
          {
            type: "scale",
            stops: [
              { time: 0, value: 43 },
              { time: 1, value: 1 },
            ],
            minMultiplier: 0.8,
          },
          { type: "color", stops: [{ time: 0, value: heartColor }, { time: 1, value: heartColor }] },
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "embers",
      emitter: shineEmitter(37, {
        lifetime: { min: 0.46, max: 0.46 },
        maxParticles: 800,
        behaviors: [
          { type: "spawnPoint" },
          { type: "speed", min: 8, max: 32, angle: -90, spread: 360 },
          { type: "acceleration", x: 0, y: 186 },
          { type: "texture", frame: "shine" },
          {
            type: "scale",
            stops: [
              { time: 0, value: 20 },
              { time: 1, value: 2 },
            ],
            minMultiplier: 0.8,
          },
          {
            type: "alpha",
            stops: [
              { time: 0, value: 1 },
              { time: 1, value: 0 },
            ],
          },
          { type: "color", stops: [{ time: 0, value: petalColor }, { time: 1, value: petalColor }] },
          { type: "blend", mode: "add" },
        ],
      }),
    },
    {
      id: "twinkle",
      emitter: shineEmitter(37, {
        lifetime: { min: 0.38, max: 0.38 },
        maxParticles: 80,
        behaviors: [
          { type: "spawnPoint" },
          { type: "speed", min: 9, max: 41, angle: -90, spread: 360 },
          { type: "acceleration", x: 0, y: 240 },
          { type: "texture", frame: "shine" },
          {
            type: "scale",
            stops: [
              { time: 0, value: 12 },
              { time: 0.5, value: 36 },
              { time: 1, value: 0 },
            ],
            minMultiplier: 0.8,
          },
          { type: "blend", mode: "add" },
        ],
      }),
    },
  ];

  return {
    version: 1,
    name,
    nodes,
    links: [
      { from: "source", to: "trail", event: "interval", interval: 0.035, count: 2 },
      { from: "source", to: "petals", event: "death", count: 60 },
      { from: "source", to: "heart", event: "death", count: 35 },
      {
        from: "petals",
        to: "embers",
        event: "interval",
        interval: 0.048,
        count: 1,
        inherit: { velocity: 0.08 },
      },
      {
        from: "petals",
        to: "twinkle",
        event: "lifetime",
        at: 0.76,
        probability: 0.38,
        count: 1,
      },
    ],
  };
}

function flameNode(seed: number, rate: number, frames: string[]): EmitterConfig {
  return {
    lifetime: { min: 0.28, max: 0.7 },
    rate,
    burst: 0,
    maxParticles: 360,
    emitterLifetime: -1,
    seed,
    behaviors: [
      { type: "spawnRect", width: 28, height: 8 },
      { type: "speed", min: 70, max: 150, angle: -90, spread: 24 },
      { type: "acceleration", x: 0, y: -24 },
      { type: "rotation", startMin: -16, startMax: 16, speedMin: -20, speedMax: 20 },
      frames.length === 1
        ? { type: "texture", frame: frames[0] }
        : { type: "animatedRandom", frames, fps: 14, loop: true },
      {
        type: "color",
        stops: [
          { time: 0, value: "#fff4b0" },
          { time: 0.45, value: "#ff7a2a" },
          { time: 1, value: "#5a1608" },
        ],
      },
      {
        type: "alpha",
        stops: [
          { time: 0, value: 0.88 },
          { time: 1, value: 0 },
        ],
      },
      {
        type: "scale",
        stops: [
          { time: 0, value: 40 },
          { time: 1, value: 72 },
        ],
        minMultiplier: 0.55,
      },
      { type: "blend", mode: "add" },
    ],
  };
}

function smokeNode(
  seed: number,
  rate: number,
  lifeMin: number,
  lifeMax: number,
): EmitterConfig {
  return {
    lifetime: { min: lifeMin, max: lifeMax },
    rate,
    burst: 0,
    maxParticles: 160,
    emitterLifetime: -1,
    seed,
    behaviors: [
      { type: "spawnRect", width: 36, height: 8 },
      { type: "speed", min: 18, max: 46, angle: -90, spread: 28 },
      { type: "acceleration", x: 10, y: -6 },
      { type: "rotation", startMin: 0, startMax: 360, speedMin: -18, speedMax: 18 },
      { type: "texture", frame: "smoke" },
      {
        type: "color",
        stops: [
          { time: 0, value: "#d8d8d8" },
          { time: 1, value: "#7a7a7a" },
        ],
      },
      {
        type: "alpha",
        stops: [
          { time: 0, value: 0.78 },
          { time: 1, value: 0 },
        ],
      },
      {
        type: "scale",
        stops: [
          { time: 0, value: 42 },
          { time: 1, value: 128 },
        ],
        minMultiplier: 0.7,
      },
      { type: "blend", mode: "normal" },
    ],
  };
}

export const presets = {
  trail: {
    version: 1,
    name: "Trail",
    emitter: {
      lifetime: { min: 0.35, max: 0.7 },
      rate: 48,
      burst: 0,
      maxParticles: 300,
      emitterLifetime: -1,
      seed: 11,
      behaviors: [
        { type: "spawnPoint" },
        { type: "speed", min: 20, max: 50, angle: 180, spread: 24 },
        { type: "acceleration", x: 0, y: 10 },
        { type: "texture", frame: "circle" },
        {
          type: "color",
          stops: [
            { time: 0, value: "#fff7d1" },
            { time: 1, value: "#ff7a45" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 1 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 14 },
            { time: 1, value: 2 },
          ],
        },
        { type: "blend", mode: "add" },
      ],
    },
  },
  fountain: {
    version: 1,
    name: "Fountain",
    emitter: {
      lifetime: { min: 0.9, max: 1.4 },
      rate: 70,
      burst: 0,
      maxParticles: 500,
      emitterLifetime: -1,
      seed: 21,
      behaviors: [
        { type: "spawnRect", width: 12, height: 4 },
        { type: "speed", min: 220, max: 320, angle: -90, spread: 28 },
        { type: "acceleration", x: 0, y: 420 },
        { type: "rotation", startMin: 0, startMax: 360, speedMin: -120, speedMax: 120 },
        { type: "texture", frame: "circle" },
        {
          type: "color",
          stops: [
            { time: 0, value: "#d7f6ff" },
            { time: 1, value: "#4d7cff" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 1 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 12 },
            { time: 1, value: 3 },
          ],
          minMultiplier: 0.6,
        },
        { type: "blend", mode: "add" },
      ],
    },
  },
  explosion: {
    version: 1,
    name: "Explosion",
    emitter: {
      lifetime: { min: 0.45, max: 0.9 },
      rate: 0,
      burst: 72,
      maxParticles: 200,
      emitterLifetime: 0.05,
      seed: 33,
      behaviors: [
        { type: "spawnBurst", radius: 4 },
        { type: "speed", min: 140, max: 280, angle: 0, spread: 360 },
        { type: "acceleration", x: 0, y: 80 },
        { type: "texture", frame: "circle" },
        {
          type: "color",
          stops: [
            { time: 0, value: "#fff1b0" },
            { time: 0.4, value: "#ff8a3d" },
            { time: 1, value: "#7a2cff" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 1 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 16 },
            { time: 1, value: 0 },
          ],
        },
        { type: "blend", mode: "add" },
      ],
    },
  },
  snow: {
    version: 1,
    name: "Snow",
    emitter: {
      lifetime: { min: 3.5, max: 5.5 },
      rate: 28,
      burst: 0,
      maxParticles: 350,
      emitterLifetime: -1,
      seed: 44,
      behaviors: [
        { type: "spawnRect", width: 720, height: 8 },
        { type: "speed", min: 30, max: 70, angle: 90, spread: 18 },
        { type: "acceleration", x: 8, y: 12 },
        { type: "rotation", startMin: 0, startMax: 360, speedMin: -40, speedMax: 40 },
        { type: "texture", frame: "circle" },
        {
          type: "color",
          stops: [
            { time: 0, value: "#ffffff" },
            { time: 1, value: "#d7ecff" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 0.9 },
            { time: 1, value: 0.15 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 6 },
            { time: 1, value: 10 },
          ],
          minMultiplier: 0.5,
        },
        { type: "blend", mode: "normal" },
      ],
    },
  },
  sparks: {
    version: 1,
    name: "Sparks",
    emitter: {
      lifetime: { min: 0.5, max: 0.9 },
      rate: 40,
      burst: 0,
      maxParticles: 280,
      emitterLifetime: -1,
      seed: 55,
      behaviors: [
        { type: "spawnPoint" },
        { type: "speed", min: 90, max: 180, angle: -90, spread: 50 },
        { type: "acceleration", x: 0, y: 160 },
        { type: "rotation", startMin: 0, startMax: 360, speedMin: -180, speedMax: 180 },
        { type: "textureRandom", frames: ["circle", "square", "diamond", "star"] },
        {
          type: "color",
          stops: [
            { time: 0, value: "#fff4c2" },
            { time: 1, value: "#ff5a3d" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 1 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 16 },
            { time: 1, value: 4 },
          ],
        },
        { type: "blend", mode: "add" },
      ],
    },
  },
  coins: {
    version: 1,
    name: "Coins",
    emitter: {
      lifetime: { min: 0.8, max: 1.2 },
      rate: 18,
      burst: 0,
      maxParticles: 120,
      emitterLifetime: -1,
      seed: 66,
      behaviors: [
        { type: "spawnRect", width: 40, height: 8 },
        { type: "speed", min: 40, max: 90, angle: -90, spread: 30 },
        { type: "acceleration", x: 0, y: 80 },
        {
          type: "animatedSingle",
          frames: ["coin0", "coin1", "coin2", "coin3"],
          fps: 10,
          loop: true,
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 1 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 22 },
            { time: 1, value: 18 },
          ],
        },
        { type: "blend", mode: "normal" },
      ],
    },
  },
  firework: {
    version: 1,
    name: "Firework",
    nodes: [
      {
        id: "rocket",
        emitter: {
          lifetime: { min: 0.7, max: 0.7 },
          rate: 0,
          burst: 1,
          maxParticles: 4,
          emitterLifetime: 0.05,
          seed: 77,
          behaviors: [
            { type: "spawnPoint" },
            { type: "speed", min: 260, max: 300, angle: -90, spread: 8 },
            { type: "acceleration", x: 0, y: 40 },
            { type: "texture", frame: "circle" },
            {
              type: "color",
              stops: [
                { time: 0, value: "#fff4c2" },
                { time: 1, value: "#ffb347" },
              ],
            },
            {
              type: "scale",
              stops: [
                { time: 0, value: 10 },
                { time: 1, value: 6 },
              ],
            },
            { type: "blend", mode: "add" },
          ],
        },
      },
      {
        id: "burst",
        emitter: {
          lifetime: { min: 0.45, max: 0.85 },
          rate: 0,
          burst: 0,
          maxParticles: 80,
          emitterLifetime: -1,
          seed: 78,
          behaviors: [
            { type: "spawnBurst", radius: 2 },
            { type: "speed", min: 80, max: 180, angle: 0, spread: 360 },
            { type: "acceleration", x: 0, y: 90 },
            { type: "texture", frame: "circle" },
            {
              type: "color",
              stops: [
                { time: 0, value: "#fff1b0" },
                { time: 0.45, value: "#ff6a3d" },
                { time: 1, value: "#7a2cff" },
              ],
            },
            {
              type: "alpha",
              stops: [
                { time: 0, value: 1 },
                { time: 1, value: 0 },
              ],
            },
            {
              type: "scale",
              stops: [
                { time: 0, value: 14 },
                { time: 1, value: 0 },
              ],
            },
            { type: "blend", mode: "add" },
          ],
        },
      },
    ],
    links: [
      {
        from: "rocket",
        to: "burst",
        event: "death",
        count: 48,
        inherit: { velocity: 0.2 },
      },
    ],
  },
  lagoon: fireworkShow("Lagoon", 529, 1.39, 0, "#64eeff", "#618bff"),
  rose: fireworkShow("Rose", 784, 1.57, 6, "#ff558d", "#ffac89"),
  aurora: fireworkShow("Aurora", 1039, 1.32, 12, "#c585ff", "#78fff1"),
  bubble: {
    version: 1,
    name: "Bubble",
    nodes: [
      {
        id: "bubble",
        emitter: {
          lifetime: { min: 2.4, max: 3.6 },
          rate: 14,
          burst: 0,
          maxParticles: 80,
          emitterLifetime: -1,
          seed: 88,
          behaviors: [
            { type: "spawnRect", width: 520, height: 10 },
            { type: "speed", min: 36, max: 78, angle: -90, spread: 18 },
            { type: "acceleration", x: 10, y: -12 },
            { type: "rotation", startMin: -12, startMax: 12, speedMin: -18, speedMax: 18 },
            { type: "textureRandom", frames: ["bubble"] },
            {
              type: "scale",
              stops: [
                { time: 0, value: 28 },
                { time: 1, value: 54 },
              ],
              minMultiplier: 0.55,
            },
            {
              type: "alpha",
              stops: [
                { time: 0, value: 0.2 },
                { time: 0.15, value: 0.85 },
                { time: 1, value: 0.7 },
              ],
            },
            { type: "blend", mode: "normal" },
          ],
        },
      },
      {
        id: "pop",
        emitter: {
          lifetime: { min: 0.28, max: 0.32 },
          rate: 0,
          burst: 0,
          maxParticles: 80,
          emitterLifetime: -1,
          seed: 89,
          behaviors: [
            { type: "spawnPoint" },
            { type: "texture", frame: "ring" },
            {
              type: "scale",
              stops: [
                { time: 0, value: 36 },
                { time: 1, value: 118 },
              ],
              minMultiplier: 0.8,
            },
            {
              type: "alpha",
              stops: [
                { time: 0, value: 1 },
                { time: 1, value: 0 },
              ],
            },
            { type: "blend", mode: "add" },
          ],
        },
      },
      {
        id: "droplets",
        emitter: {
          lifetime: { min: 0.7, max: 0.85 },
          rate: 0,
          burst: 0,
          maxParticles: 240,
          emitterLifetime: -1,
          seed: 90,
          behaviors: [
            { type: "spawnPoint" },
            { type: "speed", min: 88, max: 245, angle: -90, spread: 146 },
            { type: "acceleration", x: 0, y: 90 },
            { type: "texture", frame: "bubble" },
            {
              type: "scale",
              stops: [
                { time: 0, value: 11 },
                { time: 0.5, value: 25 },
                { time: 1, value: 2 },
              ],
              minMultiplier: 0.8,
            },
            {
              type: "alpha",
              stops: [
                { time: 0, value: 1 },
                { time: 0.5, value: 1 },
                { time: 1, value: 0 },
              ],
            },
            { type: "blend", mode: "normal" },
          ],
        },
      },
      {
        id: "glitter",
        emitter: {
          lifetime: { min: 0.42, max: 0.52 },
          rate: 0,
          burst: 0,
          maxParticles: 320,
          emitterLifetime: -1,
          seed: 91,
          behaviors: [
            { type: "spawnBurst", radius: 19 },
            { type: "speed", min: 85, max: 175, angle: -90, spread: 360 },
            { type: "acceleration", x: 0, y: 120 },
            { type: "texture", frame: "shine" },
            {
              type: "scale",
              stops: [
                { time: 0, value: 28 },
                { time: 1, value: 5 },
              ],
              minMultiplier: 0.8,
            },
            {
              type: "alpha",
              stops: [
                { time: 0, value: 1 },
                { time: 0.5, value: 1 },
                { time: 1, value: 0 },
              ],
            },
            { type: "blend", mode: "add" },
          ],
        },
      },
    ],
    links: [
      { from: "bubble", to: "pop", event: "death", count: 1 },
      { from: "bubble", to: "droplets", event: "death", count: 5 },
      { from: "bubble", to: "glitter", event: "death", count: 8 },
    ],
  },
  rain: {
    version: 1,
    name: "Rain",
    emitter: {
      lifetime: { min: 0.55, max: 0.75 },
      rate: 220,
      burst: 0,
      maxParticles: 900,
      emitterLifetime: -1,
      seed: 91,
      behaviors: [
        { type: "spawnRect", width: 980, height: 16 },
        { type: "speed", min: 820, max: 1040, angle: 78, spread: 6 },
        { type: "acceleration", x: 20, y: 30 },
        { type: "rotation", startMin: -16, startMax: -8, speedMin: 0, speedMax: 0 },
        { type: "textureRandom", frames: ["rain", "rain_soft"] },
        {
          type: "color",
          stops: [
            { time: 0, value: "#f4fbff" },
            { time: 1, value: "#c5dff2" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 0.72 },
            { time: 1, value: 0.18 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 42 },
            { time: 1, value: 58 },
          ],
          minMultiplier: 0.65,
        },
        { type: "blend", mode: "normal" },
      ],
    },
  },
  campfire: {
    version: 1,
    name: "Campfire",
    nodes: [
      {
        id: "fire",
        emitter: flameNode(94, 70, ["flame0", "flame1", "flame2", "flame3"]),
      },
      {
        id: "smoke",
        emitter: smokeNode(96, 14, 1.4, 2.4),
      },
      {
        id: "embers",
        emitter: {
          lifetime: { min: 0.7, max: 1.3 },
          rate: 16,
          burst: 0,
          maxParticles: 80,
          emitterLifetime: -1,
          seed: 95,
          behaviors: [
            { type: "spawnRect", width: 26, height: 6 },
            { type: "speed", min: 30, max: 80, angle: -90, spread: 46 },
            { type: "acceleration", x: 6, y: -8 },
            { type: "texture", frame: "spark" },
            {
              type: "color",
              stops: [
                { time: 0, value: "#fff1b0" },
                { time: 1, value: "#ff5a1f" },
              ],
            },
            {
              type: "alpha",
              stops: [
                { time: 0, value: 1 },
                { time: 1, value: 0 },
              ],
            },
            {
              type: "scale",
              stops: [
                { time: 0, value: 14 },
                { time: 1, value: 4 },
              ],
            },
            { type: "blend", mode: "add" },
          ],
        },
      },
    ],
  },
  flame: {
    version: 1,
    name: "Flame",
    emitter: flameNode(101, 90, ["fire", "glow", "flame0", "flame1"]),
  },
  smoke: {
    version: 1,
    name: "Smoke",
    emitter: smokeNode(102, 26, 1.8, 2.8),
  },
  cartoonSmoke: {
    version: 1,
    name: "Cartoon Smoke",
    emitter: {
      lifetime: { min: 0.45, max: 0.75 },
      rate: 160,
      burst: 0,
      maxParticles: 120,
      emitterLifetime: 0.2,
      seed: 103,
      behaviors: [
        { type: "spawnPoint" },
        { type: "speed", min: 80, max: 220, angle: -90, spread: 70 },
        { type: "acceleration", x: 0, y: 40 },
        { type: "rotation", startMin: 0, startMax: 360, speedMin: -40, speedMax: 80 },
        { type: "texture", frame: "smoke_cartoon" },
        {
          type: "color",
          stops: [
            { time: 0, value: "#eb8b58" },
            { time: 1, value: "#575757" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 0.85 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 12 },
            { time: 1, value: 110 },
          ],
        },
        { type: "blend", mode: "normal" },
      ],
    },
  },
  cartoonSmokeBlast: {
    version: 1,
    name: "Cartoon Smoke Blast",
    emitter: {
      lifetime: { min: 0.5, max: 0.7 },
      rate: 180,
      burst: 0,
      maxParticles: 160,
      emitterLifetime: 0.15,
      seed: 104,
      behaviors: [
        { type: "spawnPoint" },
        { type: "speed", min: 180, max: 420, angle: -90, spread: 28 },
        { type: "acceleration", x: 0, y: 60 },
        { type: "rotation", startMin: -20, startMax: 20, speedMin: -20, speedMax: 20 },
        { type: "texture", frame: "smoke_cartoon" },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 1 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 16 },
            { time: 1, value: 140 },
          ],
        },
        { type: "blend", mode: "normal" },
      ],
    },
  },
  gas: {
    version: 1,
    name: "Gas",
    emitter: {
      lifetime: { min: 1.8, max: 2.4 },
      rate: 36,
      burst: 0,
      maxParticles: 240,
      emitterLifetime: -1,
      seed: 105,
      behaviors: [
        { type: "spawnCircle", radius: 120 },
        { type: "speed", min: 8, max: 24, angle: -90, spread: 360 },
        { type: "rotation", startMin: 0, startMax: 360, speedMin: -12, speedMax: 12 },
        { type: "textureRandom", frames: ["smoke", "glow"] },
        {
          type: "color",
          stops: [
            { time: 0, value: "#6bff61" },
            { time: 1, value: "#d8ff4a" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 0.35 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 70 },
            { time: 1, value: 28 },
          ],
          minMultiplier: 0.6,
        },
        { type: "blend", mode: "screen" },
      ],
    },
  },
  bubbleSpray: {
    version: 1,
    name: "Bubble Spray",
    emitter: {
      lifetime: { min: 0.5, max: 1 },
      rate: 120,
      burst: 0,
      maxParticles: 180,
      emitterLifetime: 0.18,
      seed: 106,
      behaviors: [
        { type: "spawnPoint" },
        { type: "speed", min: 180, max: 420, angle: -90, spread: 24 },
        { type: "acceleration", x: 0, y: 80 },
        { type: "rotation", startMin: -12, startMax: 12, speedMin: -10, speedMax: 10 },
        { type: "texture", frame: "soap" },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 1 },
            { time: 1, value: 0.12 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 8 },
            { time: 1, value: 42 },
          ],
          minMultiplier: 0.5,
        },
        { type: "blend", mode: "normal" },
      ],
    },
  },
  bubbleStream: {
    version: 1,
    name: "Bubble Stream",
    emitter: {
      lifetime: { min: 1.8, max: 2.4 },
      rate: 16,
      burst: 0,
      maxParticles: 80,
      emitterLifetime: -1,
      seed: 107,
      behaviors: [
        { type: "spawnPoint" },
        { type: "speed", min: 90, max: 180, angle: -90, spread: 10 },
        { type: "acceleration", x: 8, y: 10 },
        { type: "rotation", startMin: -8, startMax: 8, speedMin: -16, speedMax: 16 },
        { type: "texture", frame: "soap" },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 0.95 },
            { time: 1, value: 0.16 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 18 },
            { time: 1, value: 36 },
          ],
          minMultiplier: 0.5,
        },
        { type: "blend", mode: "normal" },
      ],
    },
  },
  explosion2: {
    version: 1,
    name: "Explosion 2",
    emitter: {
      lifetime: { min: 0.45, max: 0.55 },
      rate: 10,
      burst: 10,
      maxParticles: 80,
      emitterLifetime: 0.31,
      seed: 108,
      behaviors: [
        { type: "spawnBurst", radius: 4 },
        { type: "speed", min: 160, max: 240, angle: 0, spread: 360 },
        { type: "texture", frame: "glow" },
        {
          type: "color",
          stops: [
            { time: 0, value: "#fd1111" },
            { time: 1, value: "#f7a134" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 0.85 },
            { time: 1, value: 0.1 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 28 },
            { time: 1, value: 10 },
          ],
        },
        { type: "blend", mode: "add" },
      ],
    },
  },
  explosion3: {
    version: 1,
    name: "Explosion 3",
    emitter: {
      lifetime: { min: 0.5, max: 0.9 },
      rate: 280,
      burst: 0,
      maxParticles: 120,
      emitterLifetime: 0.12,
      seed: 109,
      behaviors: [
        { type: "spawnPoint" },
        { type: "speed", min: 80, max: 260, angle: 0, spread: 360 },
        { type: "acceleration", x: 0, y: 20 },
        { type: "rotation", startMin: 0, startMax: 360, speedMin: -40, speedMax: 40 },
        { type: "textureRandom", frames: ["glow", "smoke"] },
        {
          type: "color",
          stops: [
            { time: 0, value: "#ffdfa0" },
            { time: 1, value: "#3a2414" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 0.8 },
            { time: 1, value: 0 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 18 },
            { time: 1, value: 90 },
          ],
        },
        { type: "blend", mode: "normal" },
      ],
    },
  },
  megamanDeath: {
    version: 1,
    name: "Megaman Death",
    emitter: {
      lifetime: { min: 0.7, max: 0.9 },
      rate: 5,
      burst: 8,
      maxParticles: 64,
      emitterLifetime: 0.45,
      seed: 110,
      behaviors: [
        { type: "spawnBurst", radius: 6 },
        { type: "speed", min: 140, max: 220, angle: 0, spread: 360 },
        { type: "texture", frame: "glow" },
        {
          type: "color",
          stops: [
            { time: 0, value: "#e3f9ff" },
            { time: 1, value: "#0ec8f8" },
          ],
        },
        {
          type: "alpha",
          stops: [
            { time: 0, value: 0.9 },
            { time: 1, value: 0.35 },
          ],
        },
        {
          type: "scale",
          stops: [
            { time: 0, value: 22 },
            { time: 1, value: 8 },
          ],
        },
        { type: "blend", mode: "add" },
      ],
    },
  },
  flameUneven: {
    version: 1,
    name: "Flame Uneven",
    emitter: flameNode(111, 28, ["fire", "glow", "flame2"]),
  },
} as const satisfies Record<string, EffectConfig>;

export type PresetName = keyof typeof presets;

export function getPreset(name: PresetName) {
  return cloneEffect(presets[name]);
}
