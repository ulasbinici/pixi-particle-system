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
} as const satisfies Record<string, EffectConfig>;

export type PresetName = keyof typeof presets;

export function getPreset(name: PresetName) {
  return cloneEffect(presets[name]);
}
